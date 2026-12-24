import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-9', className)} aria-hidden>
      <rect width="40" height="40" rx="11" fill="#B7E36B" />
      <path d="M10 25c0-8.5 5.5-14 20-15.5-.6 12.5-5.5 19.5-15.5 19.5-1.6 0-3-1.3-4.5-4z" fill="#0F3D2E" />
      <path d="M12.5 28c4-5.5 8.5-10 15-14" stroke="#B7E36B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function Logo({ to = '/', light = true, className }: { to?: string; light?: boolean; className?: string }) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2.5 rounded-xl', className)} aria-label="SetorKu, ke halaman utama">
      <LogoMark />
      <span className={cn('text-[1.4rem] font-extrabold tracking-tight', light ? 'text-cream' : 'text-forest')}>
        Setor<span className={light ? 'text-lime' : 'text-leaf'}>Ku</span>
      </span>
    </Link>
  )
}
