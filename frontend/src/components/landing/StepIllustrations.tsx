import type { CSSProperties, ReactNode } from 'react'

const C = { cream: '#FAF7F0', lime: '#B7E36B', amber: '#F59E0B', leaf: '#1F9D55', forest: '#0F3D2E', deep: '#0a2a20', mid: '#145a3f', ink: '#12211B', paper: '#EFE9D8' }
const font = { fontFamily: '"Plus Jakarta Sans Variable","Plus Jakarta Sans",system-ui,sans-serif' }
const disp = { fontFamily: 'Anton, Impact, sans-serif' }
const d = (s: number): CSSProperties => ({ ['--d' as string]: `${s}s` })

function Frame({ active, children, label }: { active: boolean; children: ReactNode; label: string }) {
  return (
    <svg viewBox="0 0 480 360" className="il h-full w-full" data-active={active} role="img" aria-label={label}>
      <rect width="480" height="360" rx="30" fill={C.mid} />
      <circle cx="400" cy="60" r="90" fill={C.lime} opacity=".08" />
      <circle cx="60" cy="330" r="110" fill={C.amber} opacity=".07" />
      <ellipse cx="240" cy="326" rx="170" ry="12" fill="#000" opacity=".18" />
      {children}
    </svg>
  )
}

const Check = ({ x, y, r = 16 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={C.lime} />
    <path d={`M${-r * 0.45} ${r * 0.02}l${r * 0.3} ${r * 0.32} ${r * 0.62}-${r * 0.7}`} stroke={C.forest} strokeWidth={r * 0.2} fill="none" strokeLinecap="round" strokeLinejoin="round" className="il-draw" style={d(0.5)} />
  </g>
)

export function IllDaftar({ active }: { active: boolean }) {
  return (
    <Frame active={active} label="Ilustrasi: warga mengisi formulir pendaftaran di ponsel">
      <g className="il-rise">
        <rect x="165" y="34" width="150" height="288" rx="26" fill={C.cream} />
        <rect x="177" y="60" width="126" height="236" rx="14" fill={C.paper} />
        <rect x="222" y="44" width="36" height="6" rx="3" fill="#c9c2ae" />
        {[0, 1, 2].map((i) => (
          <g key={i} className="il-slide" style={d(0.25 + i * 0.18)}>
            <rect x="188" y={84 + i * 46} width="104" height="34" rx="9" fill="#fff" stroke="#d6cfb9" />
            <rect x="198" y={97 + i * 46} width={[56, 70, 48][i]} height="8" rx="4" fill="#b9b49f" />
          </g>
        ))}
        <g className="il-pop" style={d(0.95)}>
          <rect x="188" y="232" width="104" height="40" rx="12" fill={C.leaf} />
          <text x="240" y="257" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff" style={font}>Daftar</text>
        </g>
      </g>
      <g className="il-pop" style={d(0.6)}>
        <rect x="26" y="96" width="122" height="40" rx="20" fill={C.amber} />
        <text x="87" y="122" textAnchor="middle" fontSize="14" fontWeight="800" fill={C.ink} style={font}>1 HP = 1 akun</text>
      </g>
      <g className="il-pop" style={d(0.8)}>
        <rect x="334" y="196" width="112" height="40" rx="20" fill={C.lime} />
        <text x="390" y="222" textAnchor="middle" fontSize="14" fontWeight="800" fill={C.ink} style={font}>RW 07</text>
      </g>
    </Frame>
  )
}

export function IllVerifikasi({ active }: { active: boolean }) {
  return (
    <Frame active={active} label="Ilustrasi: kartu anggota dengan ID SK07-0001 yang sudah disetujui">
      <g className="il-rise">
        <rect x="80" y="96" width="320" height="188" rx="20" fill={C.cream} />
        <rect x="80" y="96" width="320" height="46" rx="20" fill={C.forest} />
        <rect x="80" y="120" width="320" height="22" fill={C.forest} />
        <text x="104" y="126" fontSize="15" fontWeight="800" fill={C.lime} style={font}>Anggota Bank Sampah RW 07</text>
        <circle cx="136" cy="196" r="30" fill="#d7d0ba" />
        <circle cx="136" cy="188" r="11" fill="#9d977f" />
        <path d="M114 222c4-14 40-14 44 0z" fill="#9d977f" />
        <rect x="188" y="170" width="110" height="10" rx="5" fill="#b9b49f" />
        <rect x="188" y="190" width="80" height="10" rx="5" fill="#d1cbb5" />
        <text x="188" y="252" fontSize="36" fill={C.forest} style={disp}>SK07-0001</text>
      </g>
      <g className="il-pop" style={d(0.5)}>
        <g transform="rotate(-12 372 112)">
          <rect x="316" y="84" width="112" height="40" rx="8" fill="none" stroke={C.leaf} strokeWidth="4" />
          <text x="372" y="112" textAnchor="middle" fontSize="18" fontWeight="800" fill={C.leaf} style={font}>DISETUJUI</text>
        </g>
      </g>
      <g className="il-pop" style={d(0.9)}>
        <Check x={400} y={284} r={22} />
      </g>
    </Frame>
  )
}

export function IllAjukan({ active }: { active: boolean }) {
  return (
    <Frame active={active} label="Ilustrasi: kantong sampah, kardus, dan kalender jadwal jemput">
      <g className="il-rise">
        <path d="M60 300c-14-60 6-104 46-104s60 44 46 104z" fill={C.amber} />
        <path d="M98 202c4-18 26-18 30 0" stroke={C.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M150 300l10-70 70-24 70 24 10 70z" fill="#d9a15a" />
        <path d="M160 230l70 24 70-24M230 254v46" stroke="#8a5a22" strokeWidth="4" fill="none" />
        <rect x="205" y="236" width="50" height="14" rx="3" fill="#f4e0b8" opacity=".75" />
      </g>
      <g className="il-pop" style={d(0.35)}>
        <rect x="192" y="86" width="40" height="110" rx="14" fill="#8fe3d8" />
        <rect x="204" y="68" width="16" height="24" rx="4" fill="#8fe3d8" />
        <rect x="192" y="124" width="40" height="22" fill="#2f9c92" />
      </g>
      <g className="il-slide" style={d(0.5)}>
        <rect x="290" y="60" width="164" height="190" rx="18" fill={C.cream} />
        <path d="M290 78a18 18 0 0 1 18-18h128a18 18 0 0 1 18 18v32H290z" fill={C.amber} />
        <text x="372" y="92" textAnchor="middle" fontSize="16" fontWeight="800" fill={C.ink} style={font}>Jadwal jemput</text>
        {Array.from({ length: 20 }, (_, i) => (
          <circle key={i} cx={312 + (i % 5) * 35} cy={134 + Math.floor(i / 5) * 28} r="7" fill={i === 12 ? C.leaf : '#d6cfb9'} />
        ))}
        <text x="372" y="236" textAnchor="middle" fontSize="13" fontWeight="700" fill="#5d6b63" style={font}>pukul 09.00</text>
      </g>
      <g className="il-pop" style={d(1)}>
        <circle cx="417" cy="190" r="14" fill="none" stroke={C.lime} strokeWidth="4" />
      </g>
    </Frame>
  )
}

export function IllTimbang({ active }: { active: boolean }) {
  return (
    <Frame active={active} label="Ilustrasi: petugas menimbang kardus, layar menunjukkan 5,50 kg">
      <g className="il-rise">
        <rect x="70" y="270" width="250" height="26" rx="10" fill="#c9c2ae" />
        <rect x="150" y="150" width="90" height="120" rx="14" fill={C.deep} />
        <rect x="162" y="164" width="66" height="36" rx="8" fill="#06180f" />
        <text x="195" y="190" textAnchor="middle" fontSize="19" fill={C.lime} style={disp}>5,50 kg</text>
        <g className="il-needle"><path d="M195 238V216" stroke={C.amber} strokeWidth="5" strokeLinecap="round" /></g>
        <circle cx="195" cy="238" r="8" fill={C.amber} />
      </g>
      <g className="il-pop" style={d(0.3)}>
        <path d="M110 270l8-44 52-16 52 16 8 44z" transform="translate(5 -20) scale(.95)" fill="#d9a15a" />
      </g>
      <g className="il-slide" style={d(0.45)}>
        <circle cx="388" cy="148" r="22" fill="#f2c9a0" />
        <path d="M364 142c0-22 48-22 48 0z" fill={C.amber} />
        <rect x="352" y="170" width="72" height="104" rx="24" fill={C.leaf} />
        <rect x="372" y="196" width="32" height="12" rx="6" fill={C.lime} />
        <rect x="360" y="270" width="24" height="46" rx="8" fill={C.ink} />
        <rect x="392" y="270" width="24" height="46" rx="8" fill={C.ink} />
      </g>
      <g className="il-pop" style={d(0.9)}>
        <rect x="320" y="84" width="136" height="32" rx="16" fill={C.cream} />
        <text x="388" y="105" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.forest} style={font}>Berat asli dicatat</text>
      </g>
    </Frame>
  )
}

export function IllVerifAdmin({ active }: { active: boolean }) {
  const rows = [['Kardus', '5,50 kg'], ['Botol PET', '2,40 kg'], ['Total', '7,90 kg']]
  return (
    <Frame active={active} label="Ilustrasi: Admin memeriksa daftar timbangan lalu menyetujui">
      <g className="il-rise">
        <rect x="120" y="44" width="240" height="282" rx="20" fill={C.cream} />
        <rect x="190" y="30" width="100" height="32" rx="12" fill={C.forest} />
        {rows.map(([a, b], i) => (
          <g key={a} className="il-slide" style={d(0.25 + i * 0.18)}>
            <rect x="142" y={92 + i * 52} width="196" height="40" rx="10" fill={i === 2 ? '#dff0c4' : '#fff'} stroke="#e1dac4" />
            <text x="156" y={118 + i * 52} fontSize="15" fontWeight={i === 2 ? 800 : 600} fill={C.ink} style={font}>{a}</text>
            <text x="324" y={118 + i * 52} textAnchor="end" fontSize="15" fontWeight="800" fill={C.forest} style={font}>{b}</text>
          </g>
        ))}
        <rect x="142" y="262" width="92" height="40" rx="12" fill="#fff" stroke="#d6cfb9" />
        <text x="188" y="287" textAnchor="middle" fontSize="13" fontWeight="800" fill={C.ink} style={font}>Kembalikan</text>
        <rect x="246" y="262" width="92" height="40" rx="12" fill={C.leaf} />
        <text x="292" y="287" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff" style={font}>Setujui</text>
      </g>
      <g className="il-pop" style={d(1)}>
        <Check x={366} y={258} r={30} />
      </g>
    </Frame>
  )
}

export function IllSaldo({ active }: { active: boolean }) {
  return (
    <Frame active={active} label="Ilustrasi: tumpukan koin dan saldo bertambah Rp13.050">
      <g>
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} className="il-rise" style={d(i * 0.14)}>
            <ellipse cx="240" cy={296 - i * 24} rx="82" ry="22" fill="#b97a06" />
            <ellipse cx="240" cy={288 - i * 24} rx="82" ry="22" fill={C.amber} />
            <ellipse cx="240" cy={288 - i * 24} rx="56" ry="13" fill="none" stroke="#ffd37a" strokeWidth="3" />
          </g>
        ))}
      </g>
      <g className="il-float">
        <g className="il-pop" style={d(0.9)}>
          <rect x="134" y="62" width="212" height="58" rx="29" fill={C.lime} />
          <text x="240" y="100" textAnchor="middle" fontSize="28" fill={C.forest} style={disp}>+ Rp13.050</text>
        </g>
      </g>
      <g className="il-pop" style={d(1.1)}>
        <rect x="318" y="196" width="128" height="52" rx="14" fill={C.cream} />
        <text x="382" y="217" textAnchor="middle" fontSize="12" fontWeight="700" fill="#5d6b63" style={font}>Berat × harga</text>
        <text x="382" y="237" textAnchor="middle" fontSize="14" fontWeight="800" fill={C.forest} style={font}>5,50 × Rp1.500</text>
      </g>
    </Frame>
  )
}

