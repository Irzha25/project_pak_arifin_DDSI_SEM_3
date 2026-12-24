import type { JenisSampah, Penarikan } from '@/data/types'
import type { SetoranView } from './views'
const s = (v: any) => (v == null ? undefined : String(v))
const n = (v: any) => (v == null ? undefined : Number(v))
const IKON = ['kardus', 'kertas', 'botol', 'kaleng', 'besi', 'kaca', 'gelas', 'kresek'] as const
export const jenis = (x: any): JenisSampah => ({ id: String(x.id), kode: x.kode, nama: x.nama, hargaPerKg: Number(x.harga_per_kg), aktif: x.aktif ?? true, dipakai: !!x.dipakai, ikon: IKON.find((i) => x.nama.toLowerCase().includes(i)) ?? 'kardus' })
export const setoran = (x: any): SetoranView => ({
  id: String(x.id), kode: x.no_transaksi, wargaId: String(x.warga_id), tipe: x.tipe === 'jemput' ? 'jemput' : 'antar', status: x.status,
  alamat: x.alamat_jemput ?? '', jadwal: x.jadwal_jemput ?? undefined, petugasId: s(x.petugas_id), totalKg: n(x.total_berat), totalNilai: n(x.total_nilai),
  alasan: x.alasan ?? undefined, createdAt: x.dibuat_pada, updatedAt: x.diubah_pada, log: x.log ?? [],
  wargaNama: x.warga_nama, wargaRt: x.warga_rt == null ? undefined : String(x.warga_rt).padStart(2, '0'), wargaIdAnggota: x.id_anggota ?? undefined, wargaHp: x.warga_hp, petugasNama: x.petugas_nama ?? undefined,
  items: (x.items ?? []).map((i: any) => ({ jenisId: String(i.jenis_sampah_id), jenisNama: i.jenis_nama, jenisKode: i.jenis_kode, perkiraanKg: n(i.berat_perkiraan), beratKg: n(i.berat_asli), hargaPerKg: n(i.harga_per_kg), subtotal: n(i.subtotal) })),
})
export const penarikan = (p: any) => ({
  id: String(p.id), kode: p.no_transaksi, wargaId: String(p.warga_id), jumlah: Number(p.jumlah), status: p.status as Penarikan['status'],
  metode: p.metode_bayar ?? undefined, bukti: p.bukti_bayar ?? undefined, alasan: p.alasan ?? undefined, createdAt: p.diajukan_pada, diprosesAt: p.diproses_pada ?? undefined,
  wargaNama: p.warga_nama as string, idAnggota: p.id_anggota as string | undefined, saldoTotal: Number(p.saldo ?? 0),
})
