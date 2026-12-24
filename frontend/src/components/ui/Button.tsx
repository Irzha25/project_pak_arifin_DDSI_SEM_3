import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'amber' | 'lime' | 'ghostLight'

const base =
  'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[14px] font-bold text-[15px] leading-none whitespace-nowrap select-none transition-[background-color,box-shadow,transform,border-color] duration-150 active:translate-y-px disabled:opacity-50 disabled:pointer-events-none cursor-pointer'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white hover:bg-primary-hover shadow-[0_1px_0_rgb(255_255_255/.18)_inset,0_6px_14px_-6px_rgb(22_128_71/.7)]',
  secondary: 'bg-surface text-text border border-line hover:border-primary hover:bg-primary-soft',
  ghost: 'bg-transparent text-text hover:bg-primary-soft',
  danger: 'bg-danger text-white hover:bg-[#b91c1c]',
  amber: 'bg-amber text-ink hover:bg-[#ffb52e] shadow-[0_8px_24px_-8px_rgb(245_158_11/.8)]',
  lime: 'bg-lime text-ink hover:bg-[#c8ee85]',
  ghostLight: 'bg-transparent text-cream border border-white/30 hover:bg-white/10 hover:border-white/60',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  loading?: boolean
  block?: boolean
  large?: boolean
  to?: string
  icon?: ReactNode
}

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'primary', loading, block, large, to, icon, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  const cls = cn(base, variants[variant], large && 'min-h-[54px] px-7 text-base', block && 'w-full', className)
  if (to && !disabled) {
    return (
      <Link to={to} className={cls}>
        {icon}
        {children}
      </Link>
    )
  }
  return (
    <button ref={ref} type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  )
})
