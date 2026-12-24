import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '@/lib/cn'

type ToastKind = 'success' | 'error' | 'info'
interface ToastItem {
  id: number
  kind: ToastKind
  message: string
}
interface ToastApi {
  success: (m: string) => void
  error: (m: string) => void
  info: (m: string) => void
}

const Ctx = createContext<ToastApi | null>(null)
let seq = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const remove = useCallback((id: number) => setItems((l) => l.filter((t) => t.id !== id)), [])
  const push = useCallback(
    (kind: ToastKind, message: string) => {
      const id = ++seq
      setItems((l) => [...l.slice(-3), { id, kind, message }])
      setTimeout(() => remove(id), kind === 'error' ? 7000 : 4500)
    },
    [remove],
  )
  const api = useMemo<ToastApi>(
    () => ({ success: (m) => push('success', m), error: (m) => push('error', m), info: (m) => push('info', m) }),
    [push],
  )
  const icons = { success: CheckCircle2, error: AlertCircle, info: Info }
  const colors = { success: 'text-success', error: 'text-danger', info: 'text-info' }
  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-[84px] z-[120] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:px-6" aria-live="polite" role="status">
        {items.map((t) => {
          const Icon = icons[t.kind]
          return (
            <div key={t.id} className="anim-page pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-line bg-surface p-4 shadow-pop">
              <Icon className={cn('mt-0.5 size-5 shrink-0', colors[t.kind])} aria-hidden />
              <p className="flex-1 text-[15px] font-semibold leading-snug">{t.message}</p>
              <button onClick={() => remove(t.id)} aria-label="Tutup pesan" className="-m-2 grid size-9 cursor-pointer place-items-center rounded-lg text-muted hover:bg-primary-soft">
                <X className="size-4" />
              </button>
            </div>
          )
        })}
      </div>
    </Ctx.Provider>
  )
}

export function useToast(): ToastApi {
  const c = useContext(Ctx)
  if (!c) throw new Error('useToast harus di dalam ToastProvider')
  return c
}
