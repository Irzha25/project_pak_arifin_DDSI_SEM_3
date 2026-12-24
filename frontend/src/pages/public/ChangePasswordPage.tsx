import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Banner, PageHeader } from '@/components/ui/Feedback'
import { PasswordInput } from '@/components/ui/Form'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/context/AuthContext'
import { authService } from '@/services/authService'
import { errMsg } from '@/services/errors'
import { validPassword } from '@/lib/validators'
import { ROLE_HOME } from '@/lib/status'

export default function ChangePasswordPage() {
  const { user, setUser } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const forced = !!user?.mustChangePassword
  const [f, setF] = useState({ old: '', pw: '', pw2: '' })
  const [err, setErr] = useState<Record<string, string | null>>({})
  const [form, setForm] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((s) => ({ ...s, [k]: e.target.value }))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const v = {
      old: f.old ? null : 'Password lama wajib diisi.',
      pw: validPassword(f.pw) ?? (f.pw === f.old ? 'Password baru harus berbeda dari yang lama.' : null),
      pw2: f.pw2 !== f.pw ? 'Ulangi password harus sama.' : null,
    }
    setErr(v)
    setForm(null)
    if (Object.values(v).some(Boolean)) return
    setBusy(true)
    try {
      const u = await authService.changePassword(f.old, f.pw)
      setUser(u)
      toast.success('Password berhasil diganti.')
      setF({ old: '', pw: '', pw2: '' })
      if (forced) nav(ROLE_HOME[u.role], { replace: true })
    } catch (e2) {
      setForm(errMsg(e2))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Ganti password" subtitle={forced ? undefined : 'Gunakan password yang sulit ditebak dan tidak dipakai di tempat lain.'} />
      {forced && <div className="mb-5"><Banner tone="warning" title="Ganti password dulu sebelum melanjutkan">Anda masuk dengan password sementara dari Admin. Buat password baru milik Anda sendiri.</Banner></div>}
      <Card>
        <CardBody>
          <form onSubmit={submit} className="space-y-5" noValidate>
            {form && <Banner tone="danger" title="Password belum diganti">{form}</Banner>}
            <PasswordInput label={forced ? 'Password sementara' : 'Password lama'} autoComplete="current-password" value={f.old} error={err.old} onChange={set('old')} required />
            <PasswordInput label="Password baru" autoComplete="new-password" hint="Minimal 8 karakter, kombinasi huruf dan angka." value={f.pw} error={err.pw} onChange={set('pw')} required />
            <PasswordInput label="Ulangi password baru" autoComplete="new-password" value={f.pw2} error={err.pw2} onChange={set('pw2')} required />
            <Button type="submit" block loading={busy} icon={<ShieldCheck className="size-5" />}>Simpan password baru</Button>
          </form>
        </CardBody>
      </Card>
    </div>
  )
}
