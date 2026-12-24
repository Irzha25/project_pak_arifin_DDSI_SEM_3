import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/cn'

export function Accordion({ items, tone = 'dark' }: { items: { q: string; a: ReactNode }[]; tone?: 'dark' | 'light' }) {
  const [open, setOpen] = useState<number | null>(0)
  const uid = useId()
  return (
    <div className="divide-y divide-current/15 border-y border-current/15">
      {items.map((it, i) => {
        const isOpen = open === i
        return (
          <div key={it.q}>
            <h3>
              <button
                id={`${uid}-b${i}`}
                aria-expanded={isOpen}
                aria-controls={`${uid}-p${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-lg font-bold sm:text-xl"
              >
                <span>{it.q}</span>
                <span className={cn('grid size-10 shrink-0 place-items-center rounded-full border border-current/30 transition-transform duration-300', isOpen && 'rotate-45', tone === 'dark' && isOpen && 'bg-lime text-ink border-lime')}>
                  <Plus className="size-5" aria-hidden />
                </span>
              </button>
            </h3>
            <div id={`${uid}-p${i}`} role="region" aria-labelledby={`${uid}-b${i}`} className={cn('grid transition-[grid-template-rows] duration-300 ease-out', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
              <div className="overflow-hidden">
                <div className="max-w-2xl pb-6 text-base leading-relaxed opacity-85">{it.a}</div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
