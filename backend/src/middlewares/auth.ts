import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { JWT_SECRET } from '../config/env.js';
import { pool } from '../config/db.js';

export type Role = 'admin' | 'petugas' | 'warga';

export type AuthRequest = Request & {
  user?: {
    id: string;
    role: Role;
  };
};

export const auth = (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');

  if (!token) {
    return next(
      Object.assign(new Error('Token tidak ditemukan.'), {
        status: 401,
      })
    );
  }

  try {
    (req as AuthRequest).user = jwt.verify(
      token,
      JWT_SECRET
    ) as AuthRequest['user'];

    // BR-05: akun nonaktif langsung kehilangan akses.
    pool.query('SELECT role, status, wajib_ganti_password FROM users WHERE id = $1', [(req as AuthRequest).user!.id])
      .then((q) => next(!q.rowCount || (q.rows[0].status === 'nonaktif' && q.rows[0].role !== 'warga')
        ? Object.assign(new Error('Akun tidak aktif.'), { status: 401 })
        : q.rows[0].wajib_ganti_password && !req.path.includes('/auth/')
          ? Object.assign(new Error('Ganti password sementara terlebih dahulu.'), { status: 403 })
          : undefined))
      .catch(next);
  } catch {
    next(
      Object.assign(
        new Error('Token tidak valid atau kedaluwarsa.'),
        { status: 401 }
      )
    );
  }
};

export const allow = (...roles: Role[]) => {
  return (
    req: AuthRequest,
    _res: Response,
    next: NextFunction
  ) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        Object.assign(new Error('Akses tidak diizinkan.'), {
          status: 403,
        })
      );
    }

    next();
  };
};
