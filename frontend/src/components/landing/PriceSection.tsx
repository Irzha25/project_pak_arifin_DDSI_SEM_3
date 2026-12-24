import { useLayoutEffect, useRef } from 'react'
import { Info } from 'lucide-react'
import { gsap } from '@/lib/gsap'
import { useAsync } from '@/hooks/useAsync'
import { publicService } from '@/services/publicService'
import { useReducedMotion } from '@/hooks/useMedia'
import { rupiah } from '@/lib/format'
import { Skeleton } from '@/components/ui/Feedback'
import { WasteIcon } from './WasteIcons'

const TINTS = ['bg-[#e9dcc0]', 'bg-[#dfe8cf]', 'bg-[#cfeae6]', 'bg-[#f6dfb2]', 'bg-[#dfe5e2]', 'bg-[#e6d9cf]', 'bg-[#d9ebd3]']

export function PriceSection() {
  const { data, loading } = useAsync(() => publicService.harga(), [])
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    if (reduced || !data || !root.current) return
    const ctx = gsap.context(() => {
      gsap.from('.pr-card', { opacity: 0, y: 40, duration: 0.7, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: root.current, start: 'top 78%' } })
    }, root)
    return () => ctx.revert()
  }, [data, reduced])

  return (
    <section id="harga" className="bg-cream py-24 text-ink sm:py-32">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h2 className="font-display text-[clamp(3rem,9.5vw,8.5rem)] uppercase leading-[0.92]">
            <span className="mask-text mask-forest block">Harga per kilo</span>
          </h2>
          <p className="max-w-sm text-lg text-ink/75">Harga contoh untuk tiap jenis sampah. Harga resmi ditetapkan pengurus bank sampah.</p>
        </div>

        <div ref={root} className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {loading || !data
            ? Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-52" />)
            : data.map((j, i) => (
                <div key={j.id} className="pr-card group rounded-[22px] border border-ink/10 bg-white p-4 transition-shadow hover:shadow-[0_18px_40px_-18px_rgb(15_61_46/.45)] sm:p-5">
                  <div className={`grid size-16 place-items-center rounded-2xl text-forest transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 ${TINTS[i % TINTS.length]}`}>
                    <WasteIcon kind={j.ikon} className="size-9" />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold leading-tight">{j.nama}</h3>
                  <p className="mt-1 font-display text-[2.4rem] leading-none text-forest tabular-nums sm:text-5xl">
                    {rupiah(j.hargaPerKg)}
                    <span className="ml-1 font-sans text-base font-bold text-ink/60">/kg</span>
                  </p>
                  <p className="mt-2 text-sm font-semibold text-ink/60">Kode {j.kode}</p>
                </div>
              ))}
        </div>

        <p className="mt-8 flex items-start gap-2 text-base font-semibold text-ink/80">
          <Info className="mt-0.5 size-5 shrink-0 text-leaf" aria-hidden />
          Harga bisa berubah. Harga tersimpan saat transaksi, jadi setoran Anda tidak ikut berubah.
        </p>
      </div>
    </section>
  )
}
