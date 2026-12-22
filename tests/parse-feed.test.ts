import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parseFeedXml } from '../scripts/parse-feed.ts'

const fixture = (name: string) => readFileSync(resolve('tests/fixtures', name), 'utf8')

describe('feed parsing', () => {
  it('parses RSS 2.0 items, including CDATA and guid fallbacks', () => {
    const items = parseFeedXml(fixture('rss.xml'))
    expect(items).toHaveLength(2)
    expect(items[0]?.title).toBe('World leaders meet for climate talks in Paris')
    expect(items[0]?.link).toBe('https://www.example.com/news/climate-talks?utm_source=rss&id=7')
    expect(items[0]?.description).toContain('<p>Leaders from <b>Europe</b>')
    expect(items[0]?.publishedAt).toBe('2026-12-22T10:00:00.000Z')
    expect(items[1]?.link).toBe('https://www.example.com/news/markets-steady')
  })

  it('parses Atom entries and their alternate links', () => {
    const items = parseFeedXml(fixture('atom.xml'))
    expect(items).toHaveLength(2)
    expect(items[0]?.link).toBe('https://example.org/atom/ukraine-talks')
    expect(items[0]?.publishedAt).toBe('2026-12-22T09:30:00.000Z')
    expect(items[0]?.description).toContain('Diplomats meet in Switzerland')
  })

  it('parses RDF feeds with Dublin Core dates', () => {
    const items = parseFeedXml(fixture('rdf.xml'))
    expect(items).toHaveLength(1)
    expect(items[0]?.title).toBe('Germany unveils national rail expansion plan')
    expect(items[0]?.publishedAt).toBe('2026-12-22T08:00:00.000Z')
  })

  it('extracts publisher source metadata from Google News items', () => {
    const items = parseFeedXml(fixture('gnews.xml'))
    expect(items).toHaveLength(1)
    expect(items[0]?.sourceName).toBe('Warhammer Community')
    expect(items[0]?.sourceUrl).toBe('https://www.warhammer-community.com')
    expect(items[0]?.link).toBe('https://news.google.com/rss/articles/CBMiExampleStory?oc=5')
    expect(items[0]?.description).toContain('See more headlines and perspectives on Google News')
  })

  it('returns no items for empty or unrecognised input', () => {
    expect(parseFeedXml('')).toEqual([])
    expect(parseFeedXml('<html><body>Not a feed</body></html>')).toEqual([])
  })
})
