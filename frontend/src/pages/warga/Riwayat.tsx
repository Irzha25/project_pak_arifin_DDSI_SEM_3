import { useAsync } from '@/hooks/useAsync'
import { wargaService } from '@/services/wargaService'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { EmptyState, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { rupiah, tanggalJam } from '@/lib/format'
import { cn } from '@/lib/cn'

export default function Riwayat() {
  const { data, error, loading, reload } = useAsync(() => wargaService.listMutasi(), [])
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />
  return (
    <div>
      <PageHeader title="Riwayat saldo" subtitle="Setiap perubahan saldo tercatat di sini: setoran yang disetujui dan penarikan yang dibayar." />
      <Card>
        <DataTable
          caption="Mutasi saldo"
          rows={data!}
          rowKey={(m) => m.id}
          empty={<EmptyState title="Belum ada mutasi saldo">Saldo Anda akan tercatat di sini setelah setoran pertama disetujui Admin.</EmptyState>}
          columns={[
            { key: 'tgl', header: 'Waktu', primary: true, cell: (m) => tanggalJam(m.at) },
            { key: 'ket', header: 'Keterangan', cell: (m) => m.keterangan },
            { key: 'jml', header: 'Jumlah', align: 'right', cell: (m) => <strong className={cn('tabular-nums', m.jumlah >= 0 ? 'text-success' : 'text-danger')}>{m.jumlah >= 0 ? '+' : '-'}{rupiah(Math.abs(m.jumlah))}</strong> },
            { key: 'saldo', header: 'Saldo setelahnya', align: 'right', cell: (m) => <span className="tabular-nums">{rupiah(m.saldoSetelah)}</span> },
          ]}
        />
      </Card>
    </div>
  )
}
