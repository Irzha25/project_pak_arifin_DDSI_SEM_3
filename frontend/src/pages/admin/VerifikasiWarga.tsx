import { useState } from 'react'
import { Check, KeyRound, UserMinus, UserPlus, X } from 'lucide-react'
import type { SessionUser } from '@/data/types'
import { useAsync } from '@/hooks/useAsync'
import { adminService } from '@/services/adminService'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AkunBadge } from '@/components/ui/Badge'
import { DataTable } from '@/components/ui/DataTable'
import { EmptyState, ErrorState, PageHeader, PageSkeleton } from '@/components/ui/Feedback'
import { ConfirmModal, ReasonModal } from '@/components/ui/Modal'
import { Tabs } from '@/components/ui/Tabs'
import { useToast } from '@/components/ui/Toast'
import { TempPasswordModal } from '@/components/app/TempPasswordModal'
import { errMsg } from '@/services/errors'
import { nomorHp, tanggal, rupiah } from '@/lib/format'

type Filter = 'menunggu' | 'semua'
type Act = { kind: 'setuju' | 'tolak' | 'nonaktif' | 'aktif' | 'reset'; w: SessionUser }

export default function VerifikasiWarga() {
  const toast = useToast()
  const { data, error, loading, reload } = useAsync(() => adminService.listWarga(), [])
  const [filter, setFilter] = useState<Filter>('menunggu')
  const [act, setAct] = useState<Act | null>(null)
  const [pw, setPw] = useState<{ nama: string; password: string } | null>(null)
  if (error && !data) return <ErrorState message={error} onRetry={reload} />
  if (loading && !data) return <PageSkeleton />

  const menunggu = data!.filter((w) => w.status === 'menunggu_verifikasi')
  const rows = filter === 'menunggu' ? menunggu : data!
  const run = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn()
      toast.success(ok)
    } catch (e) {
      toast.error(errMsg(e))
      throw e
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader title="Verifikasi warga" subtitle="Setujui pendaftaran warga RW 07 agar mereka mendapat ID Anggota." />
      <Tabs label="Filter warga" value={filter} onChange={setFilter} className="sm:max-w-md" tabs={[{ id: 'menunggu', label: `Menunggu (${menunggu.length})` }, { id: 'semua', label: `Semua warga (${data!.length})` }]} />
      <Card>
        <DataTable
          caption="Daftar warga"
          rows={rows}
          rowKey={(w) => w.id}
          empty={<EmptyState title="Tidak ada pendaftaran yang menunggu">Pendaftaran baru dari warga akan muncul di sini.</EmptyState>}
          columns={[
            { key: 'n', header: 'Warga', primary: true, cell: (w) => <span><strong>{w.nama}</strong><span className="block text-sm font-normal text-muted">{w.idAnggota ?? 'Belum ada ID'}</span></span> },
            { key: 'hp', header: 'No. HP', cell: (w) => nomorHp(w.hp) },
            { key: 'al', header: 'Alamat', cell: (w) => <span className="block max-w-[260px] text-sm">{w.alamat}</span> },
            { key: 'sal', header: 'Saldo', align: 'right', cell: (w) => (w.idAnggota ? rupiah(w.saldoTotal) : '-') },
            { key: 'd', header: 'Daftar', cell: (w) => tanggal(w.createdAt) },
            { key: 's', header: 'Status', cell: (w) => <span><AkunBadge status={w.status} />{w.status === 'ditolak' && w.alasanTolak && <span className="mt-1 block text-left text-sm font-normal text-muted">{w.alasanTolak}</span>}</span> },
            {
              key: 'a', header: 'Aksi', actions: true, cell: (w) =>
                w.status === 'menunggu_verifikasi' ? (
                  <>
                    <Button onClick={() => setAct({ kind: 'setuju', w })} icon={<Check className="size-4" />}>Setujui</Button>
                    <Button variant="danger" onClick={() => setAct({ kind: 'tolak', w })} icon={<X className="size-4" />}>Tolak</Button>
                  </>
                ) : w.status === 'aktif' ? (
                  <>
                    <Button variant="secondary" onClick={() => setAct({ kind: 'reset', w })} icon={<KeyRound className="size-4" />}>Reset password</Button>
                    <Button variant="ghost" onClick={() => setAct({ kind: 'nonaktif', w })} icon={<UserMinus className="size-4" />}>Nonaktifkan</Button>
                  </>
                ) : w.status === 'nonaktif' ? (
                  <Button variant="secondary" onClick={() => setAct({ kind: 'aktif', w })} icon={<UserPlus className="size-4" />}>Aktifkan</Button>
                ) : null,
            },
          ]}
        />
      </Card>

      <ConfirmModal open={act?.kind === 'setuju'} onClose={() => setAct(null)} title="Setujui pendaftaran?" confirmLabel="Ya, setujui" onConfirm={() => run(async () => { const u = await adminService.verifikasiWarga(act!.w.id, true); toast.info(`ID Anggota ${u.idAnggota} dibuat untuk ${u.nama}.`) }, `${act?.w.nama} sekarang berstatus Aktif.`)}>
        <p><strong>{act?.w.nama}</strong> ({act?.w.alamat}) akan menjadi nasabah aktif dan mendapat ID Anggota berformat SK07-nnnn secara otomatis.</p>
      </ConfirmModal>
      <ReasonModal open={act?.kind === 'tolak'} onClose={() => setAct(null)} title="Tolak pendaftaran" description={<>Pendaftaran <strong>{act?.w.nama}</strong> akan ditolak. Alasan ini tampil di akun warga.</>} label="Alasan penolakan" placeholder="Contoh: alamat di luar RW 07" confirmLabel="Tolak pendaftaran" onConfirm={(a) => run(() => adminService.verifikasiWarga(act!.w.id, false, a), 'Pendaftaran ditolak.')} />
      <ConfirmModal open={act?.kind === 'nonaktif'} onClose={() => setAct(null)} title="Nonaktifkan warga?" confirmLabel="Ya, nonaktifkan" variant="danger" onConfirm={() => run(() => adminService.setStatusWarga(act!.w.id, false), 'Warga dinonaktifkan.')}>
        <p><strong>{act?.w.nama}</strong> tidak bisa bertransaksi lagi, tetapi masih bisa melihat status dan riwayat. Warga yang punya setoran atau penarikan berjalan tidak bisa dinonaktifkan.</p>
      </ConfirmModal>
      <ConfirmModal open={act?.kind === 'aktif'} onClose={() => setAct(null)} title="Aktifkan kembali?" confirmLabel="Ya, aktifkan" onConfirm={() => run(() => adminService.setStatusWarga(act!.w.id, true), 'Warga aktif kembali.')}>
        <p><strong>{act?.w.nama}</strong> bisa bertransaksi lagi dengan ID Anggota {act?.w.idAnggota}.</p>
      </ConfirmModal>
      <ConfirmModal open={act?.kind === 'reset'} onClose={() => setAct(null)} title="Reset password warga?" confirmLabel="Ya, buat password sementara" onConfirm={async () => { try { const p = await adminService.resetPasswordWarga(act!.w.id); setPw({ nama: act!.w.nama, password: p }) } catch (e) { toast.error(errMsg(e)); throw e } }}>
        <p>Password lama <strong>{act?.w.nama}</strong> tidak berlaku lagi. Anda mendapat password sementara yang harus diberikan ke warga.</p>
      </ConfirmModal>
      <TempPasswordModal open={!!pw} onClose={() => setPw(null)} nama={pw?.nama ?? ''} password={pw?.password ?? ''} />
    </div>
  )
}
