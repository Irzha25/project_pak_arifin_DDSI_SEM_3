import { Accordion } from '@/components/ui/Accordion'

const FAQ = [
  { q: 'Bagaimana cara daftar?', a: 'Klik "Daftar Warga", isi nama, nomor HP, password, alamat, dan RT. RW otomatis 07. Setelah itu Admin memeriksa pendaftaran Anda. Kalau disetujui, Anda mendapat ID Anggota berformat SK07-0001 dan bisa mulai menyetor.' },
  { q: 'Satu nomor HP boleh untuk berapa akun?', a: 'Satu nomor HP hanya untuk satu akun. Kalau pendaftaran Anda pernah ditolak, daftar lagi dengan nomor yang sama dan data akan diperbarui.' },
  { q: 'Saya lupa password. Bagaimana?', a: 'Hubungi Admin bank sampah. Admin akan membuatkan password sementara, lalu Anda wajib menggantinya saat masuk.' },
  { q: 'Kenapa saldo saya belum bertambah?', a: 'Saldo baru bertambah setelah petugas menimbang dan Admin menyetujui hasil timbangannya. Selama statusnya masih "Menunggu Verifikasi", saldo belum berubah. Kalau Admin mengembalikan timbangan, petugas akan memperbaikinya lebih dulu.' },
  { q: 'Bagaimana cara menarik saldo?', a: 'Buka menu Penarikan Saldo, isi jumlah minimal Rp10.000 dan tidak lebih dari saldo tersedia, lalu kirim. Admin membayarnya tunai atau transfer dan mencatat buktinya. Selama pengajuan belum diproses, Anda belum bisa mengajukan penarikan baru.' },
  { q: 'Apa bedanya jemput dan antar sendiri?', a: 'Jemput: Anda memilih jadwal, lalu petugas datang ke rumah. Antar sendiri: Anda datang ke bank sampah dengan membawa sampah dan ID Anggota, lalu petugas mencatatnya.' },
  { q: 'Harga berubah, apakah saldo saya ikut berubah?', a: 'Tidak. Harga per kilo dicatat pada setiap setoran saat ditimbang. Perubahan harga hanya berlaku untuk setoran berikutnya.' },
]

export function FaqSection() {
  return (
    <section id="faq" className="bg-cream py-24 text-ink sm:py-32">
      <div className="mx-auto grid max-w-[1400px] gap-12 px-4 sm:px-8 lg:grid-cols-[4fr_7fr]">
        <div>
          <h2 className="font-display text-[clamp(3rem,7vw,6.2rem)] uppercase leading-[0.92]">
            <span className="mask-text mask-forest">Pertanyaan</span> yang sering muncul
          </h2>
          <p className="mt-5 max-w-xs text-lg text-ink/75">Belum ada jawabannya? Tanyakan langsung ke pengurus bank sampah RW 07.</p>
        </div>
        <Accordion items={FAQ.map((f) => ({ q: f.q, a: f.a }))} tone="light" />
      </div>
    </section>
  )
}
