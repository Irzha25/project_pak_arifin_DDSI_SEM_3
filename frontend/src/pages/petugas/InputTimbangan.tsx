import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { petugasService } from '@/services/petugasService'
import { publicService } from '@/services/publicService'
import { Card, CardBody } from '@/components/ui/Card'
import { Banner, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { ConfirmModal } from '@/components/ui/Modal'
import { SetoranBadge } from '@/components/ui/Badge'
import { TimbanganForm } from '@/components/app/TimbanganForm'
import type { TRow } from '@/components/app/TimbanganForm'
import { newKey } from '@/components/app/TimbanganForm'
import { useToast } from '@/components/ui/Toast'
import { errMsg } from '@/services/errors'
import { berat, rupiah } from '@/lib/format'

export default function InputTimbangan() {
  const { id } = useParams()
  const nav = useNavigate()
  const toast = useToast()
  const { data: s, error, loading, reload } = useAsync(() => petugasService.getTugas(id!), [id])
  const { data: jenis } = useAsync(() => publicService.harga(), [])
  const [pending, setPending] = useState<{ rows: { jenisId: string; beratKg: number }[]; totalKg: number; totalNilai: number } | null>(null)

  const initial = useMemo<TRow[]>(
    () => (s?.items ?? []).map((i) => ({ key: newKey(), jenisId: i.jenisId, perkiraan: i.perkiraanKg, hargaTersimpan: i.hargaPerKg, berat: i.beratKg ? String(i.beratKg).replace('.', ',') : '', locked: true })),
    [s?.id],
  )
  if (error && !s) return <ErrorState message={error} onRetry={reload} />
  if ((loading && !s) || !s || !jenis) return <PageSkeleton />
  const editable = s.status === 'dalam_penjemputan' || s.status === 'perlu_perbaikan'
  // jenis nonaktif yang sudah ada di baris tetap ditampilkan
  const allJenis = [...jenis]

  return (
    <div className="space-y-5">
      <Link to="/petugas" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-muted hover:text-text"><ArrowLeft className="size-4" /> Kembali ke tugas</Link>
      <PageHeader title="Input timbangan" subtitle={<>Isi berat asli hasil timbangan. Baris tanpa berat diabaikan.</>} />
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-extrabold tabular-nums">{s.kode}</p>
            <p className="text-[15px] text-muted">{s.wargaNama} · RT {s.wargaRt}</p>
          </div>
          <SetoranBadge status={s.status} />
        </CardBody>
      </Card>
      {s.status === 'perlu_perbaikan' && s.alasan && <Banner tone="warning" title="Catatan dari Admin">{s.alasan}</Banner>}
      {!editable && <Banner tone="info">Tugas ini tidak bisa diubah lagi karena berstatus {s.status.replace('_', ' ')}.</Banner>}
      <Card>
        <CardBody>
          <TimbanganForm
            jenis={allJenis}
            initial={initial}
            disabled={!editable}
            submitLabel="Simpan & Kirim ke Admin"
            onSubmit={(rows, sum) => setPending({ rows, ...sum })}
          />
        </CardBody>
      </Card>
      <ConfirmModal
        open={!!pending}
        onClose={() => setPending(null)}
        title="Kirim hasil timbangan ke Admin?"
        confirmLabel="Ya, kirim"
        onConfirm={async () => {
          try {
            await petugasService.kirimTimbangan(s.id, pending!.rows)
            toast.success('Timbangan terkirim. Menunggu verifikasi Admin.')
            nav('/petugas')
          } catch (e) {
            toast.error(errMsg(e))
            throw e
          }
        }}
      >
        <p>Total <strong>{berat(pending?.totalKg ?? 0)}</strong> senilai <strong>{rupiah(pending?.totalNilai ?? 0)}</strong>. Setelah dikirim, Admin akan memeriksa. Saldo warga baru bertambah setelah disetujui.</p>
      </ConfirmModal>
    </div>
  )
}
