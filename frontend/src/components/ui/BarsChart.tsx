import { useState } from 'react'
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { angka } from '@/lib/format'

export interface BarDatum {
  label: string
  value: number
}

/**
 * Grafik batang satu seri (satu warna), batang rapat dengan ujung membulat,
 * nilai muncul saat disorot atau difokus. Ada tabel tersembunyi untuk pembaca layar.
 */
export function BarsChart({ data, unit, dark, highlightLast, height = 280, horizontal }: { data: BarDatum[]; unit: string; dark?: boolean; highlightLast?: boolean; height?: number; horizontal?: boolean }) {
  const [hover, setHover] = useState<number | null>(null)
  const base = dark ? '#B7E36B' : '#1F9D55'
  const accent = '#F59E0B'
  const text = dark ? '#d9e6de' : '#4a5a52'
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <div>
      <div style={{ height }} role="img" aria-label={`Grafik batang: ${data.map((d) => `${d.label} ${angka(d.value)} ${unit}`).join(', ')}`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 22, right: horizontal ? 48 : 4, left: horizontal ? 8 : -18, bottom: 0 }} barCategoryGap={horizontal ? 10 : '28%'} onMouseLeave={() => setHover(null)}>
            {horizontal ? (
              <>
                <XAxis type="number" hide domain={[0, max]} />
                <YAxis type="category" dataKey="label" axisLine={false} tickLine={false} width={120} tick={{ fill: text, fontSize: 13, fontWeight: 600 }} />
              </>
            ) : (
              <>
                <XAxis dataKey="label" axisLine={{ stroke: dark ? 'rgb(255 255 255/.2)' : '#d9d3c1' }} tickLine={false} tick={{ fill: text, fontSize: 13, fontWeight: 600 }} />
                <YAxis hide domain={[0, max * 1.12]} />
              </>
            )}
            <Tooltip
              cursor={{ fill: dark ? 'rgb(255 255 255/.06)' : 'rgb(15 61 46/.05)' }}
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <div className="rounded-xl border border-line bg-surface px-3 py-2 text-sm font-bold text-text shadow-pop">
                    {payload[0].payload.label}: {angka(payload[0].value as number)} {unit}
                  </div>
                ) : null
              }
            />
            <Bar
              dataKey="value"
              radius={horizontal ? [0, 6, 6, 0] : [6, 6, 0, 0]}
              maxBarSize={horizontal ? 22 : 44}
              isAnimationActive={false}
              label={{ position: horizontal ? 'right' : 'top', fill: text, fontSize: 12, fontWeight: 700, formatter: (v: number) => angka(v) }}
              onMouseEnter={(_, i) => setHover(i)}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={highlightLast && i === data.length - 1 ? accent : base} fillOpacity={hover === null || hover === i ? 1 : 0.55} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>Data grafik</caption>
        <thead><tr><th>Kategori</th><th>{unit}</th></tr></thead>
        <tbody>{data.map((d) => <tr key={d.label}><td>{d.label}</td><td>{d.value}</td></tr>)}</tbody>
      </table>
    </div>
  )
}
