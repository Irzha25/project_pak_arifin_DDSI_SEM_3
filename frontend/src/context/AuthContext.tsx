import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { SessionUser } from '@/data/types'
import { authService } from '@/services/authService'
import { CHANGE_EVENT } from '@/services/api'

interface AuthState {
  user: SessionUser | null
  loading: boolean
  login: (hp: string, password: string) => Promise<SessionUser>
  logout: () => void
  refresh: () => Promise<void>
  setUser: (u: SessionUser | null) => void
}

const Ctx = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    setUser(await authService.me())
  }, [])

  useEffect(() => {
    refresh().finally(() => setLoading(false))
    // data user (saldo, status akun) ikut diperbarui saat ada perubahan di "server"
    const on = () => void refresh()
    window.addEventListener(CHANGE_EVENT, on)
    return () => window.removeEventListener(CHANGE_EVENT, on)
  }, [refresh])

  const login = useCallback(async (hp: string, password: string) => {
    const r = await authService.login(hp, password)
    setUser(r.user)
    return r.user
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, loading, login, logout, refresh, setUser }), [user, loading, login, logout, refresh])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth(): AuthState {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth harus di dalam AuthProvider')
  return c
}
