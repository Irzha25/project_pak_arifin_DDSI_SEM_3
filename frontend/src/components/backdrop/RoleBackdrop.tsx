import { useMemo } from 'react'
import type { CSSProperties } from 'react'
import { useReducedMotion, isLowPower } from '@/hooks/useMedia'
import type { Role } from '@/data/types'
import './backdrop.css'

/**
 * Latar bergerak khusus tiap peran, dipasang di belakang konten dashboard.
 * Dibuat sticky setinggi layar supaya terasa seperti latar tetap saat halaman digulir.
 * Hanya CSS/SVG (tanpa Three.js) dan dimatikan saat prefers-reduced-motion atau perangkat lemah.
 */
export function RoleBackdrop({ role }: { role: Role }) {
  const reduce = useReducedMotion()
  const low = useMemo(() => isLowPower(), [])
  const still = reduce
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-0 overflow-clip rounded-[inherit]">
      <div className="sticky top-16 h-[calc(100dvh-4rem)] w-full">
        <div className="rb-scene" data-still={still} data-role={role}>
          {role === 'warga' && <WargaScene low={low} />}
          {role === 'petugas' && <PetugasScene still={still} low={low} />}
          {role === 'admin' && <AdminScene low={low} />}
        </div>
      </div>
    </div>
  )
}

const v = (o: Record<string, string | number>) => o as unknown as CSSProperties

/* ═══════════ WARGA · Kebun Tabungan: sampah → koin → tunas ═══════════ */
const COINS = [
  { x: 6, s: 34, d: 17, delay: -3, dx: 40 },
  { x: 15, s: 22, d: 21, delay: -11, dx: -30 },
  { x: 26, s: 40, d: 19, delay: -7, dx: 50 },
  { x: 37, s: 26, d: 23, delay: -15, dx: -40 },
  { x: 48, s: 32, d: 18, delay: -1, dx: 30 },
  { x: 58, s: 20, d: 24, delay: -19, dx: -50 },
  { x: 68, s: 38, d: 20, delay: -9, dx: 60 },
  { x: 78, s: 24, d: 22, delay: -13, dx: -20 },
  { x: 88, s: 30, d: 18, delay: -5, dx: -40 },
  { x: 95, s: 22, d: 25, delay: -17, dx: 20 },
]
const LEAVES = [
  { x: 10, s: 22, d: 26, delay: -4, dx: 80 },
  { x: 33, s: 18, d: 30, delay: -18, dx: -70 },
  { x: 55, s: 26, d: 28, delay: -9, dx: 90 },
  { x: 74, s: 20, d: 32, delay: -23, dx: -60 },
  { x: 92, s: 24, d: 27, delay: -13, dx: -90 },
]
const SPROUTS = [
  { x: 3, w: 34, delay: -1 }, { x: 12, w: 46, delay: -4 }, { x: 22, w: 30, delay: -2 }, { x: 33, w: 52, delay: -5 },
  { x: 44, w: 36, delay: -3 }, { x: 55, w: 48, delay: -6 }, { x: 66, w: 32, delay: -1.5 }, { x: 77, w: 54, delay: -4.5 }, { x: 88, w: 38, delay: -2.5 }, { x: 95, w: 44, delay: -5.5 },
]
const LeafGlyph = () => (
  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 3.5C11 3.5 5 8 5 14.5c0 1.3.3 2.4.8 3.3C4.9 19.2 4.5 20.4 4.5 21.5h1.6c.2-1.8 1-3.2 2.1-4.2 1 .5 2.1.7 3.3.7C18 18 20.5 11 20.5 3.5Z" /></svg>
)
function WargaScene({ low }: { low: boolean }) {
  const coins = low ? COINS.filter((_, i) => i % 2 === 0) : COINS
  const leaves = low ? LEAVES.slice(0, 2) : LEAVES
  return (
    <>
      <div className="rb-fill rb-warga-glow" />
      <div className="rb-sun" />
      {leaves.map((l, i) => (
        <span key={`l${i}`} className="rb-leaf" style={v({ '--x': `${l.x}%`, '--s': `${l.s}px`, '--d': `${l.d}s`, '--delay': `${l.delay}s`, '--dx': `${l.dx}px` })}><LeafGlyph /></span>
      ))}
      {coins.map((c, i) => (
        <span key={`c${i}`} className="rb-coin" style={v({ '--x': `${c.x}%`, '--s': `${c.s}px`, '--d': `${c.d}s`, '--delay': `${c.delay}s`, '--dx': `${c.dx}px` })}>
          <i><LeafGlyph /></i>
        </span>
      ))}
      <svg className="rb-hill" viewBox="0 0 1200 220" preserveAspectRatio="none">
        <path d="M0 120 C180 60 330 70 520 110 S900 150 1200 70 V220 H0Z" fill="color-mix(in srgb, var(--leaf) 16%, transparent)" />
        <path d="M0 160 C220 110 420 130 640 160 S1000 190 1200 130 V220 H0Z" fill="color-mix(in srgb, var(--leaf) 24%, transparent)" />
      </svg>
      {SPROUTS.slice(0, low ? 5 : 10).map((s, i) => (
        <span key={i} className="rb-sprout" style={v({ '--x': `${s.x}%`, '--w': `${s.w}px`, '--delay': `${s.delay}s` })}>
          <svg viewBox="0 0 40 60" fill="none">
            <path d="M20 60V26" stroke="var(--leaf)" strokeWidth="3" strokeLinecap="round" opacity=".7" />
            <path d="M20 34C8 34 3 26 3 16c9 0 17 4 17 18Z" fill="var(--leaf)" opacity=".7" />
            <path d="M20 26c0-12 7-20 18-22 0 11-6 20-18 22Z" fill="var(--lime)" opacity=".95" />
          </svg>
        </span>
      ))}
    </>
  )
}

