import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { EmptyState } from './Feedback'

export interface Column<T> {
  key: string
  header: string
  cell: (row: T) => ReactNode
  /** dipakai sebagai judul kartu di layar kecil */
  primary?: boolean
  /** kolom aksi: ditaruh di bawah kartu di layar kecil */
  actions?: boolean
  align?: 'left' | 'right' | 'center'
  className?: string
}

/** Tabel di layar lebar, kartu bertumpuk di layar kecil. */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
  caption,
}: {
  columns: Column<T>[]
  rows: T[]
  rowKey: (r: T) => string
  empty?: ReactNode
  caption: string
}) {
  if (!rows.length) return <>{empty ?? <EmptyState title="Belum ada data" />}</>
  const primary = columns.find((c) => c.primary) ?? columns[0]
  const actions = columns.find((c) => c.actions)
  const rest = columns.filter((c) => c !== primary && c !== actions)
  const al = (a?: string) => (a === 'right' ? 'text-right' : a === 'center' ? 'text-center' : 'text-left')
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-[15px]">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line text-sm text-muted">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn('px-4 py-3 font-bold', al(c.align), c.className)}>
                  {c.actions ? <span className="sr-only">{c.header}</span> : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={rowKey(r)} className="border-b border-line/70 last:border-0 hover:bg-primary-soft/40">
                {columns.map((c) => (
                  <td key={c.key} className={cn('px-4 py-3.5 align-middle', al(c.align), c.className)}>
                    {c.cell(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="space-y-3 p-4 md:hidden" aria-label={caption}>
        {rows.map((r) => (
          <li key={rowKey(r)} className="rounded-2xl border border-line bg-bg/60 p-4">
            <div className="font-extrabold">{primary.cell(r)}</div>
            <dl className="mt-2 space-y-1.5 text-[15px]">
              {rest.map((c) => (
                <div key={c.key} className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 text-muted">{c.header}</dt>
                  <dd className="text-right font-semibold">{c.cell(r)}</dd>
                </div>
              ))}
            </dl>
            {actions && <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">{actions.cell(r)}</div>}
          </li>
        ))}
      </ul>
    </>
  )
}
