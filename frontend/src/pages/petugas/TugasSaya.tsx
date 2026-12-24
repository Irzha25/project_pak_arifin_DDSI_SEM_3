import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Clock, MapPin, Play, Scale, Wrench, XCircle } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { petugasService } from '@/services/petugasService'
import type { SetoranView } from '@/services/views'
import { Card, CardBody } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SetoranBadge } from '@/components/ui/Badge'
import { EmptyState, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { ReasonModal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { errMsg } from '@/services/errors'
import { berat, tanggalJam } from '@/lib/format'

const WORK = ['ditugaskan', 'dalam_penjemputan', 'perlu_perbaikan']

function TaskCard({ s, onBerangkat, onGagal, busy }: { s: SetoranView; onBerangkat: () => void; onGagal: () => void; busy: boolean }) {
  const nav = useNavigate()
  return (
    <Card>
      <CardBody className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted">Tugas</p>
            <p className="text-xl font-extrabold tabular-nums">{s.kode}</p>
          </div>
          <SetoranBadge status={s.status} />
        </div>
        <div className="grid gap-x-8 gap-y-2 text-[15px] sm:grid-cols-2">
          <p><span className="text-muted">Warga: </span><strong>{s.wargaNama}</strong> <span className="text-muted">(RT {s.wargaRt})</span></p>
          <p className="flex items-start gap-1.5"><Clock className="mt-1 size-4 shrink-0 text-muted" aria-hidden /><span>{s.jadwal ? tanggalJam(s.jadwal) : 'Antar sendiri'}</span></p>
          <p className="flex items-start gap-1.5 sm:col-span-2"><MapPin className="mt-1 size-4 shrink-0 text-muted" aria-hidden /><span>{s.alamat}</span></p>
          <p className="sm:col-span-2"><span className="text-muted">Perkiraan: </span>{s.items.map((i) => `${i.jenisNama} ${i.perkiraanKg ? berat(i.perkiraanKg) : ''}`.trim()).join(', ')}</p>
        </div>
        {s.status === 'perlu_perbaikan' && s.alasan && (
          <p className="flex items-start gap-2 rounded-xl bg-orange-500/10 p-3 text-[15px]"><AlertTriangle className="mt-0.5 size-5 shrink-0 text-[#b45309] dark:text-amber" aria-hidden /><span><strong>Dikembalikan Admin:</strong> {s.alasan}</span></p>
        )}
        {s.status === 'gagal_dijemput' && s.alasan && <p className="rounded-xl bg-danger/10 p-3 text-[15px]"><strong>Alasan gagal:</strong> {s.alasan}. Menunggu Admin menjadwalkan ulang atau membatalkan.</p>}
        <div className="flex flex-wrap gap-2">
          {s.status === 'ditugaskan' && <Button onClick={onBerangkat} loading={busy} icon={<Play className="size-4" />}>Berangkat</Button>}
          {s.status === 'dalam_penjemputan' && (
            <>
              <Button onClick={() => nav(`/petugas/tugas/${s.id}/timbang`)} icon={<Scale className="size-4" />}>Input Timbangan</Button>
              <Button variant="danger" onClick={onGagal} icon={<XCircle className="size-4" />}>Tandai Gagal Dijemput</Button>
            </>
          )}
          {s.status === 'perlu_perbaikan' && <Button onClick={() => nav(`/petugas/tugas/${s.id}/timbang`)} icon={<Wrench className="size-4" />}>Perbaiki</Button>}
        </div>
      </CardBody>
    </Card>
  )
}

export default function TugasSaya() {
  const { data, error, loading, reload } = useAsync(() => petugasService.tugasSaya(), [])
  const toast = useToast()
  const [busy, setBusy] = useState<string | null>(null)
  const [gagal, setGagal] = useState<SetoranView | null>(null)
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />

  const kerja = data!.filter((s) => WORK.includes(s.status)).sort((a, b) => (a.jadwal ?? '').localeCompare(b.jadwal ?? ''))
  const lain = data!.filter((s) => !WORK.includes(s.status))

  const berangkat = async (s: SetoranView) => {
    setBusy(s.id)
    try {
      await petugasService.berangkat(s.id)
      toast.success(`Berangkat ke rumah ${s.wargaNama}. Status: Dalam Penjemputan.`)
    } catch (e) {
      toast.error(errMsg(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Tugas saya" subtitle="Jemput, timbang, lalu catat berat aslinya. Admin akan memeriksa hasilnya." />
      <section aria-labelledby="h-kerja" className="space-y-4">
        <h2 id="h-kerja" className="text-xl font-extrabold">Perlu dikerjakan ({kerja.length})</h2>
        {kerja.length === 0 ? (
          <Card><EmptyState title="Tidak ada tugas aktif">Tugas baru muncul di sini setelah Admin menugaskan Anda.</EmptyState></Card>
        ) : (
          kerja.map((s) => <TaskCard key={s.id} s={s} busy={busy === s.id} onBerangkat={() => berangkat(s)} onGagal={() => setGagal(s)} />)
        )}
      </section>
      {lain.length > 0 && (
        <section aria-labelledby="h-lain" className="space-y-4">
          <h2 id="h-lain" className="text-xl font-extrabold">Sudah dikirim atau selesai</h2>
          {lain.map((s) => <TaskCard key={s.id} s={s} busy={false} onBerangkat={() => {}} onGagal={() => {}} />)}
        </section>
      )}
      <ReasonModal
        open={!!gagal}
        onClose={() => setGagal(null)}
        title="Tandai gagal dijemput"
        description={<>Tugas <strong>{gagal?.kode}</strong> untuk {gagal?.wargaNama}. Admin akan menjadwalkan ulang atau membatalkannya.</>}
        label="Alasan gagal dijemput"
        placeholder="Contoh: rumah kosong, sampah belum dipilah"
        confirmLabel="Tandai gagal"
        onConfirm={async (alasan) => {
          try {
            await petugasService.gagalDijemput(gagal!.id, alasan)
            toast.success('Ditandai Gagal Dijemput. Admin akan menindaklanjuti.')
          } catch (e) {
            toast.error(errMsg(e))
            throw e
          }
        }}
      />
    </div>
  )
}
