import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronRight, XCircle } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { wargaService } from '@/services/wargaService'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SetoranBadge } from '@/components/ui/Badge'
import { EmptyState, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { ConfirmModal } from '@/components/ui/Modal'
import { Timeline } from '@/components/ui/Timeline'
import { useToast } from '@/components/ui/Toast'
import { useAuth } from '@/context/AuthContext'
import { ItemsTable, SetoranHeader, SetoranInfo, Stepper, StatusNote, logItems, setoranProgress } from '@/components/app/SetoranDetail'
import { rupiah, tanggal } from '@/lib/format'
import { errMsg } from '@/services/errors'

export function StatusSetoranList() {
  const { data, error, loading, reload } = useAsync(() => wargaService.listSetoran(), [])
  const { user } = useAuth()
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />
  return (
    <div>
      <PageHeader title="Status setoran" subtitle="Pantau setiap setoran dari diajukan sampai saldo bertambah." action={<Button to="/warga/ajukan" disabled={user?.status !== 'aktif'}>Ajukan Setoran</Button>} />
      {!data!.length ? (
        <Card><EmptyState title="Belum ada setoran">Setoran yang Anda ajukan akan muncul di sini.</EmptyState></Card>
      ) : (
        <ul className="space-y-3">
          {data!.map((s) => (
            <li key={s.id}>
              <Link to={`/warga/setoran/${s.id}`} className="flex items-center gap-4 rounded-[18px] border border-line bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary sm:p-5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="font-extrabold tabular-nums">{s.kode}</span>
                    <SetoranBadge status={s.status} />
                  </div>
                  <p className="mt-1 truncate text-[15px] text-muted">{s.items.map((i) => i.jenisNama).join(', ')}</p>
                  <p className="text-sm text-muted">{s.tipe === 'jemput' && s.jadwal ? `Jemput ${tanggal(s.jadwal)}` : 'Antar sendiri'}{s.totalNilai !== undefined && <> · <strong className="text-text">{rupiah(s.totalNilai)}</strong></>}</p>
                </div>
                <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function StatusSetoranDetail() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const { user } = useAuth()
  const { data: s, error, loading, reload } = useAsync(() => wargaService.getSetoran(id!), [id])
  const [cancel, setCancel] = useState(false)
  if (error && !s) return <ErrorState message={error} onRetry={reload} />
  if (loading && !s) return <PageSkeleton />
  const prog = setoranProgress(s!)
  const canCancel = (s!.status === 'diajukan' || s!.status === 'ditugaskan') && user?.status === 'aktif'
  return (
    <div className="space-y-5">
      <Link to="/warga/setoran" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-muted hover:text-text"><ArrowLeft className="size-4" /> Semua setoran</Link>
      <PageHeader title="Detail setoran" />
      <Card>
        <CardBody className="space-y-5">
          <SetoranHeader s={s!} />
          {prog && <div className="py-2"><Stepper {...prog} /></div>}
          <StatusNote s={s!} />
          <SetoranInfo s={s!} />
        </CardBody>
      </Card>
      <Card>
        <CardHeader title="Rincian sampah" />
        <CardBody><ItemsTable s={s!} /></CardBody>
      </Card>
      <Card>
        <CardHeader title="Riwayat status" />
        <CardBody><Timeline items={logItems(s!)} /></CardBody>
      </Card>
      {canCancel && <Button variant="danger" icon={<XCircle className="size-5" />} onClick={() => setCancel(true)}>Batalkan setoran</Button>}
      <ConfirmModal
        open={cancel}
        onClose={() => setCancel(false)}
        title="Batalkan setoran ini?"
        confirmLabel="Ya, batalkan"
        cancelLabel="Tidak, tetap lanjut"
        variant="danger"
        onConfirm={async () => {
          try {
            await wargaService.cancelSetoran(s!.id)
            toast.success('Setoran dibatalkan.')
            nav('/warga/setoran')
          } catch (e) {
            toast.error(errMsg(e))
            throw e
          }
        }}
      >
        <p>Setoran <strong>{s!.kode}</strong> akan dibatalkan dan tidak bisa dibuka kembali. Anda bisa mengajukan setoran baru kapan saja.</p>
      </ConfirmModal>
    </div>
  )
}
