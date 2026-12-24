import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../config/db.js';
import { getSetoran } from '../services/setoran.service.js';
import { asyncHandler } from '../utils/helpers.js';
import { auth, allow } from '../middlewares/auth.js';

const router = Router();

// DASHBOARD ADMIN
router.get(
  '/admin/counts',
  auth,
  allow('admin'),
  asyncHandler(async (_req, res) => {
    const q = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM users
         WHERE role = 'warga'
         AND status = 'menunggu_verifikasi') AS warga_menunggu,
        (SELECT COUNT(*) FROM setoran
         WHERE status = 'diajukan') AS pengajuan_baru,
        (SELECT COUNT(*) FROM setoran
         WHERE status IN ('diajukan', 'gagal_dijemput')) AS perlu_tindakan,
        (SELECT COUNT(*) FROM setoran
         WHERE status = 'menunggu_verifikasi') AS setoran_menunggu,
        (SELECT COUNT(*) FROM penarikan
         WHERE status = 'diajukan') AS penarikan_diajukan`
    );

    const x = q.rows[0];

    res.json({
      success: true,
      data: {
        wargaMenunggu: Number(x.warga_menunggu),
        pengajuanBaru: Number(x.pengajuan_baru),
        perluTindakan: Number(x.perlu_tindakan),
        setoranMenunggu: Number(x.setoran_menunggu),
        penarikanDiajukan: Number(x.penarikan_diajukan),
      },
    });
  })
);

router.get(
  '/admin/dashboard',
  auth,
  allow('admin'),
  asyncHandler(async (_req, res) => {
    const [antre, jenis] = await Promise.all([
      pool.query(`SELECT id FROM setoran
        WHERE status IN ('diajukan', 'gagal_dijemput', 'menunggu_verifikasi')
        ORDER BY diubah_pada`),
      pool.query(`SELECT j.nama, SUM(d.berat_asli)::float AS kg
        FROM detail_setoran d
        JOIN setoran s ON s.id = d.setoran_id AND s.status = 'selesai'
        JOIN jenis_sampah j ON j.id = d.jenis_sampah_id
        WHERE d.berat_asli IS NOT NULL
        GROUP BY j.nama ORDER BY kg DESC`),
    ]);
    const antrean = await Promise.all(antre.rows.map((x) => getSetoran(String(x.id))));
    res.json({ success: true, data: { antrean, perJenis: jenis.rows } });
  })
);

// LAPORAN PER PERIODE (F-18)
router.get(
  '/admin/laporan',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const tanggal = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal tidak valid.');
    const { dari, sampai } = z.object({
      dari: tanggal.default('2000-01-01'),
      sampai: tanggal.default('2100-01-01'),
    }).parse(req.query);
    const rentang = (kolom: string) =>
      `(${kolom} AT TIME ZONE 'Asia/Jakarta')::date BETWEEN $1 AND $2`;
    const p = [dari, sampai];

    const [status, baris, perJenis, ringkas] = await Promise.all([
      pool.query(`SELECT status, COUNT(*)::int AS n FROM setoran
        WHERE ${rentang('dibuat_pada')} GROUP BY status`, p),
      pool.query(`SELECT s.no_transaksi AS kode, s.diverifikasi_pada AS tanggal, u.nama AS warga,
          CASE s.tipe WHEN 'jemput' THEN 'jemput' ELSE 'antar' END AS tipe,
          s.total_berat::float AS kg, s.total_nilai::float AS nilai
        FROM setoran s
        JOIN warga w ON w.id = s.warga_id
        JOIN users u ON u.id = w.user_id
        WHERE s.status = 'selesai' AND ${rentang('s.diverifikasi_pada')}
        ORDER BY s.diverifikasi_pada DESC`, p),
      pool.query(`SELECT j.nama, COALESCE(st.stok_kg, 0)::float AS stok,
          COALESCE(SUM(d.berat_asli) FILTER (WHERE s.id IS NOT NULL), 0)::float AS kg,
          COALESCE(SUM(d.subtotal) FILTER (WHERE s.id IS NOT NULL), 0)::float AS nilai
        FROM jenis_sampah j
        LEFT JOIN stok_sampah st ON st.jenis_sampah_id = j.id
        LEFT JOIN detail_setoran d ON d.jenis_sampah_id = j.id
        LEFT JOIN setoran s ON s.id = d.setoran_id AND s.status = 'selesai'
          AND ${rentang('s.diverifikasi_pada')}
        GROUP BY j.id, j.nama, st.stok_kg
        ORDER BY j.nama`, p),
      pool.query(`SELECT
        (SELECT COALESCE(SUM(saldo), 0) FROM warga)::float AS "saldoWarga",
        (SELECT COALESCE(SUM(saldo_ditahan), 0) FROM warga)::float AS "saldoDitahan",
        (SELECT COALESCE(SUM(jumlah), 0) FROM penarikan
          WHERE status = 'disetujui' AND ${rentang('diproses_pada')})::float AS "penarikanDibayar",
        (SELECT COALESCE(SUM(total_nilai), 0) FROM penjualan
          WHERE ${rentang('tanggal')})::float AS penjualan`, p),
    ]);

    const total = (k: 'kg' | 'nilai') =>
      Math.round(baris.rows.reduce((a, r) => a + r[k], 0) * 100) / 100;

    res.json({
      success: true,
      data: {
        ...ringkas.rows[0],
        perStatus: status.rows.map((r) => [r.status, r.n]),
        perJenis: perJenis.rows.filter((r) => r.kg > 0 || r.stok > 0),
        totalKg: total('kg'),
        totalNilai: total('nilai'),
        jumlahSetoran: status.rows.reduce((a, r) => a + r.n, 0),
        baris: baris.rows,
      },
    });
  })
);

export default router;
