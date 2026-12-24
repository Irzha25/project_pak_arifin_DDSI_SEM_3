import express from 'express';
import cors from 'cors';
import * as helmetModule from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { CORS_ORIGIN } from './config/env.js';
import { errorHandler, notFound } from './middlewares/error.js';
import adminInventoriRoutes from './routes/admin-inventori.routes.js';
import adminLaporanRoutes from './routes/admin-laporan.routes.js';
import adminPenarikanRoutes from './routes/admin-penarikan.routes.js';
import adminPetugasRoutes from './routes/admin-petugas.routes.js';
import adminSetoranRoutes from './routes/admin-setoran.routes.js';
import adminWargaRoutes from './routes/admin-warga.routes.js';
import authRoutes from './routes/auth.routes.js';
import petugasRoutes from './routes/petugas.routes.js';
import publicRoutes from './routes/public.routes.js';
import wargaRoutes from './routes/warga.routes.js';

const helmet = helmetModule.default as unknown as () => express.RequestHandler;
const app = express();
app.set('trust proxy', 1);

// Keamanan dan parsing
app.use(helmet());
app.use(cors({ origin: CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '2mb' }));

// Batas permintaan: umum, dan lebih ketat untuk percobaan login yang gagal
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, limit: 2000 }));
app.use('/api/v1/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { success: false, message: 'Terlalu banyak percobaan login. Coba lagi nanti.' },
}));

app.get('/api/v1/health', (_req, res) => {
  res.json({ success: true, message: 'SetorKu API berjalan.' });
});

// Modul
app.use('/api/v1', adminInventoriRoutes);
app.use('/api/v1', adminLaporanRoutes);
app.use('/api/v1', adminPenarikanRoutes);
app.use('/api/v1', adminPetugasRoutes);
app.use('/api/v1', adminSetoranRoutes);
app.use('/api/v1', adminWargaRoutes);
app.use('/api/v1', authRoutes);
app.use('/api/v1', petugasRoutes);
app.use('/api/v1', publicRoutes);
app.use('/api/v1', wargaRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
