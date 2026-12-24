import { setKode } from '../services/kode.service.js';
import { Router } from 'express';
import { z } from 'zod';
import { pool, transaction } from '../config/db.js';
import { asyncHandler, error, routeId } from '../utils/helpers.js';
import { auth, allow } from '../middlewares/auth.js';

const router = Router();

// JENIS SAMPAH
router.get(
  '/admin/jenis',
  auth,
  allow('admin'),
  asyncHandler(async (_req, res) => {
    const q = await pool.query(
      `SELECT
        j.*,
        (
          EXISTS (
            SELECT 1
            FROM detail_setoran ds
            WHERE ds.jenis_sampah_id = j.id
          )
          OR
          EXISTS (
            SELECT 1
            FROM detail_penjualan dp
            WHERE dp.jenis_sampah_id = j.id
          )
        ) AS dipakai
       FROM jenis_sampah j
       ORDER BY j.nama`
    );

    res.json({
      success: true,
      data: q.rows.map(x => ({
        ...x,
        id: String(x.id),
        hargaPerKg: Number(x.harga_per_kg),
        dipakai: Boolean(x.dipakai),
      })),
    });
  })
);

router.post(
  '/admin/jenis',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const s = z.object({
      kode: z.string().min(1).max(10),
      nama: z.string().min(1).max(60),
      hargaPerKg: z.number().positive(),
    }).parse(req.body);

    const created = await transaction(async c => {
      const q = await c.query(
        `INSERT INTO jenis_sampah
         (kode, nama, harga_per_kg, aktif)
         VALUES ($1, $2, $3, true)
         RETURNING *`,
        [
          s.kode.trim().toUpperCase(),
          s.nama.trim(),
          s.hargaPerKg,
        ]
      );

      await c.query(
        `INSERT INTO stok_sampah
         (jenis_sampah_id, stok_kg)
         VALUES ($1, 0)`,
        [q.rows[0].id]
      );

      return q.rows[0];
    });

    res.status(201).json({
      success: true,
      data: {
        ...created,
        id: String(created.id),
        hargaPerKg: Number(created.harga_per_kg),
        dipakai: false,
      },
    });
  })
);

router.put(
  '/admin/jenis/:id',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const s = z.object({
      kode: z.string().min(1).max(10),
      nama: z.string().min(1).max(60),
      hargaPerKg: z.number().positive(),
    }).parse(req.body);

    const q = await pool.query(
      `UPDATE jenis_sampah
       SET kode = $1,
           nama = $2,
           harga_per_kg = $3
       WHERE id = $4
       RETURNING *`,
      [
        s.kode.trim().toUpperCase(),
        s.nama.trim(),
        s.hargaPerKg,
        routeId(req),
      ]
    );

    if (!q.rowCount) {
      error(404, 'Jenis sampah tidak ditemukan.');
    }

    res.json({
      success: true,
      data: q.rows[0],
    });
  })
);

router.patch(
  '/admin/jenis/:id/toggle',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const aktif = z.boolean().parse(req.body.aktif);

    const q = await pool.query(
      `UPDATE jenis_sampah
       SET aktif = $1
       WHERE id = $2
       RETURNING *`,
      [aktif, routeId(req)]
    );

    if (!q.rowCount) {
      error(404, 'Jenis sampah tidak ditemukan.');
    }

    res.json({
      success: true,
      data: q.rows[0],
    });
  })
);

// HAPUS JENIS SAMPAH
router.delete(
  '/admin/jenis/:id',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const id = routeId(req);

    await transaction(async c => {
      const item = await c.query(
        `SELECT id
         FROM jenis_sampah
         WHERE id = $1
         FOR UPDATE`,
        [id]
      );

      if (!item.rowCount) {
        error(404, 'Jenis sampah tidak ditemukan.');
      }

      const usage = await c.query(
        `SELECT
          (
            EXISTS (
              SELECT 1
              FROM detail_setoran
              WHERE jenis_sampah_id = $1
            )
            OR
            EXISTS (
              SELECT 1
              FROM detail_penjualan
              WHERE jenis_sampah_id = $1
            )
          ) AS dipakai`,
        [id]
      );

      if (usage.rows[0].dipakai) {
        error(
          409,
          'Jenis sampah sudah pernah digunakan. Nonaktifkan saja, jangan dihapus.'
        );
      }

      await c.query(
        'DELETE FROM stok_sampah WHERE jenis_sampah_id = $1',
        [id]
      );

      await c.query(
        'DELETE FROM jenis_sampah WHERE id = $1',
        [id]
      );
    });

    res.json({
      success: true,
      data: { id, deleted: true },
    });
  })
);

