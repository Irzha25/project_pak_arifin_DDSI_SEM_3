import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react'
import { ArrowDownRight, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { gsap } from '@/lib/gsap'
import { isLowPower, useReducedMotion } from '@/hooks/useMedia'
import { PileLayer, SkyLayer, SkylineLayer, TreesLayer } from './HeroScene'
import { goTo } from './PublicNavbar'

const LeavesCanvas = lazy(() => import('./LeavesCanvas'))

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()
  const [with3d] = useState(() => !isLowPower())

  useLayoutEffect(() => {
    const el = root.current
    if (!el || reduced) return
    const ctx = gsap.context(() => {
      // Satu momen pembuka: tiga lapis naik pelan, lalu dua baris judul terbuka dari bawah.
      const intro = gsap.timeline({ defaults: { ease: 'power4.out' } })
      intro
        .from('.hl-layer', { opacity: 0, yPercent: 8, duration: 1.4, stagger: 0.12 }, 0)
        .from('.hl-line', { yPercent: 112, duration: 1.15, stagger: 0.14 }, 0.25)
        .from('.hl-fade', { opacity: 0, y: 24, duration: 0.8, stagger: 0.1 }, 0.9)

      // Parallax saat hero ditinggalkan: tiap lapis bergerak dengan kecepatan berbeda.
      const sc = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: 0.6 } })
      sc.to('.p-sky', { yPercent: 6, ease: 'none' }, 0)
        .to('.p-skyline', { yPercent: 14, ease: 'none' }, 0)
        .to('.p-trees', { yPercent: 26, ease: 'none' }, 0)
        .to('.p-leaves', { yPercent: 18, ease: 'none' }, 0)
        .to('.p-pile', { yPercent: 40, ease: 'none' }, 0)
        .to('.p-content', { yPercent: -16, opacity: 0.1, ease: 'none' }, 0)
        .to('.hl-1', { xPercent: -9, ease: 'none' }, 0)
        .to('.hl-2', { xPercent: 9, ease: 'none' }, 0)
        .to('.hl-text', { '--bgx': '100%', ease: 'none' }, 0)
    }, el)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section id="beranda" ref={root} className="grain relative isolate h-[100svh] min-h-[620px] overflow-hidden bg-forest-2 text-cream">
      <div className="p-sky absolute inset-0"><div className="hl-layer absolute inset-0"><SkyLayer /></div></div>
      <div className="p-skyline absolute inset-0"><div className="hl-layer absolute inset-0"><SkylineLayer /></div></div>
      <div className="p-trees absolute inset-0"><div className="hl-layer absolute inset-0"><TreesLayer /></div></div>
      {with3d && !reduced && (
        <div className="p-leaves absolute inset-0">
          <Suspense fallback={null}><LeavesCanvas /></Suspense>
        </div>
      )}
      <div className="p-pile absolute inset-0"><div className="hl-layer absolute inset-0"><PileLayer /></div></div>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-forest-2/80 to-transparent" aria-hidden />

      <div className="p-content relative z-20 mx-auto flex h-full max-w-[1400px] flex-col justify-center px-4 pb-[12vh] pt-24 sm:px-8">
        <h1 className="select-none font-display uppercase" aria-label="Sampahmu, saldomu.">
          <span aria-hidden className="hl-1 block overflow-hidden py-[0.03em] [filter:drop-shadow(0_0.035em_0_rgb(0_0_0/.38))]">
            <span className="hl-line hl-text mask-text mask-cardboard block text-[clamp(4.1rem,19vw,17.5rem)] leading-[0.9]">Sampahmu,</span>
          </span>
          <span aria-hidden className="hl-2 -mt-[0.02em] block overflow-hidden py-[0.03em] pl-[7vw] [filter:drop-shadow(0_0.035em_0_rgb(0_0_0/.38))]">
            <span className="hl-line hl-text mask-text mask-leaf block text-[clamp(4.1rem,19vw,17.5rem)] leading-[0.9]">Saldomu.</span>
          </span>
        </h1>

        <div className="mt-8 flex max-w-[1400px] flex-col gap-7 sm:mt-10 md:flex-row md:items-end md:justify-between">
          <div className="hl-fade max-w-xl">
            <p className="text-xl font-extrabold text-lime sm:text-2xl">Bank Sampah Digital RW 07 Srengseng</p>
            <p className="mt-2 text-base leading-relaxed text-cream/80 sm:text-lg">
              Setor kardus, botol, dan kaleng dari rumah. Saldo bertambah setelah timbangan diperiksa pengurus, dan bisa ditarik kapan saja.
            </p>
          </div>
          <div className="hl-fade flex flex-col gap-3 sm:flex-row">
            <Button variant="amber" large to="/daftar" icon={<UserPlus className="size-5" />}>Daftar Jadi Nasabah</Button>
            <Button variant="ghostLight" large onClick={() => goTo('cara-kerja')} icon={<ArrowDownRight className="size-5" />}>Lihat Cara Kerja</Button>
          </div>
        </div>
      </div>
    </section>
  )
}
