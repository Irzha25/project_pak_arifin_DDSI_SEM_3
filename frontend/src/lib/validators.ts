export const MIN_TARIK = 10000

export function validPhone(hp: string): string | null {
  const d = hp.replace(/\D/g, '')
  if (!d) return 'Nomor HP wajib diisi.'
  if (!/^(08|628)\d{8,12}$/.test(d)) return 'Gunakan nomor HP Indonesia, contoh 081234567890.'
  return null
}

export function normPhone(hp: string): string {
  const d = hp.replace(/\D/g, '')
  return d.startsWith('62') ? '0' + d.slice(2) : d
}

export function validPassword(pw: string): string | null {
  if (!pw) return 'Password wajib diisi.'
  if (pw.length < 8) return 'Password minimal 8 karakter.'
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) return 'Gunakan kombinasi huruf dan angka.'
  return null
}

export function required(v: string, label: string): string | null {
  return v.trim() ? null : `${label} wajib diisi.`
}

export function reasonError(v: string): string | null {
  if (!v.trim()) return 'Alasan wajib diisi.'
  if (v.trim().length < 5) return 'Tulis alasan dengan lebih jelas (minimal 5 huruf).'
  return null
}
