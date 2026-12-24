import { Router } from 'express';
import { pool } from '../config/db.js';
import { asyncHandler } from '../utils/helpers.js';

const router = Router();

// DATA PUBLIK
router.get(
  '/public/harga',
  asyncHandler(async (_req, res) => {
    const q = await pool.query(
      `SELECT id, kode, nama, harga_per_kg, aktif
       FROM jenis_sampah
       WHERE aktif = true
       ORDER BY nama`
    );

    res.json({
      success: true,
      data: q.rows.map(x => ({
        ...x,
        id: String(x.id),
        hargaPerKg: Number(x.harga_per_kg),
      })),
    });
  })
);

router.get(
  '/public/stats',
  asyncHandler(async (_req, res) => {
    const [t, b] = await Promise.all([
      pool.query(`SELECT
        (SELECT COALESCE(SUM(total_berat),0) FROM setoran WHERE status='selesai') AS kg,
        (SELECT COUNT(*) FROM users WHERE role='warga' AND status='aktif') AS nasabah,
        (SELECT COALESCE(SUM(jumlah),0) FROM penarikan WHERE status='disetujui') AS bayar`),
      pool.query(`SELECT date_trunc('month', diverifikasi_pada) AS m, SUM(total_berat) AS kg
        FROM setoran WHERE status='selesai' AND diverifikasi_pada > now() - interval '6 months'
        GROUP BY 1 ORDER BY 1`),
    ]);
    res.json({ success: true, data: {
      totalKg: Number(t.rows[0].kg), nasabah: Number(t.rows[0].nasabah), saldoDibayarkan: Number(t.rows[0].bayar),
      perBulan: b.rows.map((r) => ({ bulan: new Date(r.m).toLocaleDateString('id-ID', { month: 'short' }), kg: Number(r.kg) })),
    } });
  })
);

export default router;
