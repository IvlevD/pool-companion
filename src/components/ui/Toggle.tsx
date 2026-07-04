import * as Switch from '@radix-ui/react-switch'

interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  id?: string
}

export function Toggle({ checked, onChange, label, id }: ToggleProps) {
  return (
    <label htmlFor={id} className="flex items-center justify-between gap-3">
      <span className="text-sm text-ink-primary">{label}</span>
      <Switch.Root
        id={id}
        checked={checked}
        onCheckedChange={onChange}
        className="relative h-6 w-11 rounded-full bg-baseline outline-none data-[state=checked]:bg-series-1"
      >
        <Switch.Thumb className="block size-5 translate-x-0.5 rounded-full bg-white transition-transform duration-150 data-[state=checked]:translate-x-[22px]" />
      </Switch.Root>
    </label>
  )
}
