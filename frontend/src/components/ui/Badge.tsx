import type { ReactNode } from 'react'
import type { AkunStatus, PenarikanStatus, SetoranStatus } from '@/data/types'
import { AKUN_STATUS, PENARIKAN_STATUS, SETORAN_STATUS } from '@/lib/status'
import type { Tone } from '@/lib/status'
import { cn } from '@/lib/cn'

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'tone-' + tone,
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--t-bg)] px-3 py-1 text-[13px] font-bold leading-none text-[var(--t-fg)]',
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {children}
    </span>
  )
}

export const SetoranBadge = ({ status }: { status: SetoranStatus }) => (
  <Badge tone={SETORAN_STATUS[status].tone}>{SETORAN_STATUS[status].label}</Badge>
)
export const AkunBadge = ({ status }: { status: AkunStatus }) => (
  <Badge tone={AKUN_STATUS[status].tone}>{AKUN_STATUS[status].label}</Badge>
)
export const PenarikanBadge = ({ status }: { status: PenarikanStatus }) => (
  <Badge tone={PENARIKAN_STATUS[status].tone}>{PENARIKAN_STATUS[status].label}</Badge>
)

export function CountBadge({ n, className }: { n: number; className?: string }) {
  if (!n) return null
  return (
    <span
      className={cn('ml-auto inline-grid min-w-[22px] place-items-center rounded-full bg-amber px-1.5 py-0.5 text-xs font-extrabold leading-none text-ink', className)}
      aria-label={`${n} perlu ditindaklanjuti`}
    >
      {n > 99 ? '99+' : n}
    </span>
  )
}
