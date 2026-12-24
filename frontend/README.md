# SetorKu

1. PostgreSQL: buat database, jalankan `backend/database/schema.sql`.
2. Backend: isi `backend/.env`, lalu `npm install`, `npm run seed:admin -- 081234567890 "Admin" "PasswordKuat123"`, `npm run build`, `npm start` (port 5001).
3. Frontend: `npm install`, `npm run dev` (http://localhost:5173, `/api` diteruskan ke port 5001).
