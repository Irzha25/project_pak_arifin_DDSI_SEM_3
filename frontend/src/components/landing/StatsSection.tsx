import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useMedia'
import { useAsync } from '@/hooks/useAsync'
import { publicService } from '@/services/publicService'
import { angka, rupiah } from '@/lib/format'
import { BarsChart } from '@/components/ui/BarsChart'

function Counter({ to, format, label }: { to: number; format: (n: number) => string; label: string }) {
  const el = useRef<HTMLParagraphElement>(null)
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(reduced ? to : 0)
  useLayoutEffect(() => {
    if (reduced) {
      setShown(to)
      return
    }
    const o = { v: 0 }
    const ctx = gsap.context(() => {
      gsap.to(o, { v: to, duration: 2.2, ease: 'power2.out', onUpdate: () => setShown(Math.round(o.v)), scrollTrigger: { trigger: el.current, start: 'top 85%', once: true } })
    }, el)
    return () => ctx.revert()
  }, [to, reduced])
  return (
    <div>
      <p ref={el} className="font-display text-[clamp(3.2rem,7vw,6rem)] leading-none tabular-nums text-lime" aria-label={`${label}: ${format(to)}`}>
        <span aria-hidden>{format(shown)}</span>
      </p>
      <p className="mt-1 text-lg font-semibold text-cream/80">{label}</p>
    </div>
  )
}

export function StatsSection() {
  const { data } = useAsync(() => publicService.stats(), [])
  return (
    <section id="statistik" className="bg-forest py-24 text-cream sm:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-14 px-4 sm:px-8 lg:grid-cols-[5fr_6fr] lg:items-center">
        <div>
          <h2 className="font-display text-[clamp(2.6rem,6vw,5.2rem)] uppercase leading-[0.95]">Sudah berjalan, terus bertambah.</h2>
          <div className="mt-12 grid gap-9">
            <Counter to={data?.totalKg ?? 4285} format={(n) => `${angka(n)} kg`} label="sampah terkumpul" />
            <Counter to={data?.nasabah ?? 126} format={angka} label="nasabah aktif" />
            <Counter to={data?.saldoDibayarkan ?? 8940000} format={rupiah} label="saldo sudah dibayarkan" />
          </div>
          <p className="mt-8 text-sm text-cream/60">Angka contoh untuk tampilan awal. Nanti diganti data sebenarnya dari server.</p>
        </div>
        <figure className="rounded-[28px] bg-white/[0.06] p-5 sm:p-8">
          <figcaption className="mb-6">
            <p className="text-xl font-extrabold">Sampah terkumpul per bulan</p>
            <p className="text-sm text-cream/70">Dalam kilogram, Juli sampai Desember 2026</p>
          </figcaption>
          <BarsChart data={(data?.perBulan ?? []).map((d) => ({ label: d.bulan, value: d.kg }))} unit="kg" dark highlightLast />
        </figure>
      </div>
    </section>
  )
}
