import { setKode } from '../services/kode.service.js';
import { Router } from 'express';
import { z } from 'zod';
import { pool, transaction } from '../config/db.js';
import { asyncHandler, error, routeId } from '../utils/helpers.js';
import { cleanUser, currentUser } from '../utils/user.js';
import { auth, allow } from '../middlewares/auth.js';
import { logStatus, getSetoran } from '../services/setoran.service.js';

const router = Router();

// DASHBOARD WARGA
router.get(
  '/warga/dashboard',
  auth,
  allow('warga'),
  asyncHandler(async (req, res) => {
    const w = await pool.query(
      'SELECT id FROM warga WHERE user_id = $1',
      [req.user!.id]
    );

    if (!w.rowCount) {
      error(404, 'Data warga tidak ditemukan.');
    }

    const wargaId = w.rows[0].id;

    const [setoran, aktif, penarikan] = await Promise.all([
      pool.query(
        `SELECT id
         FROM setoran
         WHERE warga_id = $1
         ORDER BY dibuat_pada DESC
         LIMIT 5`,
        [wargaId]
      ),

      pool.query(
        `SELECT COUNT(*)::int AS jumlah
         FROM setoran
         WHERE warga_id = $1
         AND status NOT IN ('selesai', 'dibatalkan', 'ditolak')`,
        [wargaId]
      ),

      pool.query(
        `SELECT EXISTS (
          SELECT 1
          FROM penarikan
          WHERE warga_id = $1
          AND status = 'diajukan'
        ) AS ada`,
        [wargaId]
      )
    ]);

    const terbaru = await Promise.all(
      setoran.rows.map(x => getSetoran(String(x.id)))
    );

    res.json({
      success: true,
      data: {
        user: cleanUser(await currentUser(req)),
        terbaru,
        aktifCount: Number(aktif.rows[0].jumlah),
        adaPenarikanDiajukan: penarikan.rows[0].ada
      }
    });
  })
);

// PROFIL WARGA
router.get(
  '/warga/profil',
  auth,
  allow('warga'),
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: cleanUser(await currentUser(req)),
    });
  })
);

// RIWAYAT SETORAN WARGA
router.get(
  '/warga/setoran',
  auth,
  allow('warga'),
  asyncHandler(async (req, res) => {
    const w = await pool.query(
      'SELECT id FROM warga WHERE user_id = $1',
      [req.user!.id]
    );

    if (!w.rowCount) {
      error(404, 'Data warga tidak ditemukan.');
    }

    const q = await pool.query(
      `SELECT id
       FROM setoran
       WHERE warga_id = $1
       ORDER BY dibuat_pada DESC`,
      [w.rows[0].id]
    );

    const data = await Promise.all(
      q.rows.map(row => getSetoran(String(row.id)))
    );

    res.json({
      success: true,
      data,
    });
  })
);

// AJUKAN SETORAN
router.post(
  '/warga/setoran',
  auth,
  allow('warga'),
  asyncHandler(async (req, res) => {
    const s = z.object({
      tipe: z.enum(['jemput', 'antar_sendiri']),
      alamatJemput: z.string().optional(),
      jadwalJemput: z.string().optional(),
      items: z.array(
        z.object({
          jenisId: z.coerce.number().int().positive(),
          beratPerkiraan: z.number().positive(),
        })
      ).min(1),
    }).parse(req.body);

    if (
      s.tipe === 'jemput' &&
      (!s.alamatJemput?.trim() || !s.jadwalJemput)
    ) {
      error(422, 'Alamat dan jadwal penjemputan wajib diisi.');
    }

    if (s.jadwalJemput && !(new Date(s.jadwalJemput).getTime() > Date.now())) {
      error(422, 'Jadwal tidak boleh sudah lewat.');
    }
    const jenisIds = [...new Set(s.items.map((i) => i.jenisId))];
    const aktifQ = await pool.query('SELECT id FROM jenis_sampah WHERE aktif AND id = ANY($1)', [jenisIds]);
    if (jenisIds.length !== s.items.length || aktifQ.rowCount !== jenisIds.length) {
      error(422, 'Jenis sampah ganda atau tidak aktif.');
    }

    const id = await transaction(async c => {
      const w = await c.query(
        `SELECT w.id, u.status AS user_status
         FROM warga w
         JOIN users u ON u.id = w.user_id
         WHERE w.user_id = $1
         FOR UPDATE OF u`,
        [req.user!.id]
      );

      if (!w.rowCount) {
        error(404, 'Data warga tidak ditemukan.');
      }

      if (w.rows[0].user_status !== 'aktif') {
        error(
          403,
          'Akun Warga belum aktif dan belum bisa mengajukan setoran.'
        );
      }

      const d = await c.query(
        `INSERT INTO setoran
         (no_transaksi, warga_id, tipe, status,
          alamat_jemput, jadwal_jemput)
         VALUES ($1, $2, $3, 'diajukan', $4, $5)
         RETURNING id`,
        [
          null,
          w.rows[0].id,
          s.tipe,
          s.alamatJemput ?? null,
          s.jadwalJemput ?? null,
        ]
      );

      await setKode(c, 'setoran', 'STR', d.rows[0].id);

      for (const item of s.items) {
        await c.query(
          `INSERT INTO detail_setoran
           (setoran_id, jenis_sampah_id, berat_perkiraan)
           VALUES ($1, $2, $3)`,
          [
            d.rows[0].id,
            item.jenisId,
            item.beratPerkiraan,
          ]
        );
      }

      await c.query(
        `INSERT INTO log_status_setoran
         (setoran_id, oleh_user_id, status_baru)
         VALUES ($1, $2, $3)`,
        [d.rows[0].id, req.user!.id, 'diajukan']
      );

      return String(d.rows[0].id);
    });

    res.status(201).json({
      success: true,
      data: await getSetoran(id),
    });
  })
);

