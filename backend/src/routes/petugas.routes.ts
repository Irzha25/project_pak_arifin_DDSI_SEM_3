import { setKode } from '../services/kode.service.js';
import { Router } from 'express';
import { z } from 'zod';
import { pool, transaction } from '../config/db.js';
import { asyncHandler, error, routeId } from '../utils/helpers.js';
import { auth, allow } from '../middlewares/auth.js';
import { logStatus, getSetoran } from '../services/setoran.service.js';

const router = Router();

// CARI WARGA BERDASARKAN ID ANGGOTA
router.get(
  '/petugas/warga/:idAnggota',
  auth,
  allow('petugas'),
  asyncHandler(async (req, res) => {
    const idAnggota = z.string()
      .trim()
      .min(1, 'ID Anggota wajib diisi.')
      .max(30)
      .parse(req.params.idAnggota)
      .toUpperCase();

    const q = await pool.query(
      `SELECT
        u.id,
        u.nama,
        u.status,
        w.id_anggota,
        w.rt
       FROM warga w
       JOIN users u ON u.id = w.user_id
       WHERE UPPER(w.id_anggota) = $1
       LIMIT 1`,
      [idAnggota]
    );

    if (!q.rowCount) {
      res.json({ success: true, data: null });
      return;
    }

    const warga = q.rows[0];

    res.json({
      success: true,
      data: {
        // id yang dikirim ke proses setoran adalah users.id.
        id: String(warga.id),
        nama: warga.nama,
        idAnggota: warga.id_anggota,
        rt: warga.rt == null ? '' : String(warga.rt).padStart(2, '0'),
        status: warga.status,
      },
    });
  })
);

// CATAT SETORAN ANTAR SENDIRI
router.post(
  '/petugas/antar-sendiri',
  auth,
  allow('petugas'),
  asyncHandler(async (req, res) => {
    const input = z.object({
      // wargaId merupakan users.id dari hasil pencarian Warga.
      wargaId: z.coerce.number().int().positive(),
      items: z.array(
        z.object({
          jenisId: z.coerce.number().int().positive(),
          beratKg: z.number().transform((n) => Math.round(n * 100) / 100).pipe(z.number().positive()),
        })
      ).min(1, 'Isi minimal satu jenis sampah.'),
    }).parse(req.body);

    const ids = input.items.map((item) => item.jenisId);

    if (new Set(ids).size !== ids.length) {
      error(
        422,
        'Jenis sampah yang sama tidak boleh dimasukkan dua kali.'
      );
    }

    const setoranId = await transaction(async (c) => {
      const petugas = await c.query(
        `SELECT id, status
         FROM users
         WHERE id = $1 AND role = 'petugas'
         FOR UPDATE`,
        [req.user!.id]
      );

      if (
        !petugas.rowCount ||
        petugas.rows[0].status !== 'aktif'
      ) {
        error(403, 'Akun Petugas tidak aktif.');
      }

      const warga = await c.query(
        `SELECT
          w.id AS warga_id,
          w.id_anggota,
          w.alamat,
          u.id AS user_id,
          u.nama,
          u.status
         FROM warga w
         JOIN users u ON u.id = w.user_id
         WHERE u.id = $1
         FOR UPDATE OF w, u`,
        [input.wargaId]
      );

      if (!warga.rowCount) {
        error(404, 'Warga tidak ditemukan.');
      }

      if (warga.rows[0].status !== 'aktif') {
        error(
          403,
          'Akun Warga belum aktif dan belum bisa melakukan setoran.'
        );
      }

      const detailItems: Array<{
        jenisId: number;
        beratKg: number;
        hargaPerKg: number;
        subtotal: number;
      }> = [];

      for (const item of input.items) {
        const jenis = await c.query(
          `SELECT id, harga_per_kg
           FROM jenis_sampah
           WHERE id = $1 AND aktif = true`,
          [item.jenisId]
        );

        if (!jenis.rowCount) {
          error(
            422,
            'Jenis sampah tidak ditemukan atau sudah tidak aktif.'
          );
        }

        const stok = await c.query(
          `SELECT jenis_sampah_id
           FROM stok_sampah
           WHERE jenis_sampah_id = $1
           FOR UPDATE`,
          [item.jenisId]
        );

        if (!stok.rowCount) {
          error(
            500,
            'Data stok untuk jenis sampah ini belum tersedia.'
          );
        }

        const hargaPerKg = Number(
          jenis.rows[0].harga_per_kg
        );

        const subtotal = Math.round(
          item.beratKg * hargaPerKg
        );

        detailItems.push({
          jenisId: item.jenisId,
          beratKg: item.beratKg,
          hargaPerKg,
          subtotal,
        });
      }

      const totalBerat = detailItems.reduce(
        (total, item) => total + item.beratKg,
        0
      );

      const totalNilai = detailItems.reduce(
        (total, item) => total + item.subtotal,
        0
      );

      const created = await c.query(
        `INSERT INTO setoran
         (no_transaksi, warga_id, tipe, status,
          alamat_jemput, jadwal_jemput, petugas_id,
          total_berat, total_nilai)
         VALUES ($1, $2, 'antar_sendiri', 'menunggu_verifikasi',
                 $3, NULL, $4, $5, $6)
         RETURNING id`,
        [
          null,
          warga.rows[0].warga_id,
          warga.rows[0].alamat ?? null,
          req.user!.id,
          totalBerat,
          totalNilai,
        ]
      );

      const newId = String(created.rows[0].id);
      await setKode(c, 'setoran', 'STR', newId);

      for (const item of detailItems) {
        await c.query(
          `INSERT INTO detail_setoran
           (setoran_id, jenis_sampah_id, berat_perkiraan,
            berat_asli, harga_per_kg, subtotal)
           VALUES ($1, $2, $3, $3, $4, $5)`,
          [
            newId,
            item.jenisId,
            item.beratKg,
            item.hargaPerKg,
            item.subtotal,
          ]
        );
      }

      // BR-09: setoran antar sendiri langsung menunggu verifikasi Admin.
      await c.query(
        `INSERT INTO log_status_setoran
         (setoran_id, oleh_user_id, status_baru, alasan)
         VALUES ($1, $2, 'menunggu_verifikasi', $3)`,
        [
          newId,
          req.user!.id,
          'Setoran diantar langsung oleh Warga.',
        ]
      );

      return newId;
    });

    res.status(201).json({
      success: true,
      data: await getSetoran(setoranId),
    });
  })
);

