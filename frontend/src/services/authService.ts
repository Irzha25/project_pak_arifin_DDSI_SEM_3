import type { SessionUser } from '@/data/types'
import { api, TOKEN } from './api'
export interface RegisterInput {
  nama: string
  hp: string
  password: string
  alamat: string
  rt: string
}

export const authService = {
  async login(hp: string, password: string) {
    const r = await api<{ token: string; user: SessionUser }>('/auth/login', 'POST', { no_hp: hp, password })
    localStorage.setItem(TOKEN, r.token)
    return r
  },
  register: (i: RegisterInput) => api<SessionUser>('/auth/register', 'POST', i),
  async me(): Promise<SessionUser | null> {
    if (!localStorage.getItem(TOKEN)) return null
    try { return await api<SessionUser>('/auth/me') } catch (e: any) {
      if (e.status === 401 || e.status === 403) localStorage.removeItem(TOKEN)
      return null
    }
  },
  async changePassword(oldPw: string, newPw: string) {
    await api('/auth/change-password', 'PATCH', { oldPw, newPw })
    return api<SessionUser>('/auth/me')
  },
  logout: () => localStorage.removeItem(TOKEN),
}
