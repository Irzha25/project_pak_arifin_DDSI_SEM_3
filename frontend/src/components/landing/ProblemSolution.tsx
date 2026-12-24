import { useLayoutEffect, useRef } from 'react'
import { BarChart3, Smartphone, BookX } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useMedia'

const ROWS = [
  {
    icon: BookX,
    dulu: 'Catatan di buku tulis, rawan hilang dan salah hitung',
    sekarang: 'Data rapi di satu sistem',
    detail: 'Setiap setoran tercatat lengkap: siapa yang setor, kapan, berapa kilo, dan harganya saat itu.',
  },
  {
    icon: Smartphone,
    dulu: 'Warga tidak bisa mengecek saldo sendiri',
    sekarang: 'Saldo dan riwayat selalu terbarui',
    detail: 'Buka dari HP kapan saja. Saldo total, saldo ditahan, dan saldo tersedia dipisah dengan jelas.',
  },
  {
    icon: BarChart3,
    dulu: 'Laporan bulanan lambat karena dihitung manual',
    sekarang: 'Laporan jadi otomatis',
    detail: 'Setoran, saldo, dan stok per periode langsung tersaji, siap diunduh sebagai CSV.',
  },
]

export function ProblemSolution() {
  const root = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    if (reduced || !root.current) return
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.ps-row').forEach((row) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 72%', toggleActions: 'play none none reverse' } })
        tl.from(row.querySelector('.ps-dulu'), { opacity: 0, y: 20, duration: 0.5 })
          .to(row.querySelector('.ps-strike'), { scaleX: 1, duration: 0.55, ease: 'power3.inOut' }, '+=0.15')
          .to(row.querySelector('.ps-dulu'), { opacity: 0.45, duration: 0.3 }, '<0.3')
          .from(row.querySelectorAll('.ps-now'), { yPercent: 105, duration: 0.8, ease: 'power4.out' }, '-=0.1')
          .from(row.querySelector('.ps-detail'), { opacity: 0, y: 14, duration: 0.6 }, '-=0.4')
      })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section id="masalah" ref={root} className="relative bg-cream py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <h2 className="font-display text-[clamp(3rem,9.5vw,8.5rem)] uppercase leading-[0.92]">
          <span className="mask-text mask-forest block">Buku tulis</span>
          <span className="block">boleh pensiun.</span>
        </h2>
        <p className="mt-6 max-w-xl text-lg text-ink/75">
          Bank sampah RW 07 sudah lama berjalan dengan catatan manual. SetorKu memindahkan semuanya ke satu tempat yang bisa dibuka warga, petugas, dan pengurus.
        </p>

        <ul className="mt-16 divide-y divide-ink/15 border-y border-ink/15">
          {ROWS.map((r) => (
            <li key={r.sekarang} className="ps-row grid gap-6 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-12 md:py-14">
              <div className="flex items-start gap-4">
                <r.icon className="mt-1 size-7 shrink-0 text-ink/55" aria-hidden />
                <p className="ps-dulu relative text-xl font-semibold leading-snug sm:text-2xl">
                  <span className="relative inline">
                    {r.dulu}
                    <span className="ps-strike absolute left-0 right-0 top-1/2 h-[3px] bg-danger" style={{ transformOrigin: 'left', transform: reduced ? 'none' : 'scaleX(0)' }} aria-hidden />
                  </span>
                </p>
              </div>
              <div>
                <p className="overflow-hidden py-1 font-display text-[clamp(2.2rem,5.2vw,4.4rem)] uppercase leading-[1.02] text-forest">
                  <span className="ps-now block">{r.sekarang}</span>
                </p>
                <p className="ps-detail mt-3 max-w-lg text-lg text-ink/75">{r.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
