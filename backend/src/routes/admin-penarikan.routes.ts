import { Router } from 'express';
import { z } from 'zod';
import { pool, transaction } from '../config/db.js';
import { asyncHandler, error, routeId } from '../utils/helpers.js';
import { auth, allow } from '../middlewares/auth.js';

const router = Router();

// ADMIN: PENARIKAN
router.get(
  '/admin/penarikan',
  auth,
  allow('admin'),
  asyncHandler(async (_req, res) => {
    const q = await pool.query(
      `SELECT
        p.*,
        u.nama AS warga_nama,
        w.id_anggota,
        w.saldo
       FROM penarikan p
       JOIN warga w ON w.id = p.warga_id
       JOIN users u ON u.id = w.user_id
       ORDER BY p.diajukan_pada DESC`
    );

    res.json({ success: true, data: q.rows });
  })
);

router.patch(
  '/admin/penarikan/:id/proses',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const s = z.object({
      aksi: z.enum(['bayar', 'tolak']),
      metode: z.enum(['tunai', 'transfer']).optional(),
      bukti: z.string().optional(),
      alasan: z.string().optional(),
    }).parse(req.body);

    await transaction(async c => {
      const q = await c.query(
        'SELECT * FROM penarikan WHERE id = $1 FOR UPDATE',
        [routeId(req)]
      );

      if (
        !q.rowCount ||
        q.rows[0].status !== 'diajukan'
      ) {
        error(409, 'Penarikan tidak tersedia.');
      }

      const p = q.rows[0];

      if (s.aksi === 'bayar') {
        if (!s.metode) {
          error(422, 'Metode pembayaran wajib dipilih.');
        }

        if (!s.bukti?.trim()) {
          error(422, 'Bukti pembayaran wajib diisi.');
        }

        const w = await c.query(
          `SELECT saldo, saldo_ditahan
           FROM warga
           WHERE id = $1
           FOR UPDATE`,
          [p.warga_id]
        );

        if (
          !w.rowCount ||
          Number(w.rows[0].saldo) < Number(p.jumlah) ||
          Number(w.rows[0].saldo_ditahan) < Number(p.jumlah)
        ) {
          error(409, 'Saldo atau saldo ditahan tidak mencukupi.');
        }

        await c.query(
          `UPDATE warga
           SET saldo = saldo - $1,
               saldo_ditahan = saldo_ditahan - $1
           WHERE id = $2`,
          [p.jumlah, p.warga_id]
        );

        await c.query(
          `UPDATE penarikan
           SET status = 'disetujui',
               diproses_oleh = $1,
               metode_bayar = $2,
               bukti_bayar = $3,
               diproses_pada = now()
           WHERE id = $4`,
          [
            req.user!.id,
            s.metode,
            (s.bukti ?? '').trim(),
            p.id,
          ]
        );

        const bal = await c.query(
          'SELECT saldo FROM warga WHERE id = $1',
          [p.warga_id]
        );

        await c.query(
          `INSERT INTO mutasi_saldo
           (warga_id, jenis, penarikan_id, jumlah, saldo_sesudah)
           VALUES ($1, 'penarikan', $2, $3, $4)`,
          [
            p.warga_id,
            p.id,
            -Number(p.jumlah),
            bal.rows[0].saldo,
          ]
        );
      } else {
        if (!s.alasan?.trim()) {
          error(422, 'Alasan penolakan wajib diisi.');
        }

        await c.query(
          `UPDATE warga
           SET saldo_ditahan = saldo_ditahan - $1
           WHERE id = $2`,
          [p.jumlah, p.warga_id]
        );

        await c.query(
          `UPDATE penarikan
           SET status = 'ditolak',
               diproses_oleh = $1,
               alasan = $2,
               diproses_pada = now()
           WHERE id = $3`,
          [req.user!.id, (s.alasan ?? '').trim(), p.id]
        );
      }
    });

    res.json({ success: true });
  })
);

export default router;
