import { PoolClient } from 'pg';
import { pool } from '../config/db.js';
import { error } from '../utils/helpers.js';

export const logStatus = async (
  c: PoolClient,
  setoranId: string,
  userId: string,
  nextStatus: string,
  alasan?: string
) => {
  const q = await c.query(
    'SELECT status FROM setoran WHERE id = $1 FOR UPDATE',
    [setoranId]
  );

  if (!q.rowCount) {
    error(404, 'Setoran tidak ditemukan.');
  }

  await c.query(
    `INSERT INTO log_status_setoran
    (setoran_id, oleh_user_id, status_lama, status_baru, alasan)
    VALUES ($1, $2, $3, $4, $5)`,
    [
      setoranId,
      userId,
      q.rows[0].status,
      nextStatus,
      alasan ?? null,
    ]
  );

  await c.query(
    `UPDATE setoran
    SET status = $1,
        alasan = $2,
        diubah_pada = now()
    WHERE id = $3`,
    [nextStatus, alasan ?? null, setoranId]
  );
};

export const getSetoran = async (id: string) => {
  const head = await pool.query(
    `SELECT
      s.*,
      w.id_anggota,
      w.rt AS warga_rt,
      u.nama AS warga_nama,
      u.no_hp AS warga_hp,
      p.nama AS petugas_nama
    FROM setoran s
    JOIN warga w ON w.id = s.warga_id
    JOIN users u ON u.id = w.user_id
    LEFT JOIN users p ON p.id = s.petugas_id
    WHERE s.id = $1`,
    [id]
  );

  if (!head.rowCount) return null;

  const items = await pool.query(
    `SELECT
      d.*,
      j.kode AS jenis_kode,
      j.nama AS jenis_nama
    FROM detail_setoran d
    JOIN jenis_sampah j ON j.id = d.jenis_sampah_id
    WHERE d.setoran_id = $1
    ORDER BY j.nama`,
    [id]
  );

  // Ambil seluruh riwayat perubahan status dari PostgreSQL.
  const logs = await pool.query(
    `SELECT
      l.id,
      l.oleh_user_id,
      COALESCE(u.nama, 'Pengguna tidak diketahui') AS oleh_nama,
      l.status_lama,
      l.status_baru,
      l.alasan,
      l.waktu
    FROM log_status_setoran l
    LEFT JOIN users u ON u.id = l.oleh_user_id
    WHERE l.setoran_id = $1
    ORDER BY l.waktu ASC, l.id ASC`,
    [id]
  );

  return {
    ...head.rows[0],
    items: items.rows,

    // Format disesuaikan dengan tipe LogStatus frontend.
    log: logs.rows.map((l) => ({
      at: l.waktu,
      byId: String(l.oleh_user_id),
      byNama: l.oleh_nama,
      from: l.status_lama ?? null,
      to: l.status_baru,
      alasan: l.alasan ?? undefined,
    })),
  };
};
