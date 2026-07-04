interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function TextField({ label, value, onChange, placeholder }: TextFieldProps) {
  return (
    <label className="flex items-center justify-between gap-4 py-2">
      <span className="text-sm text-ink-primary">{label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-40 rounded-md border border-border-hairline bg-transparent px-2 py-1 text-right text-ink-primary"
      />
    </label>
  )
}
