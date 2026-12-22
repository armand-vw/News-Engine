import { createHash } from 'node:crypto'

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  hellip: '…',
  laquo: '«',
  raquo: '»',
  copy: '©',
  reg: '®',
  trade: '™',
  bull: '•',
  middot: '·',
  eacute: 'é',
  egrave: 'è',
  agrave: 'à',
  ccedil: 'ç',
  uuml: 'ü',
  ouml: 'ö',
  auml: 'ä',
  szlig: 'ß',
}

const TRACKING_PARAMS = new Set([
  'fbclid',
  'gclid',
  'igshid',
  'mc_cid',
  'mc_eid',
  'oc',
  'cmpid',
  'smid',
  'partner',
  'ref',
  'ns_mchannel',
  'ns_source',
  'ns_campaign',
  'ns_linkname',
  'at_medium',
  'at_campaign',
  'outputtype',
  'outputType',
])

export function decodeEntities(input: string): string {
  return input
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16)
      return Number.isFinite(code) ? String.fromCodePoint(code) : ''
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10)
      return Number.isFinite(code) ? String.fromCodePoint(code) : ''
    })
    .replace(/&([a-z][a-z0-9]+);/gi, (match, name: string) => NAMED_ENTITIES[name.toLowerCase()] ?? match)
}

export function stripHtml(input: string): string {
  return decodeEntities(
    input
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim()
}

export function truncate(input: string, maxLength: number): string {
  if (input.length <= maxLength) return input
  const cut = input.slice(0, maxLength - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`
}

export function cleanTitle(rawTitle: string, sourceName?: string): string {
  let title = stripHtml(rawTitle)

  if (sourceName) {
    const suffix = new RegExp(`\\s+[-–—|]\\s+${escapeRegExp(sourceName)}\\s*$`, 'i')
    title = title.replace(suffix, '')
  }

  title = title
    .replace(/\s+/g, ' ')
    .replace(/^[|•\-–—]\s*/, '')
    .trim()
  return truncate(title, 180)
}

export function cleanSummary(rawSummary: string, title: string, sourceName?: string): string {
  let summary = stripHtml(rawSummary)
  if (!summary) return ''

  summary = summary
    .replace(/See more headlines and perspectives on Google News\.?/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  if (sourceName) {
    const prefix = new RegExp(`^${escapeRegExp(sourceName)}\\s*[-–—|:]?\\s*`, 'i')
    summary = summary.replace(prefix, '')
  }

  const normalizedTitle = title.replace(/[.!?…]+$/, '').trim()
  if (normalizedTitle && summary.toLowerCase().startsWith(normalizedTitle.toLowerCase())) {
    summary = summary
      .slice(normalizedTitle.length)
      .replace(/^[\s:–—|-]+/, '')
      .trim()
  }

  if (sourceName) {
    const suffix = new RegExp(`\\s*(?:[-–—|]\\s*)?${escapeRegExp(sourceName)}\\s*$`, 'i')
    summary = summary.replace(suffix, '').trim()
  }

  summary = summary.replace(/^[\s:–—|-]+/, '').trim()
  if (summary.length < 25) return ''

  return truncate(summary, 280)
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-')
}

export function normalizeTitleKey(title: string): string {
  return decodeEntities(title)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function sanitizeUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl.trim())
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    url.hash = ''
    for (const key of [...url.searchParams.keys()]) {
      if (key.toLowerCase().startsWith('utm_') || TRACKING_PARAMS.has(key)) {
        url.searchParams.delete(key)
      }
    }
    return url.toString().replace(/\/$/, '')
  } catch {
    return null
  }
}

export function canonicalUrl(rawUrl: string, via: 'rss' | 'gnews'): string | null {
  const sanitized = sanitizeUrl(rawUrl)
  if (!sanitized) return null
  const url = new URL(sanitized)

  if (via === 'gnews') {
    return `${url.origin}${url.pathname}`
  }

  url.hostname = url.hostname.toLowerCase().replace(/^www\./, '')
  url.searchParams.sort()
  return url.toString().replace(/\/$/, '')
}

export function stableId(value: string): string {
  return createHash('sha1').update(value).digest('hex').slice(0, 16)
}
