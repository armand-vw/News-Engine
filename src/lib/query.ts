import { isCountryId, isLocationId, isRegionId, TOPIC_IDS, type LocationId, type TopicId } from '../../shared/config.ts'

export type SinceFilter = 'any' | '24h' | '48h'
export type SortMode = 'latest' | 'top' | 'relevance'

export interface QueryState {
  q: string
  topic: 'all' | TopicId
  country: 'global' | LocationId
  source: string
  since: SinceFilter
  sort: SortMode
}

export const DEFAULT_QUERY: QueryState = {
  q: '',
  topic: 'all',
  country: 'global',
  source: 'all',
  since: 'any',
  sort: 'latest',
}

const SINCE_VALUES: readonly SinceFilter[] = ['any', '24h', '48h']

export function parseQuery(search: string): QueryState {
  const params = new URLSearchParams(search)
  const q = (params.get('q') ?? '').trim().slice(0, 120)
  const rawTopic = params.get('topic') ?? ''
  const rawCountry = params.get('country') ?? ''
  const rawSource = (params.get('source') ?? '').trim().slice(0, 100)
  const rawSince = params.get('since') ?? ''
  const rawSort = params.get('sort') ?? ''

  const topic = (TOPIC_IDS as readonly string[]).includes(rawTopic) ? (rawTopic as TopicId) : 'all'
  const country = isLocationId(rawCountry) ? rawCountry : 'global'
  const since = (SINCE_VALUES as readonly string[]).includes(rawSince) ? (rawSince as SinceFilter) : 'any'
  const source = rawSource || 'all'

  let sort: SortMode
  if (q) {
    sort = rawSort === 'latest' ? 'latest' : 'relevance'
  } else {
    sort = rawSort === 'top' ? 'top' : 'latest'
  }

  return { q, topic, country, source, since, sort }
}

export function serializeQuery(state: QueryState): string {
  const params = new URLSearchParams()
  if (state.q) params.set('q', state.q)
  if (state.topic !== 'all') params.set('topic', state.topic)
  if (state.country !== 'global') params.set('country', state.country)
  if (state.source !== 'all') params.set('source', state.source)
  if (state.since !== 'any') params.set('since', state.since)

  const defaultSort: SortMode = state.q ? 'relevance' : 'latest'
  if (state.sort !== defaultSort) params.set('sort', state.sort)

  const query = params.toString()
  return query ? `?${query}` : ''
}

export function hasSearchRefinements(state: QueryState): boolean {
  return state.topic !== 'all' || state.country !== 'global' || state.source !== 'all' || state.since !== 'any'
}

export function locationKind(id: LocationId): 'country' | 'region' {
  return isCountryId(id) && !isRegionId(id) ? 'country' : 'region'
}