// BATALKAN SETORAN OLEH WARGA (BR-07)
router.patch(
  '/warga/setoran/:id/batalkan',
  auth,
  allow('warga'),
  asyncHandler(async (req, res) => {
    await transaction(async (c) => {
      const q = await c.query(
        `SELECT s.status FROM setoran s JOIN warga w ON w.id = s.warga_id
         JOIN users u ON u.id = w.user_id
         WHERE s.id = $1 AND u.id = $2 AND u.status = 'aktif' FOR UPDATE OF s`,
        [routeId(req), req.user!.id]
      );
      if (!q.rowCount) error(404, 'Setoran tidak ditemukan.');
      if (!['diajukan', 'ditugaskan'].includes(q.rows[0].status)) {
        error(409, 'Setoran sudah tidak bisa dibatalkan.');
      }
      await logStatus(c, routeId(req), req.user!.id, 'dibatalkan', 'Dibatalkan oleh warga');
    });
    res.json({ success: true });
  })
);

// RIWAYAT PENARIKAN WARGA
router.get(
  '/warga/penarikan',
  auth,
  allow('warga'),
  asyncHandler(async (req, res) => {
    const w = await pool.query(
      'SELECT id FROM warga WHERE user_id = $1',
      [req.user!.id]
    );

    const q = await pool.query(
      `SELECT *
       FROM penarikan
       WHERE warga_id = $1
       ORDER BY diajukan_pada DESC`,
      [w.rows[0].id]
    );

    res.json({
      success: true,
      data: q.rows,
    });
  })
);

// AJUKAN PENARIKAN
router.post(
  '/warga/penarikan',
  auth,
  allow('warga'),
  asyncHandler(async (req, res) => {
    const jumlah = z.number().int().min(10000).parse(req.body.jumlah);

    const row = await transaction(async c => {
      const w = await c.query(
        `SELECT id, saldo, saldo_ditahan
         FROM warga
         WHERE user_id = $1
         FOR UPDATE`,
        [req.user!.id]
      );

      if (!w.rowCount) {
        error(404, 'Data warga tidak ditemukan.');
      }

      const cek = await c.query(
        `SELECT u.status, EXISTS (SELECT 1 FROM penarikan WHERE warga_id = $2 AND status = 'diajukan') AS ada
         FROM users u WHERE u.id = $1`,
        [req.user!.id, w.rows[0].id]
      );
      if (cek.rows[0].status !== 'aktif') error(403, 'Akun Anda belum aktif.');
      if (cek.rows[0].ada) error(409, 'Masih ada penarikan yang belum diproses.');

      if (
        jumlah >
        Number(w.rows[0].saldo) -
        Number(w.rows[0].saldo_ditahan)
      ) {
        error(422, 'Saldo tidak mencukupi.');
      }

      await c.query(
        `UPDATE warga
         SET saldo_ditahan = saldo_ditahan + $1
         WHERE id = $2`,
        [jumlah, w.rows[0].id]
      );

      const q = await c.query(
        `INSERT INTO penarikan
         (no_transaksi, warga_id, jumlah, status)
         VALUES ($1, $2, $3, 'diajukan')
         RETURNING *`,
        [null, w.rows[0].id, jumlah]
      );

      return setKode(c, 'penarikan', 'TRK', q.rows[0].id);
    });

    res.status(201).json({
      success: true,
      data: row,
    });
  })
);

// MUTASI SALDO WARGA
router.get(
  '/warga/mutasi',
  auth,
  allow('warga'),
  asyncHandler(async (req, res) => {
    const w = await pool.query(
      'SELECT id FROM warga WHERE user_id = $1',
      [req.user!.id]
    );

    const q = await pool.query(
      `SELECT m.*, COALESCE(s.no_transaksi, p.no_transaksi) AS ref_kode
       FROM mutasi_saldo m
       LEFT JOIN setoran s ON s.id = m.setoran_id
       LEFT JOIN penarikan p ON p.id = m.penarikan_id
       WHERE m.warga_id = $1
       ORDER BY m.waktu DESC`,
      [w.rows[0].id]
    );

    res.json({
      success: true,
      data: q.rows,
    });
  })
);

export default router;
