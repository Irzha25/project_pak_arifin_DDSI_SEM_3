
import 'dotenv/config';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';

const [hpArg, namaArg, passwordArg] = process.argv.slice(2);

if (!hpArg || !namaArg || !passwordArg) {
  console.log('Format: npm run seed:admin -- NOMOR_HP "NAMA_ADMIN" "PASSWORD"');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const hp = hpArg.replace(/[^0-9+]/g, '').replace(/^\+62/, '0');

const main = async () => {
  try {
    const hash = await bcrypt.hash(passwordArg, 10);

    await pool.query(
      `INSERT INTO users (role, nama, no_hp, password_hash, status)
       VALUES ('admin', $1, $2, $3, 'aktif')
       ON CONFLICT (no_hp)
       DO UPDATE SET
         role = 'admin',
         nama = EXCLUDED.nama,
         password_hash = EXCLUDED.password_hash,
         status = 'aktif'`,
      [namaArg, hp, hash]
    );

    console.log('Admin berhasil dibuat/diperbarui:', hp);
  } finally {
    await pool.end();
  }
};

main().catch((error) => {
  console.error('Gagal membuat admin:', error.message);
  process.exit(1);
});
