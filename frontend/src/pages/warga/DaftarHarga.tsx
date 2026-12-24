import { Info } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { publicService } from '@/services/publicService'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { Banner, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { WasteIcon } from '@/components/landing/WasteIcons'
import { rupiah } from '@/lib/format'

export default function DaftarHarga() {
  const { data, error, loading, reload } = useAsync(() => publicService.harga(), [])
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />
  return (
    <div className="space-y-5">
      <PageHeader title="Daftar harga" subtitle="Harga per kilogram untuk setiap jenis sampah." />
      <Banner tone="info"><span className="inline-flex items-start gap-2"><Info className="mt-0.5 size-4 shrink-0" aria-hidden />Harga bisa berubah. Harga tersimpan saat transaksi, jadi setoran yang sudah ditimbang tidak ikut berubah.</span></Banner>
      <Card>
        <DataTable
          caption="Daftar harga sampah"
          rows={data!}
          rowKey={(j) => j.id}
          columns={[
            { key: 'nama', header: 'Jenis sampah', primary: true, cell: (j) => <span className="inline-flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary"><WasteIcon kind={j.ikon} className="size-6" /></span>{j.nama}</span> },
            { key: 'kode', header: 'Kode', cell: (j) => j.kode },
            { key: 'harga', header: 'Harga per kg', align: 'right', cell: (j) => <strong className="tabular-nums">{rupiah(j.hargaPerKg)}</strong> },
          ]}
        />
      </Card>
    </div>
  )
}
