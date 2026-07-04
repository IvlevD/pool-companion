interface SelectProps<T extends string> {
  label: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
}

export function Select<T extends string>({ label, value, onChange, options }: SelectProps<T>) {
  return (
    <label className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm text-ink-primary">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="rounded-md border border-border-hairline bg-surface px-2 py-1 text-ink-primary backdrop-blur-md"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )
}
