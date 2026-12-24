import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Send, Trash2 } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { wargaService } from '@/services/wargaService'
import { publicService } from '@/services/publicService'
import { useAuth } from '@/context/AuthContext'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Banner, PageHeader, Skeleton } from '@/components/ui/Feedback'
import { CellInput, Input, Textarea } from '@/components/ui/Form'
import { useToast } from '@/components/ui/Toast'
import { errMsg } from '@/services/errors'
import { newKey } from '@/components/app/TimbanganForm'
import { parseDecimal, rupiah, toLocalInput } from '@/lib/format'

interface Row { key: string; jenisId: string; kg: string }

export default function AjukanSetoran() {
  const { user } = useAuth()
  const nav = useNavigate()
  const toast = useToast()
  const { data: jenis } = useAsync(() => publicService.harga(), [])
  const [rows, setRows] = useState<Row[]>([{ key: newKey(), jenisId: '', kg: '' }])
  const [alamat, setAlamat] = useState(user?.alamat ?? '')
  const [jadwal, setJadwal] = useState('')
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [formErr, setFormErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const aktif = user?.status === 'aktif'
  const minJadwal = useMemo(() => toLocalInput(new Date()), [])
  const used = new Set(rows.map((r) => r.jenisId))
  const upd = (key: string, p: Partial<Row>) => setRows((l) => l.map((r) => (r.key === key ? { ...r, ...p } : r)))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    const items: { jenisId: string; perkiraanKg: number }[] = []
    rows.forEach((r) => {
      const v = parseDecimal(r.kg)
      if (!r.jenisId) er[r.key + 'j'] = 'Pilih jenis sampah.'
      if (!(v > 0)) er[r.key + 'k'] = 'Isi perkiraan berat lebih dari 0.'
      if (r.jenisId && v > 0) items.push({ jenisId: r.jenisId, perkiraanKg: v })
    })
    if (!alamat.trim()) er.alamat = 'Alamat wajib diisi.'
    if (!jadwal) er.jadwal = 'Pilih tanggal dan jam jemput.'
    else if (new Date(jadwal).getTime() < Date.now()) er.jadwal = 'Jadwal tidak boleh sudah lewat.'
    setErrs(er)
    setFormErr(null)
    if (Object.keys(er).length) return
    setBusy(true)
    try {
      const s = await wargaService.createSetoran({ items, alamat, jadwal })
      toast.success(`Setoran ${s.kode} terkirim. Menunggu Admin menugaskan petugas.`)
      nav(`/warga/setoran/${s.id}`)
    } catch (e2) {
      setFormErr(errMsg(e2))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHeader title="Ajukan setoran jemput" subtitle="Petugas akan datang ke alamat Anda sesuai jadwal. Berat final ditimbang petugas." />
      <form onSubmit={submit} noValidate className="space-y-5">
        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-lg font-extrabold">Sampah yang disetor</h2>
            {!jenis ? <Skeleton className="h-24" /> : (
              <ul className="space-y-3">
                {rows.map((r) => (
                  <li key={r.key} className="grid items-start gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_44px]">
                    <div>
                      <label className="mb-1.5 block text-sm font-bold" htmlFor={r.key + 's'}>Jenis sampah</label>
                      <select id={r.key + 's'} value={r.jenisId} disabled={!aktif} onChange={(e) => upd(r.key, { jenisId: e.target.value })} aria-invalid={!!errs[r.key + 'j'] || undefined} className="min-h-[48px] w-full rounded-[14px] border border-line bg-surface px-3 text-base">
                        <option value="">Pilih jenis…</option>
                        {jenis.filter((j) => j.id === r.jenisId || !used.has(j.id)).map((j) => <option key={j.id} value={j.id}>{j.nama} ({rupiah(j.hargaPerKg)}/kg)</option>)}
                      </select>
                      {errs[r.key + 'j'] && <p role="alert" className="mt-1 text-sm font-semibold text-danger">{errs[r.key + 'j']}</p>}
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-bold" htmlFor={r.key + 'k'}>Perkiraan berat (kg)</label>
                      <CellInput id={r.key + 'k'} label="Perkiraan berat dalam kilogram" inputMode="decimal" placeholder="5,00" value={r.kg} disabled={!aktif} invalid={!!errs[r.key + 'k']} onChange={(e) => upd(r.key, { kg: e.target.value })} className="min-h-[48px] text-left!" />
                      {errs[r.key + 'k'] && <p role="alert" className="mt-1 text-sm font-semibold text-danger">{errs[r.key + 'k']}</p>}
                    </div>
                    <div className="sm:pt-[26px]">
                      <button type="button" aria-label="Hapus baris" disabled={rows.length === 1} onClick={() => setRows((l) => l.filter((x) => x.key !== r.key))} className="grid size-11 cursor-pointer place-items-center rounded-xl text-danger hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-30">
                        <Trash2 className="size-5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <Button variant="secondary" disabled={!aktif || !jenis || used.size >= (jenis?.length ?? 0)} onClick={() => setRows((l) => [...l, { key: newKey(), jenisId: '', kg: '' }])} icon={<Plus className="size-4" />}>Tambah jenis</Button>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-4">
            <h2 className="text-lg font-extrabold">Alamat dan jadwal</h2>
            <Textarea label="Alamat jemput" required value={alamat} disabled={!aktif} error={errs.alamat} onChange={(e) => setAlamat(e.target.value)} />
            <Input label="Tanggal dan jam jemput" type="datetime-local" required min={minJadwal} value={jadwal} disabled={!aktif} error={errs.jadwal} hint="Pilih waktu yang belum lewat." onChange={(e) => setJadwal(e.target.value)} />
          </CardBody>
        </Card>

        {formErr && <Banner tone="danger" title="Setoran belum terkirim">{formErr}</Banner>}
        <Button type="submit" large block loading={busy} disabled={!aktif} icon={<Send className="size-5" />}>Kirim pengajuan</Button>
        {!aktif && <p className="text-center text-sm text-muted">Pengajuan bisa dikirim setelah akun Anda aktif.</p>}
      </form>
    </div>
  )
}
