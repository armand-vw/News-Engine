import {
  feedFileSchema,
  metaSchema,
  searchFileSchema,
  type FeedFile,
  type Meta,
  type SearchFile,
} from '../../shared/schema.ts'

const BASE_URL = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`

export function dataUrl(file: string): string {
  return `${BASE_URL}data/${file}`
}

async function fetchJson(url: string, signal?: AbortSignal, cache: RequestCache = 'no-store'): Promise<unknown> {
  const response = await fetch(url, { signal, cache })
  if (!response.ok) {
    throw new Error(`Request for ${url} failed with HTTP ${response.status}`)
  }
  return response.json() as Promise<unknown>
}

export async function loadNewsData(signal?: AbortSignal): Promise<{ meta: Meta; feed: FeedFile }> {
  const meta = metaSchema.parse(await fetchJson(dataUrl('meta.json'), signal))
  const feed = feedFileSchema.parse(
    await fetchJson(`${dataUrl('feed.json')}?v=${encodeURIComponent(meta.generatedAt)}`, signal, 'default'),
  )
  if (feed.generatedAt !== meta.generatedAt) {
    throw new Error('The feed snapshot does not match its metadata')
  }
  return { meta, feed }
}

export async function loadSearchData(meta: Meta, signal?: AbortSignal): Promise<SearchFile> {
  const search = searchFileSchema.parse(
    await fetchJson(`${dataUrl('search-index.json')}?v=${encodeURIComponent(meta.generatedAt)}`, signal, 'default'),
  )
  if (search.generatedAt !== meta.generatedAt) {
    throw new Error('The search index does not match the current edition')
  }
  return search
}
