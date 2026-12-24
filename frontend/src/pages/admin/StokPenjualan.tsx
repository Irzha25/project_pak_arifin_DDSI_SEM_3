import { useState } from 'react'
import { PackageCheck } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/adminService'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { DataTable } from '@/components/ui/DataTable'
import { EmptyState, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { Input, Select } from '@/components/ui/Form'
import { ConfirmModal } from '@/components/ui/Modal'
import { useToast } from '@/components/ui/Toast'
import { WasteIcon } from '@/components/landing/WasteIcons'
import { errMsg } from '@/services/errors'
import { berat, parseDecimal, round2, rupiah, tanggalJam } from '@/lib/format'

export default function StokPenjualan() {
  const toast = useToast()
  const { data, error, loading, reload } = useAsync(() => adminService.stok(), [])
  const [f, setF] = useState({ pengepul: '', jenisId: '', kg: '', harga: '' })
  const [fe, setFe] = useState<Record<string, string>>({})
  const [confirm, setConfirm] = useState<{ pengepul: string; jenisId: string; beratKg: number; hargaJualPerKg: number } | null>(null)
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />

  const stokOf = (id: string) => data!.stok.find((s) => s.jenis.id === id)?.kg ?? 0
  const j = data!.stok.find((s) => s.jenis.id === f.jenisId)
  const kg = parseDecimal(f.kg)
  const harga = Number(f.harga)
  const total = kg > 0 && harga > 0 ? Math.round(kg * harga) : 0

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er: Record<string, string> = {}
    if (!f.pengepul.trim()) er.pengepul = 'Nama pengepul wajib diisi.'
    if (!f.jenisId) er.jenisId = 'Pilih jenis sampah.'
    if (!(kg > 0)) er.kg = 'Isi berat lebih dari 0.'
    else if (f.jenisId && round2(kg) > stokOf(f.jenisId)) er.kg = `Tidak boleh melebihi stok (${berat(stokOf(f.jenisId))}).`
    if (!(harga > 0)) er.harga = 'Isi harga jual lebih dari 0.'
    setFe(er)
    if (Object.keys(er).length) return
    setConfirm({ pengepul: f.pengepul, jenisId: f.jenisId, beratKg: round2(kg), hargaJualPerKg: harga })
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Stok dan penjualan" subtitle="Stok bertambah saat setoran disetujui dan berkurang saat dijual ke pengepul. Penjualan tidak mengubah saldo warga." />
      <Card>
        <CardHeader title="Stok per jenis" />
        <div className="pt-2">
          <DataTable
            caption="Stok sampah per jenis"
            rows={data!.stok}
            rowKey={(s) => s.jenis.id}
            columns={[
              { key: 'n', header: 'Jenis', primary: true, cell: (s) => <span className="inline-flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-primary-soft text-primary"><WasteIcon kind={s.jenis.ikon} className="size-6" /></span><strong>{s.jenis.nama}</strong></span> },
              { key: 'k', header: 'Stok', align: 'right', cell: (s) => <strong className="tabular-nums">{berat(s.kg)}</strong> },
              { key: 'v', header: 'Perkiraan nilai (harga beli)', align: 'right', cell: (s) => <span className="tabular-nums">{rupiah(s.kg * s.jenis.hargaPerKg)}</span> },
            ]}
          />
        </div>
      </Card>

      <Card>
        <CardHeader title="Catat penjualan ke pengepul" />
        <CardBody>
          <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
            <Input label="Nama pengepul" required value={f.pengepul} error={fe.pengepul} onChange={(e) => setF({ ...f, pengepul: e.target.value })} />
            <Select label="Jenis sampah" required value={f.jenisId} error={fe.jenisId} onChange={(e) => setF({ ...f, jenisId: e.target.value })}>
              <option value="">Pilih jenis…</option>
              {data!.stok.map((s) => <option key={s.jenis.id} value={s.jenis.id} disabled={s.kg <= 0}>{s.jenis.nama} (stok {berat(s.kg)})</option>)}
            </Select>
            <Input label="Berat dijual (kg)" required inputMode="decimal" value={f.kg} error={fe.kg} hint={j ? `Stok tersedia ${berat(j.kg)}` : undefined} onChange={(e) => setF({ ...f, kg: e.target.value })} />
            <Input label="Harga jual per kg (Rp)" required inputMode="numeric" value={f.harga} error={fe.harga} onChange={(e) => setF({ ...f, harga: e.target.value.replace(/\D/g, '') })} />
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-primary-soft p-4 sm:col-span-2">
              <div><p className="text-sm text-muted">Total penjualan</p><p className="text-2xl font-extrabold tabular-nums text-primary">{rupiah(total)}</p></div>
              <Button type="submit" icon={<PackageCheck className="size-4" />}>Catat penjualan</Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Riwayat penjualan" />
        <div className="pt-2">
          <DataTable
            caption="Riwayat penjualan ke pengepul"
            rows={data!.penjualan}
            rowKey={(p) => p.id}
            empty={<EmptyState title="Belum ada penjualan">Penjualan yang Anda catat akan tampil di sini.</EmptyState>}
            columns={[
              { key: 'k', header: 'Nomor', primary: true, cell: (p) => <span className="font-extrabold tabular-nums">{p.kode}</span> },
              { key: 't', header: 'Waktu', cell: (p) => tanggalJam(p.at) },
              { key: 'p', header: 'Pengepul', cell: (p) => p.pengepul },
              { key: 'j', header: 'Jenis', cell: (p) => p.jenisNama },
              { key: 'b', header: 'Berat', align: 'right', cell: (p) => berat(p.beratKg) },
              { key: 'h', header: 'Harga/kg', align: 'right', cell: (p) => rupiah(p.hargaJualPerKg) },
              { key: 'tot', header: 'Total', align: 'right', cell: (p) => <strong>{rupiah(p.total)}</strong> },
            ]}
          />
        </div>
      </Card>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)} title="Catat penjualan ini?" confirmLabel="Ya, catat" onConfirm={async () => { try { await adminService.catatPenjualan(confirm!); toast.success('Penjualan dicatat. Stok berkurang.'); setF({ pengepul: '', jenisId: '', kg: '', harga: '' }) } catch (e) { toast.error(errMsg(e)); throw e } }}>
        <p>Jual <strong>{berat(confirm?.beratKg ?? 0)}</strong> {data!.stok.find((s) => s.jenis.id === confirm?.jenisId)?.jenis.nama} ke <strong>{confirm?.pengepul}</strong> seharga <strong>{rupiah(Math.round((confirm?.beratKg ?? 0) * (confirm?.hargaJualPerKg ?? 0)))}</strong>. Stok berkurang dan tindakan ini tidak bisa dibatalkan.</p>
      </ConfirmModal>
    </div>
  )
}
