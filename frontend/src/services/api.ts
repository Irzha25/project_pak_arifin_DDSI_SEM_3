import { ApiError } from './errors'
export const CHANGE_EVENT = 'setorku-change'
export const TOKEN = 'setorku-token'
const BASE = import.meta.env.VITE_API_URL || '/api/v1'
export async function api<T = any>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const t = localStorage.getItem(TOKEN)
  const r = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) }, body: body ? JSON.stringify(body) : undefined })
    .catch(() => { throw new ApiError(0, 'Server tidak bisa dihubungi.') })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new ApiError(r.status, j.message || 'Terjadi kendala di server.')
  if (method !== 'GET' && path !== '/auth/login') window.dispatchEvent(new Event(CHANGE_EVENT))
  return j.data
}
