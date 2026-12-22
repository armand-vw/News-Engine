import { describe, expect, it } from 'vitest'
import type { Article } from '../shared/schema.ts'
import {
  buildMeta,
  buildSearchDocs,
  dedupeArticles,
  limitArticles,
  scoreArticle,
  scoreArticles,
  selectWorldTop,
} from '../scripts/pipeline.ts'

const NOW = new Date('2026-12-22T12:00:00.000Z')

function hoursAgo(hours: number): string {
  return new Date(NOW.getTime() - hours * 3_600_000).toISOString()
}

function makeArticle(index: number, overrides: Partial<Article> = {}): Article {
  return {
    id: `article-${String(index).padStart(4, '0')}`,
    title: `Test headline number ${index}`,
    summary: `A useful summary for test headline number ${index}.`,
    url: `https://example.com/story/${index}`,
    sourceId: 'bbc-news',
    sourceName: 'BBC News',
    sourceHomepage: 'https://www.bbc.com/news',
    publishedAt: hoursAgo(1),
    fetchedAt: NOW.toISOString(),
    topics: ['world'],
    countries: [],
    regions: [],
    via: 'rss',
    priority: 5,
    score: 0,
    ...overrides,
  }
}

describe('deduplication', () => {
  it('merges duplicate ids and keeps the richer summary and all tags', () => {
    const first = makeArticle(1, {
      summary: 'Short summary',
      url: 'https://example.com/story/1',
    })
    const second = makeArticle(1, {
      summary: 'A much longer summary that should win because it carries more information.',
      topics: ['war'],
      countries: ['ua'],
      regions: [],
    })

    const result = dedupeArticles([first, second])
    expect(result).toHaveLength(1)
    expect(result[0]?.summary).toBe(second.summary)
    expect(result[0]?.topics).toEqual(['world', 'war'])
    expect(result[0]?.countries).toEqual(['ua'])
    expect(result[0]?.regions).toEqual(['europe'])
  })

  it('merges the same headline from the same publisher and prefers the direct feed', () => {
    const googleCopy = makeArticle(1, {
      id: 'google-story-001',
      title: 'Ceasefire talks resume in Geneva',
      url: 'https://news.google.com/rss/articles/abc',
      via: 'gnews',
      priority: 2,
      summary: '',
      sourceHomepage: 'https://www.bbc.com',
      topics: ['world'],
    })
    const directCopy = makeArticle(2, {
      title: 'Ceasefire talks resume in Geneva',
      topics: ['world', 'war'],
      summary: 'Diplomats returned to the negotiating table on Tuesday morning.',
      countries: ['gb'],
      via: 'rss',
      priority: 5,
    })

    const result = dedupeArticles([googleCopy, directCopy])
    expect(result).toHaveLength(1)
    expect(result[0]?.via).toBe('rss')
    expect(result[0]?.url).toBe(directCopy.url)
    expect(result[0]?.priority).toBe(5)
    expect(result[0]?.topics).toEqual(expect.arrayContaining(['world', 'war']))
    expect(result[0]?.countries).toEqual(expect.arrayContaining(['gb']))
  })

  it('keeps matching headlines from different publishers', () => {
    const first = makeArticle(1, { title: 'Markets steady after central bank decision', sourceId: 'bbc-news' })
    const second = makeArticle(2, {
      title: 'Markets steady after central bank decision',
      sourceId: 'the-guardian',
      sourceName: 'The Guardian',
      sourceHomepage: 'https://www.theguardian.com',
    })

    expect(dedupeArticles([first, second])).toHaveLength(2)
  })
})

describe('scoring', () => {
  it('favours newer stories at the same priority', () => {
    const older = makeArticle(1, { publishedAt: hoursAgo(12) })
    const newer = makeArticle(2, { publishedAt: hoursAgo(1) })
    expect(scoreArticle(newer, NOW)).toBeGreaterThan(scoreArticle(older, NOW))
  })

  it('favours higher-priority publishers at the same age', () => {
    const high = makeArticle(1, { priority: 5 })
    const low = makeArticle(2, { priority: 2 })
    expect(scoreArticle(high, NOW)).toBeGreaterThan(scoreArticle(low, NOW))
  })

  it('prioritises hard news over sports and culture', () => {
    const world = makeArticle(1, { topics: ['world'] })
    const sports = makeArticle(2, { topics: ['sports'] })
    const culture = makeArticle(3, { topics: ['culture'] })
    expect(scoreArticle(world, NOW)).toBeGreaterThan(scoreArticle(sports, NOW))
    expect(scoreArticle(world, NOW)).toBeGreaterThan(scoreArticle(culture, NOW))
  })

  it('writes scores onto every article', () => {
    const scored = scoreArticles([makeArticle(1), makeArticle(2)], NOW)
    expect(scored.every((article) => Number.isFinite(article.score) && article.score > 0)).toBe(true)
  })
})

