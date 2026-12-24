const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

const nf0 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })
const nf2 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 1500 -> "Rp1.500" */
export function rupiah(n: number): string {
  const v = Math.round(n)
  return (v < 0 ? '-Rp' : 'Rp') + nf0.format(Math.abs(v))
}

/** 5.5 -> "5,50 kg" */
export function berat(kg: number): string {
  return `${nf2.format(kg)} kg`
}

export function angka(n: number): string {
  return nf0.format(n)
}

const p2 = (n: number) => String(n).padStart(2, '0')

/** "Sab, 20 Des 2026" */
export function tanggal(iso: string | number | Date): string {
  const d = new Date(iso)
  return `${HARI[d.getDay()]}, ${d.getDate()} ${BULAN[d.getMonth()]} ${d.getFullYear()}`
}

/** "Sab, 20 Des 2026 09.00" */
export function tanggalJam(iso: string | number | Date): string {
  const d = new Date(iso)
  return `${tanggal(d)} ${p2(d.getHours())}.${p2(d.getMinutes())}`
}

/** "09.00" */
export function jam(iso: string | number | Date): string {
  const d = new Date(iso)
  return `${p2(d.getHours())}.${p2(d.getMinutes())}`
}

/** nilai untuk <input type="datetime-local"> */
export function toLocalInput(d: Date): string {
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`
}

export function nomorHp(raw: string): string {
  const d = raw.replace(/\D/g, '')
  if (d.length < 8) return raw
  return d.replace(/^(\d{4})(\d{4})(\d+)$/, '$1-$2-$3')
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100
}

/** "1,5" atau "1.5" -> 1.5 ; kosong/invalid -> NaN */
export function parseDecimal(s: string): number {
  const t = s.trim().replace(',', '.')
  if (t === '') return NaN
  return Number(t)
}

export function inisial(nama: string): string {
  return nama
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? '')
    .join('')
}
