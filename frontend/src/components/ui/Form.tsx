import { forwardRef, useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

const control =
  'w-full min-h-[48px] rounded-[14px] border bg-surface px-4 py-2.5 text-base text-text placeholder:text-muted/70 transition-colors disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-70 focus:border-primary'

interface FieldProps {
  label: string
  error?: string | null
  hint?: ReactNode
  required?: boolean
  className?: string
}

function FieldShell({ label, error, hint, required, className, id, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold">
        {label}
        {required && (
          <span className="text-danger" aria-hidden>
            {' '}*
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={id + '-hint'} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={id + '-err'} role="alert" className="mt-1.5 text-sm font-semibold text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

const aria = (id: string, error?: string | null, hint?: ReactNode) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? id + '-err' : hint ? id + '-hint' : undefined,
})

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & FieldProps>(function Input(
  { label, error, hint, className, required, ...rest },
  ref,
) {
  const id = useId()
  return (
    <FieldShell {...{ label, error, hint, required, className, id }}>
      <input ref={ref} id={id} required={false} className={cn(control, error ? 'border-danger' : 'border-line')} {...aria(id, error, hint)} {...rest} />
    </FieldShell>
  )
})

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & FieldProps>(function Select(
  { label, error, hint, className, required, children, ...rest },
  ref,
) {
  const id = useId()
  return (
    <FieldShell {...{ label, error, hint, required, className, id }}>
      <select ref={ref} id={id} className={cn(control, 'appearance-auto', error ? 'border-danger' : 'border-line')} {...aria(id, error, hint)} {...rest}>
        {children}
      </select>
    </FieldShell>
  )
})

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps>(function Textarea(
  { label, error, hint, className, required, ...rest },
  ref,
) {
  const id = useId()
  return (
    <FieldShell {...{ label, error, hint, required, className, id }}>
      <textarea ref={ref} id={id} rows={3} className={cn(control, 'resize-y', error ? 'border-danger' : 'border-line')} {...aria(id, error, hint)} {...rest} />
    </FieldShell>
  )
})

/** input kecil untuk sel tabel (label disembunyikan secara visual) */
export const CellInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { label: string; invalid?: boolean }>(
  function CellInput({ label, invalid, className, ...rest }, ref) {
    return (
      <input
        ref={ref}
        aria-label={label}
        aria-invalid={invalid || undefined}
        className={cn(
          'min-h-[44px] w-full min-w-[88px] rounded-xl border bg-surface px-3 text-right text-base tabular-nums focus:border-primary',
          invalid ? 'border-danger' : 'border-line',
          className,
        )}
        {...rest}
      />
    )
  },
)

export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & FieldProps>(function PasswordInput(
  { label, error, hint, className, required, ...rest },
  ref,
) {
  const id = useId()
  const [show, setShow] = useState(false)
  return (
    <FieldShell {...{ label, error, hint, required, className, id }}>
      <div className="relative">
        <input ref={ref} id={id} type={show ? 'text' : 'password'} className={cn(control, 'pr-14', error ? 'border-danger' : 'border-line')} {...aria(id, error, hint)} {...rest} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'} aria-pressed={show} className="absolute right-1 top-1/2 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-xl text-muted hover:bg-primary-soft">
          {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      </div>
    </FieldShell>
  )
})
