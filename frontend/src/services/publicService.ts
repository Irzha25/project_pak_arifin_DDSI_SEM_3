import { api } from './api'
import { jenis } from './map'
export const publicService = {
  harga: async () => (await api<any[]>('/public/harga')).map(jenis),
  stats: () => api<{ totalKg: number; nasabah: number; saldoDibayarkan: number; perBulan: { bulan: string; kg: number }[] }>('/public/stats'),
}
