import type { JenisSampah } from '@/data/types'

type Kind = JenisSampah['ikon']

const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export function WasteIcon({ kind, className = 'size-10' }: { kind: Kind; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden {...common}>
      {kind === 'kardus' && (
        <>
          <path d="M6 15 24 7l18 8v20L24 43 6 35z" fill="currentColor" fillOpacity=".12" />
          <path d="M6 15l18 8 18-8M24 23v20" />
          <path d="M15 11l18 8v6" />
        </>
      )}
      {kind === 'kertas' && (
        <>
          <rect x="11" y="9" width="24" height="30" rx="3" fill="currentColor" fillOpacity=".12" />
          <path d="M15 5h22a2 2 0 0 1 2 2v28M17 17h12M17 23h12M17 29h7" />
        </>
      )}
      {kind === 'botol' && (
        <>
          <path d="M20 5h8v6l3 5v22a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4V16l3-5z" fill="currentColor" fillOpacity=".12" />
          <path d="M17 22h14M17 31h14M20 11h8" />
        </>
      )}
      {kind === 'gelas' && (
        <>
          <path d="M10 10h28l-3.5 29a3 3 0 0 1-3 2.5h-15a3 3 0 0 1-3-2.5z" fill="currentColor" fillOpacity=".12" />
          <path d="M9 10h30M14 22h20" />
        </>
      )}
      {kind === 'kaleng' && (
        <>
          <rect x="12" y="8" width="24" height="33" rx="4" fill="currentColor" fillOpacity=".12" />
          <path d="M12 14h24M12 35h24M20 5h8M24 5v3" />
          <path d="M19 21c3 2 7 2 10 0M19 28c3 2 7 2 10 0" />
        </>
      )}
      {kind === 'besi' && (
        <>
          <path d="M8 12h32v6H8zM8 30h32v6H8z" fill="currentColor" fillOpacity=".12" />
          <path d="M24 18v12M14 18v12M34 18v12" />
        </>
      )}
      {kind === 'kaca' && (
        <>
          <path d="M20 4h8v9c0 3 6 5 6 11v14a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V24c0-6 6-8 6-11z" fill="currentColor" fillOpacity=".12" />
          <path d="M20 9h8M15 27h18M15 35h18" />
        </>
      )}
      {kind === 'kresek' && (
        <>
          <path d="M12 15h24l3 24a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="currentColor" fillOpacity=".12" />
          <path d="M17 15v-2a7 7 0 0 1 14 0v2M16 24c3 3 13 3 16 0" />
        </>
      )}
    </svg>
  )
}
