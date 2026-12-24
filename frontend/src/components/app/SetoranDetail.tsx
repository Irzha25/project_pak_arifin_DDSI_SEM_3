import { Calendar, MapPin, Truck, UserRound } from 'lucide-react'
import type { SetoranView } from '@/services/views'
import { SetoranBadge } from '@/components/ui/Badge'
import { Stepper, Timeline } from '@/components/ui/Timeline'
import type { TimelineItem } from '@/components/ui/Timeline'
import { SETORAN_STATUS } from '@/lib/status'
import { berat, rupiah, tanggalJam } from '@/lib/format'
import { Banner } from '@/components/ui/Feedback'

const STEPS_JEMPUT = ['Diajukan', 'Ditugaskan', 'Dijemput', 'Diperiksa', 'Selesai']
const STEPS_ANTAR = ['Ditimbang', 'Diperiksa', 'Selesai']

export function setoranProgress(s: SetoranView): { steps: string[]; current: number; failedAt?: number } | null {
  if (s.status === 'dibatalkan' || s.status === 'ditolak') return null
  if (s.tipe === 'antar') {
    const cur = s.status === 'selesai' ? 3 : s.status === 'perlu_perbaikan' ? 1 : 1
    return { steps: STEPS_ANTAR, current: cur, failedAt: s.status === 'perlu_perbaikan' ? 1 : undefined }
  }
  const map: Record<string, number> = { diajukan: 0, ditugaskan: 1, dalam_penjemputan: 2, gagal_dijemput: 2, menunggu_verifikasi: 3, perlu_perbaikan: 3, selesai: 5 }
  const failed = s.status === 'gagal_dijemput' ? 2 : s.status === 'perlu_perbaikan' ? 3 : undefined
  return { steps: STEPS_JEMPUT, current: map[s.status] ?? 0, failedAt: failed }
}

export function ItemsTable({ s, compact }: { s: SetoranView; compact?: boolean }) {
  const hasBerat = s.items.some((i) => i.beratKg)
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] text-[15px]">
        <caption className="sr-only">Rincian sampah pada setoran {s.kode}</caption>
        <thead>
          <tr className="border-b border-line text-sm text-muted">
            <th scope="col" className="py-2 pr-3 text-left font-bold">Jenis</th>
            <th scope="col" className="px-3 py-2 text-right font-bold">Perkiraan</th>
            {hasBerat && <th scope="col" className="px-3 py-2 text-right font-bold">Berat asli</th>}
            {hasBerat && !compact && <th scope="col" className="px-3 py-2 text-right font-bold">Harga/kg</th>}
            {hasBerat && <th scope="col" className="py-2 pl-3 text-right font-bold">Subtotal</th>}
          </tr>
        </thead>
        <tbody>
          {s.items.map((i) => (
            <tr key={i.jenisId} className="border-b border-line/70">
              <td className="py-2.5 pr-3 font-semibold">{i.jenisNama}</td>
              <td className="px-3 py-2.5 text-right tabular-nums text-muted">{i.perkiraanKg ? berat(i.perkiraanKg) : '-'}</td>
              {hasBerat && <td className="px-3 py-2.5 text-right font-bold tabular-nums">{i.beratKg ? berat(i.beratKg) : '-'}</td>}
              {hasBerat && !compact && <td className="px-3 py-2.5 text-right tabular-nums">{i.hargaPerKg ? rupiah(i.hargaPerKg) : '-'}</td>}
              {hasBerat && <td className="py-2.5 pl-3 text-right font-bold tabular-nums">{i.subtotal !== undefined ? rupiah(i.subtotal) : '-'}</td>}
            </tr>
          ))}
        </tbody>
        {hasBerat && s.totalNilai !== undefined && (
          <tfoot>
            <tr className="bg-primary-soft/60 font-extrabold">
              <th scope="row" className="rounded-l-xl py-3 pl-3 text-left">Total</th>
              <td />
              <td className="px-3 py-3 text-right tabular-nums">{berat(s.totalKg ?? 0)}</td>
              {!compact && <td />}
              <td className="rounded-r-xl py-3 pr-3 text-right tabular-nums">{rupiah(s.totalNilai)}</td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
}

export function logItems(s: SetoranView): TimelineItem[] {
  return s.log
    .slice()
    .reverse()
    .map((l, i) => ({
      id: `${l.at}-${i}`,
      title: SETORAN_STATUS[l.to].label,
      meta: `${tanggalJam(l.at)} oleh ${l.byNama}`,
      note: l.alasan && l.alasan !== 'Dibatalkan oleh warga' ? <>Alasan: {l.alasan}</> : undefined,
      tone: SETORAN_STATUS[l.to].tone,
    }))
}

export function SetoranInfo({ s, showWarga }: { s: SetoranView; showWarga?: boolean }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-[15px] sm:grid-cols-2">
      {showWarga && (
        <div className="flex gap-2.5"><UserRound className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
          <div><dt className="text-sm text-muted">Warga</dt><dd className="font-bold">{s.wargaNama} <span className="font-normal text-muted">({s.wargaIdAnggota ?? 'belum ada ID'}, RT {s.wargaRt})</span></dd></div></div>
      )}
      <div className="flex gap-2.5"><Calendar className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
        <div><dt className="text-sm text-muted">{s.tipe === 'jemput' ? 'Jadwal jemput' : 'Jenis setoran'}</dt><dd className="font-bold">{s.tipe === 'jemput' && s.jadwal ? tanggalJam(s.jadwal) : 'Antar sendiri ke bank sampah'}</dd></div></div>
      {s.tipe === 'jemput' && (
        <div className="flex gap-2.5"><MapPin className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
          <div><dt className="text-sm text-muted">Alamat jemput</dt><dd className="font-bold">{s.alamat}</dd></div></div>
      )}
      <div className="flex gap-2.5"><Truck className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />
        <div><dt className="text-sm text-muted">Petugas</dt><dd className="font-bold">{s.petugasNama ?? 'Belum ditugaskan'}</dd></div></div>
    </dl>
  )
}

export function SetoranHeader({ s }: { s: SetoranView }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <p className="text-sm text-muted">Nomor setoran</p>
        <p className="text-xl font-extrabold tabular-nums">{s.kode}</p>
      </div>
      <SetoranBadge status={s.status} />
    </div>
  )
}

export function StatusNote({ s }: { s: SetoranView }) {
  const hint = SETORAN_STATUS[s.status].hint
  const tone = s.status === 'selesai' ? 'success' : ['ditolak', 'gagal_dijemput', 'dibatalkan'].includes(s.status) ? 'danger' : s.status === 'perlu_perbaikan' ? 'warning' : 'info'
  const showReason = ['ditolak', 'gagal_dijemput', 'perlu_perbaikan', 'dibatalkan'].includes(s.status) && s.alasan
  return (
    <Banner tone={tone}>
      {hint}
      {showReason && <> <strong>Alasan: {s.alasan}</strong></>}
    </Banner>
  )
}

export { Stepper }
