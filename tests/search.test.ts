import { describe, expect, it } from 'vitest'
import type { Meta, SearchDoc } from '../shared/schema.ts'
import {
  createSearchIndex,
  filterHits,
  getSuggestions,
  querySearchIndex,
  searchNews,
  sortHits,
  type SearchHit,
} from '../src/lib/search.ts'

const GENERATED_AT = '2026-12-22T12:00:00.000Z'

const docs: SearchDoc[] = [
  {
    id: 'doc-00000001',
    title: 'Ceasefire talks stall as war enters fourth year',
    summary: 'Diplomats meet in Geneva while fighting continues in the east.',
    url: 'https://example.com/ceasefire',
    sourceId: 'bbc-news',
    source: 'BBC News',
    sourceHomepage: 'https://www.bbc.com/news',
    publishedAt: '2026-12-22T10:00:00.000Z',
    topicIds: ['world', 'war'],
    topicLabels: ['World', 'War'],
    countryIds: ['ua'],
    countryLabels: ['Ukraine'],
    regionIds: ['europe'],
    regionLabels: ['Europe'],
  },
  {
    id: 'doc-00000002',
    title: 'Parliament passes budget after late debate',
    summary: 'Lawmakers approve a spending plan for the coming year.',
    url: 'https://example.com/budget',
    sourceId: 'the-guardian',
    source: 'The Guardian',
    sourceHomepage: 'https://www.theguardian.com',
    publishedAt: '2026-12-20T09:00:00.000Z',
    topicIds: ['politics'],
    topicLabels: ['Politics'],
    countryIds: ['gb'],
    countryLabels: ['United Kingdom'],
    regionIds: ['europe'],
    regionLabels: ['Europe'],
  },
  {
    id: 'doc-00000003',
    title: 'India seal series win with late fightback in Mumbai',
    summary: 'The hosts chased down the target with two balls to spare.',
    url: 'https://example.com/cricket',
    sourceId: 'the-hindu',
    source: 'The Hindu',
    sourceHomepage: 'https://www.thehindu.com',
    publishedAt: '2026-12-22T08:00:00.000Z',
    topicIds: ['sports'],
    topicLabels: ['Sports'],
    countryIds: ['in'],
    countryLabels: ['India'],
    regionIds: ['asia'],
    regionLabels: ['Asia'],
  },
]

const meta: Meta = {
  version: 1,
  generatedAt: GENERATED_AT,
  counts: {
    articles: 3,
    sources: 3,
    feeds: 3,
    healthyFeeds: 3,
    failedFeeds: 0,
    topics: 4,
    countries: 3,
    regions: 2,
  },
  topics: [
    { id: 'world', label: 'World' },
    { id: 'war', label: 'War' },
    { id: 'politics', label: 'Politics' },
    { id: 'sports', label: 'Sports' },
  ],
  regions: [
    { id: 'europe', label: 'Europe' },
    { id: 'asia', label: 'Asia' },
  ],
  countries: [
    { id: 'ua', label: 'Ukraine', region: 'europe' },
    { id: 'gb', label: 'United Kingdom', region: 'europe' },
    { id: 'in', label: 'India', region: 'asia' },
  ],
  sources: [
    { id: 'bbc-news', name: 'BBC News', homepage: 'https://www.bbc.com/news', articleCount: 1 },
    { id: 'the-guardian', name: 'The Guardian', homepage: 'https://www.theguardian.com', articleCount: 1 },
    { id: 'the-hindu', name: 'The Hindu', homepage: 'https://www.thehindu.com', articleCount: 1 },
  ],
  topWorldIds: ['doc-00000001', 'doc-00000002'],
}

const index = createSearchIndex(docs)

