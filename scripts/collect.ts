import { mkdir, rename, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import pLimit from 'p-limit'
import { Agent, setGlobalDispatcher } from 'undici'
import type { Article } from '../shared/schema.ts'
import { classifyTopics, detectLocations } from './classify.ts'
import { parseFeedXml, type ParsedFeedItem } from './parse-feed.ts'
import {
  MAX_ARTICLE_AGE_HOURS,
  buildFeedFile,
  buildMeta,
  buildSearchFile,
  dedupeArticles,
  limitArticles,
  scoreArticles,
  selectWorldTop,
} from './pipeline.ts'
import { EXTRA_SOURCE_PRIORITIES, FEEDS, SOURCES, googleNewsUrl, type FeedConfig } from './sources.ts'
import { canonicalUrl, cleanSummary, cleanTitle, sanitizeUrl, slugify, stableId } from './text.ts'
import { validateSnapshot } from './validate.ts'

setGlobalDispatcher(new Agent({ connect: { family: 4 } }))

const FETCH_TIMEOUT_MS = 15_000
const GLOBAL_CONCURRENCY = 8
const HOST_CONCURRENCY = 2
const MAX_ATTEMPTS = 3
const OUTPUT_DIR = resolve('public/data')
const USER_AGENTS = {
  browser: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  bot: 'NewsEngine/1.0 (+https://github.com/armand-vw/News-Engine)',
}
const ACCEPT_HEADER = 'application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8'

interface FeedResult {
  feed: FeedConfig
  ok: boolean
  articles: Article[]
  error?: string
}

function errorMessage(error: unknown): string {
  if (!(error instanceof Error)) return String(error)
  const cause = (error as Error & { cause?: { code?: string; message?: string } }).cause
  if (cause?.code) return `${error.message} (${cause.code})`
  if (cause?.message) return `${error.message} (${cause.message})`
  return error.message
}

function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, milliseconds))
}

async function fetchFeedItems(feed: FeedConfig): Promise<ParsedFeedItem[]> {
  const url = feed.kind === 'gnews' ? googleNewsUrl(feed) : feed.url
  const userAgent = feed.kind === 'rss' && feed.userAgent === 'bot' ? USER_AGENTS.bot : USER_AGENTS.browser
  let lastError: unknown

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: {
          'user-agent': userAgent,
          accept: ACCEPT_HEADER,
          'accept-language': 'en-US,en;q=0.8',
        },
        redirect: 'follow',
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      })

      if (!response.ok) {
        const retryable = [406, 408, 425, 429].includes(response.status) || response.status >= 500
        throw Object.assign(new Error(`HTTP ${response.status}`), { retryable })
      }

      const xml = await response.text()
      if (!/<(rss|feed|rdf:RDF|RDF)[\s>]/i.test(xml.slice(0, 2000))) {
        throw new Error('response is not an RSS or Atom feed')
      }

      const items = parseFeedXml(xml)
      if (items.length === 0) throw new Error('feed contained no items')
      return items
    } catch (error) {
      lastError = error
      const retryableFlag = (error as { retryable?: boolean }).retryable
      const retryable = retryableFlag ?? true
      if (!retryable || attempt === MAX_ATTEMPTS) break
      const delay = feed.kind === 'gnews' ? 1500 * attempt : 500 * attempt
      await sleep(delay)
    }
  }

  throw lastError instanceof Error ? lastError : new Error(String(lastError))
}

function resolveSource(feed: FeedConfig, item: ParsedFeedItem) {
  if (feed.kind === 'rss') {
    const source = SOURCES[feed.sourceId]
    if (!source) throw new Error(`Unknown source "${feed.sourceId}"`)
    return {
      sourceId: source.id,
      sourceName: source.name,
      sourceHomepage: source.homepage,
      priority: source.priority,
    }
  }

  const sourceName = item.sourceName?.trim() || 'Google News'
  const sourceId = slugify(sourceName) || 'google-news'
  const known = SOURCES[sourceId]
  const itemHomepage = item.sourceUrl ? sanitizeUrl(item.sourceUrl) : null
  const sourceHomepage = itemHomepage ?? known?.homepage ?? null
  const priority = known?.priority ?? EXTRA_SOURCE_PRIORITIES[sourceId] ?? 2

  return { sourceId, sourceName, sourceHomepage, priority }
}

