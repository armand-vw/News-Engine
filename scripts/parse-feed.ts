import { XMLParser } from 'fast-xml-parser'

export interface ParsedFeedItem {
  title: string
  link: string
  description: string
  publishedAt?: string
  sourceName?: string
  sourceUrl?: string
}

type XmlRecord = Record<string, unknown>

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  removeNSPrefix: true,
  trimValues: true,
  parseTagValue: false,
  parseAttributeValue: false,
  processEntities: true,
  htmlEntities: true,
})

function isRecord(value: unknown): value is XmlRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function record(value: unknown): XmlRecord | undefined {
  return isRecord(value) ? value : undefined
}

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) return []
  return Array.isArray(value) ? value : [value]
}

function textOf(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'number') return String(value)
  if (Array.isArray(value)) {
    for (const part of value) {
      const text = textOf(part)
      if (text) return text
    }
    return ''
  }
  if (isRecord(value)) {
    return textOf(value['#text'])
  }
  return ''
}

function firstText(item: XmlRecord, keys: string[]): string {
  for (const key of keys) {
    const text = textOf(item[key])
    if (text) return text
  }
  return ''
}

function extractLink(item: XmlRecord): string {
  const links = asArray(item.link)
  for (const link of links) {
    if (typeof link === 'string') {
      if (link.trim()) return link.trim()
      continue
    }
    if (!isRecord(link)) continue
    const rel = typeof link['@_rel'] === 'string' ? link['@_rel'] : 'alternate'
    const href = typeof link['@_href'] === 'string' ? link['@_href'] : textOf(link)
    if (href && (rel === 'alternate' || links.length === 1)) return href
  }

  const guid = item.guid ?? item.id
  if (isRecord(guid) && guid['@_isPermaLink'] === 'false') return ''
  const guidText = textOf(guid)
  return /^https?:\/\//i.test(guidText) ? guidText : ''
}

function extractSource(item: XmlRecord): { sourceName?: string; sourceUrl?: string } {
  const source = asArray(item.source)[0]
  if (typeof source === 'string') {
    const sourceName = source.trim()
    return sourceName ? { sourceName } : {}
  }
  if (isRecord(source)) {
    const sourceName = textOf(source) || undefined
    const sourceUrl = typeof source['@_url'] === 'string' ? source['@_url'] : undefined
    return { sourceName, sourceUrl }
  }
  return {}
}

function extractDate(item: XmlRecord): string | undefined {
  const raw = firstText(item, ['pubDate', 'published', 'date', 'updated', 'created', 'issued'])
  if (!raw) return undefined
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return undefined
  return date.toISOString()
}

export function parseFeedXml(xml: string): ParsedFeedItem[] {
  const parsed: unknown = parser.parse(xml)
  const doc = record(parsed)
  if (!doc) return []

  const rss = record(doc.rss)
  const rssChannel = record(rss?.channel)
  const rdf = record(doc.RDF) ?? record(doc.rdf)
  const rdfChannel = record(rdf?.channel)
  const atom = record(doc.feed)
  const plainChannel = record(doc.channel)

  const candidates = [
    rssChannel?.item,
    rss?.item,
    rdf?.item,
    rdfChannel?.item,
    atom?.entry,
    plainChannel?.item,
    doc.item,
  ]

  const entries = candidates.flatMap((candidate) => asArray(candidate)).filter(isRecord)
  const items: ParsedFeedItem[] = []

  for (const entry of entries) {
    const title = firstText(entry, ['title'])
    const link = extractLink(entry)
    if (!title || !link) continue

    const description = firstText(entry, ['description', 'summary', 'encoded', 'content'])
    const publishedAt = extractDate(entry)
    const { sourceName, sourceUrl } = extractSource(entry)

    items.push({ title, link, description, publishedAt, sourceName, sourceUrl })
  }

  return items
}
