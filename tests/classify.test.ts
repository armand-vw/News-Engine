import { describe, expect, it } from 'vitest'
import { classifyTopics, detectLocations, mergeLocations } from '../scripts/classify.ts'

describe('classification', () => {
  it('adds detected topics to the feed seeds without duplicating them', () => {
    const topics = classifyTopics('Missile strikes hit Kyiv as ceasefire talks stall', ['world'])
    expect(topics).toContain('world')
    expect(topics).toContain('war')
    expect(new Set(topics).size).toBe(topics.length)
  })

  it('falls back to world when no topic is detected', () => {
    expect(classifyTopics('A quiet morning in the village square', [])).toEqual(['world'])
  })

  it('detects countries, regions and ambiguous country codes', () => {
    const locations = detectLocations('US and UK urge calm as fighting spreads in Gaza')
    expect(locations.countries).toEqual(expect.arrayContaining(['us', 'gb', 'ps']))
    expect(locations.regions).toEqual(expect.arrayContaining(['north-america', 'europe', 'middle-east']))
  })

  it('does not treat a lowercase word containing "us" as the United States', () => {
    const locations = detectLocations('The crew told us about the delay')
    expect(locations.countries).not.toContain('us')
  })

  it('maps feed seeds to regions as well', () => {
    const locations = detectLocations('Local council approves new housing plan', {
      countries: ['in'],
      regions: ['asia'],
    })
    expect(locations.countries).toEqual(['in'])
    expect(locations.regions).toEqual(['asia'])
  })

  it('merges locations and backfills regions from countries', () => {
    const merged = mergeLocations({ countries: ['in'], regions: ['asia'] }, { countries: ['gb'], regions: [] })
    expect(merged.countries).toEqual(expect.arrayContaining(['in', 'gb']))
    expect(merged.regions).toEqual(expect.arrayContaining(['asia', 'europe']))
  })
})
