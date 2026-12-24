import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';

export const notFound = (_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan.' });
};

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof z.ZodError) {
    return res.status(422).json({ success: false, message: err.issues[0]?.message || 'Data tidak valid.' });
  }
  if (err.code === '23505') {
    return res.status(409).json({ success: false, message: 'Data yang sama sudah ada.' });
  }
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  // Detail error server tidak dibocorkan ke pengguna.
  res.status(status).json({ success: false, message: status >= 500 ? 'Terjadi kesalahan server.' : err.message });
};
