import { useCallback, useEffect, useRef, useState } from 'react'
import type { Meta } from '../../shared/schema.ts'
import { loadSearchData } from './data.ts'
import { createSearchIndex, type NewsSearchIndex } from './search.ts'

interface IndexState {
  key: string
  index: NewsSearchIndex
}

export interface SearchIndexState {
  index: NewsSearchIndex | null
  loading: boolean
  error: string | null
  retry: () => void
}

const PREFETCH_DELAY_MS = 900

export function useSearchIndex(meta: Meta | null, shouldLoad: boolean): SearchIndexState {
  const [indexState, setIndexState] = useState<IndexState | null>(null)
  const loadedKeyRef = useRef<string | null>(null)
  const [requested, setRequested] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const active = requested || shouldLoad

  useEffect(() => {
    if (!meta) return
    const timer = window.setTimeout(() => setRequested(true), PREFETCH_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [meta])

  useEffect(() => {
    if (!meta || !active) return
    if (loadedKeyRef.current === meta.generatedAt) return

    const controller = new AbortController()
    let cancelled = false
    setLoading(true)
    setError(null)

    loadSearchData(meta, controller.signal)
      .then((file) => {
        if (cancelled) return
        loadedKeyRef.current = meta.generatedAt
        setIndexState({ key: meta.generatedAt, index: createSearchIndex(file.docs) })
      })
      .catch((caught: unknown) => {
        if (cancelled || (caught instanceof DOMException && caught.name === 'AbortError')) return
        console.error(caught)
        setError('Search is taking a break. Please try again.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [meta, active, attempt])

  const index = meta && indexState?.key === meta.generatedAt ? indexState.index : null
  const retry = useCallback(() => {
    setError(null)
    setAttempt((current) => current + 1)
  }, [])

  return {
    index,
    loading: !index && !error && (loading || active),
    error,
    retry,
  }
}
