import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '@/lib/gsap'
import { useReducedMotion } from '@/hooks/useMedia'

const WORDS = ['Kardus', 'Botol PET', 'Kaleng', 'Kertas', 'Besi tua', 'Botol kaca', 'Gelas plastik']

function Leaf() {
  return (
    <svg viewBox="0 0 24 24" className="mx-6 inline-block size-[0.7em] shrink-0 sm:mx-10" aria-hidden fill="currentColor">
      <path d="M4 17C4 8 10 3 21 2c-.4 9-4.6 16-12 16-1.8 0-3.4-.6-5-1z" />
    </svg>
  )
}

/** Pita oranye di antara bab: bergerak terus, lebih cepat saat halaman di-scroll. */
export function Marquee() {
  const track = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    if (reduced || !track.current) return
    const ctx = gsap.context(() => {
      const tl = gsap.to(track.current, { xPercent: -50, duration: 34, ease: 'none', repeat: -1 })
      ScrollTrigger.create({
        trigger: track.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          const v = Math.min(Math.abs(self.getVelocity()) / 220, 6)
          gsap.to(tl, { timeScale: 1 + v, duration: 0.2, overwrite: true })
          gsap.to(tl, { timeScale: 1, duration: 0.9, delay: 0.2, overwrite: false })
        },
      })
    }, track)
    return () => ctx.revert()
  }, [reduced])

  const row = (
    <>
      {WORDS.map((w) => (
        <span key={w} className="inline-flex items-center">
          {w}
          <Leaf />
        </span>
      ))}
    </>
  )
  return (
    <div className="relative z-10 -ml-[5%] -mt-1 w-[110%] -rotate-[1.6deg] overflow-hidden bg-amber py-3 text-ink shadow-[0_-12px_30px_-10px_rgb(0_0_0/.35)] sm:py-4" aria-hidden>
      <div ref={track} className="flex w-max whitespace-nowrap font-display text-[clamp(2rem,5vw,3.8rem)] uppercase leading-none">
        <div className="flex shrink-0 items-center">{row}</div>
        <div className="flex shrink-0 items-center">{row}</div>
      </div>
    </div>
  )
}
