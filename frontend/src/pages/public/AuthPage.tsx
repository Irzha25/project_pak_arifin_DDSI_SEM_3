import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { Tabs } from '@/components/ui/Tabs'
import { Button } from '@/components/ui/Button'
import { Banner } from '@/components/ui/Feedback'
import { Input, PasswordInput, Select } from '@/components/ui/Form'
import { useAuth } from '@/context/AuthContext'
import { authService } from '@/services/authService'
import { errMsg } from '@/services/errors'
import { ROLE_HOME } from '@/lib/status'
import { validPassword, validPhone, required } from '@/lib/validators'
import { nomorHp } from '@/lib/format'
import { useToast } from '@/components/ui/Toast'

type Tab = 'masuk' | 'daftar'

function LoginForm() {
  const { login } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [hp, setHp] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState<{ hp?: string | null; pw?: string | null; form?: string }>({})
  const [busy, setBusy] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const v = { hp: validPhone(hp), pw: pw ? null : 'Password wajib diisi.' }
    setErr(v)
    if (v.hp || v.pw) return
    setBusy(true)
    try {
      const u = await login(hp, pw)
      const from = (loc.state as { from?: string } | null)?.from
      nav(u.mustChangePassword ? '/ganti-password' : from && from.startsWith(`/${u.role}`) ? from : ROLE_HOME[u.role], { replace: true })
    } catch (e2) {
      setErr({ form: errMsg(e2) })
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {err.form && <Banner tone="danger" title="Belum bisa masuk">{err.form}</Banner>}
      <Input label="Nomor HP" inputMode="tel" autoComplete="username" placeholder="081234567890" value={hp} error={err.hp} onChange={(e) => setHp(e.target.value)} required />
      <PasswordInput label="Password" autoComplete="current-password" value={pw} error={err.pw} onChange={(e) => setPw(e.target.value)} required />
      <Button type="submit" block large loading={busy}>Masuk</Button>
      <p className="text-center text-sm text-muted">Lupa password? Hubungi Admin bank sampah untuk membuat password sementara.</p>
    </form>
  )
}

function RegisterForm({ onDone }: { onDone: () => void }) {
  const [f, setF] = useState({ nama: '', hp: '', pw: '', pw2: '', alamat: '', rt: '' })
  const [err, setErr] = useState<Record<string, string | null>>({})
  const [form, setForm] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [ok, setOk] = useState(false)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const v = {
      nama: required(f.nama, 'Nama'),
      hp: validPhone(f.hp),
      pw: validPassword(f.pw),
      pw2: f.pw2 !== f.pw ? 'Ulangi password harus sama.' : null,
      alamat: required(f.alamat, 'Alamat'),
      rt: f.rt ? null : 'Pilih RT.',
    }
    setErr(v)
    setForm(null)
    if (Object.values(v).some(Boolean)) return
    setBusy(true)
    try {
      await authService.register({ nama: f.nama, hp: f.hp, password: f.pw, alamat: f.alamat, rt: f.rt })
      setOk(true)
    } catch (e2) {
      setForm(errMsg(e2))
    } finally {
      setBusy(false)
    }
  }

  if (ok)
    return (
      <div className="py-6 text-center">
        <CheckCircle2 className="mx-auto size-14 text-success" aria-hidden />
        <h2 className="mt-4 text-2xl font-extrabold">Pendaftaran terkirim</h2>
        <p className="mx-auto mt-2 max-w-sm text-muted">Admin akan memeriksa data Anda. Setelah disetujui, Anda mendapat ID Anggota dan bisa mulai menyetor. Anda sudah bisa masuk untuk melihat status akun.</p>
        <Button className="mt-6" onClick={onDone}>Lanjut ke halaman masuk</Button>
      </div>
    )
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {form && <Banner tone="danger" title="Pendaftaran belum berhasil">{form}</Banner>}
      <Input label="Nama lengkap" autoComplete="name" value={f.nama} error={err.nama} onChange={set('nama')} required />
      <Input label="Nomor HP" inputMode="tel" autoComplete="tel" placeholder="081234567890" hint="Satu nomor HP untuk satu akun." value={f.hp} error={err.hp} onChange={set('hp')} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <PasswordInput label="Password" autoComplete="new-password" hint="Minimal 8 karakter, huruf dan angka." value={f.pw} error={err.pw} onChange={set('pw')} required />
        <PasswordInput label="Ulangi password" autoComplete="new-password" value={f.pw2} error={err.pw2} onChange={set('pw2')} required />
      </div>
      <Input label="Alamat" autoComplete="street-address" placeholder="Nama jalan, gang, nomor rumah" value={f.alamat} error={err.alamat} onChange={set('alamat')} required />
      <div className="grid grid-cols-2 gap-4">
        <Select label="RT" value={f.rt} error={err.rt} onChange={set('rt')} required>
          <option value="">Pilih RT</option>
          {Array.from({ length: 8 }, (_, i) => String(i + 1).padStart(2, '0')).map((r) => <option key={r} value={r}>RT {r}</option>)}
        </Select>
        <Input label="RW" value="07" disabled readOnly hint="Khusus warga RW 07." />
      </div>
      <Button type="submit" block large loading={busy}>Daftar Warga</Button>
    </form>
  )
}

