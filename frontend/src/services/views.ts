import type { Setoran, SetoranItem } from '@/data/types'

export interface SetoranItemView extends SetoranItem {
  jenisNama: string
  jenisKode: string
}
export interface SetoranView extends Omit<Setoran, 'items'> {
  items: SetoranItemView[]
  wargaNama: string
  wargaIdAnggota?: string
  wargaRt?: string
  wargaHp?: string
  petugasNama?: string
}

