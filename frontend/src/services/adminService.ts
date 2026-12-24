import type { JenisSampah, SessionUser } from '@/data/types'
import { api } from './api'
import * as map from './map'
export interface Counts {
  wargaMenunggu: number
  pengajuanBaru: number
  perluTindakan: number // diajukan + gagal dijemput
  setoranMenunggu: number
  penarikanDiajukan: number
}

const A = '/admin'
const listSetoran = async () => (await api<any[]>(A + '/setoran')).map(map.setoran)
const listPenarikan = async () => (await api<any[]>(A + '/penarikan')).map(map.penarikan)
const listWarga = async () => (await api<SessionUser[]>(A + '/warga'))
const listPetugas = () => api<(SessionUser & { tugasAktif: number })[]>(A + '/petugas')
const reset = async (id: string) => (await api<{ passwordSementara: string }>(`${A}/users/${id}/reset-password`, 'POST')).passwordSementara
const st = (id: string, aksi: string, body: unknown) => api(`${A}/setoran/${id}/${aksi}`, 'PATCH', body)
const sum = <T,>(a: T[], f: (x: T) => number) => Math.round(a.reduce((t, x) => t + f(x), 0) * 100) / 100
const stokRaw = async () => (await api<any[]>(A + '/stok')).map((x) => ({ jenis: map.jenis(x), kg: Number(x.stok_kg) }))

export const adminService = {
  counts: () => api<Counts>(A + '/counts'),
  async dashboard() {
    const [counts, d] = await Promise.all([adminService.counts(), api<{ antrean: any[]; perJenis: { nama: string; kg: number }[] }>(A + '/dashboard')])
    return { counts, antrean: d.antrean.map(map.setoran), perJenis: d.perJenis }
  },
  listWarga,
  verifikasiWarga: async (id: string, setuju: boolean, alasan?: string) => {
    await api(`${A}/warga/${id}/verifikasi`, 'PATCH', { setuju, alasan })
    return (await listWarga()).find((w) => w.id === id)!
  },
  setStatusWarga: async (id: string, aktif: boolean) => { await api(`${A}/warga/${id}/status`, 'PATCH', { aktif }) },
  resetPasswordWarga: reset,
  resetPasswordPetugas: reset,
  listPetugas,
  buatPetugas: (nama: string, hp: string) => api<{ petugas: SessionUser; passwordSementara: string }>(A + '/petugas', 'POST', { nama, hp }),
  setStatusPetugas: async (id: string, aktif: boolean) => { await api(`${A}/petugas/${id}/status`, 'PATCH', { aktif }) },
  alihkanTugas: async (dari: string, keId: string) => (await api<{ dialihkan: number }>(`${A}/petugas/${dari}/alihkan-tugas`, 'POST', { keId })).dialihkan,
  listJenis: async () => (await api<any[]>(A + '/jenis')).map(map.jenis),
  simpanJenis: async (i: { id?: string; kode: string; nama: string; hargaPerKg: number; ikon?: JenisSampah['ikon'] }) => { await api(A + '/jenis' + (i.id ? '/' + i.id : ''), i.id ? 'PUT' : 'POST', i) },
  async toggleJenis(id: string) {
    const j = (await adminService.listJenis()).find((x) => x.id === id)
    await api(`${A}/jenis/${id}/toggle`, 'PATCH', { aktif: !j?.aktif })
  },
  hapusJenis: async (id: string) => { await api(`${A}/jenis/${id}`, 'DELETE') },
  listSetoran,
  petugasAktif: async () => (await listPetugas()).filter((p) => p.status === 'aktif').map((p) => ({ id: p.id, nama: p.nama })),
  tugaskan: async (id: string, petugasId: string) => { await st(id, 'tugaskan', { petugasId }) },
  tolakPengajuan: async (id: string, alasan: string) => { await st(id, 'tolak', { alasan }) },
  jadwalkanUlang: async (id: string, jadwal: string, petugasId: string) => { await st(id, 'jadwalkan-ulang', { jadwalJemput: new Date(jadwal).toISOString(), petugasId }) },
  batalkanGagal: async (id: string, alasan: string) => { await st(id, 'batalkan', { alasan }) },
  setujuiSetoran: async (id: string) => { await st(id, 'verifikasi', { setuju: true }) },
  kembalikanSetoran: async (id: string, alasan: string) => { await st(id, 'verifikasi', { setuju: false, alasan }) },
  listPenarikan,
  bayarPenarikan: async (id: string, metode: 'tunai' | 'transfer', bukti: string) => { await api(`${A}/penarikan/${id}/proses`, 'PATCH', { aksi: 'bayar', metode, bukti }) },
  tolakPenarikan: async (id: string, alasan: string) => { await api(`${A}/penarikan/${id}/proses`, 'PATCH', { aksi: 'tolak', alasan }) },
  async stok() {
    const [stok, jual] = await Promise.all([stokRaw(), api<any[]>(A + '/penjualan')])
    return { stok, penjualan: jual.map((p) => ({ id: String(p.id), kode: p.no_transaksi, at: p.tanggal, pengepul: p.nama_pengepul, jenisId: String(p.jenis_sampah_id), jenisNama: p.jenis_nama as string, beratKg: Number(p.berat_kg), hargaJualPerKg: Number(p.harga_jual_per_kg), total: Number(p.subtotal) })) }
  },
  catatPenjualan: ({ pengepul, ...item }: { pengepul: string; jenisId: string; beratKg: number; hargaJualPerKg: number }) => api(A + '/penjualan', 'POST', { pengepul, items: [item] }),
  laporan: (dari: string, sampai: string) => api<{
    perStatus: [string, number][]; perJenis: { nama: string; kg: number; nilai: number; stok: number }[]
    totalKg: number; totalNilai: number; jumlahSetoran: number; saldoWarga: number; saldoDitahan: number
    penarikanDibayar: number; penjualan: number
    baris: { kode: string; tanggal: string; warga: string; tipe: 'jemput' | 'antar'; kg: number; nilai: number }[]
  }>(`${A}/laporan?dari=${dari}&sampai=${sampai}`),
}
