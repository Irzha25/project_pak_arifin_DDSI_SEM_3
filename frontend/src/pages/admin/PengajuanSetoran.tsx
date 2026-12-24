import { useState } from 'react'
import { CalendarClock, Eye, Truck, X } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/adminService'
import type { SetoranView } from '@/services/views'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { SetoranBadge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import { Banner, EmptyState, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { Input, Select } from '@/components/ui/Form'
import { Modal, ReasonModal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { Timeline } from '@/components/ui/Timeline'
import { useToast } from '@/components/ui/Toast'
import { ItemsTable, SetoranHeader, SetoranInfo, StatusNote, logItems } from '@/components/app/SetoranDetail'
import { errMsg } from '@/services/errors'
import { tanggal, tanggalJam, toLocalInput } from '@/lib/format'

type Tab = 'tindak' | 'jalan' | 'semua'
type Act = { kind: 'tugas' | 'tolak' | 'ulang' | 'batal' | 'detail'; s: SetoranView }

export default function PengajuanSetoran() {
  const toast = useToast()
  const { data, error, loading, reload } = useAsync(() => adminService.listSetoran(), [])
  const { data: petugas } = useAsync(() => adminService.petugasAktif(), [])
  const [tab, setTab] = useState<Tab>('tindak')
  const [act, setAct] = useState<Act | null>(null)
  const [pid, setPid] = useState('')
  const [jadwal, setJadwal] = useState('')
  const [err, setErr] = useState<string | null>(null)
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />

  const tindak = data!.filter((s) => s.status === 'diajukan' || s.status === 'gagal_dijemput')
  const jalan = data!.filter((s) => s.status === 'ditugaskan' || s.status === 'dalam_penjemputan')
  const rows = tab === 'tindak' ? tindak : tab === 'jalan' ? jalan : data!
  const openAct = (kind: Act['kind'], s: SetoranView) => {
    setAct({ kind, s })
    setPid(kind === 'ulang' ? (s.petugasId ?? '') : '')
    setJadwal('')
    setErr(null)
  }
  const done = () => setAct(null)
  const wrap = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn()
      toast.success(ok)
    } catch (e) {
      toast.error(errMsg(e))
      throw e
    }
  }
  const submitTugas = async () => {
    if (!pid) return setErr('Pilih petugas lebih dulu.')
    try { await wrap(() => adminService.tugaskan(act!.s.id, pid), 'Petugas ditugaskan. Status: Ditugaskan.'); done() } catch { /* toast sudah tampil */ }
  }
  const submitUlang = async () => {
    if (!jadwal) return setErr('Pilih jadwal baru.')
    if (!pid) return setErr('Pilih petugas lebih dulu.')
    try { await wrap(() => adminService.jadwalkanUlang(act!.s.id, jadwal, pid), 'Dijadwalkan ulang. Status kembali ke Ditugaskan.'); done() } catch { /* toast sudah tampil */ }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Pengajuan setoran" subtitle="Tugaskan petugas, tolak pengajuan, atau tangani setoran yang gagal dijemput." />
      <Tabs label="Filter pengajuan" value={tab} onChange={setTab} className="sm:max-w-xl" tabs={[{ id: 'tindak', label: `Perlu tindakan (${tindak.length})` }, { id: 'jalan', label: `Berjalan (${jalan.length})` }, { id: 'semua', label: 'Semua' }]} />
      <Card>
        <DataTable
          caption="Pengajuan setoran"
          rows={rows}
          rowKey={(s) => s.id}
          empty={<EmptyState title="Tidak ada data">{tab === 'tindak' ? 'Semua pengajuan sudah ditangani.' : 'Belum ada setoran pada daftar ini.'}</EmptyState>}
          columns={[
            { key: 'k', header: 'Nomor', primary: true, cell: (s) => <span className="font-extrabold tabular-nums">{s.kode}</span> },
            { key: 'w', header: 'Warga', cell: (s) => <span><strong>{s.wargaNama}</strong><span className="block text-sm font-normal text-muted">RT {s.wargaRt}</span></span> },
            { key: 'j', header: 'Jadwal', cell: (s) => (s.jadwal ? tanggalJam(s.jadwal) : 'Antar sendiri') },
            { key: 'i', header: 'Jenis', cell: (s) => <span className="block max-w-[200px] text-sm">{s.items.map((i) => i.jenisNama).join(', ')}</span> },
            { key: 'p', header: 'Petugas', cell: (s) => s.petugasNama ?? '-' },
            { key: 's', header: 'Status', cell: (s) => <span><SetoranBadge status={s.status} />{s.status === 'gagal_dijemput' && s.alasan && <span className="mt-1 block max-w-[220px] text-left text-sm font-normal text-muted">{s.alasan}</span>}</span> },
            {
              key: 'a', header: 'Aksi', actions: true, cell: (s) => (
                <>
                  {s.status === 'diajukan' && (<><Button onClick={() => openAct('tugas', s)} icon={<Truck className="size-4" />}>Tugaskan</Button><Button variant="danger" onClick={() => openAct('tolak', s)} icon={<X className="size-4" />}>Tolak</Button></>)}
                  {s.status === 'gagal_dijemput' && (<><Button onClick={() => openAct('ulang', s)} icon={<CalendarClock className="size-4" />}>Jadwalkan Ulang</Button><Button variant="danger" onClick={() => openAct('batal', s)}>Batalkan</Button></>)}
                  <Button variant="ghost" onClick={() => openAct('detail', s)} icon={<Eye className="size-4" />}>Detail</Button>
                </>
              ),
            },
          ]}
        />
      </Card>

      <Modal open={act?.kind === 'tugas'} onClose={done} title="Tugaskan petugas" footer={<><Button variant="secondary" onClick={done}>Batal</Button><Button onClick={submitTugas}>Tugaskan</Button></>}>
        <div className="space-y-4">
          <p className="text-[15px]">Setoran <strong>{act?.s.kode}</strong> dari {act?.s.wargaNama}, jemput {act?.s.jadwal && tanggalJam(act.s.jadwal)}.</p>
          <Select data-autofocus label="Petugas" required value={pid} error={err} onChange={(e) => { setPid(e.target.value); setErr(null) }}>
            <option value="">Pilih petugas aktif…</option>
            {(petugas ?? []).map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
          </Select>
        </div>
      </Modal>
      <ReasonModal open={act?.kind === 'tolak'} onClose={done} title="Tolak pengajuan" description={<>Pengajuan <strong>{act?.s.kode}</strong> akan ditolak. Warga bisa membaca alasannya.</>} placeholder="Contoh: jumlah terlalu sedikit untuk dijemput" confirmLabel="Tolak pengajuan" onConfirm={(a) => wrap(() => adminService.tolakPengajuan(act!.s.id, a), 'Pengajuan ditolak.')} />
      <Modal open={act?.kind === 'ulang'} onClose={done} title="Jadwalkan ulang" footer={<><Button variant="secondary" onClick={done}>Batal</Button><Button onClick={submitUlang}>Jadwalkan ulang</Button></>}>
        <div className="space-y-4">
          <Banner tone="info">Alasan sebelumnya: {act?.s.alasan}</Banner>
          <Input data-autofocus label="Jadwal baru" type="datetime-local" min={toLocalInput(new Date())} value={jadwal} onChange={(e) => { setJadwal(e.target.value); setErr(null) }} required />
          <Select label="Petugas" required value={pid} error={err} onChange={(e) => { setPid(e.target.value); setErr(null) }}>
            <option value="">Pilih petugas aktif…</option>
            {(petugas ?? []).map((p) => <option key={p.id} value={p.id}>{p.nama}</option>)}
          </Select>
        </div>
      </Modal>
      <ReasonModal open={act?.kind === 'batal'} onClose={done} title="Batalkan setoran" description={<>Setoran <strong>{act?.s.kode}</strong> yang gagal dijemput akan dibatalkan dan tidak bisa dibuka lagi.</>} placeholder="Contoh: warga tidak bisa dihubungi" confirmLabel="Batalkan setoran" onConfirm={(a) => wrap(() => adminService.batalkanGagal(act!.s.id, a), 'Setoran dibatalkan.')} />
      <Modal open={act?.kind === 'detail'} onClose={done} title="Detail setoran" size="lg">
        {act?.s && (
          <div className="space-y-5">
            <SetoranHeader s={act.s} />
            <StatusNote s={act.s} />
            <SetoranInfo s={act.s} showWarga />
            <ItemsTable s={act.s} />
            <h3 className="font-extrabold">Riwayat status</h3>
            <Timeline items={logItems(act.s)} />
            <p className="text-sm text-muted">Diajukan {tanggal(act.s.createdAt)}</p>
          </div>
        )}
      </Modal>
    </div>
  )
}
