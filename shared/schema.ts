import { z } from 'zod'
import { COUNTRY_IDS, REGION_IDS, TOPIC_IDS } from './config.ts'

const isoDate = z.iso.datetime()

export const articleSchema = z.object({
  id: z.string().min(8),
  title: z.string().min(3),
  summary: z.string(),
  url: z.url(),
  sourceId: z.string().min(1),
  sourceName: z.string().min(1),
  sourceHomepage: z.url().nullable(),
  publishedAt: isoDate,
  fetchedAt: isoDate,
  topics: z.array(z.enum(TOPIC_IDS)),
  countries: z.array(z.enum(COUNTRY_IDS)),
  regions: z.array(z.enum(REGION_IDS)),
  via: z.enum(['rss', 'gnews']),
  priority: z.number().min(1).max(5),
  score: z.number(),
})

export const feedFileSchema = z.object({
  version: z.literal(1),
  generatedAt: isoDate,
  articles: z.array(articleSchema).min(1),
})

export const metaSourceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  homepage: z.url().nullable(),
  articleCount: z.number().int().positive(),
})

export const metaSchema = z.object({
  version: z.literal(1),
  generatedAt: isoDate,
  counts: z.object({
    articles: z.number().int().positive(),
    sources: z.number().int().positive(),
    feeds: z.number().int().positive(),
    healthyFeeds: z.number().int().nonnegative(),
    failedFeeds: z.number().int().nonnegative(),
    topics: z.number().int().positive(),
    countries: z.number().int().positive(),
    regions: z.number().int().positive(),
  }),
  topics: z.array(z.object({ id: z.enum(TOPIC_IDS), label: z.string() })),
  regions: z.array(z.object({ id: z.enum(REGION_IDS), label: z.string() })),
  countries: z.array(
    z.object({
      id: z.enum(COUNTRY_IDS),
      label: z.string(),
      region: z.enum(REGION_IDS),
    }),
  ),
  sources: z.array(metaSourceSchema),
  topWorldIds: z.array(z.string().min(8)).min(1),
})

export const searchDocSchema = z.object({
  id: z.string().min(8),
  title: z.string().min(1),
  summary: z.string(),
  url: z.url(),
  sourceId: z.string().min(1),
  source: z.string().min(1),
  sourceHomepage: z.url().nullable(),
  publishedAt: isoDate,
  topicIds: z.array(z.enum(TOPIC_IDS)),
  topicLabels: z.array(z.string()),
  countryIds: z.array(z.enum(COUNTRY_IDS)),
  countryLabels: z.array(z.string()),
  regionIds: z.array(z.enum(REGION_IDS)),
  regionLabels: z.array(z.string()),
})

export const searchFileSchema = z.object({
  version: z.literal(1),
  generatedAt: isoDate,
  docs: z.array(searchDocSchema).min(1),
})

export type Article = z.infer<typeof articleSchema>
export type FeedFile = z.infer<typeof feedFileSchema>
export type MetaSource = z.infer<typeof metaSourceSchema>
export type Meta = z.infer<typeof metaSchema>
export type SearchDoc = z.infer<typeof searchDocSchema>
export type SearchFile = z.infer<typeof searchFileSchema>
