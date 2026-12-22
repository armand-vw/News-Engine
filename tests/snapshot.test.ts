import { describe, expect, it } from 'vitest'
import { loadSnapshot } from '../scripts/validate.ts'

describe('checked-in snapshot', () => {
  it('matches the shared schema and validation thresholds', async () => {
    const snapshot = await loadSnapshot()
    expect(snapshot.feed.articles.length).toBeGreaterThanOrEqual(100)
    expect(snapshot.meta.counts.sources).toBeGreaterThanOrEqual(20)
    expect(snapshot.meta.topWorldIds).toHaveLength(5)
    expect(snapshot.search.docs).toHaveLength(snapshot.feed.articles.length)
    expect(snapshot.meta.generatedAt).toBe(snapshot.feed.generatedAt)
  })
})
