import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Role } from '@/data/types'
import { useAuth } from '@/context/AuthContext'
import { ROLE_HOME } from '@/lib/status'
import { PageSkeleton } from '@/components/ui/Feedback'

/** Catatan: ini hanya pagar di antarmuka. Pembatasan sebenarnya harus di backend (middleware peran). */
export function RequireAuth({ roles }: { roles?: Role[] }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading)
    return (
      <div className="mx-auto max-w-4xl p-8">
        <PageSkeleton />
      </div>
    )
  if (!user) return <Navigate to="/masuk" replace state={{ from: loc.pathname }} />
  if (user.mustChangePassword && loc.pathname !== '/ganti-password') return <Navigate to="/ganti-password" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_HOME[user.role]} replace />
  return <Outlet />
}

/** Halaman tamu (login/daftar): pengguna yang sudah masuk diarahkan ke dashboard. */
export function GuestOnly() {
  const { user, loading } = useAuth()
  if (loading) return null
  if (user) return <Navigate to={user.mustChangePassword ? '/ganti-password' : ROLE_HOME[user.role]} replace />
  return <Outlet />
}
