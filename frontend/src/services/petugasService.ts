import { api } from './api'
import { setoran } from './map'
export interface TimbangRow {
  jenisId: string
  beratKg: number
}

const list = async (p: string) => (await api<any[]>(p)).map(setoran)
export const petugasService = {
  tugasSaya: () => list('/petugas/tugas'),
  getTugas: async (id: string) => setoran(await api(`/petugas/tugas/${id}`)),
  berangkat: (id: string) => api(`/petugas/tugas/${id}/berangkat`, 'PATCH'),
  gagalDijemput: (id: string, alasan: string) => api(`/petugas/tugas/${id}/gagal`, 'PATCH', { alasan }),
  kirimTimbangan: async (id: string, items: TimbangRow[]) => setoran(await api(`/petugas/tugas/${id}/timbangan`, 'POST', { items: items.filter((r) => r.beratKg > 0) })),
  cariWarga: (idAnggota: string) => api<{ id: string; nama: string; idAnggota: string; rt: string; status: 'aktif' | 'menunggu_verifikasi' | 'ditolak' | 'nonaktif' } | null>(`/petugas/warga/${encodeURIComponent(idAnggota.trim())}`),
  antarSendiri: async (wargaId: string, items: TimbangRow[]) => setoran(await api('/petugas/antar-sendiri', 'POST', { wargaId, items: items.filter((r) => r.beratKg > 0) })),
  antarSendiriTerakhir: () => list('/petugas/antar-sendiri/terakhir'),
}
