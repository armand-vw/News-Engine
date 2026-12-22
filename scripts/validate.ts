import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import {
  feedFileSchema,
  metaSchema,
  searchFileSchema,
  type FeedFile,
  type Meta,
  type SearchFile,
} from '../shared/schema.ts'

export const MIN_ARTICLES = 100
export const MIN_SOURCES = 20
export const MIN_HEALTHY_FEEDS = 20
export const MIN_WORLD_TOP = 5

export interface Snapshot {
  meta: Meta
  feed: FeedFile
  search: SearchFile
}

export function validateSnapshot(snapshot: Snapshot): Snapshot {
  const meta = metaSchema.parse(snapshot.meta)
  const feed = feedFileSchema.parse(snapshot.feed)
  const search = searchFileSchema.parse(snapshot.search)

  if (feed.articles.length < MIN_ARTICLES) {
    throw new Error(`Only ${feed.articles.length} articles collected; expected at least ${MIN_ARTICLES}`)
  }
  if (meta.counts.sources < MIN_SOURCES) {
    throw new Error(`Only ${meta.counts.sources} sources collected; expected at least ${MIN_SOURCES}`)
  }
  if (meta.counts.healthyFeeds < MIN_HEALTHY_FEEDS) {
    throw new Error(`Only ${meta.counts.healthyFeeds} healthy feeds; expected at least ${MIN_HEALTHY_FEEDS}`)
  }
  if (meta.topWorldIds.length < MIN_WORLD_TOP) {
    throw new Error(`Only ${meta.topWorldIds.length} world top stories; expected at least ${MIN_WORLD_TOP}`)
  }
  if (meta.counts.articles !== feed.articles.length) {
    throw new Error('Meta article count does not match feed article count')
  }
  if (search.docs.length !== feed.articles.length) {
    throw new Error('Search index size does not match feed article count')
  }
  if (meta.generatedAt !== feed.generatedAt || meta.generatedAt !== search.generatedAt) {
    throw new Error('Generated timestamps differ between data files')
  }
  if (meta.counts.healthyFeeds + meta.counts.failedFeeds !== meta.counts.feeds) {
    throw new Error('Feed health counts do not add up')
  }

  const articleIds = new Set(feed.articles.map((article) => article.id))
  if (articleIds.size !== feed.articles.length) {
    throw new Error('Duplicate article ids found in feed')
  }
  for (const id of meta.topWorldIds) {
    if (!articleIds.has(id)) throw new Error(`World top story ${id} is missing from feed`)
  }

  return { meta, feed, search }
}

async function readJson(filePath: string): Promise<unknown> {
  return JSON.parse(await readFile(filePath, 'utf8')) as unknown
}

export async function loadSnapshot(dir = resolve('public/data')): Promise<Snapshot> {
  const [meta, feed, search] = await Promise.all([
    readJson(resolve(dir, 'meta.json')),
    readJson(resolve(dir, 'feed.json')),
    readJson(resolve(dir, 'search-index.json')),
  ])
  return validateSnapshot({ meta, feed, search } as Snapshot)
}

async function main(): Promise<void> {
  const snapshot = await loadSnapshot()
  const { meta } = snapshot
  console.log(
    `Validated ${meta.counts.articles} articles from ${meta.counts.sources} sources (${meta.counts.healthyFeeds}/${meta.counts.feeds} feeds healthy).`,
  )
}

const isCli = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isCli) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error)
    process.exitCode = 1
  })
}
