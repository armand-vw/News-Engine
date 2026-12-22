import { Search } from 'lucide-react'
import type { MouseEvent } from 'react'
import type { LocationId } from '../../shared/config.ts'
import type { Meta } from '../../shared/schema.ts'
import { formatShortDate } from '../lib/format.ts'
import { CountrySelect } from './CountrySelect.tsx'
import { LogoMark } from './Logo.tsx'

interface SiteHeaderProps {
  meta: Meta
  country: 'global' | LocationId
  onCountryChange: (country: 'global' | LocationId) => void
  searchQuery: string
  onOpenSearch: () => void
  onHome: () => void
}

const HOME_HREF = import.meta.env.BASE_URL

function shortcutLabel(): string {
  if (typeof navigator === 'undefined') return 'Ctrl K'
  return /Mac|iPhone|iPad|iPod/i.test(navigator.platform) ? '⌘K' : 'Ctrl K'
}

export function SiteHeader({ meta, country, onCountryChange, searchQuery, onOpenSearch, onHome }: SiteHeaderProps) {
  const handleHomeClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    onHome()
  }

  const searchLabel = searchQuery ? (
    <span className="min-w-0 flex-1 truncate text-left font-medium text-ink">{searchQuery}</span>
  ) : (
    <span className="min-w-0 flex-1 truncate text-left">
      <span className="sm:hidden">Search news…</span>
      <span className="hidden sm:inline">Search events, topics, sources…</span>
    </span>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="container-page">
        <div className="flex h-[68px] items-center gap-4 lg:h-[76px]">
          <a
            href={HOME_HREF}
            onClick={handleHomeClick}
            aria-label="News Engine home"
            className="flex shrink-0 items-center gap-2.5 rounded-lg"
          >
            <LogoMark className="h-8 w-8" />
            <span className="font-display text-[25px] font-semibold leading-none tracking-[-0.025em] text-ink">
              News Engine
            </span>
          </a>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search news"
            className="mx-auto hidden h-11 w-full max-w-[560px] flex-1 items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-left text-[13.5px] text-muted transition-colors hover:border-ink/30 hover:bg-white/60 lg:flex"
          >
            <Search className="h-[17px] w-[17px] shrink-0 text-ink-soft/75" aria-hidden="true" />
            {searchLabel}
            <kbd className="hidden shrink-0 rounded-md border border-line bg-paper px-1.5 py-0.5 font-sans text-[10.5px] font-medium text-muted sm:inline-block">
              {shortcutLabel()}
            </kbd>
          </button>

          <div className="hidden shrink-0 lg:block">
            <CountrySelect meta={meta} value={country} onChange={onCountryChange} className="w-[172px]" />
          </div>

          <time dateTime={meta.generatedAt} className="ml-auto shrink-0 text-[11.5px] font-medium text-muted lg:hidden">
            {formatShortDate(meta.generatedAt)}
          </time>
        </div>

        <div className="flex items-center gap-2 pb-3 lg:hidden">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search news"
            className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full border border-line bg-surface px-4 text-left text-[13.5px] text-muted transition-colors hover:border-ink/30"
          >
            <Search className="h-[17px] w-[17px] shrink-0 text-ink-soft/75" aria-hidden="true" />
            {searchLabel}
          </button>
          <CountrySelect meta={meta} value={country} onChange={onCountryChange} className="w-[142px] shrink-0" />
        </div>
      </div>
    </header>
  )
}
