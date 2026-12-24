import { Link } from 'react-router-dom'
import { ClipboardCheck, Inbox, UserCheck, Wallet } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/adminService'
import { StatCard, Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Badge, SetoranBadge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import { EmptyState, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { BarsChart } from '@/components/ui/BarsChart'
import { rupiah, tanggal } from '@/lib/format'

interface Row { id: string; jenis: string; nama: string; ket: string; tgl: string; badge: React.ReactNode; to: string; label: string }

export default function AdminDashboard() {
  const { data, error, loading, reload } = useAsync(async () => {
    const [d, warga, tarik] = await Promise.all([adminService.dashboard(), adminService.listWarga(), adminService.listPenarikan()])
    return { ...d, warga: warga.filter((w) => w.status === 'menunggu_verifikasi'), tarik: tarik.filter((t) => t.status === 'diajukan') }
  }, [])
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />
  const { counts, antrean, perJenis, warga, tarik } = data!

  const rows: Row[] = [
    ...antrean.map((s) => ({
      id: s.id,
      jenis: s.status === 'menunggu_verifikasi' ? 'Verifikasi setoran' : s.status === 'gagal_dijemput' ? 'Gagal dijemput' : 'Pengajuan setoran',
      nama: s.wargaNama,
      ket: `${s.kode} · ${s.items.map((i) => i.jenisNama).join(', ')}`,
      tgl: tanggal(s.updatedAt),
      badge: <SetoranBadge status={s.status} />,
      to: s.status === 'menunggu_verifikasi' ? '/admin/verifikasi' : '/admin/pengajuan',
      label: s.status === 'menunggu_verifikasi' ? 'Periksa' : s.status === 'gagal_dijemput' ? 'Tangani' : 'Tugaskan',
    })),
    ...warga.map((w) => ({ id: w.id, jenis: 'Verifikasi warga', nama: w.nama, ket: `RT ${w.rt} · ${w.hp}`, tgl: tanggal(w.createdAt), badge: <Badge tone="warning">Menunggu Verifikasi</Badge>, to: '/admin/warga', label: 'Periksa' })),
    ...tarik.map((t) => ({ id: t.id, jenis: 'Penarikan saldo', nama: t.wargaNama, ket: `${t.kode} · ${rupiah(t.jumlah)}`, tgl: tanggal(t.createdAt), badge: <Badge tone="warning">Diajukan</Badge>, to: '/admin/penarikan', label: 'Proses' })),
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard Admin" subtitle="Yang perlu ditindaklanjuti hari ini." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard to="/admin/warga" label="Warga menunggu verifikasi" value={counts.wargaMenunggu} icon={<UserCheck className="size-5" />} tone={counts.wargaMenunggu ? 'amber' : 'default'} />
        <StatCard to="/admin/pengajuan" label="Pengajuan setoran baru" value={counts.pengajuanBaru} icon={<Inbox className="size-5" />} tone={counts.pengajuanBaru ? 'amber' : 'default'} />
        <StatCard to="/admin/verifikasi" label="Setoran menunggu verifikasi" value={counts.setoranMenunggu} icon={<ClipboardCheck className="size-5" />} tone={counts.setoranMenunggu ? 'amber' : 'default'} />
        <StatCard to="/admin/penarikan" label="Penarikan diajukan" value={counts.penarikanDiajukan} icon={<Wallet className="size-5" />} tone={counts.penarikanDiajukan ? 'amber' : 'default'} />
      </div>

      <Card>
        <CardHeader title="Antrean yang perlu ditindaklanjuti" subtitle={`${rows.length} item`} />
        <div className="pt-2">
          <DataTable
            caption="Antrean tindak lanjut"
            rows={rows}
            rowKey={(r) => r.jenis + r.id}
            empty={<EmptyState title="Antrean kosong">Semua pengajuan sudah ditangani. Bagus!</EmptyState>}
            columns={[
              { key: 'j', header: 'Jenis', primary: true, cell: (r) => r.jenis },
              { key: 'n', header: 'Warga', cell: (r) => <strong>{r.nama}</strong> },
              { key: 'k', header: 'Keterangan', cell: (r) => r.ket },
              { key: 't', header: 'Sejak', cell: (r) => r.tgl },
              { key: 'b', header: 'Status', cell: (r) => r.badge },
              { key: 'a', header: 'Aksi', actions: true, align: 'right', cell: (r) => <Button variant="secondary" to={r.to}>{r.label}</Button> },
            ]}
          />
        </div>
      </Card>

      <Card>
        <CardHeader title="Setoran selesai per jenis" subtitle="Total berat (kg) dari setoran yang sudah disetujui" action={<Link to="/admin/laporan" className="font-bold text-primary underline-offset-4 hover:underline">Lihat laporan</Link>} />
        <CardBody>{perJenis.length ? <BarsChart data={perJenis.map((p) => ({ label: p.nama, value: p.kg }))} unit="kg" horizontal height={Math.max(180, perJenis.length * 44)} /> : <EmptyState title="Belum ada setoran selesai" />}</CardBody>
      </Card>
    </div>
  )
}
