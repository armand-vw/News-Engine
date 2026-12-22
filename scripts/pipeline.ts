import {
  COUNTRIES,
  COUNTRY_LABELS,
  COUNTRY_REGIONS,
  REGIONS,
  REGION_LABELS,
  TOPICS,
  TOPIC_LABELS,
} from '../shared/config.ts'
import type { Article, FeedFile, Meta, MetaSource, SearchDoc, SearchFile } from '../shared/schema.ts'
import { mergeLocations } from './classify.ts'
import { normalizeTitleKey } from './text.ts'

export const MAX_ARTICLE_AGE_HOURS = 7 * 24
export const WORLD_TOP_WINDOW_HOURS = 48
export const MAX_ARTICLES = 900

const HARD_NEWS_TOPICS = new Set(['world', 'politics', 'war', 'business', 'technology', 'science', 'health', 'climate'])

export interface FeedStats {
  total: number
  healthy: number
  failed: number
}

export function ageInHours(publishedAt: string, now: Date): number {
  return (now.getTime() - new Date(publishedAt).getTime()) / 3_600_000
}

function mergeArticles(first: Article, second: Article): Article {
  const preferSecond =
    (first.via === 'gnews' && second.via === 'rss') ||
    (first.via === second.via && second.priority > first.priority) ||
    (first.via === second.via && second.priority === first.priority && second.summary.length > first.summary.length)

  const winner = preferSecond ? second : first
  const other = preferSecond ? first : second
  const locations = mergeLocations(first, second)
  const topics = [...first.topics, ...second.topics.filter((topic) => !first.topics.includes(topic))]

  return {
    ...winner,
    summary: winner.summary.length >= other.summary.length ? winner.summary : other.summary,
    sourceHomepage: winner.sourceHomepage ?? other.sourceHomepage,
    topics,
    countries: locations.countries,
    regions: locations.regions,
    priority: Math.max(first.priority, second.priority),
  }
}

export function dedupeArticles(articles: Article[]): Article[] {
  const result: Article[] = []
  const byId = new Map<string, number>()
  const byTitle = new Map<string, number>()

  for (const article of articles) {
    const titleKey = `${article.sourceId}|${normalizeTitleKey(article.title)}`
    const existingIndex = byId.get(article.id) ?? byTitle.get(titleKey)

    if (existingIndex === undefined) {
      const index = result.length
      result.push(article)
      byId.set(article.id, index)
      byTitle.set(titleKey, index)
      continue
    }

    const merged = mergeArticles(result[existingIndex], article)
    result[existingIndex] = merged
    byId.set(merged.id, existingIndex)
    byId.set(article.id, existingIndex)
    byTitle.set(`${merged.sourceId}|${normalizeTitleKey(merged.title)}`, existingIndex)
    byTitle.set(titleKey, existingIndex)
  }

  return result
}

export function scoreArticle(article: Article, now: Date): number {
  const hours = Math.max(0, ageInHours(article.publishedAt, now))
  const recency = 0.5 ** (hours / 18)
  const priorityFactor = 0.8 + article.priority * 0.15
  const isHardNews = article.topics.some((topic) => HARD_NEWS_TOPICS.has(topic))
  const categoryFactor = isHardNews ? 1.08 : 0.9
  const viaFactor = article.via === 'rss' ? 1.05 : 1

  return Number((recency * priorityFactor * categoryFactor * viaFactor).toFixed(4))
}

export function scoreArticles(articles: Article[], now: Date): Article[] {
  return articles.map((article) => ({ ...article, score: scoreArticle(article, now) }))
}

const OPINION_OR_LIVE =
  /^(opinion|editorial|analysis|commentary|live|watch|video|podcast)\b|\b(live updates|latest updates|live blog|live coverage|as it happened)\b|\blive:\s|\s[-–—]\s*live\s*$/i

