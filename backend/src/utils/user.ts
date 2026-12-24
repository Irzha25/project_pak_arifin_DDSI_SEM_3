import { pool } from '../config/db.js';
import { error } from './helpers.js';
import { AuthRequest } from '../middlewares/auth.js';

export const cleanUser = (u: any) => ({
  id: String(u.id),
  nama: u.nama,
  hp: u.no_hp,
  role: u.role,
  status: u.status,
  mustChangePassword: u.wajib_ganti_password,
  createdAt: u.dibuat_pada,
  idAnggota: u.id_anggota ?? undefined,
  alamat: u.alamat ?? undefined,
  rt: u.rt == null ? undefined : String(u.rt).padStart(2, '0'),
  rw: u.rw ?? undefined,
  saldoTotal: Number(u.saldo ?? 0),
  saldoDitahan: Number(u.saldo_ditahan ?? 0),
  alasanTolak: u.alasan_penolakan ?? undefined,
});

export const currentUser = async (req: AuthRequest) => {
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
    WHERE u.id = $1`,
    [req.user!.id]
  );

  if (!q.rowCount) {
    error(401, 'Akun tidak ditemukan.');
  }

  return q.rows[0];
};