// LIMA SETORAN ANTAR SENDIRI TERAKHIR MILIK PETUGAS
router.get(
  '/petugas/antar-sendiri/terakhir',
  auth,
  allow('petugas'),
  asyncHandler(async (req, res) => {
    const q = await pool.query(
      `SELECT id
       FROM setoran
       WHERE petugas_id = $1
         AND tipe = 'antar_sendiri'
       ORDER BY dibuat_pada DESC
       LIMIT 5`,
      [req.user!.id]
    );

    const data = await Promise.all(
      q.rows.map((row) =>
        getSetoran(String(row.id))
      )
    );

    res.json({
      success: true,
      data,
    });
  })
);

router.get(
  '/petugas/tugas',
  auth,
  allow('petugas'),
  asyncHandler(async (req, res) => {
    const q = await pool.query(
      `SELECT id
       FROM setoran
       WHERE petugas_id = $1
         AND status <> 'dibatalkan'
       ORDER BY dibuat_pada DESC`,
      [req.user!.id]
    );

    const data = [];

    for (const x of q.rows) {
      data.push(await getSetoran(String(x.id)));
    }

    res.json({ success: true, data });
  })
);

router.get(
  '/petugas/tugas/:id',
  auth,
  allow('petugas'),
  asyncHandler(async (req, res) => {
    const d = await getSetoran(routeId(req));

    if (
      !d ||
      String(d.petugas_id) !== req.user!.id
    ) {
      error(404, 'Tugas tidak ditemukan.');
    }

    res.json({ success: true, data: d });
  })
);