/* ═══════════ PETUGAS · Rute Lapangan: jalan, truk, pin, timbangan ═══════════ */
const ROAD = 'M-60 640 C 220 500, 380 790, 640 610 S 1010 360, 1270 470'
const STREAKS = [
  { y: '14%', w: 200, d: 5.5, delay: -1 }, { y: '27%', w: 120, d: 4, delay: -3 }, { y: '41%', w: 260, d: 7, delay: -5 },
  { y: '58%', w: 150, d: 4.6, delay: -2 }, { y: '72%', w: 230, d: 6.4, delay: -4 }, { y: '86%', w: 110, d: 3.8, delay: -0.5 },
]
const PINS = [{ x: 290, y: 470, delay: 0 }, { x: 760, y: 500, delay: -1 }, { x: 1040, y: 330, delay: -2 }]
function Truck() {
  return (
    <g transform="translate(-34 -26)">
      <rect x="0" y="6" width="44" height="30" rx="5" fill="var(--forest)" />
      <rect x="4" y="0" width="12" height="9" rx="3" fill="var(--lime)" />
      <rect x="20" y="1" width="9" height="9" rx="3" fill="var(--amber)" />
      <rect x="46" y="14" width="22" height="22" rx="5" fill="var(--amber)" />
      <rect x="58" y="18" width="8" height="8" rx="2" fill="#e8f7ff" opacity=".9" />
      <circle cx="12" cy="38" r="6" fill="var(--ink)" /><circle cx="12" cy="38" r="2.4" fill="var(--cream)" />
      <circle cx="56" cy="38" r="6" fill="var(--ink)" /><circle cx="56" cy="38" r="2.4" fill="var(--cream)" />
    </g>
  )
}
function PetugasScene({ still, low }: { still: boolean; low: boolean }) {
  const streaks = low ? STREAKS.slice(0, 3) : STREAKS
  return (
    <>
      <div className="rb-fill rb-petugas-glow" />
      <svg className="rb-fill" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="rb-map" width="120" height="120" patternUnits="userSpaceOnUse">
            <path d="M0 0H120M0 60H120M0 0V120M60 0V120" fill="none" stroke="currentColor" strokeWidth="1" opacity=".14" />
            <path d="M0 0H120M0 0V120" fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".14" />
          </pattern>
        </defs>
        <g className="rb-mapgrid"><rect x="-120" y="-120" width="1560" height="1040" fill="url(#rb-map)" /></g>
        <path d={ROAD} fill="none" stroke="var(--forest)" strokeOpacity=".14" strokeWidth="58" strokeLinecap="round" />
        <path d={ROAD} fill="none" stroke="var(--cream)" strokeOpacity=".5" strokeWidth="44" strokeLinecap="round" className="rb-road-base" />
        <path d={ROAD} fill="none" stroke="var(--amber)" strokeOpacity=".9" strokeWidth="3" strokeDasharray="22 12" strokeLinecap="round" className="rb-road-dash" />
        {PINS.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y})`}>
            <circle className="rb-ripple" r="16" fill="none" stroke="var(--amber)" strokeWidth="3" style={v({ '--delay': `${p.delay}s` })} />
            <g className="rb-pin" style={v({ '--delay': `${p.delay}s` })}>
              <path d="M0 -4C-12 -22 -14 -30 -14 -36a14 14 0 0 1 28 0c0 6-2 14-14 32Z" transform="translate(0 4)" fill="var(--amber)" />
              <circle cx="0" cy="-32" r="5.5" fill="var(--cream)" />
            </g>
          </g>
        ))}
        <g>
          <Truck />
          {!still && <animateMotion dur="16s" repeatCount="indefinite" rotate="auto" path={ROAD} />}
        </g>
      </svg>
      {streaks.map((s, i) => (
        <span key={i} className="rb-streak" style={v({ '--y': s.y, '--w': `${s.w}px`, '--d': `${s.d}s`, '--delay': `${s.delay}s` })} />
      ))}
      <svg className="rb-gauge" viewBox="0 0 200 120" fill="none">
        <path d="M14 104a86 86 0 0 1 172 0" stroke="currentColor" strokeOpacity=".25" strokeWidth="10" strokeLinecap="round" />
        <path d="M14 104a86 86 0 0 1 60-82" stroke="var(--leaf)" strokeOpacity=".55" strokeWidth="10" strokeLinecap="round" />
        <path d="M74 22a86 86 0 0 1 56 6" stroke="var(--amber)" strokeOpacity=".7" strokeWidth="10" strokeLinecap="round" />
        {Array.from({ length: 11 }).map((_, i) => {
          const a = (-180 + i * 18) * (Math.PI / 180)
          return <line key={i} x1={100 + Math.cos(a) * 70} y1={104 + Math.sin(a) * 70} x2={100 + Math.cos(a) * 62} y2={104 + Math.sin(a) * 62} stroke="currentColor" strokeOpacity=".5" strokeWidth="2.5" strokeLinecap="round" />
        })}
        <g style={{ transformOrigin: '100px 104px', transform: still ? 'rotate(14deg)' : undefined }} className={still ? '' : 'rb-needle'}>
          <path d="M100 104 L100 30" stroke="var(--forest)" strokeWidth="4" strokeLinecap="round" />
        </g>
        <circle cx="100" cy="104" r="9" fill="var(--forest)" />
        <text x="100" y="118" textAnchor="middle" fontSize="12" fontWeight="800" fill="currentColor" opacity=".7">kg</text>
      </svg>
    </>
  )
}

/* ═══════════ ADMIN · Menara Kendali: radar, buku besar, stempel ═══════════ */
const BLIPS: { r: number; a: number; c?: string }[] = [
  { r: 22, a: 25 }, { r: 38, a: 70, c: 'var(--amber)' }, { r: 30, a: 118 }, { r: 44, a: 160 }, { r: 18, a: 205, c: 'var(--amber)' },
  { r: 41, a: 236 }, { r: 28, a: 280 }, { r: 46, a: 318, c: 'var(--amber)' }, { r: 12, a: 340 }, { r: 35, a: 190 },
]
const LEDGER = [
  ['SK07-0001', '+Rp13.050', 'Disetujui'], ['SK07-0004', '+Rp8.400', 'Disetujui'], ['Tarik', '-Rp20.000', 'Dibayar'], ['SK07-0002', '+Rp21.700', 'Disetujui'],
  ['Stok kardus', '120,50 kg', 'Tercatat'], ['SK07-0007', '+Rp5.250', 'Disetujui'], ['Jual pengepul', '+Rp96.000', 'Tercatat'], ['SK07-0003', '+Rp17.900', 'Disetujui'],
]
const STAMPS = [{ x: '8%', y: '22%', delay: -1 }, { x: '44%', y: '12%', delay: -4 }, { x: '28%', y: '62%', delay: -7 }, { x: '66%', y: '38%', delay: -9.5 }]
function AdminScene({ low }: { low: boolean }) {
  const blips = low ? BLIPS.slice(0, 6) : BLIPS
  return (
    <>
      <div className="rb-fill rb-admin-glow" />
      <div className="rb-fill rb-grid" />
      <div className="rb-ledger hidden md:block">
        <div className="rb-ledger-track">
          {[0, 1].map((k) => (
            <div key={k}>
              {LEDGER.map((r, i) => <p key={i}><span>{r[0]}</span><span>{r[1]}</span><span>{r[2]}</span></p>)}
            </div>
          ))}
        </div>
      </div>
      {!low && STAMPS.map((s, i) => (
        <svg key={i} className="rb-stamp" viewBox="0 0 100 100" fill="none" style={v({ '--x': s.x, '--y': s.y, '--delay': `${s.delay}s` })}>
          <circle cx="50" cy="50" r="44" stroke="currentColor" strokeWidth="5" />
          <circle cx="50" cy="50" r="35" stroke="currentColor" strokeWidth="2" strokeDasharray="3 5" />
          <path d="M31 52l13 13 25-28" stroke="currentColor" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ))}
      <div className="rb-radar">
        <svg className="rb-fill" viewBox="0 0 100 100" fill="none" stroke="currentColor">
          {[48, 36, 24, 12].map((r) => <circle key={r} cx="50" cy="50" r={r} strokeOpacity=".28" strokeWidth=".35" />)}
          <path d="M50 2V98M2 50H98M16 16L84 84M84 16L16 84" strokeOpacity=".16" strokeWidth=".3" />
        </svg>
        <div className="rb-radar-sweep" />
        {blips.map((b, i) => {
          const rad = (b.a * Math.PI) / 180
          return <span key={i} className="rb-blip" style={v({ left: `${50 + b.r * Math.sin(rad)}%`, top: `${50 - b.r * Math.cos(rad)}%`, '--a': b.a, '--c': b.c ?? 'var(--leaf)' })} />
        })}
      </div>
    </>
  )
}
