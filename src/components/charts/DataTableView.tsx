import { format } from 'date-fns'

export interface DataTableRow {
  date: string
  values: Record<string, number>
  predicted?: boolean
}

interface DataTableViewProps {
  columns: string[]
  rows: DataTableRow[]
}

export function DataTableView({ columns, rows }: DataTableViewProps) {
  if (rows.length === 0) return null

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-border-hairline text-ink-muted">
            <th className="py-1 pr-3 font-medium">Date</th>
            {columns.map((col) => (
              <th key={col} className="py-1 pr-3 font-medium tabular-nums">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.date} className="border-b border-border-hairline/50">
              <td className="py-1 pr-3 text-ink-secondary">
                {format(new Date(row.date), 'MMM d, yyyy')}
                {row.predicted && <span className="ml-1 text-ink-muted">(predicted)</span>}
              </td>
              {columns.map((col) => (
                <td key={col} className="py-1 pr-3 tabular-nums text-ink-primary">
                  {row.values[col] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
