import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { Button } from './Button'
import type { ButtonVariant } from './Button'
import { Textarea } from './Form'
import { reasonError } from '@/lib/validators'
import { cn } from '@/lib/cn'

const FOCUSABLE = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = 'md',
  dismissible = true,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  size?: 'md' | 'lg' | 'xl'
  dismissible?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const el = ref.current
    const first = el?.querySelector<HTMLElement>('[data-autofocus]') ?? el?.querySelector<HTMLElement>(FOCUSABLE)
    ;(first ?? el)?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && dismissible) {
        e.stopPropagation()
        closeRef.current()
      }
      if (e.key === 'Tab' && el) {
        const items = Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE))
        if (!items.length) return
        const a = items[0]
        const b = items[items.length - 1]
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault()
          b.focus()
        } else if (!e.shiftKey && document.activeElement === b) {
          e.preventDefault()
          a.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      prev?.focus?.()
    }
  }, [open, dismissible])

  if (!open) return null
  const width = size === 'xl' ? 'sm:max-w-4xl' : size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-lg'
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6">
      <div className="anim-fade absolute inset-0 bg-forest-2/60 backdrop-blur-[3px]" onClick={dismissible ? onClose : undefined} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn('anim-sheet relative flex max-h-[92dvh] w-full flex-col rounded-t-[24px] bg-surface text-text shadow-pop sm:rounded-[22px]', width)}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
          <h2 id={titleId} className="text-xl font-extrabold">
            {title}
          </h2>
          {dismissible && (
            <button onClick={onClose} aria-label="Tutup" className="grid size-11 shrink-0 -translate-y-1 translate-x-2 cursor-pointer place-items-center rounded-xl text-muted hover:bg-primary-soft">
              <X className="size-5" />
            </button>
          )}
        </div>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel = 'Ya, lanjutkan',
  cancelLabel = 'Batal',
  variant = 'primary',
}: {
  open: boolean
  onClose: () => void
  onConfirm: () => Promise<unknown> | unknown
  title: string
  children: ReactNode
  confirmLabel?: string
  cancelLabel?: string
  variant?: ButtonVariant
}) {
  const [busy, setBusy] = useState(false)
  const run = async () => {
    setBusy(true)
    try {
      await onConfirm()
      onClose()
    } catch {
      /* pemanggil sudah menampilkan pesan galat; modal tetap terbuka */
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      open={open}
      onClose={busy ? () => {} : onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button variant={variant} onClick={run} loading={busy} data-autofocus>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-2 text-[15px] leading-relaxed text-muted">{children}</div>
    </Modal>
  )
}

/** Modal dengan kolom alasan wajib (validasi inline). */
export function ReasonModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  label = 'Alasan',
  placeholder,
  confirmLabel = 'Kirim',
  variant = 'danger',
}: {
  open: boolean
  onClose: () => void
  onConfirm: (alasan: string) => Promise<unknown> | unknown
  title: string
  description?: ReactNode
  label?: string
  placeholder?: string
  confirmLabel?: string
  variant?: ButtonVariant
}) {
  const [val, setVal] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (open) {
      setVal('')
      setErr(null)
    }
  }, [open])
  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    const m = reasonError(val)
    setErr(m)
    if (m) return
    setBusy(true)
    try {
      await onConfirm(val.trim())
      onClose()
    } catch {
      /* pemanggil sudah menampilkan pesan galat; modal tetap terbuka */
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal
      open={open}
      onClose={busy ? () => {} : onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Batal
          </Button>
          <Button variant={variant} onClick={() => submit()} loading={busy}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        {description && <div className="text-[15px] text-muted">{description}</div>}
        <Textarea
          data-autofocus
          label={label}
          required
          value={val}
          placeholder={placeholder}
          error={err}
          onChange={(e) => {
            setVal(e.target.value)
            if (err) setErr(reasonError(e.target.value))
          }}
        />
      </form>
    </Modal>
  )
}
