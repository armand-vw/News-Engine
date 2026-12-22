import { Command } from 'cmdk'
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  CornerDownLeft,
  Globe,
  Hash,
  LoaderCircle,
  MapPin,
  Newspaper,
  RotateCcw,
  Search,
  X,
} from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import type { Meta } from '../../shared/schema.ts'
import { formatRelativeTime, openExternal, sourceInitials, sourceTone } from '../lib/format.ts'
import { getSuggestions, type NewsSearchIndex } from '../lib/search.ts'

interface SearchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  meta: Meta
  index: NewsSearchIndex | null
  loading: boolean
  error: string | null
  onRetry: () => void
  initialQuery: string
  onSubmitQuery: (query: string) => void
}

const ITEM_CLASS =
  'flex cursor-pointer select-none items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] text-ink-soft outline-none transition-colors data-[selected=true]:bg-paper-deep/75 data-[selected=true]:text-ink'
const HINT_CLASS = 'ml-auto shrink-0 text-[11px] font-medium text-muted'

export function SearchDialog({
  open,
  onOpenChange,
  meta,
  index,
  loading,
  error,
  onRetry,
  initialQuery,
  onSubmitQuery,
}: SearchDialogProps) {
  const [query, setQuery] = useState(initialQuery)
  const deferredQuery = useDeferredValue(query)
  const trimmed = deferredQuery.trim()

  const suggestions = useMemo(() => getSuggestions(index, deferredQuery, meta), [index, deferredQuery, meta])

  const firstItemValue = trimmed
    ? `search-all:${trimmed}`
    : suggestions.topics[0]
      ? `browse-topic:${suggestions.topics[0].id}`
      : suggestions.locations[0]
        ? `browse-region:${suggestions.locations[0].id}`
        : suggestions.sources[0]
          ? `browse-source:${suggestions.sources[0].id}`
          : ''
  const [activeValue, setActiveValue] = useState(firstItemValue)
  const [previousFirstItem, setPreviousFirstItem] = useState(firstItemValue)

  if (previousFirstItem !== firstItemValue) {
    setPreviousFirstItem(firstItemValue)
    setActiveValue(firstItemValue)
  }

  const finishWithQuery = (value: string) => {
    const next = value.trim()
    if (!next) return
    onOpenChange(false)
    onSubmitQuery(next)
  }

  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label="Search News Engine"
      shouldFilter={false}
      loop
      value={activeValue}
      onValueChange={setActiveValue}
      overlayClassName="search-overlay"
      contentClassName="search-dialog"
    >
      <div className="flex items-center gap-3 border-b border-line px-4 sm:px-5">
        <Search className="h-[18px] w-[18px] shrink-0 text-ink-soft/70" aria-hidden="true" />
        <Command.Input
          value={query}
          onValueChange={setQuery}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || !query.trim()) return
            const hasSelection = document.querySelector('[cmdk-item][aria-selected="true"]') !== null
            if (!hasSelection) {
              event.preventDefault()
              finishWithQuery(query)
            }
          }}
          placeholder="Search events, topics, countries, sources…"
          className="h-14 min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-muted/75 sm:text-base"
        />
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="Close search"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-paper-deep hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <Command.List
        label="Search suggestions"
        className="max-h-[min(62vh,560px)] overflow-y-auto overscroll-contain p-2"
      >
        {trimmed ? (
          <Command.Group>
            <Command.Item
              value={`search-all:${trimmed}`}
              onSelect={() => finishWithQuery(query)}
              className={ITEM_CLASS}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink text-cream">
                <Search className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
                  Search all coverage
                </span>
                <span className="mt-0.5 block truncate font-medium text-ink">“{trimmed}”</span>
              </span>
              <span className="hidden shrink-0 items-center gap-1 text-[11px] text-muted sm:flex">
                <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Open results
              </span>
            </Command.Item>
          </Command.Group>
        ) : null}

        {loading && trimmed ? (
          <div className="flex items-center gap-2.5 px-3 py-4 text-[13px] text-muted">
            <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            Searching this edition…
          </div>
        ) : null}

        {error && trimmed ? (
          <Command.Group>
            <Command.Item value="retry-search-index" onSelect={onRetry} className={ITEM_CLASS}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper-deep text-ink-soft">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink">Suggestions are unavailable</span>
                <span className="mt-0.5 block text-[12px] text-muted">Retry loading the search index</span>
              </span>
            </Command.Item>
          </Command.Group>
        ) : null}

        {!trimmed ? (
          <>
            <Command.Group heading="Browse topics">
              {suggestions.topics.map((topic) => (
                <Command.Item
                  key={topic.id}
                  value={`browse-topic:${topic.id}`}
                  onSelect={() => finishWithQuery(topic.label)}
                  className={ITEM_CLASS}
                >
                  <Hash className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  <span className="font-medium text-ink">{topic.label}</span>
                  <span className={HINT_CLASS}>Topic</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Browse regions">
              {suggestions.locations.map((location) => (
                <Command.Item
                  key={location.id}
                  value={`browse-region:${location.id}`}
                  onSelect={() => finishWithQuery(location.label)}
                  className={ITEM_CLASS}
                >
                  <Globe className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                  <span className="font-medium text-ink">{location.label}</span>
                  <span className={HINT_CLASS}>Region</span>
                </Command.Item>
              ))}
            </Command.Group>

            {suggestions.sources.length > 0 ? (
              <Command.Group heading="Popular sources">
                {suggestions.sources.map((source) => (
                  <Command.Item
                    key={source.id}
                    value={`browse-source:${source.id}`}
                    onSelect={() => finishWithQuery(source.name)}
                    className={ITEM_CLASS}
                  >
                    <Newspaper className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                    <span className="truncate font-medium text-ink">{source.name}</span>
                    <span className={HINT_CLASS}>
                      {source.count} {source.count === 1 ? 'story' : 'stories'}
                    </span>
                  </Command.Item>
                ))}
              </Command.Group>
            ) : null}
          </>
        ) : null}

        {trimmed && !loading && !error && suggestions.topics.length + suggestions.locations.length > 0 ? (
          <Command.Group heading="Topics & places">
            {suggestions.topics.map((topic) => (
              <Command.Item
                key={topic.id}
                value={`topic:${topic.id}:${trimmed}`}
                onSelect={() => finishWithQuery(topic.label)}
                className={ITEM_CLASS}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper-deep/80 text-ink-soft">
                  <Hash className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="truncate font-medium text-ink">{topic.label}</span>
                <span className={HINT_CLASS}>Topic</span>
              </Command.Item>
            ))}
            {suggestions.locations.map((location) => (
              <Command.Item
                key={location.id}
                value={`place:${location.id}:${trimmed}`}
                onSelect={() => finishWithQuery(location.label)}
                className={ITEM_CLASS}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-paper-deep/80 text-ink-soft">
                  {location.kind === 'country' ? (
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Globe className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
                <span className="truncate font-medium text-ink">{location.label}</span>
                <span className={HINT_CLASS}>{location.kind === 'country' ? 'Country' : 'Region'}</span>
              </Command.Item>
            ))}
          </Command.Group>
        ) : null}

        {trimmed && !loading && !error && suggestions.sources.length > 0 ? (
          <Command.Group heading="Sources">
            {suggestions.sources.map((source) => (
              <Command.Item
                key={source.id}
                value={`source:${source.id}:${trimmed}`}
                onSelect={() => finishWithQuery(source.name)}
                className={ITEM_CLASS}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${sourceTone(source.name)}`}
                  aria-hidden="true"
                >
                  {sourceInitials(source.name)}
                </span>
                <span className="truncate font-medium text-ink">{source.name}</span>
                <span className={HINT_CLASS}>
                  {source.count} {source.count === 1 ? 'story' : 'stories'}
                </span>
              </Command.Item>
            ))}
          </Command.Group>
        ) : null}

        {trimmed && !loading && !error && suggestions.stories.length > 0 ? (
          <Command.Group heading="Stories">
            {suggestions.stories.map((story) => (
              <Command.Item
                key={story.id}
                value={`story:${story.id}:${trimmed}`}
                onSelect={() => {
                  onOpenChange(false)
                  openExternal(story.url)
                }}
                className={`${ITEM_CLASS} items-start`}
              >
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${sourceTone(story.source)}`}
                  aria-hidden="true"
                >
                  {sourceInitials(story.source)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-balance font-medium leading-snug text-ink">{story.title}</span>
                  <span className="mt-1 block text-[11.5px] text-muted">
                    {story.source} · {formatRelativeTime(story.publishedAt)}
                  </span>
                </span>
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              </Command.Item>
            ))}
          </Command.Group>
        ) : null}
      </Command.List>

      <div className="hidden items-center justify-between gap-4 border-t border-line px-4 py-2.5 text-[11px] text-muted sm:flex">
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <kbd className="flex h-5 w-5 items-center justify-center rounded border border-line bg-paper">
              <ArrowUp className="h-3 w-3" aria-hidden="true" />
            </kbd>
            <kbd className="flex h-5 w-5 items-center justify-center rounded border border-line bg-paper">
              <ArrowDown className="h-3 w-3" aria-hidden="true" />
            </kbd>
            <span className="ml-1">Navigate</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="flex h-5 items-center justify-center rounded border border-line bg-paper px-1.5">
              <CornerDownLeft className="h-3 w-3" aria-hidden="true" />
            </kbd>
            <span className="ml-1">Select</span>
          </span>
          <span className="flex items-center gap-1">
            <kbd className="flex h-5 items-center justify-center rounded border border-line bg-paper px-1.5 text-[10px]">
              esc
            </kbd>
            <span className="ml-1">Close</span>
          </span>
        </span>
        <span className="truncate">Press Enter to search every source</span>
      </div>
    </Command.Dialog>
  )
}
