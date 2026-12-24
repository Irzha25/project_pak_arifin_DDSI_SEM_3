import { useState } from 'react'
import { Banknote, X } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/adminService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { PenarikanBadge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import { Banner, EmptyState, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { Input, Select } from '@/components/ui/Form'
import { Modal, ReasonModal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { errMsg } from '@/services/errors'
import { rupiah, tanggalJam } from '@/lib/format'

type Item = Awaited<ReturnType<typeof adminService.listPenarikan>>[number]

export default function PenarikanAdmin() {
  const toast = useToast()
  const { data, error, loading, reload } = useAsync(() => adminService.listPenarikan(), [])
  const [tab, setTab] = useState<'diajukan' | 'semua'>('diajukan')
  const [pay, setPay] = useState<Item | null>(null)
  const [tolak, setTolak] = useState<Item | null>(null)
  const [metode, setMetode] = useState<'tunai' | 'transfer' | ''>('')
  const [bukti, setBukti] = useState('')
  const [fe, setFe] = useState<{ metode?: string; bukti?: string }>({})
  const [busy, setBusy] = useState(false)
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />

  const diajukan = data!.filter((p) => p.status === 'diajukan')
  const rows = tab === 'diajukan' ? diajukan : data!

  const open = (p: Item) => { setPay(p); setMetode(''); setBukti(''); setFe({}) }
  const submit = async () => {
    const e: typeof fe = {}
    if (!metode) e.metode = 'Pilih metode pembayaran.'
    if (!bukti.trim()) e.bukti = 'Bukti pembayaran wajib diisi.'
    setFe(e)
    if (e.metode || e.bukti) return
    setBusy(true)
    try {
      await adminService.bayarPenarikan(pay!.id, metode as 'tunai' | 'transfer', bukti)
      toast.success(`Penarikan ${pay!.kode} dibayar. Saldo ${pay!.wargaNama} berkurang ${rupiah(pay!.jumlah)}.`)
      setPay(null)
    } catch (e2) {
      toast.error(errMsg(e2))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Penarikan saldo" subtitle="Bayar tunai atau transfer, lalu catat buktinya. Saldo warga berkurang setelah Anda menyetujui." />
      <Tabs label="Filter penarikan" value={tab} onChange={setTab} className="sm:max-w-md" tabs={[{ id: 'diajukan', label: `Diajukan (${diajukan.length})` }, { id: 'semua', label: 'Semua' }]} />
      <Card>
        <DataTable
          caption="Penarikan saldo"
          rows={rows}
          rowKey={(p) => p.id}
          empty={<EmptyState title="Tidak ada pengajuan penarikan" icon={<Banknote className="size-8" />}>Pengajuan dari warga akan muncul di sini.</EmptyState>}
          columns={[
            { key: 'k', header: 'Nomor', primary: true, cell: (p) => <span className="font-extrabold tabular-nums">{p.kode}</span> },
            { key: 'w', header: 'Warga', cell: (p) => <span><strong>{p.wargaNama}</strong><span className="block text-sm font-normal text-muted">{p.idAnggota}</span></span> },
            { key: 't', header: 'Diajukan', cell: (p) => tanggalJam(p.createdAt) },
            { key: 'j', header: 'Jumlah', align: 'right', cell: (p) => <strong className="tabular-nums">{rupiah(p.jumlah)}</strong> },
            { key: 'st', header: 'Status', cell: (p) => <PenarikanBadge status={p.status} /> },
            { key: 'ket', header: 'Keterangan', cell: (p) => <span className="block max-w-[240px] text-sm">{p.status === 'disetujui' ? `${p.metode === 'tunai' ? 'Tunai' : 'Transfer'}: ${p.bukti}` : p.status === 'ditolak' ? `Ditolak: ${p.alasan}` : `Saldo warga ${rupiah(p.saldoTotal)}`}</span> },
            { key: 'a', header: 'Aksi', actions: true, cell: (p) => p.status === 'diajukan' ? (<><Button onClick={() => open(p)} icon={<Banknote className="size-4" />}>Setujui &amp; Bayar</Button><Button variant="danger" onClick={() => setTolak(p)} icon={<X className="size-4" />}>Tolak</Button></>) : null },
          ]}
        />
      </Card>

      <Modal open={!!pay} onClose={() => setPay(null)} title="Setujui dan bayar" footer={<><Button variant="secondary" onClick={() => setPay(null)}>Batal</Button><Button loading={busy} onClick={submit}>Konfirmasi pembayaran</Button></>}>
        <form noValidate className="space-y-4" onSubmit={(e) => { e.preventDefault(); void submit() }}>
          <p className="text-[15px]">Bayar <strong>{rupiah(pay?.jumlah ?? 0)}</strong> kepada <strong>{pay?.wargaNama}</strong>.</p>
          <Select data-autofocus label="Metode pembayaran" required value={metode} error={fe.metode} onChange={(e) => setMetode(e.target.value as 'tunai' | 'transfer')}>
            <option value="">Pilih metode…</option>
            <option value="tunai">Tunai</option>
            <option value="transfer">Transfer</option>
          </Select>
          <Input label="Bukti pembayaran" required value={bukti} error={fe.bukti} placeholder={metode === 'transfer' ? 'Contoh: Transfer BCA, ref 8841023' : 'Contoh: Tanda terima no. 012'} hint="Nomor referensi transfer atau nomor tanda terima." onChange={(e) => setBukti(e.target.value)} />
          <Banner tone="warning">Setelah dikonfirmasi, saldo warga langsung berkurang dan tindakan ini tidak bisa dibatalkan.</Banner>
        </form>
      </Modal>
      <ReasonModal open={!!tolak} onClose={() => setTolak(null)} title="Tolak penarikan" description={<>Penarikan <strong>{tolak?.kode}</strong> ({rupiah(tolak?.jumlah ?? 0)}) ditolak dan saldo yang ditahan dikembalikan ke saldo tersedia.</>} placeholder="Contoh: nomor HP tidak bisa dihubungi" confirmLabel="Tolak penarikan" onConfirm={async (a) => { try { await adminService.tolakPenarikan(tolak!.id, a); toast.success('Penarikan ditolak. Saldo ditahan dikembalikan.') } catch (e) { toast.error(errMsg(e)); throw e } }} />
    </div>
  )
}
