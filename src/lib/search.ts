import MiniSearch, { type SearchResult } from 'minisearch'
import { isRegionId, type CountryId, type LocationId, type RegionId, type TopicId } from '../../shared/config.ts'
import type { Meta, SearchDoc } from '../../shared/schema.ts'
import type { SinceFilter, SortMode } from './query.ts'

export type NewsSearchIndex = MiniSearch<SearchDoc>

export interface SearchHit extends SearchDoc {
  score: number
}

export interface SearchFilters {
  topic: 'all' | TopicId
  country: 'global' | LocationId
  source: string
  since: SinceFilter
  sort: SortMode
}

export interface TopicSuggestion {
  id: TopicId
  label: string
}

export interface LocationSuggestion {
  id: LocationId
  label: string
  kind: 'country' | 'region'
}

export interface SourceSuggestion {
  id: string
  name: string
  count: number
}

export interface Suggestions {
  topics: TopicSuggestion[]
  locations: LocationSuggestion[]
  sources: SourceSuggestion[]
  stories: SearchHit[]
}

const SEARCH_FIELDS = ['title', 'summary', 'source', 'topicLabels', 'countryLabels', 'regionLabels'] as const

const STORED_FIELDS = [
  'id',
  'title',
  'summary',
  'url',
  'sourceId',
  'source',
  'sourceHomepage',
  'publishedAt',
  'topicIds',
  'topicLabels',
  'countryIds',
  'countryLabels',
  'regionIds',
  'regionLabels',
] as const

const SEARCH_OPTIONS = {
  prefix: true,
  fuzzy: (term: string) => (term.length > 3 ? 0.2 : 0),
  combineWith: 'AND' as const,
  boost: {
    title: 3,
    topicLabels: 2.2,
    countryLabels: 2,
    regionLabels: 1.8,
    source: 1.8,
    summary: 1.2,
  },
}

export function createSearchIndex(docs: SearchDoc[]): NewsSearchIndex {
  const index = new MiniSearch<SearchDoc>({
    idField: 'id',
    fields: [...SEARCH_FIELDS],
    storeFields: [...STORED_FIELDS],
    searchOptions: SEARCH_OPTIONS,
  })
  index.addAll(docs)
  return index
}

function asHit(result: SearchResult): SearchHit {
  return result as unknown as SearchHit
}

export function querySearchIndex(index: NewsSearchIndex, query: string): SearchHit[] {
  const trimmed = query.trim()
  if (!trimmed) return []
  return index.search(trimmed, SEARCH_OPTIONS).map(asHit)
}

function matchesLocation(hit: SearchHit, location: Exclude<SearchFilters['country'], 'global'>): boolean {
  if (isRegionId(location)) return hit.regionIds.includes(location as RegionId)
  return hit.countryIds.includes(location as CountryId)
}

export function filterHits(hits: SearchHit[], filters: SearchFilters, referenceTime: string): SearchHit[] {
  const windowHours = filters.since === '24h' ? 24 : filters.since === '48h' ? 48 : null
  const minimumTime = windowHours ? Date.parse(referenceTime) - windowHours * 3_600_000 : null

  return hits.filter((hit) => {
    if (filters.topic !== 'all' && !hit.topicIds.includes(filters.topic)) return false
    if (filters.country !== 'global' && !matchesLocation(hit, filters.country)) return false
    if (filters.source !== 'all' && hit.sourceId !== filters.source) return false
    if (minimumTime !== null && Date.parse(hit.publishedAt) < minimumTime) return false
    return true
  })
}

export function sortHits(hits: SearchHit[], sort: SortMode): SearchHit[] {
  const copy = [...hits]
  if (sort === 'latest') {
    return copy.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.score - a.score)
  }
  return copy.sort((a, b) => b.score - a.score || b.publishedAt.localeCompare(a.publishedAt))
}

export function searchNews(
  index: NewsSearchIndex,
  query: string,
  filters: SearchFilters,
  referenceTime: string,
): SearchHit[] {
  const hits = querySearchIndex(index, query)
  return sortHits(filterHits(hits, filters, referenceTime), filters.sort)
}

function labelMatchScore(label: string, query: string): number {
  const lower = label.toLowerCase()
  if (lower === query) return 3
  if (lower.startsWith(query)) return 2
  if (lower.includes(` ${query}`)) return 1
  return 0
}

export function getSuggestions(index: NewsSearchIndex | null, rawQuery: string, meta: Meta): Suggestions {
  const query = rawQuery.trim().toLowerCase()
  if (!query) {
    return {
      topics: meta.topics,
      locations: meta.regions.map((region) => ({ id: region.id, label: region.label, kind: 'region' as const })),
      sources: meta.sources.slice(0, 5).map((source) => ({
        id: source.id,
        name: source.name,
        count: source.articleCount,
      })),
      stories: [],
    }
  }

  const topics = meta.topics
    .filter((topic) => topic.label.toLowerCase().includes(query))
    .sort((a, b) => labelMatchScore(b.label, query) - labelMatchScore(a.label, query) || a.label.localeCompare(b.label))
    .slice(0, 3)

  const countryMatches: LocationSuggestion[] = meta.countries
    .filter((country) => country.label.toLowerCase().includes(query))
    .map((country) => ({ id: country.id, label: country.label, kind: 'country' as const }))
  const regionMatches: LocationSuggestion[] = meta.regions
    .filter((region) => region.label.toLowerCase().includes(query))
    .map((region) => ({ id: region.id, label: region.label, kind: 'region' as const }))
  const locations = [...countryMatches, ...regionMatches]
    .sort((a, b) => labelMatchScore(b.label, query) - labelMatchScore(a.label, query) || a.label.localeCompare(b.label))
    .slice(0, 4)

  const sources = meta.sources
    .filter((source) => source.name.toLowerCase().includes(query))
    .sort((a, b) => labelMatchScore(b.name, query) - labelMatchScore(a.name, query) || b.articleCount - a.articleCount)
    .slice(0, 3)
    .map((source) => ({ id: source.id, name: source.name, count: source.articleCount }))

  const stories = index ? querySearchIndex(index, rawQuery).slice(0, 5) : []

  return { topics, locations, sources, stories }
}
