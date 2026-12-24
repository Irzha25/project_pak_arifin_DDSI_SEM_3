import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { JenisSampah } from '@/data/types'
import { Button } from '@/components/ui/Button'
import { CellInput } from '@/components/ui/Form'
import { berat, parseDecimal, round2, rupiah } from '@/lib/format'
import { cn } from '@/lib/cn'

export interface TRow {
  key: string
  jenisId: string
  perkiraan?: number
  hargaTersimpan?: number
  berat: string
  locked?: boolean
}

let k = 0
export const newKey = () => `r${++k}`

export function TimbanganForm({
  jenis,
  initial,
  submitLabel,
  busy,
  onSubmit,
  disabled,
}: {
  jenis: JenisSampah[]
  initial: TRow[]
  submitLabel: string
  busy?: boolean
  disabled?: boolean
  onSubmit: (rows: { jenisId: string; beratKg: number }[], summary: { totalKg: number; totalNilai: number }) => void
}) {
  const [rows, setRows] = useState<TRow[]>(initial)
  const [errs, setErrs] = useState<Record<string, string>>({})
  const [formErr, setFormErr] = useState<string | null>(null)
  const aktif = useMemo(() => jenis.filter((j) => j.aktif), [jenis])
  const by = (id: string) => jenis.find((j) => j.id === id)

  const parsed = rows.map((r) => {
    const raw = r.berat.trim()
    const v = raw === '' ? null : parseDecimal(raw)
    const j = by(r.jenisId)
    const harga = r.hargaTersimpan ?? j?.hargaPerKg ?? 0
    const ok = v !== null && !Number.isNaN(v) && v > 0
    return { r, v, ok, harga, sub: ok ? Math.round(round2(v!) * harga) : 0 }
  })
  const totalKg = round2(parsed.reduce((a, p) => a + (p.ok ? round2(p.v!) : 0), 0))
  const totalNilai = parsed.reduce((a, p) => a + p.sub, 0)

  const update = (key: string, patch: Partial<TRow>) => setRows((l) => l.map((r) => (r.key === key ? { ...r, ...patch } : r)))
  const used = new Set(rows.map((r) => r.jenisId))
  const free = aktif.filter((j) => !used.has(j.id))

  const submit = () => {
    const e: Record<string, string> = {}
    parsed.forEach((p) => {
      if (p.r.berat.trim() !== '' && !p.ok) e[p.r.key] = 'Isi angka lebih dari 0, contoh 5,50'
      if (!p.r.jenisId) e[p.r.key] = 'Pilih jenis sampah'
    })
    setErrs(e)
    const valid = parsed.filter((p) => p.ok)
    if (Object.keys(e).length) return setFormErr('Periksa kolom berat yang bertanda merah.')
    if (!valid.length) return setFormErr('Isi berat asli minimal satu jenis sampah. Baris yang kosong diabaikan.')
    setFormErr(null)
    onSubmit(valid.map((p) => ({ jenisId: p.r.jenisId, beratKg: round2(p.v!) })), { totalKg, totalNilai })
  }

  return (
    <div>
      <div className="hidden grid-cols-[minmax(0,1.7fr)_1fr_1.2fr_1fr_1.1fr_44px] gap-3 border-b border-line px-1 pb-2 text-sm font-bold text-muted md:grid">
        <span>Jenis sampah</span><span className="text-right">Perkiraan</span><span className="text-right">Berat asli (kg)</span><span className="text-right">Harga/kg</span><span className="text-right">Subtotal</span><span />
      </div>
      <ul className="space-y-3 pt-3">
        {rows.map((r, i) => {
          const p = parsed[i]
          const j = by(r.jenisId)
          const options = aktif.filter((x) => x.id === r.jenisId || !used.has(x.id))
          return (
            <li key={r.key} className="grid items-center gap-x-3 gap-y-2 rounded-2xl border border-line p-3 md:grid-cols-[minmax(0,1.7fr)_1fr_1.2fr_1fr_1.1fr_44px] md:border-0 md:p-0">
              <div>
                {r.locked ? (
                  <p className="font-bold">{j?.nama ?? '?'}{j && !j.aktif && <span className="ml-1 text-sm font-normal text-danger">(nonaktif)</span>}</p>
                ) : (
                  <select aria-label="Jenis sampah" value={r.jenisId} onChange={(e) => update(r.key, { jenisId: e.target.value })} className="min-h-[44px] w-full rounded-xl border border-line bg-surface px-3 text-base">
                    <option value="">Pilih jenis…</option>
                    {options.map((o) => <option key={o.id} value={o.id}>{o.nama}</option>)}
                  </select>
                )}
              </div>
              <p className="flex justify-between text-right tabular-nums text-muted md:block"><span className="md:hidden">Perkiraan</span>{r.perkiraan ? berat(r.perkiraan) : '-'}</p>
              <div>
                <CellInput label={`Berat asli ${j?.nama ?? ''} dalam kilogram`} inputMode="decimal" placeholder="0,00" value={r.berat} invalid={!!errs[r.key]} disabled={disabled} onChange={(e) => update(r.key, { berat: e.target.value })} />
                {errs[r.key] && <p role="alert" className="mt-1 text-right text-sm font-semibold text-danger">{errs[r.key]}</p>}
              </div>
              <p className="flex justify-between text-right tabular-nums md:block"><span className="text-muted md:hidden">Harga/kg</span>{p.harga ? rupiah(p.harga) : '-'}</p>
              <p className={cn('flex justify-between text-right font-extrabold tabular-nums md:block', !p.ok && 'text-muted')}><span className="font-normal text-muted md:hidden">Subtotal</span>{p.ok ? rupiah(p.sub) : '-'}</p>
              <div className="flex justify-end">
                {!r.locked && (
                  <button type="button" aria-label="Hapus baris" onClick={() => setRows((l) => l.filter((x) => x.key !== r.key))} className="grid size-11 cursor-pointer place-items-center rounded-xl text-danger hover:bg-danger/10">
                    <Trash2 className="size-5" />
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      <div className="mt-4">
        <Button variant="secondary" disabled={!free.length || disabled} onClick={() => setRows((l) => [...l, { key: newKey(), jenisId: '', berat: '' }])} icon={<Plus className="size-4" />}>Tambah jenis</Button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-primary-soft p-4">
        <div>
          <p className="text-sm text-muted">Total berat</p>
          <p className="text-2xl font-extrabold tabular-nums">{berat(totalKg)}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-muted">Total nilai</p>
          <p className="text-2xl font-extrabold tabular-nums text-primary">{rupiah(totalNilai)}</p>
        </div>
      </div>
      {formErr && <p role="alert" className="mt-3 font-semibold text-danger">{formErr}</p>}
      <Button className="mt-5" block large loading={busy} disabled={disabled} onClick={submit}>{submitLabel}</Button>
    </div>
  )
}
