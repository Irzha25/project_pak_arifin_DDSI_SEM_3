import { Link } from 'react-router-dom'
import { BadgeCheck, Banknote, Lock, PackagePlus, Wallet } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { wargaService } from '@/services/wargaService'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AkunBadge, SetoranBadge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import { EmptyState, ErrorState, PageHeader, PageSkeleton, Banner } from '@/components/ui/Feedback'
import { rupiah, tanggal } from '@/lib/format'

export default function WargaDashboard() {
  const { data, error, loading, reload } = useAsync(() => wargaService.dashboard(), [])
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />
  const { user, terbaru, adaPenarikanDiajukan } = data!
  const aktif = user.status === 'aktif'
  const tersedia = user.saldoTotal - user.saldoDitahan
  return (
    <div className="space-y-6">
      <PageHeader title={`Halo, ${user.nama.split(' ')[0]}`} subtitle="Ringkasan tabungan sampah Anda." />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard tone="forest" label="Saldo total" value={rupiah(user.saldoTotal)} icon={<Wallet className="size-5" />} hint="Semua setoran yang sudah disetujui" />
        <StatCard tone={user.saldoDitahan ? 'amber' : 'default'} label="Saldo ditahan" value={rupiah(user.saldoDitahan)} icon={<Lock className="size-5" />} hint={user.saldoDitahan ? 'Sedang diajukan untuk ditarik' : 'Tidak ada penarikan berjalan'} />
        <StatCard label="Saldo tersedia" value={rupiah(tersedia)} icon={<Banknote className="size-5" />} hint="Bisa ditarik sekarang" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
        <Card>
          <CardBody className="flex flex-wrap items-center gap-x-8 gap-y-3">
            <div>
              <p className="text-sm text-muted">ID Anggota</p>
              <p className="flex items-center gap-2 text-2xl font-extrabold tabular-nums"><BadgeCheck className="size-6 text-primary" aria-hidden />{user.idAnggota ?? 'Belum ada'}</p>
            </div>
            <div>
              <p className="mb-1 text-sm text-muted">Status akun</p>
              <AkunBadge status={user.status} />
            </div>
            <p className="max-w-xs text-sm text-muted">Bawa ID Anggota saat menyetor langsung ke bank sampah.</p>
          </CardBody>
        </Card>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <Button to="/warga/ajukan" disabled={!aktif} large icon={<PackagePlus className="size-5" />}>Ajukan Setoran</Button>
          <Button variant="secondary" to="/warga/penarikan" disabled={!aktif} large icon={<Wallet className="size-5" />}>Ajukan Penarikan</Button>
        </div>
      </div>
      {!aktif && <Banner tone="info">Tombol transaksi aktif setelah akun Anda disetujui Admin.</Banner>}
      {adaPenarikanDiajukan && <Banner tone="info" title="Penarikan sedang diproses">Admin akan membayarnya tunai atau transfer. Statusnya ada di menu Penarikan Saldo.</Banner>}

      <Card>
        <CardHeader title="Setoran terbaru" action={<Button variant="ghost" to="/warga/setoran">Lihat semua</Button>} />
        <div className="pt-2">
          <DataTable
            caption="Setoran terbaru"
            rows={terbaru}
            rowKey={(s) => s.id}
            empty={<EmptyState title="Belum ada setoran" action={aktif ? <Button to="/warga/ajukan">Ajukan setoran pertama</Button> : undefined}>Setoran Anda akan tampil di sini beserta statusnya.</EmptyState>}
            columns={[
              { key: 'kode', header: 'Nomor', primary: true, cell: (s) => <Link to={`/warga/setoran/${s.id}`} className="font-extrabold text-primary underline-offset-4 hover:underline">{s.kode}</Link> },
              { key: 'tgl', header: 'Tanggal', cell: (s) => tanggal(s.jadwal ?? s.createdAt) },
              { key: 'jenis', header: 'Jenis', cell: (s) => s.items.map((i) => i.jenisNama).join(', ') },
              { key: 'nilai', header: 'Nilai', align: 'right', cell: (s) => (s.totalNilai !== undefined ? rupiah(s.totalNilai) : '-') },
              { key: 'st', header: 'Status', cell: (s) => <SetoranBadge status={s.status} /> },
            ]}
          />
        </div>
      </Card>
    </div>
  )
}
