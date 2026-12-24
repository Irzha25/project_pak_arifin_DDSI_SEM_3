import { hpSchema } from '../utils/helpers.js';
import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { JWT_SECRET } from '../config/env.js';
import { pool, transaction } from '../config/db.js';
import { asyncHandler, error, phone, passwordSchema } from '../utils/helpers.js';
import { cleanUser, currentUser } from '../utils/user.js';
import { auth } from '../middlewares/auth.js';

const router = Router();

router.post(
  '/auth/register',
  asyncHandler(async (req, res) => {
    const s = z.object({
      nama: z.string().min(2),
      hp: hpSchema,
      password: passwordSchema,
      alamat: z.string().min(5),
      rt: z.coerce.number().int().positive(),
      rw: z.coerce.number()
        .refine((n) => n === 7, 'Pendaftaran hanya untuk warga RW 07.')
        .optional(),
    }).parse(req.body);

    const hp = phone(s.hp);
    const passwordHash = await bcrypt.hash(s.password, 10);

    // Periksa apakah nomor HP sudah pernah digunakan.
    const exists = await pool.query(
      `SELECT id, role, status
       FROM users
       WHERE no_hp = $1`,
      [hp]
    );

    // Jika nomor HP sudah ada, hanya akun Warga Ditolak
    // yang boleh didaftarkan kembali.
    if (exists.rowCount) {
      const existingUser = exists.rows[0];

      if (
        existingUser.role !== 'warga' ||
        existingUser.status !== 'ditolak'
      ) {
        error(409, 'Nomor HP sudah terdaftar.');
      }

      // Perbarui akun lama, bukan membuat akun baru.
      const user = await transaction(async (c) => {
        const u = await c.query(
          `UPDATE users
           SET nama = $1,
               password_hash = $2,
               status = 'menunggu_verifikasi',
               alasan_penolakan = NULL
           WHERE id = $3
           RETURNING *`,
          [
            s.nama,
            passwordHash,
            existingUser.id,
          ]
        );

        const w = await c.query(
          `UPDATE warga
           SET alamat = $1,
               rt = $2,
               rw = '07'
           WHERE user_id = $3
           RETURNING *`,
          [
            s.alamat,
            s.rt,
            existingUser.id,
          ]
        );

        if (!w.rowCount) {
          error(
            500,
            'Data Warga untuk akun lama tidak ditemukan.'
          );
        }

        return {
          ...u.rows[0],
          ...w.rows[0],
        };
      });

      return res.status(200).json({
        success: true,
        data: cleanUser(user),
      });
    }

    // Nomor HP benar-benar baru: buat akun baru.
    const user = await transaction(async (c) => {
      const u = await c.query(
        `INSERT INTO users
         (no_hp, nama, password_hash, role, status)
         VALUES ($1, $2, $3, 'warga', 'menunggu_verifikasi')
         RETURNING *`,
        [
          hp,
          s.nama,
          passwordHash,
        ]
      );

      const w = await c.query(
        `INSERT INTO warga
         (user_id, alamat, rt, rw)
         VALUES ($1, $2, $3, '07')
         RETURNING *`,
        [
          u.rows[0].id,
          s.alamat,
          s.rt,
        ]
      );

      return {
        ...u.rows[0],
        ...w.rows[0],
      };
    });

    return res.status(201).json({
      success: true,
      data: cleanUser(user),
    });
  })
);

router.post(
  '/auth/login',
  asyncHandler(async (req, res) => {
    const s = z.object({
      no_hp: z.string(),
      password: z.string(),
    }).parse(req.body);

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
      LEFT JOIN warga w ON w.user_id = u.id
      WHERE u.no_hp = $1`,
      [phone(s.no_hp)]
    );

    const u = q.rows[0];

    if (
      !u ||
      !(await bcrypt.compare(s.password, u.password_hash))
    ) {
      error(401, 'Nomor HP atau password salah.');
    }

    if (u.status === 'nonaktif' && u.role !== 'warga') {
      error(403, 'Akun dinonaktifkan. Hubungi Admin.');
    }

    // Warga menunggu verifikasi atau ditolak tetap boleh login
    // agar dapat melihat status akun. Akun nonaktif tetap ditolak.

    const token = jwt.sign(
      {
        id: String(u.id),
        role: u.role,
      },
      JWT_SECRET,
      {
        expiresIn: (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'],
      }
    );

    res.json({
      success: true,
      data: {
        token,
        user: cleanUser(u),
      },
    });
  })
);

router.get(
  '/auth/me',
  auth,
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: cleanUser(await currentUser(req)),
    });
  })
);

// GANTI PASSWORD
router.patch(
  '/auth/change-password',
  auth,
  asyncHandler(async (req, res) => {
    const s = z.object({
      oldPw: z.string(),
      newPw: passwordSchema,
    }).parse(req.body);

    const u = await pool.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [req.user!.id]
    );

    if (
      !u.rowCount ||
      !(await bcrypt.compare(s.oldPw, u.rows[0].password_hash))
    ) {
      error(422, 'Password lama tidak sesuai.');
    }

    if (s.oldPw === s.newPw) {
      error(422, 'Password baru harus berbeda.');
    }

    await pool.query(
      `UPDATE users
       SET password_hash = $1,
           wajib_ganti_password = false
       WHERE id = $2`,
      [await bcrypt.hash(s.newPw, 10), req.user!.id]
    );

    res.json({ success: true });
  })
);

export default router;
