import { useEffect, useRef, useState } from 'react'

import { ArrowRight, Menu, X } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { Button } from '@/components/ui/Button'
import { useScrollSpy } from '@/hooks/useScrollSpy'
import { useAuth } from '@/context/AuthContext'
import { ROLE_HOME } from '@/lib/status'
import { cn } from '@/lib/cn'

export const NAV_LINKS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'cara-kerja', label: 'Cara Kerja' },
  { id: 'harga', label: 'Daftar Harga' },
  { id: 'peran', label: 'Peran' },
  { id: 'faq', label: 'FAQ' },
]
const IDS = NAV_LINKS.map((l) => l.id)

export function goTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (id === 'beranda') window.scrollTo({ top: 0 })
  else el.scrollIntoView({ block: 'start' })
  history.replaceState(null, '', `#${id}`)
}

export function PublicNavbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const active = useScrollSpy(IDS)
  const { user } = useAuth()
  const btnRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const first = drawerRef.current?.querySelector<HTMLElement>('a,button')
    first?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        btnRef.current?.focus()
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const f = Array.from(drawerRef.current.querySelectorAll<HTMLElement>('a,button')).concat(btnRef.current!)
        const i = f.indexOf(document.activeElement as HTMLElement)
        if (e.shiftKey && i <= 0) {
          e.preventDefault()
          f[f.length - 1].focus()
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault()
          f[0].focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const click = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    // beri waktu drawer menutup agar posisi scroll terbaca benar
    setTimeout(() => goTo(id), open ? 60 : 0)
  }

  return (
    <>
      <a href="#konten" className="skip-link" onClick={click('beranda')}>Lewati ke konten</a>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-[80] transition-[background-color,backdrop-filter,box-shadow] duration-300',
          scrolled || open ? 'bg-forest/90 shadow-[0_1px_0_rgb(255_255_255/.08)] backdrop-blur-xl' : 'bg-transparent',
        )}
      >
        <div className="mx-auto flex h-[68px] max-w-[1400px] items-center gap-6 px-4 sm:px-8">
          <Logo />
          <nav aria-label="Navigasi utama" className="mx-auto hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={click(l.id)}
                aria-current={active === l.id ? 'true' : undefined}
                className={cn(
                  'relative rounded-full px-4 py-2.5 text-[15px] font-semibold transition-colors',
                  active === l.id ? 'bg-white/12 text-lime' : 'text-cream/80 hover:text-white',
                )}
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="ml-auto hidden items-center gap-2 lg:ml-0 lg:flex">
            {user ? (
              <Button variant="lime" to={ROLE_HOME[user.role]} icon={<ArrowRight className="size-4" />}>Buka Dashboard</Button>
            ) : (
              <>
                <Button variant="ghostLight" to="/masuk">Masuk</Button>
                <Button variant="amber" to="/daftar">Daftar Warga</Button>
              </>
            )}
          </div>
          <button
            ref={btnRef}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="drawer-publik"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
            className="relative z-[90] ml-auto grid size-11 cursor-pointer place-items-center rounded-xl text-cream hover:bg-white/10 lg:hidden"
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </header>

      <div
        id="drawer-publik"
        ref={drawerRef}
        aria-hidden={!open}
        // @ts-expect-error inert belum ada di tipe React 18
        inert={!open ? '' : undefined}
        className={cn(
          'fixed inset-0 z-[70] flex flex-col bg-forest px-6 pb-8 pt-24 text-cream transition-[clip-path] duration-500 ease-[cubic-bezier(.7,0,.2,1)] lg:hidden',
          open ? '[clip-path:circle(150%_at_calc(100%-40px)_36px)]' : '[clip-path:circle(0px_at_calc(100%-40px)_36px)]',
        )}
      >
        <nav aria-label="Navigasi utama (ponsel)" className="flex flex-1 flex-col justify-center gap-1">
          {NAV_LINKS.map((l, i) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              onClick={click(l.id)}
              style={{ transitionDelay: open ? `${180 + i * 60}ms` : '0ms' }}
              className={cn(
                'font-display text-[3.2rem] uppercase leading-[1.05] transition-all duration-500',
                open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
                active === l.id ? 'text-lime' : 'text-cream',
              )}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="grid gap-3 sm:grid-cols-2">
          {user ? (
            <Button variant="lime" large to={ROLE_HOME[user.role]}>Buka Dashboard</Button>
          ) : (
            <>
              <Button variant="ghostLight" large to="/masuk">Masuk</Button>
              <Button variant="amber" large to="/daftar">Daftar Warga</Button>
            </>
          )}
        </div>
      </div>
    </>
  )
}
