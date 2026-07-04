interface NumberFieldProps {
  label: string
  value: number | undefined
  onChange: (value: number) => void
  suffix?: string
  min?: number
  max?: number
  step?: number
}

export function NumberField({ label, value, onChange, suffix, min, max, step }: NumberFieldProps) {
  return (
    <label className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm text-ink-primary">{label}</span>
      <span className="flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          value={value ?? ''}
          min={min}
          max={max}
          step={step}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-24 rounded-md border border-border-hairline bg-transparent px-2 py-1 text-right tabular-nums text-ink-primary"
        />
        {suffix && <span className="text-xs text-ink-muted">{suffix}</span>}
      </span>
    </label>
  )
}