export default function AuthPage({ initial }: { initial: Tab }) {
  const [tab, setTab] = useState<Tab>(initial)
  const nav = useNavigate()
  const toast = useToast()
  useEffect(() => setTab(initial), [initial])
  useEffect(() => {
    document.title = tab === 'masuk' ? 'Masuk | SetorKu' : 'Daftar Warga | SetorKu'
  }, [tab])

  const change = (t: Tab) => {
    setTab(t)
    nav(t === 'masuk' ? '/masuk' : '/daftar', { replace: true })
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="grain relative hidden overflow-hidden bg-forest p-10 text-cream lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="absolute -bottom-32 -left-24 size-[560px] rounded-full bg-[radial-gradient(circle,rgb(245_158_11/.3),transparent_65%)]" aria-hidden />
        <Logo />
        <div className="relative">
          <p className="font-display text-[clamp(4rem,7vw,7rem)] uppercase leading-[0.98]">
            <span className="mask-text mask-cardboard block">Sampahmu,</span>
            <span className="mask-text mask-leaf block">Saldomu.</span>
          </p>
          <p className="mt-5 max-w-sm text-lg text-cream/80">Bank Sampah Digital RW 07, Kelurahan Srengseng, Kembangan, Jakarta Barat.</p>
        </div>
      </aside>

      <main id="konten" className="flex flex-col bg-bg px-4 py-6 sm:px-10 lg:justify-center lg:py-12">
        <div className="mx-auto w-full max-w-[520px]">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <Logo light={false} />
          </div>
          <Link to="/" className="mb-5 inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-muted hover:text-text"><ArrowLeft className="size-4" /> Kembali ke beranda</Link>
          <h1 className="text-3xl font-extrabold tracking-tight">{tab === 'masuk' ? 'Masuk ke SetorKu' : 'Daftar jadi nasabah'}</h1>
          <p className="mt-1 text-muted">{tab === 'masuk' ? 'Gunakan nomor HP dan password Anda.' : 'Khusus warga RW 07 Srengseng.'}</p>
          <Tabs className="mt-6" label="Masuk atau daftar" value={tab} onChange={change} tabs={[{ id: 'masuk', label: 'Masuk' }, { id: 'daftar', label: 'Daftar Warga' }]} />
          <div className="mt-6 rounded-[22px] border border-line bg-surface p-5 shadow-card sm:p-7">
            {tab === 'masuk' ? <LoginForm /> : <RegisterForm onDone={() => change('masuk')} />}
          </div>

        </div>
      </main>
    </div>
  )
}
