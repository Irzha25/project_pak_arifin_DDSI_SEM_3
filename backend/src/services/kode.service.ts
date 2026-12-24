import { PoolClient } from 'pg';

// Nomor transaksi berurutan sesuai skripsi: STR-0007, TRK-0002, JUL-0001.
export const setKode = async (
  c: PoolClient,
  tabel: 'setoran' | 'penarikan' | 'penjualan',
  prefix: 'STR' | 'TRK' | 'JUL',
  id: string
) => (await c.query(
  `UPDATE ${tabel}
   SET no_transaksi = $1 || lpad(id::text, greatest(4, length(id::text)), '0')
   WHERE id = $2
   RETURNING *`,
  [`${prefix}-`, id]
)).rows[0];