// STOK SAMPAH
router.get(
  '/admin/stok',
  auth,
  allow('admin'),
  asyncHandler(async (_req, res) => {
    const q = await pool.query(
      `SELECT
        j.id,
        j.kode,
        j.nama,
        j.harga_per_kg,
        COALESCE(s.stok_kg, 0) AS stok_kg
       FROM jenis_sampah j
       LEFT JOIN stok_sampah s
       ON s.jenis_sampah_id = j.id
       ORDER BY j.nama`
    );

    res.json({
      success: true,
      data: q.rows.map(x => ({
        ...x,
        id: String(x.id),
        hargaPerKg: Number(x.harga_per_kg),
        stokKg: Number(x.stok_kg),
      })),
    });
  })
);

// PENJUALAN
router.post(
  '/admin/penjualan',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const s = z.object({
      pengepul: z.string().min(2),
      items: z.array(
        z.object({
          jenisId: z.coerce.number().int().positive(),
          beratKg: z.number().transform((n) => Math.round(n * 100) / 100).pipe(z.number().positive()),
          hargaJualPerKg: z.number().positive(),
        })
      ).min(1),
      catatan: z.string().optional(),
    }).parse(req.body);

    const result = await transaction(async c => {
      const total = s.items.reduce(
        (sum, x) =>
          sum + Math.round(x.beratKg * x.hargaJualPerKg),
        0
      );

      const sale = await c.query(
        `INSERT INTO penjualan
         (no_transaksi, admin_id, nama_pengepul,
          tanggal, total_nilai, catatan)
         VALUES ($1, $2, $3, now(), $4, $5)
         RETURNING *`,
        [
          null,
          req.user!.id,
          s.pengepul,
          total,
          s.catatan ?? null,
        ]
      );

      for (const item of s.items) {
        const stock = await c.query(
          `SELECT stok_kg
           FROM stok_sampah
           WHERE jenis_sampah_id = $1
           FOR UPDATE`,
          [item.jenisId]
        );

        if (
          !stock.rowCount ||
          Number(stock.rows[0].stok_kg) < item.beratKg
        ) {
          error(422, 'Stok sampah tidak mencukupi.');
        }

        await c.query(
          `INSERT INTO detail_penjualan
           (penjualan_id, jenis_sampah_id, berat_kg,
            harga_jual_per_kg, subtotal)
           VALUES ($1, $2, $3, $4, $5)`,
          [
            sale.rows[0].id,
            item.jenisId,
            item.beratKg,
            item.hargaJualPerKg,
            Math.round(
              item.beratKg * item.hargaJualPerKg
            ),
          ]
        );

        await c.query(
          `UPDATE stok_sampah
           SET stok_kg = stok_kg - $1
           WHERE jenis_sampah_id = $2`,
          [item.beratKg, item.jenisId]
        );
      }

      return setKode(c, 'penjualan', 'JUL', sale.rows[0].id);
    });

    res.status(201).json({
      success: true,
      data: result,
    });
  })
);

router.get(
  '/admin/penjualan',
  auth,
  allow('admin'),
  asyncHandler(async (_req, res) => {
    const q = await pool.query(
      `SELECT p.no_transaksi, p.tanggal, p.nama_pengepul, d.*, j.nama AS jenis_nama
       FROM detail_penjualan d
       JOIN penjualan p ON p.id = d.penjualan_id
       JOIN jenis_sampah j ON j.id = d.jenis_sampah_id
       ORDER BY p.tanggal DESC, d.id DESC`
    );
    res.json({ success: true, data: q.rows });
  })
);

export default router;