export function selectWorldTop(articles: Article[], now: Date, count = 5): string[] {
  const pool = articles
    .filter((article) => {
      const hours = ageInHours(article.publishedAt, now)
      return (
        hours >= -24 &&
        hours <= WORLD_TOP_WINDOW_HOURS &&
        article.topics.some((topic) => HARD_NEWS_TOPICS.has(topic)) &&
        !OPINION_OR_LIVE.test(article.title)
      )
    })
    .sort((a, b) => b.score - a.score || b.publishedAt.localeCompare(a.publishedAt))

  const picked: Article[] = []
  const pickedIds = new Set<string>()
  const perSource = new Map<string, number>()

  for (const maxPerSource of [1, 2, 3]) {
    for (const article of pool) {
      if (picked.length >= count) break
      if (pickedIds.has(article.id)) continue
      if ((perSource.get(article.sourceId) ?? 0) >= maxPerSource) continue

      picked.push(article)
      pickedIds.add(article.id)
      perSource.set(article.sourceId, (perSource.get(article.sourceId) ?? 0) + 1)
    }
    if (picked.length >= count) break
  }

  return picked.map((article) => article.id)
}

export function limitArticles(articles: Article[], topWorldIds: string[], max = MAX_ARTICLES): Article[] {
  if (articles.length <= max) return articles
  const protectedIds = new Set(topWorldIds)
  const kept = new Set(
    [...articles]
      .sort((a, b) => b.score - a.score || b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, max)
      .map((article) => article.id),
  )
  for (const id of protectedIds) kept.add(id)
  return articles.filter((article) => kept.has(article.id))
}

export function buildSearchDocs(articles: Article[]): SearchDoc[] {
  return articles.map((article) => ({
    id: article.id,
    title: article.title,
    summary: article.summary,
    url: article.url,
    sourceId: article.sourceId,
    source: article.sourceName,
    sourceHomepage: article.sourceHomepage,
    publishedAt: article.publishedAt,
    topicIds: article.topics,
    topicLabels: article.topics.map((topic) => TOPIC_LABELS[topic]),
    countryIds: article.countries,
    countryLabels: article.countries.map((country) => COUNTRY_LABELS[country]),
    regionIds: article.regions,
    regionLabels: article.regions.map((region) => REGION_LABELS[region]),
  }))
}

export function buildMeta(articles: Article[], topWorldIds: string[], generatedAt: string, feedStats: FeedStats): Meta {
  const sourceMap = new Map<string, MetaSource>()
  for (const article of articles) {
    const existing = sourceMap.get(article.sourceId)
    if (existing) {
      existing.articleCount += 1
      existing.homepage ??= article.sourceHomepage
      existing.name = article.sourceName
    } else {
      sourceMap.set(article.sourceId, {
        id: article.sourceId,
        name: article.sourceName,
        homepage: article.sourceHomepage,
        articleCount: 1,
      })
    }
  }

  const sources = [...sourceMap.values()].sort(
    (a, b) => b.articleCount - a.articleCount || a.name.localeCompare(b.name),
  )

  return {
    version: 1,
    generatedAt,
    counts: {
      articles: articles.length,
      sources: sources.length,
      feeds: feedStats.total,
      healthyFeeds: feedStats.healthy,
      failedFeeds: feedStats.failed,
      topics: TOPICS.length,
      countries: COUNTRIES.length,
      regions: REGIONS.length,
    },
    topics: TOPICS.map((topic) => ({ ...topic })),
    regions: REGIONS.map((region) => ({ ...region })),
    countries: COUNTRIES.map((country) => ({
      id: country.id,
      label: country.label,
      region: COUNTRY_REGIONS[country.id],
    })),
    sources,
    topWorldIds,
  }
}

export function buildFeedFile(generatedAt: string, articles: Article[]): FeedFile {
  return { version: 1, generatedAt, articles }
}

export function buildSearchFile(generatedAt: string, articles: Article[]): SearchFile {
  return { version: 1, generatedAt, docs: buildSearchDocs(articles) }
}
