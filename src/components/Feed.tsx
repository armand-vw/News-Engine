import { ArrowDown, Newspaper, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { isRegionId, type LocationId, type TopicId } from '../../shared/config.ts'
import type { Article, Meta } from '../../shared/schema.ts'
import type { QueryState } from '../lib/query.ts'
import { EmptyState, StoryCard } from './StoryCard.tsx'

const PAGE_SIZE = 12

interface FeedProps {
  meta: Meta
  articles: Article[]
  topWorldIds: string[]
  state: QueryState
  onChange: (patch: Partial<QueryState>) => void
}

function topicLabel(meta: Meta, topic: 'all' | TopicId): string | null {
  if (topic === 'all') return null
  return meta.topics.find((item) => item.id === topic)?.label ?? null
}

function locationLabel(meta: Meta, location: 'global' | LocationId): string | null {
  if (location === 'global') return null
  if (isRegionId(location)) return meta.regions.find((region) => region.id === location)?.label ?? null
  return meta.countries.find((country) => country.id === location)?.label ?? null
}

function buildHeading(topic: string | null, place: string | null): string {
  if (!topic) return place ? `Latest in ${place}` : 'Latest worldwide'
  if (!place) return topic === 'World' ? 'World news' : `${topic} worldwide`
  return `${topic} in ${place}`
}

function matchesTopic(article: Article, topic: 'all' | TopicId): boolean {
  return topic === 'all' || article.topics.includes(topic)
}

function matchesLocation(article: Article, location: 'global' | LocationId): boolean {
  if (location === 'global') return true
  if (isRegionId(location)) return article.regions.includes(location)
  return article.countries.includes(location)
}

export function Feed({ meta, articles, topWorldIds, state, onChange }: FeedProps) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const featuredIds = new Set(topWorldIds)
  const place = locationLabel(meta, state.country)
  const topic = topicLabel(meta, state.topic)
  const sort: 'latest' | 'top' = state.sort === 'top' ? 'top' : 'latest'

  const filtered = articles.filter(
    (article) =>
      !featuredIds.has(article.id) && matchesTopic(article, state.topic) && matchesLocation(article, state.country),
  )

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'top') {
      return b.score - a.score || b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title)
    }
    return b.publishedAt.localeCompare(a.publishedAt) || b.score - a.score || a.title.localeCompare(b.title)
  })

  const visible = sorted.slice(0, visibleCount)
  const sourceCount = new Set(filtered.map((article) => article.sourceId)).size
  const heading = buildHeading(topic, place)
  const hasFilters = state.topic !== 'all' || state.country !== 'global'
  const kicker = state.country !== 'global' ? 'Country desk' : state.topic !== 'all' ? 'Topic desk' : 'Global edition'

  return (
    <section aria-labelledby="feed-heading" className="container-page pt-7 sm:pt-9">
      <div className="flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="kicker text-rust">{kicker}</p>
          <h2
            id="feed-heading"
            className="mt-2 text-balance font-display text-[32px] font-medium leading-[1.08] tracking-[-0.022em] text-ink sm:text-[38px]"
          >
            {heading}
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-muted">
            {filtered.length} {filtered.length === 1 ? 'story' : 'stories'} from {sourceCount}{' '}
            {sourceCount === 1 ? 'source' : 'sources'}
            {state.country !== 'global' ? ' · World headlines above stay in view.' : ''}
          </p>
        </div>

        <div
          role="group"
          aria-label="Sort stories"
          className="inline-flex h-10 w-fit shrink-0 items-center rounded-full border border-line bg-surface p-1"
        >
          {(
            [
              { id: 'latest', label: 'Latest', title: 'Newest first' },
              { id: 'top', label: 'Top', title: 'Ranked by recency and source diversity' },
            ] as const
          ).map((option) => {
            const active = sort === option.id
            return (
              <button
                key={option.id}
                type="button"
                title={option.title}
                aria-pressed={active}
                onClick={() => onChange({ sort: option.id })}
                className={`h-8 rounded-full px-3.5 text-[12.5px] font-medium transition-colors ${
                  active ? 'bg-ink text-cream' : 'text-ink-soft/80 hover:text-ink'
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </div>

      {sorted.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Newspaper className="h-5 w-5" aria-hidden="true" />}
            title="No stories on this desk yet"
            message={
              hasFilters
                ? 'Nothing in this edition matches that combination. Try a wider topic or switch back to the global desk.'
                : 'This edition is still being assembled. Check back shortly.'
            }
          >
            {state.topic !== 'all' ? (
              <button
                type="button"
                onClick={() => onChange({ topic: 'all' })}
                className="h-10 rounded-full bg-ink px-4 text-[13px] font-semibold text-cream transition-colors hover:bg-ink-soft"
              >
                Clear topic
              </button>
            ) : null}
            {state.country !== 'global' ? (
              <button
                type="button"
                onClick={() => onChange({ country: 'global' })}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/20 px-4 text-[13px] font-semibold text-ink transition-colors hover:border-ink/50"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Switch to Global
              </button>
            ) : null}
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="mt-7 grid gap-x-8 gap-y-9 md:grid-cols-2">
            {visible.map((article) => (
              <StoryCard
                key={article.id}
                story={{
                  title: article.title,
                  summary: article.summary,
                  url: article.url,
                  sourceName: article.sourceName,
                  publishedAt: article.publishedAt,
                  tags: article.topics.slice(0, 2).map((id) => meta.topics.find((item) => item.id === id)?.label ?? id),
                }}
              />
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center gap-2.5">
            {visible.length < sorted.length ? (
              <button
                type="button"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/25 px-5 text-[13px] font-semibold text-ink transition-colors hover:border-ink hover:bg-surface"
              >
                Load more stories
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
            <p className="text-[11.5px] font-medium text-muted">
              Showing {visible.length} of {sorted.length} {sorted.length === 1 ? 'story' : 'stories'}
            </p>
          </div>
        </>
      )}
    </section>
  )
}
