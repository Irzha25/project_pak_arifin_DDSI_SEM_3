import type { HTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-[18px] border border-line bg-surface/90 shadow-card', className)} {...rest} />
}

export function CardHeader({ title, action, subtitle }: { title: ReactNode; action?: ReactNode; subtitle?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 px-5 pt-5 sm:px-6">
      <div>
        <h2 className="text-lg font-extrabold">{title}</h2>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function CardBody({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-5 sm:p-6', className)} {...rest} />
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'default',
  to,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon?: ReactNode
  tone?: 'default' | 'forest' | 'amber'
  to?: string
}) {
  const toneCls =
    tone === 'forest'
      ? 'bg-forest text-cream border-transparent'
      : tone === 'amber'
        ? 'bg-amber/15 border-amber/40'
        : 'bg-surface border-line'
  const inner = (
    <>
      <div className="flex items-center justify-between gap-2">
        <p className={cn('text-sm font-semibold', tone === 'forest' ? 'text-lime' : 'text-muted')}>{label}</p>
        {icon && <span className={cn('grid size-9 place-items-center rounded-xl', tone === 'forest' ? 'bg-white/10 text-lime' : 'bg-primary-soft text-primary')}>{icon}</span>}
      </div>
      <p className="mt-2 text-3xl font-extrabold tracking-tight tabular-nums">{value}</p>
      {hint && <p className={cn('mt-1 text-sm', tone === 'forest' ? 'text-cream/70' : 'text-muted')}>{hint}</p>}
    </>
  )
  const cls = cn('block rounded-[18px] border p-5 shadow-card', toneCls, to && 'transition hover:-translate-y-0.5 hover:shadow-pop')
  if (to)
    return (
      <Link to={to} className={cls}>
        {inner}
      </Link>
    )
  return <div className={cls}>{inner}</div>
}
