import { Router } from 'express';
import { z } from 'zod';
import { pool, transaction } from '../config/db.js';
import { asyncHandler, error, routeId } from '../utils/helpers.js';
import { auth, allow } from '../middlewares/auth.js';
import { logStatus, getSetoran } from '../services/setoran.service.js';

const router = Router();

// ADMIN: SETORAN
router.get(
  '/admin/setoran',
  auth,
  allow('admin'),
  asyncHandler(async (_req, res) => {
    const q = await pool.query(
      'SELECT id FROM setoran ORDER BY dibuat_pada DESC'
    );

    const data = [];

    for (const x of q.rows) {
      data.push(await getSetoran(String(x.id)));
    }

    res.json({ success: true, data });
  })
);

router.patch(
  '/admin/setoran/:id/tugaskan',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const petugasId = z.coerce.number()
      .int()
      .positive()
      .parse(req.body.petugasId);

    await transaction(async c => {
      const p = await c.query(
        `SELECT id
         FROM users
         WHERE id = $1
           AND role = 'petugas'
           AND status = 'aktif'`,
        [petugasId]
      );

      if (!p.rowCount) {
        error(422, 'Petugas tujuan tidak aktif.');
      }

      const d = await c.query(
        'SELECT status FROM setoran WHERE id = $1 FOR UPDATE',
        [routeId(req)]
      );

      if (
        !d.rowCount ||
        ![
          'diajukan',
          'gagal_dijemput',
        ].includes(d.rows[0].status)
      ) {
        error(409, 'Setoran tidak dapat ditugaskan.');
      }

      await c.query(
        'UPDATE setoran SET petugas_id = $1 WHERE id = $2',
        [petugasId, routeId(req)]
      );

      await logStatus(
        c,
        routeId(req),
        req.user!.id,
        'ditugaskan'
      );
    });

    res.json({ success: true });
  })
);

// TOLAK PENGAJUAN SETORAN (BR-07)
router.patch(
  '/admin/setoran/:id/tolak',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const input = z.object({
      alasan: z.string().trim().min(3, 'Alasan penolakan wajib diisi.'),
    }).parse(req.body);

    const id = routeId(req);

    await transaction(async c => {
      const setoran = await c.query(
        `SELECT id, status
         FROM setoran
         WHERE id = $1
         FOR UPDATE`,
        [id]
      );

      if (!setoran.rowCount) {
        error(404, 'Setoran tidak ditemukan.');
      }

      if (setoran.rows[0].status !== 'diajukan') {
        error(409, 'Hanya pengajuan berstatus Diajukan yang dapat ditolak.');
      }

      await logStatus(
        c,
        id,
        req.user!.id,
        'ditolak',
        input.alasan
      );
    });

    res.json({
      success: true,
      data: await getSetoran(id),
    });
  })
);

// JADWALKAN ULANG SETORAN YANG GAGAL DIJEMPUT (BR-12)
router.patch(
  '/admin/setoran/:id/jadwalkan-ulang',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const input = z.object({
      jadwalJemput: z.string().datetime({ offset: true }),
      petugasId: z.coerce.number().int().positive(),
    }).parse(req.body);

    const jadwalBaru = new Date(input.jadwalJemput);

    if (jadwalBaru.getTime() <= Date.now()) {
      error(422, 'Jadwal baru harus berada di masa depan.');
    }

    const id = routeId(req);

    await transaction(async c => {
      const setoran = await c.query(
        `SELECT id, status, tipe
         FROM setoran
         WHERE id = $1
         FOR UPDATE`,
        [id]
      );

      if (!setoran.rowCount) {
        error(404, 'Setoran tidak ditemukan.');
      }

      if (
        setoran.rows[0].status !== 'gagal_dijemput' ||
        setoran.rows[0].tipe !== 'jemput'
      ) {
        error(
          409,
          'Hanya setoran jemput berstatus Gagal Dijemput yang bisa dijadwalkan ulang.'
        );
      }

      const petugas = await c.query(
        `SELECT id
         FROM users
         WHERE id = $1
           AND role = 'petugas'
           AND status = 'aktif'
         FOR UPDATE`,
        [input.petugasId]
      );

      if (!petugas.rowCount) {
        error(422, 'Petugas yang dipilih tidak aktif atau tidak ditemukan.');
      }

      await c.query(
        `UPDATE setoran
         SET jadwal_jemput = $1,
             petugas_id = $2
         WHERE id = $3`,
        [jadwalBaru.toISOString(), input.petugasId, id]
      );

      await logStatus(
        c,
        id,
        req.user!.id,
        'ditugaskan'
      );
    });

    res.json({
      success: true,
      data: await getSetoran(id),
    });
  })
);

