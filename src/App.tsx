import { Clock } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Feed } from './components/Feed.tsx'
import { Footer } from './components/Footer.tsx'
import { ErrorPage, LoadingPage } from './components/PageStates.tsx'
import { SearchDialog } from './components/SearchDialog.tsx'
import { SearchResults } from './components/SearchResults.tsx'
import { SiteHeader } from './components/SiteHeader.tsx'
import { TopWorld } from './components/TopWorld.tsx'
import { TopicBar } from './components/TopicBar.tsx'
import { formatRelativeTime, isEditionStale } from './lib/format.ts'
import { useNewsData } from './lib/useNewsData.ts'
import { useSearchIndex } from './lib/useSearchIndex.ts'
import { useUrlState } from './lib/useUrlState.ts'

function StaleNotice({ generatedAt }: { generatedAt: string }) {
  return (
    <div
      role="status"
      className="flex items-start gap-2.5 rounded-xl border border-[#dfc88a] bg-[#f4e8c9] px-4 py-3 text-[13px] leading-relaxed text-[#5d4717]"
    >
      <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <p>
        <span className="font-semibold">This edition is a little behind.</span> It was last assembled{' '}
        {formatRelativeTime(generatedAt).toLowerCase()}. Some headlines may have moved on — a fresh edition is on its
        way.
      </p>
    </div>
  )
}

export default function App() {
  const { data, loading, error, reload } = useNewsData()
  const { state, update } = useUrlState()
  const [searchOpen, setSearchOpen] = useState(false)
  const search = useSearchIndex(data?.meta ?? null, searchOpen || Boolean(state.q))

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
        return
      }

      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        const target = event.target as HTMLElement | null
        const tagName = target?.tagName ?? ''
        if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT' || target?.isContentEditable) return
        event.preventDefault()
        setSearchOpen(true)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [state.q])

  const openSearch = useCallback(() => setSearchOpen(true), [])

  const submitSearch = useCallback(
    (query: string) => {
      const nextQuery = query.trim()
      if (!nextQuery) return
      setSearchOpen(false)
      update({
        q: nextQuery,
        topic: 'all',
        country: 'global',
        source: 'all',
        since: 'any',
        sort: 'relevance',
      })
    },
    [update],
  )

  const goHome = useCallback(() => {
    setSearchOpen(false)
    update({
      q: '',
      topic: 'all',
      country: 'global',
      source: 'all',
      since: 'any',
      sort: 'latest',
    })
  }, [update])

  if (loading && !data) return <LoadingPage />
  if (error && !data) return <ErrorPage message={error} onRetry={reload} />
  if (!data) return null

  const { meta, articles, topWorld } = data
  const stale = isEditionStale(meta.generatedAt)

  return (
    <div className="min-h-screen bg-paper">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-cream"
      >
        Skip to main content
      </a>

      <SiteHeader
        meta={meta}
        country={state.country}
        onCountryChange={(country) => update({ country })}
        searchQuery={state.q}
        onOpenSearch={openSearch}
        onHome={goHome}
      />

      <main id="main-content">
        {stale ? (
          <div className="container-page pt-4 sm:pt-5">
            <StaleNotice generatedAt={meta.generatedAt} />
          </div>
        ) : null}

        {state.q ? (
          <SearchResults
            meta={meta}
            state={state}
            index={search.index}
            loading={search.loading}
            error={search.error}
            onRetry={search.retry}
            onUpdate={update}
            onClearSearch={goHome}
          />
        ) : (
          <>
            {topWorld.length > 0 ? <TopWorld articles={topWorld} generatedAt={meta.generatedAt} /> : null}

            <div className={topWorld.length > 0 ? 'mt-6 sm:mt-8' : 'mt-5 sm:mt-7'}>
              <TopicBar meta={meta} active={state.topic} onChange={(topic) => update({ topic })} />
            </div>

            <Feed
              key={`${state.topic}|${state.country}|${state.sort}`}
              meta={meta}
              articles={articles}
              topWorldIds={meta.topWorldIds}
              state={state}
              onChange={update}
            />
          </>
        )}
      </main>

      <Footer meta={meta} />

      {searchOpen ? (
        <SearchDialog
          open
          onOpenChange={setSearchOpen}
          meta={meta}
          index={search.index}
          loading={search.loading}
          error={search.error}
          onRetry={search.retry}
          initialQuery={state.q}
          onSubmitQuery={submitSearch}
        />
      ) : null}
    </div>
  )
}
