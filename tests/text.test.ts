import { describe, expect, it } from 'vitest'
import {
  canonicalUrl,
  cleanSummary,
  cleanTitle,
  normalizeTitleKey,
  sanitizeUrl,
  slugify,
  stableId,
  stripHtml,
} from '../scripts/text.ts'

describe('text helpers', () => {
  it('strips markup and decodes entities', () => {
    expect(stripHtml('<p>Hello &amp; <b>world</b>&nbsp;&#8212; today</p>')).toBe('Hello & world — today')
  })

  it('removes a publisher suffix from Google News titles', () => {
    expect(cleanTitle('Watch the final part of Astartes II - Warhammer Community', 'Warhammer Community')).toBe(
      'Watch the final part of Astartes II',
    )
    expect(cleanTitle('Headline | The Guardian', 'The Guardian')).toBe('Headline')
    expect(cleanTitle('A plain headline')).toBe('A plain headline')
  })

  it('returns an empty summary when only the headline and source are present', () => {
    const title = 'Watch the final part of Astartes II in just two days'
    const raw =
      '<a href="https://news.google.com/story">Watch the final part of Astartes II in just two days</a>&nbsp;&nbsp;<font>Warhammer Community</font><strong><a href="#">See more headlines and perspectives on Google News</a></strong>'
    expect(cleanSummary(raw, title, 'Warhammer Community')).toBe('')
  })

  it('keeps useful excerpts and removes a duplicated title prefix', () => {
    expect(
      cleanSummary(
        'World leaders meet for climate talks — Leaders from Europe and India gather in Paris for talks on emissions.',
        'World leaders meet for climate talks',
        'Example News',
      ),
    ).toBe('Leaders from Europe and India gather in Paris for talks on emissions.')
  })

  it('builds slugs and title keys', () => {
    expect(slugify('The Guardian & Co.')).toBe('the-guardian-and-co')
    expect(slugify('Café Culture')).toBe('cafe-culture')
    expect(normalizeTitleKey('Hello,   World!')).toBe('hello world')
  })

  it('removes tracking parameters and fragments from URLs', () => {
    expect(sanitizeUrl('https://www.Example.com/news/a?utm_source=rss&id=7#comments')).toBe(
      'https://www.example.com/news/a?id=7',
    )
    expect(sanitizeUrl('javascript:alert(1)')).toBeNull()
  })

  it('canonicalises publisher and Google News URLs for deduplication', () => {
    expect(canonicalUrl('https://www.example.com/news/a?utm_source=rss&b=2&a=1', 'rss')).toBe(
      'https://example.com/news/a?a=1&b=2',
    )
    expect(canonicalUrl('https://news.google.com/rss/articles/CBMiExample?oc=5', 'gnews')).toBe(
      'https://news.google.com/rss/articles/CBMiExample',
    )
  })

  it('produces stable ids', () => {
    expect(stableId('https://example.com/a')).toBe(stableId('https://example.com/a'))
    expect(stableId('https://example.com/a')).not.toBe(stableId('https://example.com/b'))
    expect(stableId('https://example.com/a')).toHaveLength(16)
  })
})
