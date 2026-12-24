import { hpSchema } from '../utils/helpers.js';
import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { pool, transaction } from '../config/db.js';
import { asyncHandler, error, phone, routeId } from '../utils/helpers.js';
import { cleanUser } from '../utils/user.js';
import { auth, allow } from '../middlewares/auth.js';

const router = Router();

// TAMBAH PETUGAS
router.post(
  '/admin/petugas',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const s = z.object({
      nama: z.string().min(2),
      hp: hpSchema,
    }).parse(req.body);

    const hp = phone(s.hp);

    const exists = await pool.query(
      'SELECT id FROM users WHERE no_hp = $1',
      [hp]
    );

    if (exists.rowCount) {
      error(409, 'Nomor HP sudah digunakan.');
    }

    const temporary =
      `Sk${randomBytes(5).toString('hex')}!`;

    const q = await pool.query(
      `INSERT INTO users
       (no_hp, nama, password_hash, role, status, wajib_ganti_password)
       VALUES ($1, $2, $3, 'petugas', 'aktif', true)
       RETURNING *`,
      [hp, s.nama, await bcrypt.hash(temporary, 10)]
    );

    res.status(201).json({
      success: true,
      data: {
        petugas: cleanUser(q.rows[0]),
        passwordSementara: temporary,
      },
    });
  })
);

// DAFTAR PETUGAS
router.get(
  '/admin/petugas',
  auth,
  allow('admin'),
  asyncHandler(async (_req, res) => {
    const q = await pool.query(
      `SELECT
        u.*,
        (
          SELECT COUNT(*)::int
          FROM setoran s
          WHERE s.petugas_id = u.id
          AND s.status IN (
            'ditugaskan',
            'dalam_penjemputan',
            'perlu_perbaikan'
          )
        ) AS tugas_aktif
       FROM users u
       WHERE u.role = 'petugas'
       ORDER BY u.dibuat_pada DESC`
    );

    res.json({
      success: true,
      data: q.rows.map((u) => ({
        ...cleanUser(u),
        tugasAktif: Number(u.tugas_aktif),
      })),
    });
  })
);

// AKTIF / NONAKTIF PETUGAS
router.patch(
  '/admin/petugas/:id/status',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const aktif = z.boolean().parse(req.body.aktif);

    if (!aktif) {
      const q = await pool.query(
        `SELECT COUNT(*)::int AS n
         FROM setoran
         WHERE petugas_id = $1
         AND status IN (
           'ditugaskan',
           'dalam_penjemputan',
           'perlu_perbaikan'
         )`,
        [req.params.id]
      );

      if (Number(q.rows[0].n)) {
        error(409, 'Petugas masih memiliki tugas aktif.');
      }
    }

    const q = await pool.query(
      `UPDATE users
       SET status = $1
       WHERE id = $2 AND role = 'petugas'
       RETURNING id`,
      [aktif ? 'aktif' : 'nonaktif', req.params.id]
    );

    if (!q.rowCount) {
      error(404, 'Petugas tidak ditemukan.');
    }

    res.json({ success: true });
  })
);

// ALIHKAN SEMUA TUGAS PETUGAS
router.post(
  '/admin/petugas/:id/alihkan-tugas',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const dariId = routeId(req);

    const s = z.object({
      keId: z.string().regex(
        /^[0-9]+$/,
        'ID Petugas tujuan tidak valid.'
      ),
    }).parse(req.body);

    if (dariId === s.keId) {
      error(
        422,
        'Petugas tujuan harus berbeda dari Petugas asal.'
      );
    }

    const jumlahDialihkan = await transaction(async (c) => {
      // Kunci kedua akun agar status Petugas tujuan
      // tidak berubah di tengah proses pengalihan.
      const users = await c.query(
        `SELECT id, status
         FROM users
         WHERE id IN ($1, $2)
           AND role = 'petugas'
         ORDER BY id
         FOR UPDATE`,
        [dariId, s.keId]
      );

      const petugasAsal = users.rows.find(
        (u) => String(u.id) === dariId
      );

      const petugasTujuan = users.rows.find(
        (u) => String(u.id) === s.keId
      );

      if (!petugasAsal) {
        error(404, 'Petugas asal tidak ditemukan.');
      }

      if (!petugasTujuan) {
        error(404, 'Petugas tujuan tidak ditemukan.');
      }

      if (petugasTujuan.status !== 'aktif') {
        error(
          422,
          'Pilih Petugas tujuan yang masih aktif.'
        );
      }

      // Alihkan seluruh tugas yang masih aktif.
      // Status setoran tetap sama.
      const q = await c.query(
        `UPDATE setoran
         SET petugas_id = $1,
             diubah_pada = now()
         WHERE petugas_id = $2
           AND status IN (
             'ditugaskan',
             'dalam_penjemputan',
             'perlu_perbaikan'
           )
         RETURNING id`,
        [s.keId, dariId]
      );

      return q.rowCount ?? 0;
    });

    res.json({
      success: true,
      data: {
        dialihkan: jumlahDialihkan,
      },
    });
  })
);

// RESET PASSWORD
router.post(
  '/admin/users/:id/reset-password',
  auth,
  allow('admin'),
  asyncHandler(async (req, res) => {
    const temporary =
      `Sk${randomBytes(5).toString('hex')}!`;

    const q = await pool.query(
      `UPDATE users
       SET password_hash = $1,
           wajib_ganti_password = true
       WHERE id = $2
       AND role IN ('warga', 'petugas')
       RETURNING id`,
      [await bcrypt.hash(temporary, 10), req.params.id]
    );

    if (!q.rowCount) {
      error(404, 'Akun tidak ditemukan.');
    }

    res.json({
      success: true,
      data: { passwordSementara: temporary },
    });
  })
);

export default router;
