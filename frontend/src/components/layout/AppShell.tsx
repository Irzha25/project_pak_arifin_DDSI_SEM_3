import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Menu, Moon, Sun, X } from 'lucide-react'
import { RoleBackdrop } from '@/components/backdrop/RoleBackdrop'
import { Logo } from './Logo'
import { MENUS } from './menu'
import type { MenuItem } from './menu'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { useBadgeCounts } from '@/hooks/useBadgeCounts'
import { ROLE_LABEL } from '@/lib/status'
import { inisial } from '@/lib/format'
import { Banner } from '@/components/ui/Feedback'
import { cn } from '@/lib/cn'

function NavItem({ item, count, onNavigate }: { item: MenuItem; count?: number; onNavigate?: () => void }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          'group flex min-h-[48px] items-center gap-3 rounded-[14px] px-3.5 text-[15px] font-semibold transition-colors',
          isActive ? 'bg-lime text-ink' : 'text-cream/85 hover:bg-white/10 hover:text-white',
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className="size-5 shrink-0" aria-hidden />
          <span className="truncate">{item.label}</span>
          {!!count && (
            <span
              className={cn('ml-auto inline-grid min-w-[24px] place-items-center rounded-full px-1.5 py-1 text-xs font-extrabold leading-none', isActive ? 'bg-forest text-lime' : 'bg-amber text-ink')}
              aria-label={`${count} perlu ditindaklanjuti`}
            >
              {count > 99 ? '99+' : count}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

function AccountBanner() {
  const { user } = useAuth()
  if (!user || user.role !== 'warga' || user.status === 'aktif') return null
  if (user.status === 'menunggu_verifikasi')
    return <Banner tone="warning" title="Akun Anda sedang menunggu verifikasi">Admin akan memeriksa pendaftaran Anda. Setelah disetujui, Anda mendapat ID Anggota dan bisa mulai menyetor. Sampai saat itu, tombol transaksi dinonaktifkan.</Banner>
  if (user.status === 'ditolak')
    return <Banner tone="danger" title="Pendaftaran Anda ditolak">{user.alasanTolak ?? 'Hubungi Admin untuk keterangan.'} Anda bisa mendaftar lagi dengan nomor HP yang sama dari halaman daftar.</Banner>
  return <Banner tone="danger" title="Akun Anda dinonaktifkan">Anda masih bisa melihat status dan riwayat, tetapi belum bisa bertransaksi. Hubungi Admin bank sampah untuk mengaktifkan kembali.</Banner>
}

const PERSONA = {
  warga: { title: 'Kebun tabungan Anda', line: 'Setiap kilo sampah memilah jadi saldo yang tumbuh.' },
  petugas: { title: 'Rute hari ini', line: 'Jemput, timbang, catat. Lapangan siap jalan.' },
  admin: { title: 'Menara kendali', line: 'Pantau, verifikasi, dan jaga setiap angka tetap benar.' },
} as const

export function AppShell() {
  const { user, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const nav = useNavigate()
  const loc = useLocation()
  const [drawer, setDrawer] = useState(false)
  const counts = useBadgeCounts(user!.role, user!.id)
  const locked = user!.mustChangePassword
  const items = locked ? [] : MENUS[user!.role]
  const primary = items.filter((i) => i.primary)

  useEffect(() => {
    setDrawer(false)
    window.scrollTo({ top: 0 })
  }, [loc.pathname])

  useEffect(() => {
    if (!drawer) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [drawer])

  const doLogout = () => {
    logout()
    nav('/masuk', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-forest">
      <a href="#konten" className="skip-link">Lewati ke konten utama</a>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-forest text-cream">
        <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-3 px-4 sm:px-6">
          <Logo to={locked ? '/ganti-password' : `/${user!.role === 'warga' ? 'warga' : user!.role}`} />
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <button onClick={toggle} aria-label={theme === 'dark' ? 'Pakai tampilan terang' : 'Pakai tampilan gelap'} className="grid size-11 cursor-pointer place-items-center rounded-xl text-cream/85 hover:bg-white/10">
              {theme === 'dark' ? <Sun className="size-5" /> : <Moon className="size-5" />}
            </button>
            <div className="hidden items-center gap-3 sm:flex">
              <span className="grid size-9 place-items-center rounded-full bg-lime/90 text-sm font-extrabold text-ink" aria-hidden>{inisial(user!.nama)}</span>
              <div className="leading-tight">
                <p className="max-w-[180px] truncate text-sm font-bold">{user!.nama}</p>
                <span className="mt-0.5 inline-block rounded-full bg-lime px-2 py-0.5 text-[11px] font-extrabold text-ink">{ROLE_LABEL[user!.role]}</span>
              </div>
            </div>
            <button onClick={doLogout} className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-white/25 px-3.5 text-sm font-bold text-cream hover:bg-white/10 sm:px-4">
              <LogOut className="size-4" aria-hidden />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1500px]">
        {!locked && (
          <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-[268px] shrink-0 overflow-y-auto px-4 pb-6 pt-4 lg:block">
            <nav aria-label="Menu utama" className="space-y-1">
              {items.map((it) => (
                <NavItem key={it.id} item={it} count={counts[it.id]} />
              ))}
            </nav>
            <div className="mt-6 rounded-2xl bg-white/5 p-4 text-sm text-cream/75">
              <p className="font-bold text-lime">{PERSONA[user!.role].title}</p>
              <p className="mt-1">{PERSONA[user!.role].line}</p>
              <p className="mt-2 text-xs text-cream/60">Bank Sampah RW 07, Srengseng, Kembangan</p>
            </div>
          </aside>
        )}

        <main id="konten" tabIndex={-1} className={cn('relative isolate min-h-[calc(100dvh-4rem)] min-w-0 flex-1 bg-bg pb-28 lg:rounded-tl-[32px] lg:pb-12', locked && 'lg:rounded-t-none')}>
          {!locked && <RoleBackdrop role={user!.role} />}
          <div className="relative z-10 mx-auto max-w-[1100px] space-y-5 px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
            <AccountBanner />
            <div key={loc.pathname} className="anim-page">
              <Outlet />
            </div>
          </div>
        </main>
      </div>

      {!locked && (
        <>
          <nav aria-label="Menu cepat" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
            <ul className="mx-auto flex max-w-xl items-stretch justify-around px-1">
              {primary.slice(0, 4).map((it) => {
                const Icon = it.icon
                return (
                  <li key={it.id} className="flex-1">
                    <NavLink to={it.to} end={it.end} className={({ isActive }) => cn('relative flex min-h-[60px] flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-bold leading-tight', isActive ? 'text-primary' : 'text-muted')}>
                      {({ isActive }) => (
                        <>
                          <span className={cn('relative grid h-7 w-12 place-items-center rounded-full transition-colors', isActive && 'bg-primary-soft')}>
                            <Icon className="size-5" aria-hidden />
                            {!!counts[it.id] && <span className="absolute -right-0.5 -top-1 grid min-w-[18px] place-items-center rounded-full bg-amber px-1 text-[10px] font-extrabold leading-[18px] text-ink">{counts[it.id]}</span>}
                          </span>
                          <span className="max-w-[72px] truncate text-center">{it.label.replace('Pengajuan Setoran', 'Pengajuan').replace('Verifikasi Setoran', 'Verifikasi').replace('Penarikan Saldo', 'Penarikan').replace('Setoran Antar Sendiri', 'Antar Sendiri').replace('Ajukan Setoran', 'Setor').replace('Status Setoran', 'Status')}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                )
              })}
              <li className="flex-1">
                <button onClick={() => setDrawer(true)} aria-haspopup="dialog" aria-expanded={drawer} className="flex min-h-[60px] w-full cursor-pointer flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-bold text-muted">
                  <span className="grid h-7 w-12 place-items-center"><Menu className="size-5" aria-hidden /></span>
                  Lainnya
                </button>
              </li>
            </ul>
          </nav>

          {drawer && (
            <div className="fixed inset-0 z-[90] lg:hidden" role="dialog" aria-modal="true" aria-label="Semua menu">
              <div className="anim-fade absolute inset-0 bg-forest-2/70 backdrop-blur-sm" onClick={() => setDrawer(false)} />
              <div className="absolute inset-y-0 left-0 flex w-[min(86vw,340px)] flex-col bg-forest p-4 text-cream shadow-pop" style={{ animation: 'slide-in-left .28s cubic-bezier(.2,.8,.2,1) both' }}>
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="font-extrabold">{user!.nama}</p>
                    <span className="mt-1 inline-block rounded-full bg-lime px-2 py-0.5 text-[11px] font-extrabold text-ink">{ROLE_LABEL[user!.role]}</span>
                  </div>
                  <button onClick={() => setDrawer(false)} aria-label="Tutup menu" className="grid size-11 cursor-pointer place-items-center rounded-xl hover:bg-white/10"><X className="size-5" /></button>
                </div>
                <nav aria-label="Semua menu" className="flex-1 space-y-1 overflow-y-auto">
                  {items.map((it) => <NavItem key={it.id} item={it} count={counts[it.id]} onNavigate={() => setDrawer(false)} />)}
                </nav>
                <button onClick={doLogout} className="mt-3 inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-white/25 font-bold hover:bg-white/10"><LogOut className="size-4" /> Keluar</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
