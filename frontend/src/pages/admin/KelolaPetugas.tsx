import { useState } from 'react'
import { KeyRound, Plus, Power, PowerOff } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/adminService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AkunBadge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import { Banner, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { Input, Select } from '@/components/ui/Form'
import { ConfirmModal, Modal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { TempPasswordModal } from '@/components/app/TempPasswordModal'
import { errMsg } from '@/services/errors'
import { required, validPhone } from '@/lib/validators'
import { nomorHp, tanggal } from '@/lib/format'

type P = Awaited<ReturnType<typeof adminService.listPetugas>>[number]

export default function KelolaPetugas() {
  const toast = useToast()
  const { data, error, loading, reload } = useAsync(() => adminService.listPetugas(), [])
  const [create, setCreate] = useState(false)
  const [f, setF] = useState({ nama: '', hp: '' })
  const [fe, setFe] = useState<Record<string, string | null>>({})
  const [ferr, setFerr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [reset, setReset] = useState<P | null>(null)
  const [off, setOff] = useState<P | null>(null)
  const [blocked, setBlocked] = useState<{ p: P; msg: string } | null>(null)
  const [target, setTarget] = useState('')
  const [pw, setPw] = useState<{ nama: string; password: string } | null>(null)
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />

  const submitCreate = async () => {
    const v = { nama: required(f.nama, 'Nama'), hp: validPhone(f.hp) }
    setFe(v)
    setFerr(null)
    if (v.nama || v.hp) return
    setBusy(true)
    try {
      const r = await adminService.buatPetugas(f.nama, f.hp)
      setCreate(false)
      setF({ nama: '', hp: '' })
      setPw({ nama: r.petugas.nama, password: r.passwordSementara })
      toast.success(`Akun petugas ${r.petugas.nama} dibuat.`)
    } catch (e) {
      setFerr(errMsg(e))
    } finally {
      setBusy(false)
    }
  }
  const aktifLain = (data ?? []).filter((p) => p.status === 'aktif' && p.id !== blocked?.p.id)

  return (
    <div className="space-y-5">
      <PageHeader title="Kelola petugas" subtitle="Admin membuat akun petugas. Petugas wajib mengganti password sementara saat masuk pertama kali." action={<Button onClick={() => { setCreate(true); setFe({}); setFerr(null) }} icon={<Plus className="size-4" />}>Buat Akun Petugas</Button>} />
      <Card>
        <DataTable
          caption="Daftar petugas"
          rows={data!}
          rowKey={(p) => p.id}
          columns={[
            { key: 'n', header: 'Petugas', primary: true, cell: (p) => <strong>{p.nama}</strong> },
            { key: 'hp', header: 'No. HP', cell: (p) => nomorHp(p.hp) },
            { key: 't', header: 'Tugas aktif', align: 'right', cell: (p) => p.tugasAktif },
            { key: 'c', header: 'Dibuat', cell: (p) => tanggal(p.createdAt) },
            { key: 's', header: 'Status', cell: (p) => <span className="inline-flex flex-wrap gap-1.5"><AkunBadge status={p.status} />{p.mustChangePassword && <span className="rounded-full bg-amber/20 px-2.5 py-1 text-[13px] font-bold">Belum ganti password</span>}</span> },
            {
              key: 'a', header: 'Aksi', actions: true, cell: (p) => (
                <>
                  <Button variant="secondary" onClick={() => setReset(p)} icon={<KeyRound className="size-4" />}>Reset password</Button>
                  {p.status === 'aktif' ? (
                    <Button variant="ghost" icon={<PowerOff className="size-4" />} onClick={() => (p.tugasAktif > 0 ? setBlocked({ p, msg: `${p.nama} masih punya ${p.tugasAktif} tugas aktif (Ditugaskan, Dalam Penjemputan, atau Perlu Perbaikan).` }) : setOff(p))}>Nonaktifkan</Button>
                  ) : (
                    <Button variant="ghost" icon={<Power className="size-4" />} onClick={async () => { try { await adminService.setStatusPetugas(p.id, true); toast.success(`${p.nama} aktif kembali.`) } catch (e) { toast.error(errMsg(e)) } }}>Aktifkan</Button>
                  )}
                </>
              ),
            },
          ]}
        />
      </Card>

      <Modal open={create} onClose={() => setCreate(false)} title="Buat akun petugas" footer={<><Button variant="secondary" onClick={() => setCreate(false)}>Batal</Button><Button loading={busy} onClick={submitCreate}>Buat akun</Button></>}>
        <form className="space-y-4" noValidate onSubmit={(e) => { e.preventDefault(); void submitCreate() }}>
          {ferr && <Banner tone="danger">{ferr}</Banner>}
          <Input data-autofocus label="Nama petugas" required value={f.nama} error={fe.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} />
          <Input label="Nomor HP" inputMode="tel" required placeholder="081234567890" value={f.hp} error={fe.hp} onChange={(e) => setF({ ...f, hp: e.target.value })} hint="Dipakai petugas untuk masuk." />
          <p className="text-sm text-muted">Sistem membuat password sementara dan menampilkannya satu kali setelah akun dibuat.</p>
        </form>
      </Modal>

      <ConfirmModal open={!!reset} onClose={() => setReset(null)} title="Reset password petugas?" confirmLabel="Ya, buat password sementara" onConfirm={async () => { try { const p = await adminService.resetPasswordPetugas(reset!.id); setPw({ nama: reset!.nama, password: p }) } catch (e) { toast.error(errMsg(e)); throw e } }}>
        <p>Password lama <strong>{reset?.nama}</strong> tidak berlaku lagi dan petugas wajib menggantinya saat masuk.</p>
      </ConfirmModal>

      <ConfirmModal open={!!off} onClose={() => setOff(null)} variant="danger" title="Nonaktifkan petugas?" confirmLabel="Ya, nonaktifkan" onConfirm={async () => { try { await adminService.setStatusPetugas(off!.id, false); toast.success(`${off!.nama} dinonaktifkan.`) } catch (e) { toast.error(errMsg(e)); throw e } }}>
        <p><strong>{off?.nama}</strong> tidak bisa masuk lagi. Akunnya tetap tersimpan karena sudah punya riwayat.</p>
      </ConfirmModal>

      <Modal open={!!blocked} onClose={() => setBlocked(null)} title="Belum bisa dinonaktifkan" footer={<><Button variant="secondary" onClick={() => setBlocked(null)}>Tutup</Button><Button disabled={!target} onClick={async () => { try { const n = await adminService.alihkanTugas(blocked!.p.id, target); toast.success(`${n} tugas dialihkan. Sekarang ${blocked!.p.nama} bisa dinonaktifkan.`); setBlocked(null); setTarget('') } catch (e) { toast.error(errMsg(e)) } }}>Alihkan semua tugas</Button></>}>
        <div className="space-y-4">
          <Banner tone="warning" title="Masih ada tugas aktif">{blocked?.msg} Alihkan tugasnya ke petugas lain dulu.</Banner>
          <Select label="Alihkan ke petugas" value={target} onChange={(e) => setTarget(e.target.value)}>
            <option value="">Pilih petugas aktif…</option>
            {aktifLain.map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
          </Select>
        </div>
      </Modal>

      <TempPasswordModal open={!!pw} onClose={() => setPw(null)} nama={pw?.nama ?? ''} password={pw?.password ?? ''} />
    </div>
  )
}
