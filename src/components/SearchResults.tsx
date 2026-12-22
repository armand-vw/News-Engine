import { ArrowDown, ArrowLeft, RotateCcw, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import type { Meta } from '../../shared/schema.ts'
import { hasSearchRefinements, type QueryState } from '../lib/query.ts'
import { searchNews, type NewsSearchIndex, type SearchHit } from '../lib/search.ts'
import { CountrySelect } from './CountrySelect.tsx'
import { FilterSelect, type SelectOption } from './FilterSelect.tsx'
import { EmptyState, StoryCard, StoryCardSkeleton } from './StoryCard.tsx'

const PAGE_SIZE = 10

interface SearchResultsProps {
  meta: Meta
  state: QueryState
  index: NewsSearchIndex | null
  loading: boolean
  error: string | null
  onRetry: () => void
  onUpdate: (patch: Partial<QueryState>) => void
  onClearSearch: () => void
}

interface ResultsListProps {
  hits: SearchHit[]
}

function ResultsList({ hits }: ResultsListProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const visible = hits.slice(0, visibleCount)

  return (
    <>
      <div className="mt-7 grid gap-x-8 gap-y-9 md:grid-cols-2">
        {visible.map((hit) => (
          <StoryCard
            key={hit.id}
            story={{
              title: hit.title,
              summary: hit.summary,
              url: hit.url,
              sourceName: hit.source,
              publishedAt: hit.publishedAt,
              tags: hit.topicLabels.slice(0, 2),
            }}
          />
        ))}
      </div>
      <div className="mt-10 flex flex-col items-center gap-2.5">
        {visible.length < hits.length ? (
          <button
            type="button"
            onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/25 px-5 text-[13px] font-semibold text-ink transition-colors hover:border-ink hover:bg-surface"
          >
            Load more results
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
        <p className="text-[11.5px] font-medium text-muted">
          Showing {visible.length} of {hits.length} {hits.length === 1 ? 'story' : 'stories'}
        </p>
      </div>
    </>
  )
}

export function SearchResults({
  meta,
  state,
  index,
  loading,
  error,
  onRetry,
  onUpdate,
  onClearSearch,
}: SearchResultsProps) {
  const hits = useMemo(() => {
    if (!index) return []
    return searchNews(
      index,
      state.q,
      {
        topic: state.topic,
        country: state.country,
        source: state.source,
        since: state.since,
        sort: state.sort,
      },
      meta.generatedAt,
    )
  }, [index, state.q, state.topic, state.country, state.source, state.since, state.sort, meta.generatedAt])

  const sourceCount = new Set(hits.map((hit) => hit.sourceId)).size
  const refined = hasSearchRefinements(state)
  const filterKey = `${state.q}|${state.topic}|${state.country}|${state.source}|${state.since}|${state.sort}`

  const topicOptions: SelectOption[] = [
    { value: 'all', label: 'All topics' },
    ...meta.topics.map((topic) => ({ value: topic.id, label: topic.label })),
  ]
  const sourceOptions: SelectOption[] = [
    { value: 'all', label: 'All sources' },
    ...meta.sources.map((source) => ({ value: source.id, label: `${source.name} (${source.articleCount})` })),
  ]
  const sinceOptions: SelectOption[] = [
    { value: 'any', label: 'Any time' },
    { value: '24h', label: 'Last 24 hours' },
    { value: '48h', label: 'Last 48 hours' },
  ]
  const sortOptions: SelectOption[] = [
    { value: 'relevance', label: 'Most relevant' },
    { value: 'latest', label: 'Most recent' },
  ]

  const clearRefinements = () =>
    onUpdate({ topic: 'all', country: 'global', source: 'all', since: 'any', sort: 'relevance' })

  const tryTopic = (label: string) =>
    onUpdate({ q: label, topic: 'all', country: 'global', source: 'all', since: 'any', sort: 'relevance' })

  let summary = `${hits.length} ${hits.length === 1 ? 'story' : 'stories'} from ${sourceCount} ${
    sourceCount === 1 ? 'source' : 'sources'
  } in this edition.`
  if (loading) summary = 'Searching the current edition…'
  if (error) summary = 'Search is unavailable right now.'

  return (
    <section aria-labelledby="search-heading" className="container-page pt-7 sm:pt-9">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="kicker text-rust">Search</p>
          <h1
            id="search-heading"
            className="mt-2 break-words text-balance font-display text-[32px] font-medium leading-[1.08] tracking-[-0.022em] text-ink sm:text-[40px]"
          >
            Results for <span className="text-rust">“{state.q}”</span>
          </h1>
          <p className="mt-2 text-[13px] leading-relaxed text-muted" aria-live="polite">
            {summary}
          </p>
        </div>
        <button
          type="button"
          onClick={onClearSearch}
          className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-full border border-ink/20 px-4 text-[12.5px] font-semibold text-ink transition-colors hover:border-ink/50 hover:bg-surface"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to the front page
        </button>
      </div>

      <div
        role="group"
        aria-label="Refine search results"
        className="mt-6 flex flex-wrap items-center gap-2 border-y border-line/80 py-3.5"
      >
        <FilterSelect
          label="Filter results by topic"
          value={state.topic}
          onChange={(value) => onUpdate({ topic: value as QueryState['topic'] })}
          options={topicOptions}
          className="w-[138px]"
        />
        <CountrySelect
          meta={meta}
          value={state.country}
          onChange={(value) => onUpdate({ country: value })}
          size="sm"
          globalLabel="All places"
          className="w-[146px]"
        />
        <FilterSelect
          label="Filter results by source"
          value={state.source}
          onChange={(value) => onUpdate({ source: value })}
          options={sourceOptions}
          className="w-[178px]"
        />
        <FilterSelect
          label="Filter results by time"
          value={state.since}
          onChange={(value) => onUpdate({ since: value as QueryState['since'] })}
          options={sinceOptions}
          className="w-[132px]"
        />
        <FilterSelect
          label="Sort results"
          value={state.sort === 'latest' ? 'latest' : 'relevance'}
          onChange={(value) => onUpdate({ sort: value as QueryState['sort'] })}
          options={sortOptions}
          className="w-[144px]"
        />
        {refined ? (
          <button
            type="button"
            onClick={clearRefinements}
            className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold text-rust transition-colors hover:bg-rust/10"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Clear filters
          </button>
        ) : null}
      </div>

      {error ? (
        <div className="mt-8">
          <EmptyState
            icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
            title="Search is taking a break"
            message={error}
          >
            <button
              type="button"
              onClick={onRetry}
              className="h-10 rounded-full bg-ink px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-ink-soft"
            >
              Try search again
            </button>
          </EmptyState>
        </div>
      ) : loading || !index ? (
        <div aria-busy="true" className="mt-7 grid gap-x-8 gap-y-9 md:grid-cols-2">
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <StoryCardSkeleton key={item} />
          ))}
        </div>
      ) : hits.length === 0 ? (
        <div className="mt-8">
          {refined ? (
            <EmptyState
              icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
              title="No stories match these filters"
              message="Your search is fine — the filters are just a little too narrow. Try a wider time range or clear them to see every match."
            >
              <button
                type="button"
                onClick={clearRefinements}
                className="h-10 rounded-full bg-ink px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-ink-soft"
              >
                Clear filters
              </button>
            </EmptyState>
          ) : (
            <EmptyState
              icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
              title="No recent coverage found"
              message={`We couldn’t find recent stories matching “${state.q}” in this edition. Try a broader term, a country name, or one of the desks below.`}
            >
              <button
                type="button"
                onClick={() => tryTopic('War')}
                className="h-10 rounded-full bg-ink px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-ink-soft"
              >
                Try “War”
              </button>
              <button
                type="button"
                onClick={() => tryTopic('Politics')}
                className="h-10 rounded-full border border-ink/20 px-4 text-[13px] font-semibold text-ink transition-colors hover:border-ink/50"
              >
                Try “Politics”
              </button>
              <button
                type="button"
                onClick={onClearSearch}
                className="h-10 px-3 text-[13px] font-semibold text-rust transition-colors hover:text-rust-deep"
              >
                Back to the front page
              </button>
            </EmptyState>
          )}
        </div>
      ) : (
        <ResultsList key={filterKey} hits={hits} />
      )}
    </section>
  )
}
