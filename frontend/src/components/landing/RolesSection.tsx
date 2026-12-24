import { useLayoutEffect, useRef } from 'react'
import { Check, ClipboardCheck, Truck, UserRound } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useMedia'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/cn'

const ROLES = [
  {
    icon: UserRound,
    nama: 'Warga',
    tag: 'Nasabah bank sampah',
    cls: 'bg-lime text-ink md:mt-0',
    bullets: ['Daftar sendiri dari HP', 'Ajukan setoran jemput atau antar sendiri', 'Pantau status dan cek saldo kapan saja', 'Tarik saldo mulai Rp10.000'],
  },
  {
    icon: Truck,
    nama: 'Petugas',
    tag: 'Penjemput dan penimbang',
    cls: 'bg-amber text-ink md:mt-14',
    bullets: ['Lihat tugas jemput milik sendiri', 'Berangkat, timbang, lalu catat berat asli', 'Tandai gagal dijemput dengan alasan', 'Input setoran antar sendiri lewat ID Anggota'],
  },
  {
    icon: ClipboardCheck,
    nama: 'Admin',
    tag: 'Pengurus RW 07',
    cls: 'bg-cream text-ink md:mt-28',
    bullets: ['Verifikasi warga dan kelola petugas', 'Atur jenis sampah dan harga', 'Periksa timbangan sebelum saldo bertambah', 'Bayar penarikan, catat stok dan penjualan, lihat laporan'],
  },
]

export function RolesSection() {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  useLayoutEffect(() => {
    if (reduced || !root.current) return
    const ctx = gsap.context(() => {
      gsap.from('.role-card', { opacity: 0, y: 90, rotate: (i) => [-2.5, 1.5, 2.5][i], duration: 0.9, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 75%' } })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section id="peran" className="bg-forest-2 py-24 text-cream sm:py-32">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <h2 className="font-display text-[clamp(3rem,9.5vw,8.5rem)] uppercase leading-[0.92]">
          <span className="mask-text mask-cardboard block">Tiga peran,</span>
          <span className="block">satu alur.</span>
        </h2>
        <div ref={root} className="mt-14 grid gap-5 md:grid-cols-3 md:items-start">
          {ROLES.map((r) => (
            <article key={r.nama} className={cn('role-card rounded-[28px] p-7 sm:p-8', r.cls)}>
              <span className="grid size-14 place-items-center rounded-2xl bg-forest text-lime"><r.icon className="size-7" aria-hidden /></span>
              <h3 className="mt-5 font-display text-5xl uppercase leading-none">{r.nama}</h3>
              <p className="mt-1 font-semibold opacity-75">{r.tag}</p>
              <ul className="mt-6 space-y-3">
                {r.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-3 text-[17px] leading-snug">
                    <Check className="mt-0.5 size-5 shrink-0 text-forest" strokeWidth={3} aria-hidden />
                    {b}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap items-center gap-4">
          <Button variant="amber" large to="/daftar">Daftar Jadi Nasabah</Button>
          <Button variant="ghostLight" large to="/masuk">Saya sudah punya akun</Button>
        </div>
      </div>
    </section>
  )
}
