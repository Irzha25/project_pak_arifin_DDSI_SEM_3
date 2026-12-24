import type { Mutasi, SessionUser } from '@/data/types'
import { api } from './api'
import { penarikan, setoran } from './map'
export interface SetoranInput {
  items: { jenisId: string; perkiraanKg: number }[]
  alamat: string
  jadwal: string // ISO
}

const list = async () => (await api<any[]>('/warga/setoran')).map(setoran)
export const wargaService = {
  async dashboard() {
    const d = await api<{ user: SessionUser; terbaru: any[]; aktifCount: number; adaPenarikanDiajukan: boolean }>('/warga/dashboard')
    return { ...d, terbaru: d.terbaru.map(setoran) }
  },
  listSetoran: list,
  async getSetoran(id: string) {
    const x = (await list()).find((s) => s.id === id)
    if (!x) throw new Error('Setoran tidak ditemukan.')
    return x
  },
  createSetoran: async (i: SetoranInput) => setoran(await api('/warga/setoran', 'POST', { tipe: 'jemput', alamatJemput: i.alamat, jadwalJemput: i.jadwal, items: i.items.map((x) => ({ jenisId: x.jenisId, beratPerkiraan: x.perkiraanKg })) })),
  cancelSetoran: async (id: string) => { await api(`/warga/setoran/${id}/batalkan`, 'PATCH') },
  listPenarikan: async () => (await api<any[]>('/warga/penarikan')).map(penarikan),
  createPenarikan: async (jumlah: number) => penarikan(await api('/warga/penarikan', 'POST', { jumlah })),
  listMutasi: async (): Promise<Mutasi[]> => (await api<any[]>('/warga/mutasi')).map((m) => ({
    id: String(m.id), wargaId: String(m.warga_id), at: m.waktu, jenis: m.jenis, refId: String(m.setoran_id ?? m.penarikan_id), refKode: m.ref_kode,
    jumlah: Number(m.jumlah), saldoSetelah: Number(m.saldo_sesudah), keterangan: m.jenis === 'setoran' ? `Setoran ${m.ref_kode} disetujui` : `Penarikan ${m.ref_kode} dibayar`,
  })),
}
