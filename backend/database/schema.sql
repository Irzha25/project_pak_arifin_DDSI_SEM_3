-- DATABASE SETORKU
-- Struktur mengikuti skripsi mini

CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    no_hp VARCHAR(15) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    role VARCHAR(10) CHECK (role IN ('admin', 'petugas', 'warga')),
    status VARCHAR(20) DEFAULT 'aktif'
        CHECK (status IN ('menunggu_verifikasi', 'aktif', 'ditolak', 'nonaktif')),
    wajib_ganti_password BOOLEAN DEFAULT FALSE,
    alasan_penolakan TEXT,
    dibuat_pada TIMESTAMPTZ DEFAULT now(),

    CHECK (
        role = 'warga'
        OR status IN ('aktif', 'nonaktif')
    )
);

CREATE TABLE warga (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT UNIQUE REFERENCES users(id),
    id_anggota VARCHAR(12) UNIQUE,
    alamat TEXT NOT NULL,
    rt SMALLINT CHECK (rt > 0),
    rw SMALLINT DEFAULT 7 CHECK (rw = 7),
    saldo NUMERIC(14,0) DEFAULT 0 CHECK (saldo >= 0),
    saldo_ditahan NUMERIC(14,0) DEFAULT 0 CHECK (saldo_ditahan >= 0),
    diverifikasi_oleh BIGINT REFERENCES users(id),
    diverifikasi_pada TIMESTAMPTZ,

    CHECK (saldo_ditahan <= saldo)
);

CREATE TABLE jenis_sampah (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    kode VARCHAR(10) UNIQUE,
    nama VARCHAR(60),
    harga_per_kg NUMERIC(12,0) CHECK (harga_per_kg > 0),
    aktif BOOLEAN DEFAULT TRUE
);

CREATE TABLE stok_sampah (
    jenis_sampah_id BIGINT PRIMARY KEY REFERENCES jenis_sampah(id),
    stok_kg NUMERIC(12,2) DEFAULT 0 CHECK (stok_kg >= 0)
);

CREATE TABLE setoran (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    no_transaksi VARCHAR(12) UNIQUE,
    warga_id BIGINT REFERENCES warga(id),
    petugas_id BIGINT REFERENCES users(id),
    tipe VARCHAR(15) CHECK (tipe IN ('jemput', 'antar_sendiri')),
    status VARCHAR(25) CHECK (
        status IN (
            'diajukan',
            'ditugaskan',
            'dalam_penjemputan',
            'gagal_dijemput',
            'menunggu_verifikasi',
            'perlu_perbaikan',
            'selesai',
            'dibatalkan',
            'ditolak'
        )
    ),
    alamat_jemput TEXT,
    jadwal_jemput TIMESTAMPTZ,
    total_berat NUMERIC(10,2) DEFAULT 0,
    total_nilai NUMERIC(14,0) DEFAULT 0,
    alasan TEXT,
    diverifikasi_oleh BIGINT REFERENCES users(id),
    diverifikasi_pada TIMESTAMPTZ,
    dibuat_pada TIMESTAMPTZ DEFAULT now(),
    diubah_pada TIMESTAMPTZ DEFAULT now(),

    CHECK (
        tipe <> 'jemput'
        OR (alamat_jemput IS NOT NULL AND jadwal_jemput IS NOT NULL)
    )
);

CREATE TABLE detail_setoran (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    setoran_id BIGINT REFERENCES setoran(id),
    jenis_sampah_id BIGINT REFERENCES jenis_sampah(id),
    berat_perkiraan NUMERIC(10,2),
    berat_asli NUMERIC(10,2),
    harga_per_kg NUMERIC(12,0),
    subtotal NUMERIC(14,0),
    UNIQUE (setoran_id, jenis_sampah_id),

    CHECK (
        (berat_asli IS NULL AND harga_per_kg IS NULL AND subtotal IS NULL)
        OR
        (berat_asli IS NOT NULL AND harga_per_kg IS NOT NULL AND subtotal IS NOT NULL)
    )
);

CREATE TABLE log_status_setoran (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    setoran_id BIGINT REFERENCES setoran(id),
    oleh_user_id BIGINT REFERENCES users(id),
    status_lama VARCHAR(25),
    status_baru VARCHAR(25),
    alasan TEXT,
    waktu TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE penarikan (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    no_transaksi VARCHAR(12) UNIQUE,
    warga_id BIGINT REFERENCES warga(id),
    jumlah NUMERIC(14,0) CHECK (jumlah >= 10000),
    status VARCHAR(10) DEFAULT 'diajukan'
        CHECK (status IN ('diajukan', 'disetujui', 'ditolak')),
    diproses_oleh BIGINT REFERENCES users(id),
    metode_bayar VARCHAR(10) CHECK (metode_bayar IN ('tunai', 'transfer')),
    bukti_bayar TEXT,
    alasan TEXT,
    diajukan_pada TIMESTAMPTZ DEFAULT now(),
    diproses_pada TIMESTAMPTZ
);

CREATE UNIQUE INDEX uq_penarikan_diajukan
ON penarikan(warga_id)
WHERE status = 'diajukan';

CREATE TABLE mutasi_saldo (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    warga_id BIGINT REFERENCES warga(id),
    jenis VARCHAR(10) CHECK (jenis IN ('setoran', 'penarikan')),
    setoran_id BIGINT UNIQUE REFERENCES setoran(id),
    penarikan_id BIGINT UNIQUE REFERENCES penarikan(id),
    jumlah NUMERIC(14,0),
    saldo_sesudah NUMERIC(14,0) CHECK (saldo_sesudah >= 0),
    waktu TIMESTAMPTZ DEFAULT now(),

    CHECK (
        (jenis = 'setoran'
            AND setoran_id IS NOT NULL
            AND penarikan_id IS NULL
            AND jumlah > 0)
        OR
        (jenis = 'penarikan'
            AND penarikan_id IS NOT NULL
            AND setoran_id IS NULL
            AND jumlah < 0)
    )
);

CREATE TABLE penjualan (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    no_transaksi VARCHAR(12) UNIQUE,
    admin_id BIGINT REFERENCES users(id),
    nama_pengepul VARCHAR(100),
    tanggal TIMESTAMPTZ DEFAULT now(),
    total_nilai NUMERIC(14,0) CHECK (total_nilai >= 0),
    catatan TEXT
);

CREATE TABLE detail_penjualan (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    penjualan_id BIGINT REFERENCES penjualan(id),
    jenis_sampah_id BIGINT REFERENCES jenis_sampah(id),
    berat_kg NUMERIC(10,2) CHECK (berat_kg > 0),
    harga_jual_per_kg NUMERIC(12,0) CHECK (harga_jual_per_kg > 0),
    subtotal NUMERIC(14,0) CHECK (subtotal >= 0)
);