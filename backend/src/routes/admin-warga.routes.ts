import { Router } from 'express';
import { z } from 'zod';
import { pool, transaction } from '../config/db.js';
import { asyncHandler, error } from '../utils/helpers.js';
import { cleanUser } from '../utils/user.js';
import { auth, allow } from '../middlewares/auth.js';

const router = Router();

// DATA WARGA ADMIN
router.get(
  '/admin/warga',
  auth,
  allow('admin'),
  asyncHandler(async (_req, res) => {
    const q = await pool.query(
      `SELECT
        u.*,
        w.id_anggota,
        w.alamat,
        w.rt,
        w.rw,
        w.saldo,
        w.saldo_ditahan
       FROM users u
       JOIN warga w ON w.user_id = u.id
       ORDER BY u.dibuat_pada DESC`
    );

    res.json({
      success: true,
      data: q.rows.map(cleanUser),
    });
  })
);

// VERIFIKASI WARGA
router.patch(
  '/admin/warga/:id/verifikasi',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const s = z.object({
      setuju: z.boolean(),
      alasan: z.string().optional(),
    }).parse(req.body);

    const result = await transaction(async c => {
      const q = await c.query(
        `SELECT u.id, u.status
         FROM users u
         JOIN warga w ON w.user_id = u.id
         WHERE u.id = $1
         FOR UPDATE OF u`,
        [req.params.id]
      );

      if (!q.rowCount) {
        error(404, 'Warga tidak ditemukan.');
      }

      if (q.rows[0].status !== 'menunggu_verifikasi') {
        error(409, 'Akun tidak menunggu verifikasi.');
      }

      if (s.setuju) {
                const seq = await c.query(
          `SELECT COALESCE(MAX(SUBSTRING(id_anggota FROM 6)::int), 0) AS n
           FROM warga`
        );

        const anggota =
          `SK07-${String(seq.rows[0].n + 1).padStart(4, '0')}`;

        await c.query(
          'UPDATE users SET status = $1 WHERE id = $2',
          ['aktif', q.rows[0].id]
        );

        await c.query(
          `UPDATE warga
           SET id_anggota = $1,
               diverifikasi_oleh = $2,
               diverifikasi_pada = now()
           WHERE user_id = $3`,
          [anggota, req.user!.id, q.rows[0].id]
        );

        return {
          idAnggota: anggota,
          status: 'aktif',
        };
      }

      if (!s.alasan?.trim()) {
        error(422, 'Alasan penolakan wajib diisi.');
      }

      await c.query(
        `UPDATE users
         SET status = $1,
             alasan_penolakan = $2
         WHERE id = $3`,
        ['ditolak', s.alasan, q.rows[0].id]
      );

      return { status: 'ditolak' };
    });

    res.json({
      success: true,
      data: result,
    });
  })
);

// AKTIF / NONAKTIF WARGA
router.patch(
  '/admin/warga/:id/status',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const aktif = z.boolean().parse(req.body.aktif);

    // Parameter :id menggunakan users.id, sama dengan ID yang dikirim frontend.
    const q = await pool.query(
      'SELECT id AS warga_id, user_id FROM warga WHERE user_id = $1 AND id_anggota IS NOT NULL',
      [req.params.id]
    );

    if (!q.rowCount) {
      error(404, 'Warga tidak ditemukan.');
    }

    if (!aktif) {
      const pending = await pool.query(
        `SELECT COUNT(*)::int AS n
         FROM setoran
         WHERE warga_id = $1
         AND status NOT IN ('selesai', 'dibatalkan', 'ditolak')`,
        [q.rows[0].warga_id]
      );

      const withdrawal = await pool.query(
        `SELECT COUNT(*)::int AS n
         FROM penarikan
         WHERE warga_id = $1
         AND status = 'diajukan'`,
        [q.rows[0].warga_id]
      );

      if (
        Number(pending.rows[0].n) +
        Number(withdrawal.rows[0].n) > 0
      ) {
        error(409, 'Warga masih memiliki transaksi berjalan.');
      }
    }

    await pool.query(
      'UPDATE users SET status = $1 WHERE id = $2',
      [aktif ? 'aktif' : 'nonaktif', q.rows[0].user_id]
    );

    res.json({ success: true });
  })
);

export default router;
