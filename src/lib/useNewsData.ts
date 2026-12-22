import { useCallback, useEffect, useState } from 'react'
import type { Article, FeedFile, Meta } from '../../shared/schema.ts'
import { loadNewsData } from './data.ts'

export interface NewsData {
  meta: Meta
  feed: FeedFile
  articles: Article[]
  topWorld: Article[]
}

export interface NewsDataState {
  data: NewsData | null
  loading: boolean
  error: string | null
  reload: () => void
}

export function useNewsData(): NewsDataState {
  const [data, setData] = useState<NewsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let cancelled = false

    loadNewsData(controller.signal)
      .then(({ meta, feed }) => {
        if (cancelled) return
        const byId = new Map(feed.articles.map((article) => [article.id, article]))
        const topWorld = meta.topWorldIds
          .map((id) => byId.get(id))
          .filter((article): article is Article => article !== undefined)
        setData({ meta, feed, articles: feed.articles, topWorld })
        setLoading(false)
      })
      .catch((caught: unknown) => {
        if (cancelled || (caught instanceof DOMException && caught.name === 'AbortError')) return
        console.error(caught)
        setError('We could not load this edition of News Engine. Check your connection and try again.')
        setLoading(false)
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [attempt])

  const reload = useCallback(() => {
    setLoading(true)
    setError(null)
    setAttempt((current) => current + 1)
  }, [])

  return { data, loading, error, reload }
}