function createArticle(feed: FeedConfig, item: ParsedFeedItem, fetchedAt: string, now: Date): Article | null {
  const source = resolveSource(feed, item)
  const title = cleanTitle(item.title, source.sourceName)
  if (title.length < 5) return null

  const published = item.publishedAt ? new Date(item.publishedAt) : null
  if (!published || Number.isNaN(published.getTime())) return null
  const ageHours = (now.getTime() - published.getTime()) / 3_600_000
  if (ageHours > MAX_ARTICLE_AGE_HOURS || ageHours < -24) return null

  const via = feed.kind === 'gnews' ? 'gnews' : 'rss'
  const url = sanitizeUrl(item.link)
  const canonical = canonicalUrl(item.link, via)
  if (!url || !canonical) return null

  const summary = via === 'gnews' ? '' : cleanSummary(item.description, title, source.sourceName)
  const text = summary ? `${title}. ${summary}` : title
  const topics = classifyTopics(text, feed.topics)
  const locations = detectLocations(
    text,
    feed.kind === 'rss' ? { countries: feed.countries, regions: feed.regions } : {},
  )

  return {
    id: stableId(canonical),
    title,
    summary,
    url,
    sourceId: source.sourceId,
    sourceName: source.sourceName,
    sourceHomepage: source.sourceHomepage,
    publishedAt: published.toISOString(),
    fetchedAt,
    topics,
    countries: locations.countries,
    regions: locations.regions,
    via,
    priority: source.priority,
    score: 0,
  }
}

async function processFeed(feed: FeedConfig, now: Date): Promise<FeedResult> {
  const fetchedAt = new Date().toISOString()
  try {
    const items = await fetchFeedItems(feed)
    const articles = items
      .map((item) => createArticle(feed, item, fetchedAt, now))
      .filter((article): article is Article => article !== null)
      .filter((article) => feed.id !== 'gnews-top-us' || article.priority >= 3)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, feed.maxItems)
    return { feed, ok: true, articles }
  } catch (error) {
    return { feed, ok: false, articles: [], error: errorMessage(error) }
  }
}

async function writeJsonAtomically(filePath: string, data: unknown): Promise<void> {
  const temporaryPath = `${filePath}.tmp`
  await writeFile(temporaryPath, `${JSON.stringify(data)}\n`, 'utf8')
  await rename(temporaryPath, filePath)
}

function feedUrl(feed: FeedConfig): string {
  return feed.kind === 'gnews' ? googleNewsUrl(feed) : feed.url
}

function createLimiter() {
  return pLimit(HOST_CONCURRENCY)
}

async function main(): Promise<void> {
  const startedAt = new Date()
  const globalLimit = pLimit(GLOBAL_CONCURRENCY)
  const hostLimits = new Map<string, ReturnType<typeof createLimiter>>()

  console.log(
    `Collecting ${FEEDS.length} feeds from ${new Set(FEEDS.map((feed) => new URL(feedUrl(feed)).hostname)).size} hosts...`,
  )

  const results = await Promise.all(
    FEEDS.map((feed) => {
      const host = new URL(feedUrl(feed)).hostname
      let hostLimit = hostLimits.get(host)
      if (!hostLimit) {
        hostLimit = createLimiter()
        hostLimits.set(host, hostLimit)
      }
      return hostLimit(() => globalLimit(() => processFeed(feed, startedAt)))
    }),
  )
  for (const result of results) {
    if (!result.ok) {
      console.warn(`  failed  ${result.feed.id}: ${result.error}`)
    }
  }

  const rawArticles = results.flatMap((result) => result.articles)
  if (rawArticles.length === 0) {
    throw new Error('No articles were collected from any feed')
  }

  const deduped = dedupeArticles(rawArticles)
  const scored = scoreArticles(deduped, startedAt)
  const topWorldIds = selectWorldTop(scored, startedAt)
  const limited = limitArticles(scored, topWorldIds)
  const articles = [...limited].sort(
    (a, b) => b.publishedAt.localeCompare(a.publishedAt) || b.score - a.score || a.title.localeCompare(b.title),
  )

  const generatedAt = new Date().toISOString()
  const healthy = results.filter((result) => result.ok).length
  const feedStats = {
    total: results.length,
    healthy,
    failed: results.length - healthy,
  }

  const meta = buildMeta(articles, topWorldIds, generatedAt, feedStats)
  const feed = buildFeedFile(generatedAt, articles)
  const search = buildSearchFile(generatedAt, articles)
  const snapshot = validateSnapshot({ meta, feed, search })

  await mkdir(OUTPUT_DIR, { recursive: true })
  await Promise.all([
    writeJsonAtomically(resolve(OUTPUT_DIR, 'feed.json'), snapshot.feed),
    writeJsonAtomically(resolve(OUTPUT_DIR, 'search-index.json'), snapshot.search),
    writeJsonAtomically(resolve(OUTPUT_DIR, 'meta.json'), snapshot.meta),
  ])

  console.log(
    `Collected ${rawArticles.length} items, kept ${articles.length} after dedupe from ${meta.counts.sources} sources.`,
  )
  console.log(`Feeds healthy: ${feedStats.healthy}/${feedStats.total}`)
  console.log(`World top: ${topWorldIds.length} stories selected`)
  console.log(`Wrote data to ${OUTPUT_DIR}`)
}

main().catch((error: unknown) => {
  console.error(`Collection failed: ${errorMessage(error)}`)
  if (error instanceof Error && error.stack) console.error(error.stack)
  process.exitCode = 1
})
