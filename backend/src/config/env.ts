import 'dotenv/config';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET wajib diisi di file .env');
}

export const PORT = Number(process.env.PORT || 5001);
export const JWT_SECRET: string = process.env.JWT_SECRET;
export const CORS_ORIGIN = process.env.CORS_ORIGIN?.split(',') || 'http://localhost:5173';
