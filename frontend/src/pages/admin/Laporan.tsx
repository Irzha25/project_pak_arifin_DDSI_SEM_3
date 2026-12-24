import { useState } from 'react'
import { Download } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/adminService'
import { Card, CardBody, CardHeader, StatCard } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import { EmptyState, ErrorState, PageHeader, Skeleton } from '@/components/ui/Feedback'
import { Input } from '@/components/ui/Form'
import { Badge } from '@/components/ui/Badge'
import { useToast } from '@/components/ui/Toast'
import { SETORAN_STATUS } from '@/lib/status'
import type { SetoranStatus } from '@/data/types'
import { berat, rupiah, tanggal, toLocalInput } from '@/lib/format'

const ymd = (d: Date) => toLocalInput(d).slice(0, 10)

function download(name: string, text: string) {
  const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
const csvCell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`

export default function Laporan() {
  const toast = useToast()
  const now = new Date()
  const [dari, setDari] = useState(ymd(new Date(now.getFullYear(), now.getMonth(), 1)))
  const [sampai, setSampai] = useState(ymd(now))
  const { data, error, loading, reload } = useAsync(() => adminService.laporan(dari, sampai), [dari, sampai])
  const bad = dari > sampai

  const preset = (days: number | 'bulan' | 'semua') => {
    const end = new Date()
    setSampai(ymd(end))
    if (days === 'bulan') setDari(ymd(new Date(end.getFullYear(), end.getMonth(), 1)))
    else if (days === 'semua') setDari('2020-01-01')
    else setDari(ymd(new Date(end.getTime() - days * 86400000)))
  }

  const exportCsv = () => {
    if (!data) return
    const lines = [
      ['Laporan SetorKu', `${dari} s.d. ${sampai}`],
      [],
      ['Ringkasan'],
      ['Jumlah setoran diajukan', data.jumlahSetoran],
      ['Setoran selesai (kg)', data.totalKg],
      ['Nilai setoran selesai (Rp)', data.totalNilai],
      ['Penarikan dibayar (Rp)', data.penarikanDibayar],
      ['Penjualan ke pengepul (Rp)', data.penjualan],
      ['Saldo seluruh warga (Rp)', data.saldoWarga],
      ['Saldo ditahan (Rp)', data.saldoDitahan],
      [],
      ['Per jenis', 'Setoran (kg)', 'Nilai (Rp)', 'Stok (kg)'],
      ...data.perJenis.map((p) => [p.nama, p.kg, p.nilai, p.stok]),
      [],
      ['Daftar setoran selesai'],
      ['Nomor', 'Tanggal', 'Warga', 'Tipe', 'Berat (kg)', 'Nilai (Rp)'],
      ...data.baris.map((b) => [b.kode, b.tanggal.slice(0, 10), b.warga, b.tipe, b.kg, b.nilai]),
    ]
    download(`laporan-setorku-${dari}_${sampai}.csv`, lines.map((r) => r.map(csvCell).join(',')).join('\n'))
    toast.success('Laporan CSV diunduh.')
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Laporan" subtitle="Ringkasan setoran, saldo, dan stok untuk periode yang dipilih." action={<Button onClick={exportCsv} disabled={!data || bad} icon={<Download className="size-4" />}>Ekspor CSV</Button>} />
      <Card>
        <CardBody className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Dari tanggal" type="date" value={dari} max={sampai} onChange={(e) => setDari(e.target.value)} />
            <Input label="Sampai tanggal" type="date" value={sampai} min={dari} error={bad ? 'Tanggal akhir harus setelah tanggal awal.' : null} onChange={(e) => setSampai(e.target.value)} />
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Pilihan cepat periode">
            <Button variant="secondary" onClick={() => preset('bulan')}>Bulan ini</Button>
            <Button variant="secondary" onClick={() => preset(30)}>30 hari terakhir</Button>
            <Button variant="secondary" onClick={() => preset(90)}>90 hari terakhir</Button>
            <Button variant="secondary" onClick={() => preset('semua')}>Semua</Button>
          </div>
        </CardBody>
      </Card>

      {error && !data ? <ErrorState message={error} onRetry={reload} /> : loading && !data ? <Skeleton className="h-72" /> : data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard tone="forest" label="Setoran selesai" value={berat(data.totalKg)} hint={rupiah(data.totalNilai)} />
            <StatCard label="Setoran diajukan" value={data.jumlahSetoran} hint="pada periode ini" />
            <StatCard label="Penarikan dibayar" value={rupiah(data.penarikanDibayar)} />
            <StatCard label="Penjualan ke pengepul" value={rupiah(data.penjualan)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Saldo seluruh warga" value={rupiah(data.saldoWarga)} hint="posisi saat ini" />
            <StatCard label="Saldo ditahan" value={rupiah(data.saldoDitahan)} hint="penarikan yang belum diproses" />
          </div>
          <Card>
            <CardHeader title="Per jenis sampah" subtitle="Setoran selesai pada periode dan stok saat ini" />
            <div className="pt-2">
              <DataTable
                caption="Laporan per jenis"
                rows={data.perJenis}
                rowKey={(p) => p.nama}
                empty={<EmptyState title="Belum ada data pada periode ini" />}
                columns={[
                  { key: 'n', header: 'Jenis', primary: true, cell: (p) => <strong>{p.nama}</strong> },
                  { key: 'k', header: 'Setoran', align: 'right', cell: (p) => berat(p.kg) },
                  { key: 'v', header: 'Nilai', align: 'right', cell: (p) => rupiah(p.nilai) },
                  { key: 's', header: 'Stok saat ini', align: 'right', cell: (p) => berat(p.stok) },
                ]}
              />
            </div>
          </Card>
          <Card>
            <CardHeader title="Status pengajuan pada periode" />
            <CardBody className="flex flex-wrap gap-2">
              {data.perStatus.length ? data.perStatus.map(([st, n]) => <Badge key={st} tone={SETORAN_STATUS[st as SetoranStatus].tone}>{SETORAN_STATUS[st as SetoranStatus].label}: {n}</Badge>) : <p className="text-muted">Tidak ada pengajuan pada periode ini.</p>}
            </CardBody>
          </Card>
          <Card>
            <CardHeader title="Daftar setoran selesai" />
            <div className="pt-2">
              <DataTable
                caption="Setoran selesai"
                rows={data.baris}
                rowKey={(b) => b.kode}
                empty={<EmptyState title="Belum ada setoran selesai pada periode ini" />}
                columns={[
                  { key: 'k', header: 'Nomor', primary: true, cell: (b) => <span className="font-extrabold tabular-nums">{b.kode}</span> },
                  { key: 't', header: 'Tanggal', cell: (b) => tanggal(b.tanggal) },
                  { key: 'w', header: 'Warga', cell: (b) => b.warga },
                  { key: 'tp', header: 'Tipe', cell: (b) => (b.tipe === 'antar' ? 'Antar sendiri' : 'Jemput') },
                  { key: 'kg', header: 'Berat', align: 'right', cell: (b) => berat(b.kg) },
                  { key: 'n', header: 'Nilai', align: 'right', cell: (b) => <strong>{rupiah(b.nilai)}</strong> },
                ]}
              />
            </div>
          </Card>
        </>
      )}
    </div>
  )
}
