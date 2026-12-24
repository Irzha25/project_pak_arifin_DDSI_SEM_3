import type { ReactNode } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Tone } from '@/lib/status'

export interface TimelineItem {
  id: string
  title: ReactNode
  meta?: ReactNode
  note?: ReactNode
  tone?: Tone
}

const dot: Record<Tone, string> = {
  info: 'bg-info',
  success: 'bg-success',
  warning: 'bg-amber',
  danger: 'bg-danger',
  violet: 'bg-[#7c3aed]',
  teal: 'bg-[#0d9488]',
  orange: 'bg-[#ea580c]',
  neutral: 'bg-muted',
}

/** Riwayat perubahan, terbaru di atas. */
export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative space-y-5 border-l-2 border-line pl-6">
      {items.map((it, i) => (
        <li key={it.id} className="relative">
          <span className={cn('absolute -left-[31px] top-1.5 size-3 rounded-full ring-4 ring-surface', dot[it.tone ?? 'neutral'], i === 0 && 'ring-primary-soft')} aria-hidden />
          <p className="font-bold leading-snug">{it.title}</p>
          {it.meta && <p className="text-sm text-muted">{it.meta}</p>}
          {it.note && <p className="mt-1 rounded-xl bg-surface-2 px-3 py-2 text-sm">{it.note}</p>}
        </li>
      ))}
    </ol>
  )
}

/** Langkah berurutan (progress horizontal). */
export function Stepper({ steps, current, failedAt }: { steps: string[]; current: number; failedAt?: number }) {
  return (
    <ol className="flex w-full items-start" aria-label="Tahapan setoran">
      {steps.map((s, i) => {
        const done = i < current
        const active = i === current
        const failed = failedAt === i
        return (
          <li key={s} className="relative flex flex-1 flex-col items-center text-center" aria-current={active ? 'step' : undefined}>
            {i > 0 && <span className={cn('absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2', i <= current ? 'bg-primary' : 'bg-line')} aria-hidden />}
            <span
              className={cn(
                'relative z-10 grid size-8 place-items-center rounded-full border-2 text-sm font-extrabold',
                failed ? 'border-danger bg-danger text-white' : done ? 'border-primary bg-primary text-white' : active ? 'border-primary bg-surface text-primary' : 'border-line bg-surface text-muted',
              )}
            >
              {done ? <Check className="size-4" /> : i + 1}
            </span>
            <span className={cn('mt-2 px-0.5 text-[13px] font-semibold leading-tight', active ? 'text-text' : 'text-muted')}>{s}</span>
          </li>
        )
      })}
    </ol>
  )
}