describe('world top selection', () => {
  it('excludes opinion and live coverage, ignores stale stories and spreads sources', () => {
    const bbcTop = makeArticle(1, { publishedAt: hoursAgo(0.25) })
    const bbcSecond = makeArticle(2, { publishedAt: hoursAgo(1) })
    const bbcLive = makeArticle(3, {
      title: 'Chip export vote – live',
      publishedAt: hoursAgo(0.1),
    })
    const bbcStale = makeArticle(4, { publishedAt: hoursAgo(60) })
    const guardianTop = makeArticle(5, {
      sourceId: 'the-guardian',
      sourceName: 'The Guardian',
      sourceHomepage: 'https://www.theguardian.com',
      publishedAt: hoursAgo(1.5),
    })
    const guardianOpinion = makeArticle(6, {
      title: 'Opinion: Why the summit matters',
      sourceId: 'the-guardian',
      sourceName: 'The Guardian',
      sourceHomepage: 'https://www.theguardian.com',
      publishedAt: hoursAgo(0.2),
    })
    const others = [7, 8, 9, 10].map((index) =>
      makeArticle(index, {
        sourceId: `source-${index}`,
        sourceName: `Source ${index}`,
        sourceHomepage: `https://source${index}.example.com`,
        publishedAt: hoursAgo(2 + index / 10),
      }),
    )

    const scored = scoreArticles([bbcTop, bbcSecond, bbcLive, bbcStale, guardianTop, guardianOpinion, ...others], NOW)
    const ids = selectWorldTop(scored, NOW, 5)
    const selected = ids.map((id) => scored.find((article) => article.id === id))
    const selectedSources = selected.map((article) => article?.sourceId)

    expect(ids).toHaveLength(5)
    expect(ids[0]).toBe(bbcTop.id)
    expect(new Set(selectedSources).size).toBe(5)
    expect(ids).not.toContain(bbcLive.id)
    expect(ids).not.toContain(bbcStale.id)
    expect(ids).not.toContain(guardianOpinion.id)
  })

  it('fills the band by allowing a second story from a source when needed', () => {
    const articles = [1, 2, 3, 4, 5, 6].map((index) =>
      makeArticle(index, {
        sourceId: index <= 3 ? 'bbc-news' : 'the-guardian',
        sourceName: index <= 3 ? 'BBC News' : 'The Guardian',
        publishedAt: hoursAgo(index),
      }),
    )
    const ids = selectWorldTop(scoreArticles(articles, NOW), NOW, 5)
    expect(ids).toHaveLength(5)
  })
})

describe('snapshot helpers', () => {
  it('limits article volume without dropping world top stories', () => {
    const articles = [1, 2, 3, 4, 5].map((index) => makeArticle(index, { score: index }))
    const result = limitArticles(articles, ['article-0001'], 2)
    expect(result.map((article) => article.id)).toEqual(
      expect.arrayContaining(['article-0001', 'article-0004', 'article-0005']),
    )
    expect(result).toHaveLength(3)
  })

  it('builds search documents with readable labels', () => {
    const article = makeArticle(1, { topics: ['world', 'war'], countries: ['ua'], regions: ['europe'] })
    const [doc] = buildSearchDocs([article])
    expect(doc?.topicLabels).toEqual(['World', 'War'])
    expect(doc?.countryLabels).toEqual(['Ukraine'])
    expect(doc?.regionLabels).toEqual(['Europe'])
    expect(doc?.source).toBe('BBC News')
  })

  it('builds metadata with aggregated source counts', () => {
    const articles = [
      makeArticle(1, { sourceId: 'bbc-news', sourceName: 'BBC News' }),
      makeArticle(2, { sourceId: 'bbc-news', sourceName: 'BBC News' }),
      makeArticle(3, {
        sourceId: 'the-guardian',
        sourceName: 'The Guardian',
        sourceHomepage: 'https://www.theguardian.com',
      }),
    ]
    const meta = buildMeta(articles, ['article-0001', 'article-0002'], NOW.toISOString(), {
      total: 10,
      healthy: 9,
      failed: 1,
    })
    expect(meta.counts.articles).toBe(3)
    expect(meta.counts.sources).toBe(2)
    expect(meta.counts.healthyFeeds).toBe(9)
    expect(meta.counts.failedFeeds).toBe(1)
    expect(meta.sources[0]).toMatchObject({ id: 'bbc-news', name: 'BBC News', articleCount: 2 })
    expect(meta.topWorldIds).toEqual(['article-0001', 'article-0002'])
  })
})