// BATALKAN SETORAN YANG GAGAL DIJEMPUT (BR-12 & BR-13)
router.patch(
  '/admin/setoran/:id/batalkan',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const input = z.object({
      alasan: z.string().trim().min(3, 'Alasan pembatalan wajib diisi minimal 3 karakter.'),
    }).parse(req.body);

    const id = routeId(req);

    await transaction(async c => {
      const setoran = await c.query(
        `SELECT id, status, tipe
         FROM setoran
         WHERE id = $1
         FOR UPDATE`,
        [id]
      );

      if (!setoran.rowCount) {
        error(404, 'Setoran tidak ditemukan.');
      }

      if (
        setoran.rows[0].status !== 'gagal_dijemput' ||
        setoran.rows[0].tipe !== 'jemput'
      ) {
        error(
          409,
          'Hanya setoran jemput berstatus Gagal Dijemput yang bisa dibatalkan.'
        );
      }

      await logStatus(
        c,
        id,
        req.user!.id,
        'dibatalkan',
        input.alasan
      );
    });

    res.json({
      success: true,
      data: await getSetoran(id),
    });
  })
);

router.patch(
  '/admin/setoran/:id/verifikasi',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const s = z.object({
      setuju: z.boolean(),
      alasan: z.string().optional(),
    }).parse(req.body);

    await transaction(async c => {
      const d = await c.query(
        'SELECT * FROM setoran WHERE id = $1 FOR UPDATE',
        [routeId(req)]
      );

      if (
        !d.rowCount ||
        d.rows[0].status !== 'menunggu_verifikasi'
      ) {
        error(409, 'Setoran belum menunggu verifikasi.');
      }

      if (s.setuju) {
        const details = await c.query(
          `SELECT jenis_sampah_id, berat_asli, subtotal
           FROM detail_setoran
           WHERE setoran_id = $1 AND berat_asli IS NOT NULL`,
          [routeId(req)]
        );

        if (!details.rowCount) {
          error(422, 'Detail timbangan belum tersedia.');
        }

        for (const item of details.rows) {
          await c.query(
            `UPDATE stok_sampah
             SET stok_kg = stok_kg + $1
             WHERE jenis_sampah_id = $2`,
            [item.berat_asli, item.jenis_sampah_id]
          );
        }

        await c.query(
          'UPDATE warga SET saldo = saldo + $1 WHERE id = $2',
          [
            d.rows[0].total_nilai,
            d.rows[0].warga_id,
          ]
        );

        const w = await c.query(
          'SELECT saldo FROM warga WHERE id = $1',
          [d.rows[0].warga_id]
        );

        await c.query(
          `INSERT INTO mutasi_saldo
           (warga_id, jenis, setoran_id, jumlah, saldo_sesudah)
           VALUES ($1, 'setoran', $2, $3, $4)`,
          [
            d.rows[0].warga_id,
            routeId(req),
            d.rows[0].total_nilai,
            w.rows[0].saldo,
          ]
        );

        await c.query(
          `UPDATE setoran
           SET diverifikasi_oleh = $1,
               diverifikasi_pada = now()
           WHERE id = $2`,
          [req.user!.id, routeId(req)]
        );

        await logStatus(
          c,
          routeId(req),
          req.user!.id,
          'selesai'
        );
      } else {
        if (!s.alasan?.trim()) {
          error(422, 'Alasan perbaikan wajib diisi.');
        }

        await logStatus(
          c,
          routeId(req),
          req.user!.id,
          'perlu_perbaikan',
          s.alasan
        );
      }
    });

    res.json({ success: true });
  })
);

export default router;