describe('search index', () => {
  it('finds stories by title terms, prefixes, topics, countries and sources', () => {
    expect(querySearchIndex(index, 'war')[0]?.id).toBe('doc-00000001')
    expect(querySearchIndex(index, 'ceas')[0]?.id).toBe('doc-00000001')
    expect(querySearchIndex(index, 'india')[0]?.id).toBe('doc-00000003')
    expect(querySearchIndex(index, 'bbc')[0]?.id).toBe('doc-00000001')
    expect(querySearchIndex(index, '')).toEqual([])
  })

  it('combines filters for region, country, topic, source and time window', () => {
    const base = {
      topic: 'all' as const,
      country: 'global' as const,
      source: 'all',
      since: 'any' as const,
      sort: 'latest' as const,
    }

    expect(searchNews(index, 'europe', base, GENERATED_AT).map((hit) => hit.id)).toEqual([
      'doc-00000001',
      'doc-00000002',
    ])
    expect(searchNews(index, 'europe', { ...base, country: 'ua' }, GENERATED_AT).map((hit) => hit.id)).toEqual([
      'doc-00000001',
    ])
    expect(
      searchNews(index, 'europe', { ...base, country: 'europe', topic: 'politics' }, GENERATED_AT).map((hit) => hit.id),
    ).toEqual(['doc-00000002'])
    expect(searchNews(index, 'europe', { ...base, source: 'the-guardian' }, GENERATED_AT).map((hit) => hit.id)).toEqual(
      ['doc-00000002'],
    )
    expect(searchNews(index, 'budget', { ...base, since: '24h' }, GENERATED_AT)).toHaveLength(0)
    expect(searchNews(index, 'budget', { ...base, since: '48h' }, GENERATED_AT)).toHaveLength(0)
    expect(searchNews(index, 'budget', base, GENERATED_AT)).toHaveLength(1)
  })

  it('sorts by relevance or recency', () => {
    const hits: SearchHit[] = [
      { ...docs[1]!, score: 9 },
      { ...docs[0]!, score: 1 },
    ]
    expect(sortHits(hits, 'latest').map((hit) => hit.id)).toEqual(['doc-00000001', 'doc-00000002'])
    expect(sortHits(hits, 'relevance').map((hit) => hit.id)).toEqual(['doc-00000002', 'doc-00000001'])
  })

  it('filters hits without a query', () => {
    const hits: SearchHit[] = docs.map((doc) => ({ ...doc, score: 1 }))
    const filtered = filterHits(
      hits,
      { topic: 'war', country: 'global', source: 'all', since: 'any', sort: 'relevance' },
      GENERATED_AT,
    )
    expect(filtered.map((hit) => hit.id)).toEqual(['doc-00000001'])
  })
})

describe('search suggestions', () => {
  it('offers browse suggestions when the query is empty', () => {
    const suggestions = getSuggestions(index, '', meta)
    expect(suggestions.topics.map((topic) => topic.label)).toEqual(['World', 'War', 'Politics', 'Sports'])
    expect(suggestions.locations.map((location) => location.label)).toEqual(['Europe', 'Asia'])
    expect(suggestions.sources).toHaveLength(3)
    expect(suggestions.stories).toEqual([])
  })

  it('matches topics, countries, sources and stories while typing', () => {
    const war = getSuggestions(index, 'war', meta)
    expect(war.topics.map((topic) => topic.label)).toContain('War')
    expect(war.stories[0]?.id).toBe('doc-00000001')

    const india = getSuggestions(index, 'ind', meta)
    expect(india.locations).toContainEqual({ id: 'in', label: 'India', kind: 'country' })
    expect(india.stories[0]?.id).toBe('doc-00000003')

    const bbc = getSuggestions(index, 'bbc', meta)
    expect(bbc.sources[0]?.name).toBe('BBC News')
    expect(bbc.stories[0]?.id).toBe('doc-00000001')
  })

  it('still suggests topics and places before the search index is ready', () => {
    const suggestions = getSuggestions(null, 'war', meta)
    expect(suggestions.topics.map((topic) => topic.label)).toContain('War')
    expect(suggestions.stories).toEqual([])
  })
})
