import { useState } from 'react'
import { Check, ClipboardList, Undo2 } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/adminService'
import type { SetoranView } from '@/services/views'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Banner, EmptyState, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { ConfirmModal, Modal, ReasonModal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { ItemsTable, SetoranInfo } from '@/components/app/SetoranDetail'
import { errMsg } from '@/services/errors'
import { berat, rupiah, tanggalJam } from '@/lib/format'

export default function VerifikasiSetoran() {
  const toast = useToast()
  const { data, error, loading, reload } = useAsync(async () => (await adminService.listSetoran()).filter((s) => s.status === 'menunggu_verifikasi'), [])
  const [detail, setDetail] = useState<SetoranView | null>(null)
  const [act, setAct] = useState<'setuju' | 'kembali' | null>(null)
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />
  const live = detail ? data!.find((s) => s.id === detail.id) ?? null : null
  const wrap = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn()
      toast.success(ok)
      setDetail(null)
    } catch (e) {
      toast.error(errMsg(e))
      throw e
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Verifikasi setoran" subtitle="Periksa hasil timbangan petugas. Saldo warga dan stok baru bertambah setelah Anda menyetujui." />
      {!data!.length ? (
        <Card><EmptyState title="Tidak ada setoran yang menunggu" icon={<ClipboardList className="size-8" />}>Hasil timbangan dari petugas akan muncul di sini untuk diperiksa.</EmptyState></Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {data!.map((s) => (
            <li key={s.id}>
              <Card className="h-full">
                <div className="flex h-full flex-col gap-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-extrabold tabular-nums">{s.kode}</p>
                      <p className="text-[15px] text-muted">{s.wargaNama} · {s.tipe === 'antar' ? 'Antar sendiri' : 'Jemput'}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-extrabold tabular-nums text-primary">{rupiah(s.totalNilai ?? 0)}</p>
                      <p className="text-sm text-muted">{berat(s.totalKg ?? 0)}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted">Ditimbang {s.petugasNama} · {tanggalJam(s.updatedAt)}</p>
                  <p className="text-[15px]">{s.items.map((i) => `${i.jenisNama} ${berat(i.beratKg ?? 0)}`).join(', ')}</p>
                  <Button className="mt-auto" onClick={() => setDetail(s)}>Periksa</Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <Modal
        open={!!live && !act}
        onClose={() => setDetail(null)}
        title={`Periksa ${live?.kode ?? ''}`}
        size="lg"
        footer={live && (
          <>
            <Button variant="secondary" onClick={() => setAct('kembali')} icon={<Undo2 className="size-4" />}>Kembalikan</Button>
            <Button onClick={() => setAct('setuju')} icon={<Check className="size-4" />} className="bg-success hover:bg-[#15803d]">Setujui (saldo &amp; stok +)</Button>
          </>
        )}
      >
        {live && (
          <div className="space-y-5">
            <SetoranInfo s={live} showWarga />
            <ItemsTable s={live} />
            <Banner tone="info">Cocokkan berat asli dengan perkiraan warga. Kalau ada angka yang janggal, kembalikan ke petugas dengan alasan.</Banner>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={act === 'setuju' && !!live}
        onClose={() => setAct(null)}
        title="Setujui setoran ini?"
        confirmLabel="Ya, setujui"
        onConfirm={() => wrap(() => adminService.setujuiSetoran(live!.id), `Disetujui. Saldo ${live!.wargaNama} bertambah ${rupiah(live!.totalNilai ?? 0)}.`).then(() => setAct(null))}
      >
        <p>Saldo <strong>{live?.wargaNama}</strong> bertambah <strong>{rupiah(live?.totalNilai ?? 0)}</strong> dan stok bertambah <strong>{berat(live?.totalKg ?? 0)}</strong>.</p>
        <p className="font-bold text-danger">Tindakan ini tidak bisa dibatalkan.</p>
      </ConfirmModal>
      <ReasonModal
        open={act === 'kembali' && !!live}
        onClose={() => setAct(null)}
        title="Kembalikan ke petugas"
        description={<>Setoran <strong>{live?.kode}</strong> kembali ke {live?.petugasNama} untuk diperbaiki. Saldo tidak berubah.</>}
        label="Apa yang perlu diperbaiki?"
        placeholder="Contoh: berat kardus tampak terbalik, mohon timbang ulang"
        confirmLabel="Kembalikan"
        variant="primary"
        onConfirm={(a) => wrap(() => adminService.kembalikanSetoran(live!.id, a), 'Dikembalikan ke petugas.').then(() => setAct(null))}
      />
    </div>
  )
}
