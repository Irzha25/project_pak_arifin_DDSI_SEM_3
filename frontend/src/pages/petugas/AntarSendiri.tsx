import { useState } from 'react'
import { Search, UserRoundCheck } from 'lucide-react'
import { useAsync } from '@/hooks/useAsync'
import { petugasService } from '@/services/petugasService'
import { publicService } from '@/services/publicService'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { AkunBadge, SetoranBadge } from '@/components/ui/Badge'
import { Banner, EmptyState, PageHeader } from '@/components/ui/Feedback'
import { Input } from '@/components/ui/Form'
import { ConfirmModal } from '@/components/ui/Modal'
import { TimbanganForm, newKey } from '@/components/app/TimbanganForm'
import { DataTable } from '@/components/ui/DataTable'
import { useToast } from '@/components/ui/Toast'
import { errMsg } from '@/services/errors'
import { berat, rupiah, tanggalJam } from '@/lib/format'

type Found = NonNullable<Awaited<ReturnType<typeof petugasService.cariWarga>>>

export default function AntarSendiri() {
  const toast = useToast()
  const { data: jenis } = useAsync(() => publicService.harga(), [])
  const { data: recent } = useAsync(() => petugasService.antarSendiriTerakhir(), [])
  const [q, setQ] = useState('')
  const [qErr, setQErr] = useState<string | null>(null)
  const [searching, setSearching] = useState(false)
  const [found, setFound] = useState<Found | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [pending, setPending] = useState<{ rows: { jenisId: string; beratKg: number }[]; totalKg: number; totalNilai: number } | null>(null)
  const [formKey, setFormKey] = useState(0)

  const search = async (e: React.FormEvent) => {
    e.preventDefault()
    const v = q.trim().toUpperCase()
    if (!/^SK07-\d{4}$/.test(v)) return setQErr('Tulis ID Anggota dengan format SK07-0001.')
    setQErr(null)
    setSearching(true)
    setNotFound(false)
    try {
      const w = await petugasService.cariWarga(v)
      setFound(w)
      setNotFound(!w)
    } catch (e2) {
      toast.error(errMsg(e2))
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Setoran antar sendiri" subtitle="Warga datang membawa sampah dan ID Anggota. Cari warganya, timbang, lalu catat." />
      <Card>
        <CardBody>
          <form onSubmit={search} className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start" noValidate>
            <Input label="ID Anggota warga" placeholder="SK07-0001" autoCapitalize="characters" value={q} error={qErr} onChange={(e) => { setQ(e.target.value); setFound(null); setNotFound(false) }} />
            <Button type="submit" loading={searching} className="sm:mt-[28px]" icon={<Search className="size-4" />}>Cari warga</Button>
          </form>
          {notFound && <div className="mt-4"><Banner tone="danger" title="ID Anggota tidak ditemukan">Periksa lagi ID di kartu atau HP warga. Warga baru harus diverifikasi Admin lebih dulu.</Banner></div>}
          {found && (
            <div className="mt-5 flex flex-wrap items-center gap-4 rounded-2xl bg-primary-soft p-4">
              <UserRoundCheck className="size-8 text-primary" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-lg font-extrabold">{found.nama}</p>
                <p className="text-[15px] text-muted">{found.idAnggota} · RT {found.rt}</p>
              </div>
              <AkunBadge status={found.status} />
            </div>
          )}
          {found && found.status !== 'aktif' && <div className="mt-4"><Banner tone="danger" title="Akun belum aktif">Warga ini belum bisa menyetor. Minta Admin memeriksa status akunnya.</Banner></div>}
        </CardBody>
      </Card>

      {found && found.status === 'aktif' && jenis && (
        <Card>
          <CardHeader title={`Timbangan untuk ${found.nama}`} subtitle="Pilih jenis sampah lalu isi berat asli. Setoran langsung menunggu verifikasi Admin." />
          <CardBody>
            <TimbanganForm
              key={formKey}
              jenis={jenis}
              initial={[{ key: newKey(), jenisId: '', berat: '' }]}
              submitLabel="Simpan & Kirim ke Admin"
              onSubmit={(rows, sum) => setPending({ rows, ...sum })}
            />
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader title="Setoran antar sendiri terakhir" />
        <div className="pt-2">
          <DataTable
            caption="Setoran antar sendiri terakhir"
            rows={recent ?? []}
            rowKey={(s) => s.id}
            empty={<EmptyState title="Belum ada">Setoran yang Anda catat akan tampil di sini.</EmptyState>}
            columns={[
              { key: 'k', header: 'Nomor', primary: true, cell: (s) => <span className="font-extrabold tabular-nums">{s.kode}</span> },
              { key: 'w', header: 'Warga', cell: (s) => s.wargaNama },
              { key: 't', header: 'Waktu', cell: (s) => tanggalJam(s.createdAt) },
              { key: 'b', header: 'Total', align: 'right', cell: (s) => `${berat(s.totalKg ?? 0)} · ${rupiah(s.totalNilai ?? 0)}` },
              { key: 's', header: 'Status', cell: (s) => <SetoranBadge status={s.status} /> },
            ]}
          />
        </div>
      </Card>

      <ConfirmModal
        open={!!pending}
        onClose={() => setPending(null)}
        title="Kirim setoran ke Admin?"
        confirmLabel="Ya, kirim"
        onConfirm={async () => {
          try {
            const r = await petugasService.antarSendiri(found!.id, pending!.rows)
            toast.success(`Setoran ${r.kode} terkirim. Menunggu verifikasi Admin.`)
            setFound(null)
            setQ('')
            setFormKey((k) => k + 1)
          } catch (e) {
            toast.error(errMsg(e))
            throw e
          }
        }}
      >
        <p>Setoran untuk <strong>{found?.nama}</strong>: <strong>{berat(pending?.totalKg ?? 0)}</strong> senilai <strong>{rupiah(pending?.totalNilai ?? 0)}</strong>. Saldo bertambah setelah Admin menyetujui.</p>
      </ConfirmModal>
    </div>
  )
}
