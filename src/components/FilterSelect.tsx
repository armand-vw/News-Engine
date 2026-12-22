import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'

export interface SelectOption {
  value: string
  label: string
}

interface FilterSelectProps {
  label: string
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  icon?: ReactNode
  className?: string
}

export function FilterSelect({ label, value, onChange, options, icon, className = '' }: FilterSelectProps) {
  return (
    <div className={`relative inline-flex ${className}`}>
      {icon ? (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`h-9 w-full appearance-none rounded-full border border-line bg-surface pr-8 text-[12.5px] font-medium text-ink-soft transition-colors hover:border-ink/30 focus:border-ink/40 ${
          icon ? 'pl-8' : 'pl-3.5'
        }`}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted"
        aria-hidden="true"
      />
    </div>
  )
}
