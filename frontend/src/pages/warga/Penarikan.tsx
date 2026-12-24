import { useState } from 'react'
import { Send } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { wargaService } from '@/services/wargaService'
import { useAuth } from '@/context/AuthContext'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { PenarikanBadge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import { Banner, EmptyState, PageHeader, Skeleton } from '@/components/ui/Feedback'
import { Input } from '@/components/ui/Form'
import { ConfirmModal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { errMsg } from '@/services/errors'
import { MIN_TARIK } from '@/lib/validators'
import { rupiah, tanggal } from '@/lib/format'

export default function PenarikanWarga() {
  const { user } = useAuth()
  const toast = useToast()
  const { data: list, loading } = useAsync(() => wargaService.listPenarikan(), [])
  const [val, setVal] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<number | null>(null)

  const tersedia = (user?.saldoTotal ?? 0) - (user?.saldoDitahan ?? 0)
  const pending = list?.find((p) => p.status === 'diajukan')
  const aktif = user?.status === 'aktif'
  const blocked = !aktif || !!pending

  const validate = (raw: string) => {
    const n = Number(raw.replace(/\D/g, ''))
    if (!raw) return 'Isi jumlah penarikan.'
    if (n < MIN_TARIK) return 'Penarikan minimal Rp10.000.'
    if (n > tersedia) return `Jumlah melebihi saldo tersedia (${rupiah(tersedia)}).`
    return null
  }
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const m = validate(val)
    setErr(m)
    if (!m) setConfirm(Number(val.replace(/\D/g, '')))
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Penarikan saldo" subtitle="Admin membayar tunai atau transfer, lalu mencatat buktinya." />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard tone="forest" label="Saldo total" value={rupiah(user?.saldoTotal ?? 0)} />
        <StatCard label="Saldo ditahan" value={rupiah(user?.saldoDitahan ?? 0)} />
        <StatCard label="Saldo tersedia" value={rupiah(tersedia)} />
      </div>

      <Card>
        <CardHeader title="Ajukan penarikan" subtitle="Minimal Rp10.000 dan tidak lebih dari saldo tersedia." />
        <CardBody>
          {pending && <div className="mb-4"><Banner tone="warning" title="Masih ada pengajuan yang diproses">Pengajuan {pending.kode} sebesar {rupiah(pending.jumlah)} belum diproses Admin. Pengajuan baru bisa dibuat setelah itu selesai.</Banner></div>}
          <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
            <Input label="Jumlah penarikan (Rp)" inputMode="numeric" placeholder="10000" value={val} disabled={blocked} error={err} hint={blocked ? undefined : `Tersedia ${rupiah(tersedia)}`} onChange={(e) => { setVal(e.target.value.replace(/[^\d]/g, '')); if (err) setErr(validate(e.target.value.replace(/\D/g, ''))) }} />
            <Button type="submit" disabled={blocked} className="sm:mt-[28px]" icon={<Send className="size-4" />}>Ajukan penarikan</Button>
          </form>
          {!aktif && <p className="mt-3 text-sm text-muted">Penarikan tersedia setelah akun Anda aktif.</p>}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Riwayat penarikan" />
        <div className="pt-2">
          {loading && !list ? <div className="p-5"><Skeleton className="h-32" /></div> : (
            <DataTable
              caption="Riwayat penarikan"
              rows={list ?? []}
              rowKey={(p) => p.id}
              empty={<EmptyState title="Belum ada penarikan">Pengajuan penarikan Anda akan tercatat di sini.</EmptyState>}
              columns={[
                { key: 'kode', header: 'Nomor', primary: true, cell: (p) => <span className="font-extrabold tabular-nums">{p.kode}</span> },
                { key: 'tgl', header: 'Tanggal', cell: (p) => tanggal(p.createdAt) },
                { key: 'jml', header: 'Jumlah', align: 'right', cell: (p) => <strong>{rupiah(p.jumlah)}</strong> },
                { key: 'st', header: 'Status', cell: (p) => <PenarikanBadge status={p.status} /> },
                { key: 'ket', header: 'Keterangan', cell: (p) => (p.status === 'ditolak' ? <span className="text-danger">Alasan: {p.alasan}</span> : p.status === 'disetujui' ? `${p.metode === 'tunai' ? 'Tunai' : 'Transfer'}: ${p.bukti}` : 'Menunggu Admin') },
              ]}
            />
          )}
        </div>
      </Card>

      <ConfirmModal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title="Kirim pengajuan penarikan?"
        confirmLabel="Ya, ajukan"
        onConfirm={async () => {
          try {
            await wargaService.createPenarikan(confirm!)
            toast.success('Pengajuan terkirim. Saldo sebesar itu ditahan sampai Admin memprosesnya.')
            setVal('')
          } catch (e) {
            toast.error(errMsg(e))
            throw e
          }
        }}
      >
        <p>Anda mengajukan penarikan <strong>{rupiah(confirm ?? 0)}</strong>. Jumlah ini ditahan dari saldo tersedia sampai Admin menyetujui atau menolaknya.</p>
      </ConfirmModal>
    </div>
  )
}
