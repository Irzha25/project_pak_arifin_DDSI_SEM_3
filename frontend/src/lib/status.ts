import type { AkunStatus, PenarikanStatus, SetoranStatus } from '@/data/types'

export type Tone = 'info' | 'success' | 'warning' | 'danger' | 'violet' | 'teal' | 'orange' | 'neutral'

export const SETORAN_STATUS: Record<SetoranStatus, { label: string; tone: Tone; hint: string }> = {
  diajukan: { label: 'Diajukan', tone: 'warning', hint: 'Menunggu Admin menugaskan petugas.' },
  ditugaskan: { label: 'Ditugaskan', tone: 'info', hint: 'Petugas sudah ditunjuk dan akan menjemput sesuai jadwal.' },
  dalam_penjemputan: { label: 'Dalam Penjemputan', tone: 'teal', hint: 'Petugas sedang menuju lokasi.' },
  gagal_dijemput: { label: 'Gagal Dijemput', tone: 'danger', hint: 'Penjemputan belum berhasil. Admin akan menjadwalkan ulang atau membatalkan.' },
  menunggu_verifikasi: { label: 'Menunggu Verifikasi', tone: 'violet', hint: 'Hasil timbangan sedang diperiksa Admin. Saldo belum bertambah.' },
  perlu_perbaikan: { label: 'Perlu Perbaikan', tone: 'orange', hint: 'Admin mengembalikan hasil timbangan ke Petugas untuk diperbaiki.' },
  selesai: { label: 'Selesai', tone: 'success', hint: 'Disetujui. Saldo sudah bertambah.' },
  dibatalkan: { label: 'Dibatalkan', tone: 'neutral', hint: 'Setoran dibatalkan.' },
  ditolak: { label: 'Ditolak', tone: 'danger', hint: 'Pengajuan ditolak Admin.' },
}

export const AKUN_STATUS: Record<AkunStatus, { label: string; tone: Tone }> = {
  menunggu_verifikasi: { label: 'Menunggu Verifikasi', tone: 'warning' },
  aktif: { label: 'Aktif', tone: 'success' },
  ditolak: { label: 'Ditolak', tone: 'danger' },
  nonaktif: { label: 'Nonaktif', tone: 'neutral' },
}

export const PENARIKAN_STATUS: Record<PenarikanStatus, { label: string; tone: Tone }> = {
  diajukan: { label: 'Diajukan', tone: 'warning' },
  disetujui: { label: 'Disetujui', tone: 'success' },
  ditolak: { label: 'Ditolak', tone: 'danger' },
}

export const ROLE_LABEL = { warga: 'Warga', petugas: 'Petugas', admin: 'Admin' } as const
export const ROLE_HOME = { warga: '/warga', petugas: '/petugas', admin: '/admin' } as const
