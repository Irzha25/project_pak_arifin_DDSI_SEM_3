import { Button } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-forest px-6 text-center text-cream">
      <div>
        <p className="mask-text mask-leaf font-display text-[clamp(6rem,24vw,16rem)] leading-none">404</p>
        <h1 className="mt-2 text-2xl font-extrabold">Halaman tidak ditemukan</h1>
        <p className="mx-auto mt-2 max-w-sm text-cream/75">Alamatnya mungkin salah atau halamannya sudah dipindah. Kembali ke beranda untuk melanjutkan.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="amber" to="/">Ke beranda</Button>
          <Button variant="ghostLight" to="/masuk">Masuk</Button>
        </div>
      </div>
    </main>
  )
}
