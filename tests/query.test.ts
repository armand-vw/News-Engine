import { describe, expect, it } from 'vitest'
import { DEFAULT_QUERY, hasSearchRefinements, locationKind, parseQuery, serializeQuery } from '../src/lib/query.ts'

describe('URL query state', () => {
  it('returns the default state for an empty query string', () => {
    expect(parseQuery('')).toEqual(DEFAULT_QUERY)
    expect(serializeQuery(DEFAULT_QUERY)).toBe('')
  })

  it('parses valid feed filters', () => {
    expect(parseQuery('?topic=war&country=in&sort=top')).toEqual({
      q: '',
      topic: 'war',
      country: 'in',
      source: 'all',
      since: 'any',
      sort: 'top',
    })
  })

  it('falls back to defaults for unknown values', () => {
    expect(parseQuery('?topic=astrology&country=atlantis&since=forever&sort=weird')).toEqual(DEFAULT_QUERY)
  })

  it('uses relevance sorting by default for searches and allows recent sorting', () => {
    expect(parseQuery('?q=war').sort).toBe('relevance')
    expect(parseQuery('?q=war&sort=latest').sort).toBe('latest')
    expect(parseQuery('?q=war&sort=top').sort).toBe('relevance')
    expect(parseQuery('?sort=relevance').sort).toBe('latest')
  })

  it('round-trips a search with refinements', () => {
    const state = {
      q: 'war',
      topic: 'war' as const,
      country: 'europe' as const,
      source: 'bbc-news',
      since: '24h' as const,
      sort: 'latest' as const,
    }
    expect(parseQuery(serializeQuery(state))).toEqual(state)
  })

  it('omits default values when serialising', () => {
    expect(serializeQuery({ ...DEFAULT_QUERY, q: 'climate', sort: 'relevance' })).toBe('?q=climate')
    expect(serializeQuery({ ...DEFAULT_QUERY, country: 'ke', sort: 'top' })).toBe('?country=ke&sort=top')
  })

  it('detects refinements and classifies locations', () => {
    expect(hasSearchRefinements(DEFAULT_QUERY)).toBe(false)
    expect(hasSearchRefinements({ ...DEFAULT_QUERY, source: 'bbc-news' })).toBe(true)
    expect(locationKind('in')).toBe('country')
    expect(locationKind('asia')).toBe('region')
  })
})
