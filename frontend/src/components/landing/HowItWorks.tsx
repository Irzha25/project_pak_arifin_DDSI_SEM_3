import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { useMedia, useReducedMotion } from '@/hooks/useMedia'
import { IllAjukan, IllDaftar, IllSaldo, IllTarik, IllTimbang, IllVerifAdmin, IllVerifikasi } from './StepIllustrations'
import { cn } from '@/lib/cn'

const STEPS = [
  { title: 'Daftar', text: 'Warga RW 07 membuat akun dengan nomor HP. Satu nomor HP hanya untuk satu akun.', Ill: IllDaftar },
  { title: 'Verifikasi', text: 'Admin memeriksa dan menyetujui pendaftaran. Warga lalu mendapat ID Anggota berformat SK07-0001.', Ill: IllVerifikasi },
  { title: 'Ajukan setoran', text: 'Pilih jenis sampah, perkiraan berat, alamat, dan jadwal jemput. Atau datang langsung dengan membawa ID Anggota untuk antar sendiri.', Ill: IllAjukan },
  { title: 'Dijemput dan ditimbang', text: 'Admin menugaskan petugas. Petugas berangkat, menimbang, lalu mencatat berat aslinya.', Ill: IllTimbang },
  { title: 'Diperiksa Admin', text: 'Admin menyetujui hasil timbangan, atau mengembalikannya kalau ada angka yang keliru.', Ill: IllVerifAdmin },
  { title: 'Saldo bertambah', text: 'Berat asli dikali harga saat transaksi, lalu masuk ke tabungan Anda.', Ill: IllSaldo },
  { title: 'Tarik saldo', text: 'Tarik mulai Rp10.000, dibayar tunai atau transfer. Buktinya tercatat di riwayat.', Ill: IllTarik },
]

function PinnedSteps() {
  const root = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    const el = root.current!
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>('.hw-panel')
      gsap.set(panels, { opacity: 0, yPercent: 8, pointerEvents: 'none' })
      gsap.set(panels[0], { opacity: 1, yPercent: 0, pointerEvents: 'auto' })
      const n = panels.length
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: () => `+=${window.innerHeight * (n - 1) * 0.9}`,
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          snap: { snapTo: 1 / (n - 1), duration: { min: 0.15, max: 0.5 }, ease: 'power1.inOut' },
          onUpdate: (self) => setActive(Math.round(self.progress * (n - 1))),
        },
      })
      for (let k = 0; k < n - 1; k++) {
        tl.to(panels[k], { opacity: 0, yPercent: -8, duration: 0.4 }, k + 0.3)
          .fromTo(panels[k + 1], { opacity: 0, yPercent: 8 }, { opacity: 1, yPercent: 0, duration: 0.4 }, k + 0.4)
      }
      tl.to('.hw-fill', { scaleY: 1, ease: 'none', duration: n - 1 }, 0)
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root} className="relative h-[100svh] overflow-hidden">
      <div className="mx-auto flex h-full max-w-[1400px] items-center gap-6 px-4 pb-6 pt-20 sm:px-8">
        <div className="relative hidden h-[58%] w-8 shrink-0 lg:block" aria-hidden>
          <div className="absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 rounded bg-white/15" />
          <div className="hw-fill absolute left-1/2 top-0 h-full w-[3px] -translate-x-1/2 rounded bg-lime" style={{ transformOrigin: 'top', transform: 'scaleY(0)' }} />
          {STEPS.map((_, i) => (
            <span key={i} className={cn('absolute left-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-colors', i <= active ? 'border-lime bg-lime' : 'border-white/30 bg-forest')} style={{ top: `${(i / (STEPS.length - 1)) * 100}%` }} />
          ))}
        </div>
        <div className="relative h-full min-w-0 flex-1">
          <p className="absolute left-0 top-0 z-10 text-sm font-bold text-cream/70" aria-live="polite">Langkah {active + 1} dari {STEPS.length}</p>
          {STEPS.map((s, i) => (
            <article key={s.title} className="hw-panel absolute inset-0 grid items-center gap-8 pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14" aria-hidden={active !== i}>
              <div>
                <p className="outline-text font-display text-[clamp(7rem,17vw,15rem)] leading-[0.82] text-lime" aria-hidden>{String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-4 font-display text-[clamp(2.4rem,4.6vw,4.2rem)] uppercase leading-none">{s.title}</h3>
                <p className="mt-4 max-w-md text-lg leading-relaxed text-cream/80">{s.text}</p>
              </div>
              <div className="mx-auto aspect-[4/3] max-h-[62svh] w-full max-w-[640px] drop-shadow-[0_30px_40px_rgb(0_0_0/.35)]">
                <s.Ill active={active === i} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  )
}

function ListSteps() {
  const root = useRef<HTMLOListElement>(null)
  const [seen, setSeen] = useState<Record<number, boolean>>({})
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.hw-line-fill', { scaleY: 0 }, { scaleY: 1, ease: 'none', transformOrigin: 'top', scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 70%', scrub: true } })
    }, root)
    return () => ctx.revert()
  }, [reduced])

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setSeen((s) => ({ ...s, [Number((e.target as HTMLElement).dataset.i)]: true }))),
      { threshold: 0.35 },
    )
    root.current?.querySelectorAll('li[data-i]').forEach((li) => io.observe(li))
    return () => io.disconnect()
  }, [])

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 sm:px-8">
      <ol ref={root} className="relative space-y-14 pl-12">
        <span className="absolute bottom-0 left-[15px] top-2 w-[3px] rounded bg-white/15" aria-hidden />
        <span className="hw-line-fill absolute bottom-0 left-[15px] top-2 w-[3px] rounded bg-lime" aria-hidden />
        {STEPS.map((s, i) => (
          <li key={s.title} data-i={i} className="relative">
            <span className="absolute -left-12 top-0 grid size-8 place-items-center rounded-full bg-lime text-sm font-extrabold text-ink">{i + 1}</span>
            <h3 className="font-display text-4xl uppercase leading-none">{s.title}</h3>
            <p className="mt-3 text-base leading-relaxed text-cream/80">{s.text}</p>
            <div className="mt-5 aspect-[4/3] w-full max-w-md"><s.Ill active={!!seen[i]} /></div>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function HowItWorks() {
  const desktop = useMedia('(min-width: 1024px)')
  const reduced = useReducedMotion()
  const pinned = desktop && !reduced
  useEffect(() => {
    const t = setTimeout(() => ScrollTrigger.refresh(), 300)
    return () => clearTimeout(t)
  }, [pinned])
  return (
    <section id="cara-kerja" className="relative bg-forest text-cream" aria-label="Cara kerja SetorKu, tujuh langkah">
      <div className="mx-auto max-w-[1400px] px-4 pt-24 sm:px-8 sm:pt-32">
        <h2 className="font-display text-[clamp(3rem,9.5vw,8.5rem)] uppercase leading-[0.92]">
          <span className="mask-text mask-leaf block">Dari rumah</span>
          <span className="block">ke tabungan.</span>
        </h2>
        <p className="mb-6 mt-5 max-w-xl text-lg text-cream/75">Tujuh langkah, satu alur. Saldo hanya bertambah setelah hasil timbangan diperiksa Admin.</p>
      </div>
      {pinned ? <PinnedSteps /> : <ListSteps />}
    </section>
  )
}
