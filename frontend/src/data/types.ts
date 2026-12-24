export type Role = 'warga' | 'petugas' | 'admin'
export type AkunStatus = 'menunggu_verifikasi' | 'aktif' | 'ditolak' | 'nonaktif'
export type SetoranStatus =
  | 'diajukan'
  | 'ditugaskan'
  | 'dalam_penjemputan'
  | 'gagal_dijemput'
  | 'menunggu_verifikasi'
  | 'perlu_perbaikan'
  | 'selesai'
  | 'dibatalkan'
  | 'ditolak'
export type PenarikanStatus = 'diajukan' | 'disetujui' | 'ditolak'

export interface User {
  id: string
  role: Role
  nama: string
  hp: string
  password: string
  status: AkunStatus
  mustChangePassword: boolean
  createdAt: string
  // khusus warga
  idAnggota?: string
  alamat?: string
  rt?: string
  rw?: string
  saldoTotal: number
  saldoDitahan: number
  alasanTolak?: string
}

/** Bagian User yang aman dikirim ke UI (tanpa password) */
export type SessionUser = Omit<User, 'password'>

export interface JenisSampah {
  id: string
  kode: string
  nama: string
  hargaPerKg: number
  aktif: boolean
  dipakai: boolean
  ikon: 'kardus' | 'kertas' | 'botol' | 'kaleng' | 'besi' | 'kaca' | 'gelas' | 'kresek'
}

export interface SetoranItem {
  jenisId: string
  perkiraanKg?: number
  beratKg?: number
  hargaPerKg?: number
  subtotal?: number
}

export interface LogStatus {
  at: string
  byId: string
  byNama: string
  from: SetoranStatus | null
  to: SetoranStatus
  alasan?: string
}

export interface Setoran {
  id: string
  kode: string
  wargaId: string
  tipe: 'jemput' | 'antar'
  status: SetoranStatus
  alamat: string
  jadwal?: string
  petugasId?: string
  items: SetoranItem[]
  totalKg?: number
  totalNilai?: number
  alasan?: string // alasan terakhir (tolak, gagal, kembalikan, batal)
  createdAt: string
  updatedAt: string
  log: LogStatus[]
}

export interface Penarikan {
  id: string
  kode: string
  wargaId: string
  jumlah: number
  status: PenarikanStatus
  metode?: 'tunai' | 'transfer'
  bukti?: string
  alasan?: string
  createdAt: string
  diprosesAt?: string
}

export interface Mutasi {
  id: string
  wargaId: string
  at: string
  jenis: 'setoran' | 'penarikan'
  refId: string
  refKode: string
  jumlah: number // + masuk, - keluar
  saldoSetelah: number
  keterangan: string
}

export interface Penjualan {
  id: string
  kode: string
  at: string
  pengepul: string
  jenisId: string
  beratKg: number
  hargaJualPerKg: number
  total: number
  catatan?: string
}

