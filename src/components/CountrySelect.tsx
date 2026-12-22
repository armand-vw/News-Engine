import { ChevronDown, Globe } from 'lucide-react'
import type { LocationId } from '../../shared/config.ts'
import type { Meta } from '../../shared/schema.ts'

interface CountrySelectProps {
  meta: Meta
  value: 'global' | LocationId
  onChange: (value: 'global' | LocationId) => void
  className?: string
  size?: 'sm' | 'md'
  globalLabel?: string
}

export function CountrySelect({
  meta,
  value,
  onChange,
  className = '',
  size = 'md',
  globalLabel = 'Global',
}: CountrySelectProps) {
  const compact = size === 'sm'

  return (
    <div className={`relative ${className}`}>
      <Globe
        className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-ink-soft/75 ${
          compact ? 'left-3 h-3.5 w-3.5' : 'left-3.5 h-4 w-4'
        }`}
        aria-hidden="true"
      />
      <select
        aria-label="Choose a country or region"
        value={value}
        onChange={(event) => onChange(event.target.value as 'global' | LocationId)}
        className={`w-full appearance-none truncate rounded-full border border-line bg-surface font-medium text-ink-soft transition-colors hover:border-ink/30 focus:border-ink/40 ${
          compact ? 'h-9 pl-8 pr-8 text-[12.5px]' : 'h-11 pl-10 pr-9 text-[13px]'
        }`}
      >
        <option value="global">{globalLabel}</option>
        <optgroup label="Regions">
          {meta.regions.map((region) => (
            <option key={region.id} value={region.id}>
              {region.label}
            </option>
          ))}
        </optgroup>
        {meta.regions.map((region) => {
          const countries = meta.countries.filter((country) => country.region === region.id)
          if (countries.length === 0) return null
          return (
            <optgroup key={region.id} label={region.label}>
              {countries.map((country) => (
                <option key={country.id} value={country.id}>
                  {country.label}
                </option>
              ))}
            </optgroup>
          )
        })}
      </select>
      <ChevronDown
        className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted ${
          compact ? 'h-3.5 w-3.5' : 'h-4 w-4'
        }`}
        aria-hidden="true"
      />
    </div>
  )
}
