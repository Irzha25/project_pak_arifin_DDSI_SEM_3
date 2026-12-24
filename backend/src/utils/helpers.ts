import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../middlewares/auth.js';

export const asyncHandler = (
  fn: (req: AuthRequest, res: Response) => Promise<unknown>
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req as AuthRequest, res)).catch(next);
  };
};

export const error = (status: number, message: string): never => {
  throw Object.assign(new Error(message), { status });
};

export const phone = (value: string) =>
  value.replace(/[^0-9]/g, '').replace(/^62/, '0');

export const routeId = (req: Request): string => String(req.params.id);

export const passwordSchema = z.string().min(8, 'Password minimal 8 karakter.');

export const hpSchema = z.string()
  .transform(phone)
  .pipe(z.string().regex(/^08\d{8,12}$/, 'Gunakan nomor HP Indonesia, contoh 081234567890.'));
