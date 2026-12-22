import { describe, expect, it } from 'vitest'
import type { Article } from '../shared/schema.ts'
import { buildFeedFile, buildMeta, buildSearchFile, scoreArticles, selectWorldTop } from '../scripts/pipeline.ts'
import { validateSnapshot, type Snapshot } from '../scripts/validate.ts'

const NOW = new Date('2026-12-22T12:00:00.000Z')

function validSnapshot(): Snapshot {
  const articles: Article[] = Array.from({ length: 105 }, (_, index) => {
    const sourceNumber = index % 21
    return {
      id: `article-${String(index + 1).padStart(4, '0')}`,
      title: `Test story number ${index + 1}`,
      summary: 'A short summary for validation.',
      url: `https://example.com/story/${index + 1}`,
      sourceId: `source-${sourceNumber}`,
      sourceName: `Source ${sourceNumber}`,
      sourceHomepage: `https://source${sourceNumber}.example.com`,
      publishedAt: new Date(NOW.getTime() - (index + 1) * 10 * 60_000).toISOString(),
      fetchedAt: NOW.toISOString(),
      topics: ['world'],
      countries: [],
      regions: [],
      via: 'rss',
      priority: 4,
      score: 0,
    } satisfies Article
  })

  const scored = scoreArticles(articles, NOW)
  const topWorldIds = selectWorldTop(scored, NOW)
  const generatedAt = NOW.toISOString()
  const meta = buildMeta(scored, topWorldIds, generatedAt, { total: 21, healthy: 21, failed: 0 })
  return {
    meta,
    feed: buildFeedFile(generatedAt, scored),
    search: buildSearchFile(generatedAt, scored),
  }
}

describe('snapshot validation', () => {
  it('accepts a complete snapshot', () => {
    expect(() => validateSnapshot(validSnapshot())).not.toThrow()
  })

  it('rejects a snapshot whose world top story is missing from the feed', () => {
    const snapshot = validSnapshot()
    snapshot.meta.topWorldIds = [...snapshot.meta.topWorldIds.slice(1), 'missing-story-id']
    expect(() => validateSnapshot(snapshot)).toThrow(/missing from feed/i)
  })

  it('rejects mismatched article counts', () => {
    const snapshot = validSnapshot()
    snapshot.feed.articles = snapshot.feed.articles.slice(0, -1)
    expect(() => validateSnapshot(snapshot)).toThrow(/does not match|at least/i)
  })

  it('rejects snapshots that fall below the article floor', () => {
    const snapshot = validSnapshot()
    snapshot.feed.articles = snapshot.feed.articles.slice(0, 10)
    snapshot.search.docs = snapshot.search.docs.slice(0, 10)
    snapshot.meta.counts.articles = 10
    expect(() => validateSnapshot(snapshot)).toThrow(/articles collected/i)
  })

  it('rejects inconsistent timestamps and duplicate ids', () => {
    const timestampMismatch = validSnapshot()
    timestampMismatch.feed.generatedAt = '2026-12-21T12:00:00.000Z'
    expect(() => validateSnapshot(timestampMismatch)).toThrow(/timestamps differ/i)

    const duplicate = validSnapshot()
    if (duplicate.feed.articles[0]) duplicate.feed.articles[0].id = duplicate.feed.articles[1]!.id
    expect(() => validateSnapshot(duplicate)).toThrow()
  })
})
