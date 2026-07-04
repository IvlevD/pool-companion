interface AdditionDotProps<T> {
  cx?: number
  cy?: number
  payload?: T
}

// A custom dot renderer plugged into a Line's `dot` prop, rather than a
// separately-positioned ReferenceDot: this guarantees the marker lands on
// the exact same pixel as the line's own point, since Recharts calls this
// with the same per-point cx/cy it uses to draw the line itself.
export function createAdditionDot<T extends { date: string }>(
  activeId: string | null,
  onToggle: (id: string | null) => void,
  getLabel: (payload: T) => string | undefined,
) {
  return function AdditionDot({ cx, cy, payload }: AdditionDotProps<T>) {
    const label = payload ? getLabel(payload) : undefined
    if (cx === undefined || cy === undefined || !label || !payload) {
      return null
    }

    const id = payload.date
    const active = activeId === id
    const labelWidth = Math.max(44, label.length * 6 + 12)

    return (
      <g
        onMouseEnter={() => onToggle(id)}
        onMouseLeave={() => onToggle(null)}
        onClick={(e) => {
          e.stopPropagation()
          onToggle(active ? null : id)
        }}
        style={{ cursor: 'pointer' }}
      >
        <circle cx={cx} cy={cy} r={11} fill="transparent" />
        <rect x={cx - 7} y={cy - 2} width={14} height={4} rx={1.5} style={{ fill: 'var(--status-critical)' }} />
        <rect x={cx - 2} y={cy - 7} width={4} height={14} rx={1.5} style={{ fill: 'var(--status-critical)' }} />
        {active && (
          <g>
            <rect
              x={cx - labelWidth / 2}
              y={cy - 34}
              width={labelWidth}
              height={18}
              rx={4}
              style={{ fill: 'var(--surface)', stroke: 'var(--border-hairline)' }}
            />
            <text
              x={cx}
              y={cy - 22}
              textAnchor="middle"
              fontSize={10}
              style={{ fill: 'var(--ink-primary)' }}
            >
              {label}
            </text>
          </g>
        )}
      </g>
    )
  }
}
