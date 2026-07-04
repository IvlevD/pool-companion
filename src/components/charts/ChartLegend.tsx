interface LegendItem {
  label: string
  color: string
}

export function ChartLegend({ items }: { items: LegendItem[] }) {
  return (
    <div className="flex flex-wrap gap-4 pt-2">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5 text-xs">
          <span className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
          <span className="text-ink-secondary">{item.label}</span>
        </div>
      ))}
    </div>
  )
}
