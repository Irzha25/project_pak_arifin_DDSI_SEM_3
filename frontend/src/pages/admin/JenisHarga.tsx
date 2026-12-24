import { useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import type { JenisSampah } from '@/data/types'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/adminService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import { Banner, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { Input, Select } from '@/components/ui/Form'
import { ConfirmModal, Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { WasteIcon } from '@/components/landing/WasteIcons'
import { errMsg } from '@/services/errors'
import { rupiah } from '@/lib/format'
import { cn } from '@/lib/cn'

const IKON: { v: JenisSampah['ikon']; l: string }[] = [
  { v: 'kardus', l: 'Kardus' }, { v: 'kertas', l: 'Kertas' }, { v: 'botol', l: 'Botol plastik' }, { v: 'gelas', l: 'Gelas plastik' },
  { v: 'kaleng', l: 'Kaleng' }, { v: 'besi', l: 'Besi' }, { v: 'kaca', l: 'Kaca' }, { v: 'kresek', l: 'Kantong' },
]

export default function JenisHarga() {
  const toast = useToast()
  const { data, error, loading, reload } = useAsync(() => adminService.listJenis(), [])
  const [edit, setEdit] = useState<Partial<JenisSampah> | null>(null)
  const [f, setF] = useState({ kode: '', nama: '', harga: '', ikon: 'kardus' as JenisSampah['ikon'] })
  const [fe, setFe] = useState<Record<string, string>>({})
  const [ferr, setFerr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [del, setDel] = useState<JenisSampah | null>(null)
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />

  const open = (j?: JenisSampah) => {
    setEdit(j ?? {})
    setF({ kode: j?.kode ?? '', nama: j?.nama ?? '', harga: j ? String(j.hargaPerKg) : '', ikon: j?.ikon ?? 'kardus' })
    setFe({})
    setFerr(null)
  }
  const save = async () => {
    const e: Record<string, string> = {}
    if (!f.nama.trim()) e.nama = 'Nama wajib diisi.'
    if (!f.kode.trim()) e.kode = 'Kode wajib diisi.'
    const h = Number(f.harga)
    if (!Number.isInteger(h) || h <= 0) e.harga = 'Isi harga bulat lebih dari 0, contoh 1500.'
    setFe(e)
    if (Object.keys(e).length) return
    setBusy(true)
    try {
      await adminService.simpanJenis({ id: edit?.id, kode: f.kode, nama: f.nama, hargaPerKg: h, ikon: f.ikon })
      toast.success(edit?.id ? 'Perubahan disimpan. Harga baru berlaku untuk setoran berikutnya.' : 'Jenis sampah ditambahkan.')
      setEdit(null)
    } catch (e2) {
      setFerr(errMsg(e2))
    } finally {
      setBusy(false)
    }
  }
  const toggle = async (j: JenisSampah) => {
    try {
      await adminService.toggleJenis(j.id)
      toast.success(`${j.nama} ${j.aktif ? 'dinonaktifkan' : 'diaktifkan'}.`)
    } catch (e) {
      toast.error(errMsg(e))
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Jenis sampah dan harga" subtitle="Perubahan harga tidak mengubah setoran yang sudah ditimbang, karena harga tersimpan pada setiap baris setoran." action={<Button icon={<Plus className="size-4" />} onClick={() => open()}>Tambah Jenis</Button>} />
      <Card>
        <DataTable
          caption="Jenis sampah"
          rows={data!}
          rowKey={(j) => j.id}
          columns={[
            { key: 'n', header: 'Jenis', primary: true, cell: (j) => <span className="inline-flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary"><WasteIcon kind={j.ikon} className="size-6" /></span><span><strong>{j.nama}</strong><span className="block text-sm font-normal text-muted">Kode {j.kode}</span></span></span> },
            { key: 'h', header: 'Harga per kg', align: 'right', cell: (j) => <strong className="tabular-nums">{rupiah(j.hargaPerKg)}</strong> },
            { key: 'u', header: 'Pemakaian', cell: (j) => (j.dipakai ? <Badge tone="info">Pernah dipakai</Badge> : <Badge>Belum dipakai</Badge>) },
            {
              key: 's', header: 'Status', cell: (j) => (
                <button role="switch" aria-checked={j.aktif} aria-label={`${j.nama}: ${j.aktif ? 'aktif' : 'nonaktif'}`} onClick={() => toggle(j)} className="group inline-flex min-h-[44px] cursor-pointer items-center gap-2">
                  <span className={cn('relative h-7 w-12 rounded-full transition-colors', j.aktif ? 'bg-primary' : 'bg-muted/40')}><span className={cn('absolute top-1 size-5 rounded-full bg-white shadow transition-all', j.aktif ? 'left-6' : 'left-1')} /></span>
                  <span className="text-sm font-bold">{j.aktif ? 'Aktif' : 'Nonaktif'}</span>
                </button>
              ),
            },
            {
              key: 'a', header: 'Aksi', actions: true, cell: (j) => (
                <>
                  <Button variant="secondary" icon={<Pencil className="size-4" />} onClick={() => open(j)}>Ubah</Button>
                  {!j.dipakai && <Button variant="ghost" className="text-danger" icon={<Trash2 className="size-4" />} onClick={() => setDel(j)}>Hapus</Button>}
                </>
              ),
            },
          ]}
        />
      </Card>
      <p className="text-sm text-muted">Jenis yang pernah dipakai tidak bisa dihapus. Nonaktifkan saja supaya tidak muncul di pengajuan baru.</p>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Ubah jenis sampah' : 'Tambah jenis sampah'} footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Batal</Button><Button loading={busy} onClick={save}>Simpan</Button></>}>
        <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); void save() }}>
          {ferr && <Banner tone="danger">{ferr}</Banner>}
          <Input data-autofocus label="Nama jenis" required value={f.nama} error={fe.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Kode" required maxLength={4} value={f.kode} error={fe.kode} onChange={(e) => setF({ ...f, kode: e.target.value.toUpperCase() })} />
            <Input label="Harga per kg (Rp)" required inputMode="numeric" value={f.harga} error={fe.harga} onChange={(e) => setF({ ...f, harga: e.target.value.replace(/\D/g, '') })} />
          </div>
          <Select label="Ikon" value={f.ikon} onChange={(e) => setF({ ...f, ikon: e.target.value as JenisSampah['ikon'] })}>
            {IKON.map((i) => <option key={i.v} value={i.v}>{i.l}</option>)}
          </Select>
        </form>
      </Modal>
      <ConfirmModal open={!!del} onClose={() => setDel(null)} variant="danger" title="Hapus jenis sampah?" confirmLabel="Ya, hapus" onConfirm={async () => { try { await adminService.hapusJenis(del!.id); toast.success('Jenis sampah dihapus.') } catch (e) { toast.error(errMsg(e)); throw e } }}>
        <p><strong>{del?.nama}</strong> belum pernah dipakai di setoran mana pun, jadi aman dihapus. Tindakan ini tidak bisa dibatalkan.</p>
      </ConfirmModal>
    </div>
  )
}