export function IllTarik({ active }: { active: boolean }) {
  return (
    <Frame active={active} label="Ilustrasi: dompet, uang tunai keluar, dan bukti penarikan tercatat">
      <g className="il-pop" style={d(0.35)}>
        <rect x="138" y="96" width="170" height="90" rx="10" fill={C.lime} transform="rotate(-8 223 141)" />
        <circle cx="223" cy="141" r="22" fill="none" stroke={C.forest} strokeWidth="4" transform="rotate(-8 223 141)" />
        <text x="223" y="150" textAnchor="middle" fontSize="24" fill={C.forest} style={disp} transform="rotate(-8 223 141)">Rp</text>
      </g>
      <g className="il-rise">
        <rect x="90" y="150" width="240" height="150" rx="24" fill={C.leaf} />
        <rect x="90" y="150" width="240" height="40" rx="20" fill="#168047" />
        <rect x="254" y="212" width="90" height="48" rx="16" fill={C.forest} />
        <circle cx="282" cy="236" r="9" fill={C.lime} />
      </g>
      <g className="il-slide" style={d(0.7)}>
        <rect x="350" y="100" width="104" height="190" rx="12" fill={C.cream} />
        <path d="M350 290l13 -9 13 9 13-9 13 9 13-9 13 9 13-9 13 9v-9H350z" fill={C.cream} />
        <rect x="364" y="120" width="60" height="8" rx="4" fill="#b9b49f" />
        <rect x="364" y="140" width="76" height="8" rx="4" fill="#d1cbb5" />
        <rect x="364" y="160" width="48" height="8" rx="4" fill="#d1cbb5" />
        <text x="402" y="214" textAnchor="middle" fontSize="12" fontWeight="800" fill={C.forest} style={font}>Bukti tercatat</text>
        <Check x={402} y={244} r={16} />
      </g>
    </Frame>
  )
}
