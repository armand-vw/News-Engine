import { AlertCircle, RotateCcw } from 'lucide-react'
import { StoryCardSkeleton } from './StoryCard.tsx'
import { LogoMark } from './Logo.tsx'

const HOME_HREF = import.meta.env.BASE_URL

function StaticHeader() {
  return (
    <header className="border-b border-line/80">
      <div className="container-page flex h-[68px] items-center lg:h-[76px]">
        <a href={HOME_HREF} aria-label="News Engine home" className="flex items-center gap-2.5 rounded-lg">
          <LogoMark className="h-8 w-8" />
          <span className="font-display text-[25px] font-semibold leading-none tracking-[-0.025em] text-ink">
            News Engine
          </span>
        </a>
      </div>
    </header>
  )
}

export function LoadingPage() {
  return (
    <div aria-busy="true" className="min-h-screen bg-paper">
      <StaticHeader />
      <main className="container-page pt-5 sm:pt-7">
        <p className="sr-only" role="status">
          Loading today’s edition of News Engine…
        </p>

        <div className="relative overflow-hidden rounded-2xl bg-night p-5 sm:p-8 lg:p-10">
          <div
            className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-rust/20 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="flex items-center justify-between">
                <div className="h-3 w-28 animate-pulse rounded-full bg-cream/15 motion-reduce:animate-none" />
                <div className="h-3 w-20 animate-pulse rounded-full bg-cream/10 motion-reduce:animate-none" />
              </div>
              <div className="mt-6 h-3 w-40 animate-pulse rounded-full bg-cream/15 motion-reduce:animate-none" />
              <div className="mt-4 space-y-3">
                <div className="h-10 w-11/12 animate-pulse rounded-lg bg-cream/15 motion-reduce:animate-none sm:h-12" />
                <div className="h-10 w-4/5 animate-pulse rounded-lg bg-cream/15 motion-reduce:animate-none sm:h-12" />
              </div>
              <div className="mt-5 space-y-2.5">
                <div className="h-3.5 w-full animate-pulse rounded-full bg-cream/10 motion-reduce:animate-none" />
                <div className="h-3.5 w-9/12 animate-pulse rounded-full bg-cream/10 motion-reduce:animate-none" />
              </div>
              <div className="mt-7 h-10 w-36 animate-pulse rounded-full bg-cream/20 motion-reduce:animate-none" />
            </div>
            <div className="space-y-5 border-t border-cream/10 pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-9 lg:pt-1">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="flex gap-3">
                  <div className="mt-1 h-4 w-6 animate-pulse rounded bg-cream/15 motion-reduce:animate-none" />
                  <div className="flex-1 space-y-2.5">
                    <div className="h-2.5 w-28 animate-pulse rounded-full bg-cream/10 motion-reduce:animate-none" />
                    <div className="h-4 w-11/12 animate-pulse rounded bg-cream/15 motion-reduce:animate-none" />
                    <div className="h-4 w-3/4 animate-pulse rounded bg-cream/15 motion-reduce:animate-none" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-2 overflow-hidden border-y border-line/80 py-3.5" aria-hidden="true">
          {[76, 64, 78, 88, 96, 64, 84, 72].map((width, index) => (
            <div
              key={`${width}-${index}`}
              style={{ width }}
              className="h-9 shrink-0 animate-pulse rounded-full bg-paper-deep motion-reduce:animate-none"
            />
          ))}
        </div>

        <div className="mt-8">
          <div className="h-3 w-24 animate-pulse rounded-full bg-paper-deep motion-reduce:animate-none" />
          <div className="mt-3 h-9 w-72 max-w-full animate-pulse rounded-lg bg-paper-deep motion-reduce:animate-none" />
          <div className="mt-7 grid gap-x-8 gap-y-9 md:grid-cols-2">
            {[0, 1, 2, 3, 4, 5].map((item) => (
              <StoryCardSkeleton key={item} />
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}

interface ErrorPageProps {
  message: string
  onRetry: () => void
}

export function ErrorPage({ message, onRetry }: ErrorPageProps) {
  return (
    <div className="min-h-screen bg-paper">
      <StaticHeader />
      <main className="container-page flex min-h-[62vh] flex-col items-center justify-center py-16 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-surface text-rust">
          <AlertCircle className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="kicker mt-5 text-rust">Edition unavailable</p>
        <h1 className="mt-3 text-balance font-display text-4xl font-medium tracking-[-0.02em] text-ink sm:text-5xl">
          The press didn’t arrive.
        </h1>
        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[13.5px] font-semibold text-cream transition-colors hover:bg-ink-soft"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Try again
        </button>
      </main>
    </div>
  )
}
