/** Latar hero berlapis (SVG): langit senja, siluet gedung, pohon, dan tumpukan sampah di depan. */
export function SkyLayer() {
  return (
    <div className="absolute inset-0" aria-hidden>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#071f18_0%,#0f3d2e_46%,#1a5a3f_78%,#2d6b45_100%)]" />
      <div className="absolute left-1/2 top-[56%] size-[90vmin] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(245_158_11/.55)_0%,rgb(245_158_11/.18)_38%,transparent_68%)]" />
      <div className="absolute left-1/2 top-[63%] size-[18vmin] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#ffd98a_0%,#f59e0b_62%,transparent_70%)] opacity-90" />
    </div>
  )
}

export function SkylineLayer() {
  // Gedung ala Jakarta Barat: apartemen, menara, masjid berkubah
  return (
    <svg viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[62%] w-full" aria-hidden>
      <g fill="#0b3226" opacity=".95">
        <path d="M0 420V250h60v-40h50v60h40V170h70v100h50v-70h60v90h40V230h80v-60h60v110h50V200h70v70h60V120h60v150h50v-90h70v110h60V190h70v80h50V140h60v130h60v-60h70v90h50V220h60v-50h50v100h60V160h70v110h40v-70h60v90h50V240h60v180z" />
        <path d="M980 120h6V80h-6zM983 80l-6-20h12z" />
        <circle cx="520" cy="190" r="26" />
        <path d="M1260 200h8v-34h-8z" />
      </g>
      <g fill="#E9B65A" opacity=".5">
        {Array.from({ length: 44 }, (_, i) => (
          <rect key={i} x={40 + ((i * 137) % 1500)} y={230 + ((i * 53) % 120)} width="5" height="7" rx="1" opacity={i % 3 ? 0.55 : 0.95} />
        ))}
      </g>
    </svg>
  )
}

export function TreesLayer() {
  const tree = (x: number, s: number, key: number) => (
    <g key={key} transform={`translate(${x} ${300 - s * 40}) scale(${s})`}>
      <rect x="-5" y="60" width="10" height="90" rx="4" fill="#05221a" />
      <circle cx="0" cy="40" r="52" fill="#06281e" />
      <circle cx="-36" cy="70" r="34" fill="#06281e" />
      <circle cx="38" cy="66" r="38" fill="#072d22" />
      <circle cx="4" cy="8" r="34" fill="#072d22" />
    </g>
  )
  return (
    <svg viewBox="0 0 1600 360" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[50%] w-full" aria-hidden>
      {[60, 250, 470, 760, 1010, 1290, 1520].map((x, i) => tree(x, 0.95 + (i % 3) * 0.25, i))}
    </svg>
  )
}

export function PileLayer() {
  // tumpukan botol, kaleng, kardus, kantong sebagai siluet gelap dengan highlight tipis
  const hl = '#B7E36B'
  return (
    <svg viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-[-2px] h-[34%] w-full" aria-hidden>
      <path d="M0 300V190c80 10 140-30 230-20 70 8 110 30 190 20 90-12 150-70 260-60 90 8 120 50 210 52 100 2 150-60 250-52 90 8 130 52 220 50 100-2 160-48 240-40 60 6 100 24 200 20V300z" fill="#041a14" />
      {/* botol */}
      <g fill="#041a14" stroke={hl} strokeOpacity=".28" strokeWidth="2">
        <path d="M150 190l10-60h20l10 60v60h-40z" transform="rotate(-14 170 200)" />
        <path d="M232 196l8-70h18l8 70v50h-34z" transform="rotate(10 250 200)" />
        <path d="M1300 200l10-64h20l10 64v54h-40z" transform="rotate(12 1320 210)" />
        <path d="M1396 190l8-58h16l8 58v62h-32z" transform="rotate(-8 1412 210)" />
      </g>
      {/* kaleng */}
      <g fill="#041a14" stroke={hl} strokeOpacity=".28" strokeWidth="2">
        <rect x="330" y="150" width="46" height="84" rx="8" transform="rotate(-6 350 190)" />
        <rect x="1210" y="156" width="46" height="84" rx="8" transform="rotate(8 1230 190)" />
        <rect x="1500" y="170" width="44" height="80" rx="8" transform="rotate(-10 1520 200)" />
      </g>
      {/* kardus */}
      <g fill="#041a14" stroke={hl} strokeOpacity=".28" strokeWidth="2">
        <path d="M30 230l90-34 100 34v60H30z" />
        <path d="M30 230l90 30 100-30M120 260v30" fill="none" />
        <path d="M1090 214l110-40 110 40v76h-220z" />
        <path d="M1090 214l110 36 110-36M1200 250v40" fill="none" />
      </g>
      {/* kantong */}
      <g fill="#041a14" stroke={hl} strokeOpacity=".28" strokeWidth="2">
        <path d="M470 232c-10-50 10-86 40-86s52 36 40 86z" />
        <path d="M498 150c6-14 22-14 28 0" fill="none" />
        <path d="M900 236c-14-56 6-92 40-92s56 36 42 92z" />
      </g>
    </svg>
  )
}
