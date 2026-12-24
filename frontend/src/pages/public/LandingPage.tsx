import { useEffect } from 'react'
import { PublicNavbar } from '@/components/landing/PublicNavbar'
import { Hero } from '@/components/landing/Hero'
import { Marquee } from '@/components/landing/Marquee'
import { ProblemSolution } from '@/components/landing/ProblemSolution'
import { HowItWorks } from '@/components/landing/HowItWorks'
import { PriceSection } from '@/components/landing/PriceSection'
import { RolesSection } from '@/components/landing/RolesSection'
import { StatsSection } from '@/components/landing/StatsSection'
import { FaqSection } from '@/components/landing/FaqSection'
import { CtaFooter } from '@/components/landing/CtaFooter'
import { ScrollTrigger } from '@/lib/gsap'

export default function LandingPage() {
  useEffect(() => {
    document.title = 'SetorKu | Bank Sampah Digital RW 07 Srengseng'
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    // buka tautan #bagian saat halaman dimuat
    const t = setTimeout(() => {
      const id = location.hash.slice(1)
      if (id) document.getElementById(id)?.scrollIntoView()
    }, 500)
    return () => {
      window.removeEventListener('load', refresh)
      clearTimeout(t)
    }
  }, [])
  return (
    <div className="overflow-x-clip bg-forest-2">
      <PublicNavbar />
      <main id="konten">
        <Hero />
        <Marquee />
        <ProblemSolution />
        <HowItWorks />
        <PriceSection />
        <RolesSection />
        <StatsSection />
        <FaqSection />
      </main>
      <CtaFooter />
    </div>
  )
}
