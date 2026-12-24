import {
  Banknote, Boxes, ClipboardCheck, ClipboardList, FileBarChart, History, Inbox, KeyRound, LayoutDashboard, PackagePlus, Scale, Tags, Truck, UserCheck, Users, Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Role } from '@/data/types'

export interface MenuItem {
  id: string
  label: string
  to: string
  icon: LucideIcon
  end?: boolean
  /** tampil di bottom-nav mobile */
  primary?: boolean
}

const pw: MenuItem = { id: 'pw', label: 'Ganti Password', to: '/ganti-password', icon: KeyRound }

export const MENUS: Record<Role, MenuItem[]> = {
  warga: [
    { id: 'warga-dash', label: 'Dashboard', to: '/warga', icon: LayoutDashboard, end: true, primary: true },
    { id: 'warga-ajukan', label: 'Ajukan Setoran', to: '/warga/ajukan', icon: PackagePlus, primary: true },
    { id: 'warga-status', label: 'Status Setoran', to: '/warga/setoran', icon: ClipboardList, primary: true },
    { id: 'warga-tarik', label: 'Penarikan Saldo', to: '/warga/penarikan', icon: Wallet, primary: true },
    { id: 'warga-riwayat', label: 'Riwayat', to: '/warga/riwayat', icon: History },
    { id: 'warga-harga', label: 'Daftar Harga', to: '/warga/harga', icon: Tags },
    pw,
  ],
  petugas: [
    { id: 'petugas-tugas', label: 'Tugas Saya', to: '/petugas', icon: Truck, end: true, primary: true },
    { id: 'petugas-antar', label: 'Setoran Antar Sendiri', to: '/petugas/antar-sendiri', icon: Scale, primary: true },
    pw,
  ],
  admin: [
    { id: 'admin-dash', label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true, primary: true },
    { id: 'admin-warga', label: 'Verifikasi Warga', to: '/admin/warga', icon: UserCheck },
    { id: 'admin-petugas', label: 'Kelola Petugas', to: '/admin/petugas', icon: Users },
    { id: 'admin-jenis', label: 'Jenis & Harga', to: '/admin/jenis-harga', icon: Tags },
    { id: 'admin-pengajuan', label: 'Pengajuan Setoran', to: '/admin/pengajuan', icon: Inbox, primary: true },
    { id: 'admin-verifikasi', label: 'Verifikasi Setoran', to: '/admin/verifikasi', icon: ClipboardCheck, primary: true },
    { id: 'admin-penarikan', label: 'Penarikan Saldo', to: '/admin/penarikan', icon: Banknote, primary: true },
    { id: 'admin-stok', label: 'Stok & Penjualan', to: '/admin/stok', icon: Boxes },
    { id: 'admin-laporan', label: 'Laporan', to: '/admin/laporan', icon: FileBarChart },
    pw,
  ],
}
