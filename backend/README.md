# SetorKu Backend

Express + TypeScript + PostgreSQL, REST API di `/api/v1`.

## Struktur
| Folder / file | Isi |
|---|---|
| `src/server.ts` | Menyalakan server |
| `src/app.ts` | Memasang keamanan, rate limit, route, penanganan error |
| `src/config/` | Variabel `.env`, koneksi database, transaksi |
| `src/middlewares/` | Cek token dan peran, penanganan error |
| `src/routes/` | Endpoint per modul (validasi, aturan bisnis, query) |
| `src/services/` | Logika setoran yang dipakai bersama |
| `src/utils/` | Fungsi bantu |
| `database/schema.sql` | Struktur tabel |

## Alur satu permintaan (untuk presentasi)
1. Frontend mengirim permintaan beserta token.
2. `auth` memeriksa token dan status akun, lalu `allow` memeriksa peran.
3. Route memvalidasi input dengan Zod dan memeriksa aturan bisnis.
4. Perubahan saldo dan stok dijalankan dalam satu transaksi: berhasil semua atau batal semua.
5. Hasil dikirim sebagai `{ success, data }`, atau `{ success: false, message }` jika gagal.

## Keamanan
Password disimpan sebagai hash bcrypt, akses dibatasi JWT dan peran, query memakai parameter (mencegah SQL injection), login gagal dibatasi.

## Menjalankan
Salin `.env.example` ke `.env`, jalankan `database/schema.sql`, lalu:

```bash
npm install
npm run seed:admin -- 081234567890 "Admin" "PasswordKuat123"
npm run build && npm start
```
