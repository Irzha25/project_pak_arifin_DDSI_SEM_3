import { MapPin, Clock, Phone } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/layout/Logo'
import { goTo, NAV_LINKS } from './PublicNavbar'

export function CtaFooter() {
  return (
    <>
      <section className="grain relative isolate overflow-hidden bg-forest-2 py-28 text-cream sm:py-40">
        <div className="absolute -bottom-40 left-1/2 size-[80vmin] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(245_158_11/.35),transparent_65%)]" aria-hidden />
        <div className="relative mx-auto max-w-[1400px] px-4 sm:px-8">
          <h2 className="font-display text-[clamp(3.6rem,14vw,13rem)] uppercase leading-[0.88]">
            <span className="mask-text mask-leaf block">Mulai</span>
            <span className="mask-text mask-cardboard block pl-[6vw]">menabung.</span>
          </h2>
          <p className="mt-8 max-w-lg text-lg text-cream/80">Pilah sampah di rumah, setor, dan lihat saldo Anda bertambah. Gratis untuk warga RW 07.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button variant="amber" large to="/daftar">Daftar Jadi Nasabah</Button>
            <Button variant="ghostLight" large to="/masuk">Masuk</Button>
          </div>
        </div>
      </section>

      <footer className="bg-forest text-cream">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-8 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-cream/75">Sistem informasi setoran sampah dan tabungan nasabah Bank Sampah RW 07.</p>
          </div>
          <div>
            <h3 className="font-extrabold text-lime">Alamat dan jam buka</h3>
            <ul className="mt-3 space-y-2.5 text-cream/85">
              <li className="flex gap-2.5"><MapPin className="mt-1 size-4 shrink-0" aria-hidden /> RW 07, Kelurahan Srengseng, Kecamatan Kembangan, Jakarta Barat</li>
              <li className="flex gap-2.5"><Clock className="mt-1 size-4 shrink-0" aria-hidden /> Sabtu, 08.00 sampai 12.00 WIB (contoh, sesuaikan)</li>
              <li className="flex gap-2.5"><Phone className="mt-1 size-4 shrink-0" aria-hidden /> 0812-0000-0001 (contoh)</li>
            </ul>
          </div>
          <nav aria-label="Tautan footer">
            <h3 className="font-extrabold text-lime">Jelajahi</h3>
            <ul className="mt-3 space-y-1">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} onClick={(e) => { e.preventDefault(); goTo(l.id) }} className="inline-flex min-h-[40px] items-center text-cream/85 hover:text-lime">{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="border-t border-white/10 py-5 text-center text-sm text-cream/60">© 2026 SetorKu. Bank Sampah RW 07 Srengseng.</div>
      </footer>
    </>
  )
}
