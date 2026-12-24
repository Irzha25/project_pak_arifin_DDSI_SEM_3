import type { ReactNode } from 'react'
import { AlertTriangle, CircleAlert, Inbox, Info, Loader2, RotateCw, ShieldAlert } from 'lucide-react'
import { Button } from './Button'
import { cn } from '@/lib/cn'

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} aria-hidden />
}

export function PageSkeleton() {
  return (
    <div className="space-y-5" role="status" aria-label="Memuat data">
      <Skeleton className="h-9 w-56" />
      <div className="grid gap-4 sm:grid-cols-3">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
      <Skeleton className="h-64" />
    </div>
  )
}

export function Spinner({ label = 'Memuat…' }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-muted" role="status">
      <Loader2 className="size-5 animate-spin" aria-hidden /> {label}
    </div>
  )
}

export function EmptyState({ title, children, action, icon }: { title: string; children?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <span className="grid size-16 place-items-center rounded-2xl bg-primary-soft text-primary">{icon ?? <Inbox className="size-8" />}</span>
      <h3 className="mt-4 text-lg font-extrabold">{title}</h3>
      {children && <p className="mt-1 max-w-sm text-[15px] text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-[18px] border border-danger/30 bg-danger/5 px-6 py-10 text-center" role="alert">
      <ShieldAlert className="size-9 text-danger" aria-hidden />
      <h3 className="mt-3 text-lg font-extrabold">Data belum bisa dimuat</h3>
      <p className="mt-1 max-w-sm text-[15px] text-muted">{message ?? 'Terjadi kendala. Periksa koneksi internet Anda, lalu coba lagi.'}</p>
      {onRetry && (
        <Button className="mt-4" variant="secondary" onClick={onRetry} icon={<RotateCw className="size-4" />}>
          Coba lagi
        </Button>
      )}
    </div>
  )
}

const bannerTones = {
  info: { cls: 'border-info/30 bg-info/10', icon: Info, ic: 'text-info' },
  warning: { cls: 'border-amber/50 bg-amber/15', icon: AlertTriangle, ic: 'text-[#b45309] dark:text-amber' },
  danger: { cls: 'border-danger/30 bg-danger/10', icon: CircleAlert, ic: 'text-danger' },
  success: { cls: 'border-success/30 bg-success/10', icon: Info, ic: 'text-success' },
}
export function Banner({ tone = 'info', title, children, action }: { tone?: keyof typeof bannerTones; title?: string; children?: ReactNode; action?: ReactNode }) {
  const t = bannerTones[tone]
  const Icon = t.icon
  return (
    <div className={cn('flex flex-wrap items-start gap-3 rounded-2xl border p-4', t.cls)} role={tone === 'danger' ? 'alert' : 'status'}>
      <Icon className={cn('mt-0.5 size-5 shrink-0', t.ic)} aria-hidden />
      <div className="min-w-0 flex-1 text-[15px]">
        {title && <p className="font-extrabold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5', 'text-text/85')}>{children}</div>}
      </div>
      {action}
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: ReactNode; action?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-[15px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </header>
  )
}