router.patch(
  '/petugas/tugas/:id/berangkat',
  auth,
  allow('petugas'),
  asyncHandler(async (req, res) => {
    await transaction(async c => {
      const q = await c.query(
        `SELECT status
         FROM setoran
         WHERE id = $1 AND petugas_id = $2
         FOR UPDATE`,
        [routeId(req), req.user!.id]
      );

      if (
        !q.rowCount ||
        q.rows[0].status !== 'ditugaskan'
      ) {
        error(
          409,
          'Tugas tidak tersedia untuk diberangkatkan.'
        );
      }

      await logStatus(
        c,
        routeId(req),
        req.user!.id,
        'dalam_penjemputan'
      );
    });

    res.json({ success: true });
  })
);

router.patch(
  '/petugas/tugas/:id/gagal',
  auth,
  allow('petugas'),
  asyncHandler(async (req, res) => {
    const alasan = z.string().min(3).parse(req.body.alasan);

    await transaction(async c => {
      const q = await c.query(
        `SELECT status
         FROM setoran
         WHERE id = $1 AND petugas_id = $2
         FOR UPDATE`,
        [routeId(req), req.user!.id]
      );

      if (
        !q.rowCount ||
        q.rows[0].status !== 'dalam_penjemputan'
      ) {
        error(409, 'Tugas tidak dapat diubah.');
      }

      await logStatus(
        c,
        routeId(req),
        req.user!.id,
        'gagal_dijemput',
        alasan
      );
    });

    res.json({ success: true });
  })
);

router.post(
  '/petugas/tugas/:id/timbangan',
  auth,
  allow('petugas'),
  asyncHandler(async (req, res) => {
    const items = z.array(
      z.object({
        jenisId: z.coerce.number().int().positive(),
        beratKg: z.number().transform((n) => Math.round(n * 100) / 100).pipe(z.number().positive()),
      })
    ).min(1).parse(req.body.items);

    await transaction(async c => {
      const d = await c.query(
        `SELECT status
         FROM setoran
         WHERE id = $1 AND petugas_id = $2
         FOR UPDATE`,
        [routeId(req), req.user!.id]
      );

      if (
        !d.rowCount ||
        ![
          'dalam_penjemputan',
          'perlu_perbaikan',
        ].includes(d.rows[0].status)
      ) {
        error(409, 'Setoran belum bisa ditimbang.');
      }

      for (const item of items) {
        const j = await c.query(
          `SELECT harga_per_kg
           FROM jenis_sampah
           WHERE id = $1 AND aktif = true`,
          [item.jenisId]
        );

        if (!j.rowCount) {
          error(422, 'Jenis sampah tidak aktif.');
        }

        const subtotal = Math.round(
          item.beratKg *
          Number(j.rows[0].harga_per_kg)
        );

        await c.query(
          `INSERT INTO detail_setoran
           (setoran_id, jenis_sampah_id, berat_asli,
            harga_per_kg, subtotal)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT(setoran_id, jenis_sampah_id)
           DO UPDATE SET
             berat_asli = EXCLUDED.berat_asli,
             harga_per_kg = COALESCE(detail_setoran.harga_per_kg, EXCLUDED.harga_per_kg),
             subtotal = ROUND(EXCLUDED.berat_asli * COALESCE(detail_setoran.harga_per_kg, EXCLUDED.harga_per_kg))`,
          [
            routeId(req),
            item.jenisId,
            item.beratKg,
            j.rows[0].harga_per_kg,
            subtotal,
          ]
        );
      }

      await c.query(
        `UPDATE detail_setoran SET berat_asli = NULL, harga_per_kg = NULL, subtotal = NULL
         WHERE setoran_id = $1 AND NOT (jenis_sampah_id = ANY($2))`,
        [routeId(req), items.map((i) => i.jenisId)]
      );

      const totals = await c.query(
        `SELECT
          COALESCE(SUM(berat_asli), 0) berat,
          COALESCE(SUM(subtotal), 0) nilai
         FROM detail_setoran
         WHERE setoran_id = $1`,
        [routeId(req)]
      );

      await c.query(
        `UPDATE setoran
         SET total_berat = $1,
             total_nilai = $2
         WHERE id = $3`,
        [
          totals.rows[0].berat,
          totals.rows[0].nilai,
          routeId(req),
        ]
      );

      await logStatus(
        c,
        routeId(req),
        req.user!.id,
        'menunggu_verifikasi'
      );
    });

    res.json({
      success: true,
      data: await getSetoran(routeId(req)),
    });
  })
);

export default router;
