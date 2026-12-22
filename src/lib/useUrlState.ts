import { useCallback, useEffect, useRef, useState } from 'react'
import { parseQuery, serializeQuery, type QueryState } from './query.ts'

export interface UpdateOptions {
  replace?: boolean
}

export function useUrlState() {
  const [state, setState] = useState<QueryState>(() => parseQuery(window.location.search))
  const stateRef = useRef(state)

  useEffect(() => {
    const handlePopState = () => {
      const next = parseQuery(window.location.search)
      stateRef.current = next
      setState(next)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const update = useCallback((patch: Partial<QueryState>, options: UpdateOptions = {}) => {
    const next: QueryState = { ...stateRef.current, ...patch }
    stateRef.current = next
    const url = `${window.location.pathname}${serializeQuery(next)}${window.location.hash}`
    if (options.replace) {
      window.history.replaceState(null, '', url)
    } else {
      window.history.pushState(null, '', url)
    }
    setState(next)
  }, [])

  return { state, update }
}
