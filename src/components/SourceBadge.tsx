import { sourceInitials, sourceTone } from '../lib/format.ts'

interface SourceBadgeProps {
  name: string
}

export function SourceBadge({ name }: SourceBadgeProps) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[9px] font-bold tracking-[0.02em] ${sourceTone(name)}`}
        aria-hidden="true"
      >
        {sourceInitials(name)}
      </span>
      <span className="truncate text-[12.5px] font-semibold tracking-[-0.005em] text-ink-soft">{name}</span>
    </span>
  )
}
