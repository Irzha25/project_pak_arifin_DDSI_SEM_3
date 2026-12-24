-- Jalankan SEKALI pada database setorku yang sudah berisi 8 tabel.
-- Script ini menambahkan tiga entitas yang belum ada tanpa menghapus data.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS warga (
 id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
 id_anggota VARCHAR(30) UNIQUE,
 alamat TEXT,
 rt VARCHAR(5),
 rw VARCHAR(5) NOT NULL DEFAULT '07',
 saldo_total BIGINT NOT NULL DEFAULT 0 CHECK (saldo_total >= 0),
 saldo_ditahan BIGINT NOT NULL DEFAULT 0 CHECK (saldo_ditahan >= 0),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO warga (id, id_anggota, alamat, rt, rw, saldo_total, saldo_ditahan)
SELECT id, id_anggota, alamat, rt, COALESCE(rw, '07'), saldo_total, saldo_ditahan
FROM users WHERE role = 'warga'
ON CONFLICT (id) DO UPDATE SET
 id_anggota=EXCLUDED.id_anggota, alamat=EXCLUDED.alamat, rt=EXCLUDED.rt,
 rw=EXCLUDED.rw, saldo_total=EXCLUDED.saldo_total, saldo_ditahan=EXCLUDED.saldo_ditahan;

CREATE TABLE IF NOT EXISTS stok_sampah (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 jenis_id UUID NOT NULL UNIQUE REFERENCES waste_types(id),
 berat_kg NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (berat_kg >= 0),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO stok_sampah (jenis_id, berat_kg)
SELECT id, 0 FROM waste_types ON CONFLICT (jenis_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS detail_penjualan (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 penjualan_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
 jenis_id UUID NOT NULL REFERENCES waste_types(id),
 berat_kg NUMERIC(12,2) NOT NULL CHECK (berat_kg > 0),
 harga_jual_per_kg BIGINT NOT NULL CHECK (harga_jual_per_kg > 0),
 subtotal BIGINT NOT NULL CHECK (subtotal >= 0),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_warga_id_anggota ON warga(id_anggota);
CREATE INDEX IF NOT EXISTS idx_stok_sampah_jenis ON stok_sampah(jenis_id);
CREATE INDEX IF NOT EXISTS idx_detail_penjualan_header ON detail_penjualan(penjualan_id);
