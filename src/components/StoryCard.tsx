import { ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { formatRelativeTime, formatTimestamp } from '../lib/format.ts'
import { SourceBadge } from './SourceBadge.tsx'

export interface StoryCardData {
  title: string
  summary: string
  url: string
  sourceName: string
  publishedAt: string
  tags: string[]
}

interface StoryCardProps {
  story: StoryCardData
  now?: number
}

export function StoryCard({ story, now }: StoryCardProps) {
  return (
    <article className="h-full">
      <a
        href={story.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${story.title} — ${story.sourceName} (opens in a new tab)`}
        className="group flex h-full flex-col border-t border-ink/15 pt-5 transition-colors hover:border-rust/50"
      >
        <div className="flex items-center justify-between gap-3">
          <SourceBadge name={story.sourceName} />
          <time
            dateTime={story.publishedAt}
            title={formatTimestamp(story.publishedAt)}
            className="shrink-0 text-[12px] font-medium text-muted"
          >
            {formatRelativeTime(story.publishedAt, now)}
          </time>
        </div>

        <h3 className="mt-3.5 text-balance font-display text-[23px] font-medium leading-[1.16] tracking-[-0.015em] text-ink decoration-rust/45 decoration-[1.5px] underline-offset-[5px] transition-colors group-hover:underline sm:text-[25px]">
          {story.title}
        </h3>

        {story.summary ? (
          <p className="mt-2.5 line-clamp-3 text-[14.5px] leading-[1.65] text-muted">{story.summary}</p>
        ) : null}

        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {story.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-paper-deep/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.09em] text-ink-soft/80"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-center gap-1.5 pt-5 text-[11px] font-semibold uppercase tracking-[0.13em] text-ink/60 transition-colors group-hover:text-rust">
          Read at {story.sourceName}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </div>
      </a>
    </article>
  )
}

export function StoryCardSkeleton() {
  return (
    <div className="border-t border-ink/10 pt-5" aria-hidden="true">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 animate-pulse rounded-md bg-paper-deep motion-reduce:animate-none" />
          <div className="h-3 w-24 animate-pulse rounded-full bg-paper-deep motion-reduce:animate-none" />
        </div>
        <div className="h-3 w-12 animate-pulse rounded-full bg-paper-deep motion-reduce:animate-none" />
      </div>
      <div className="mt-4 space-y-2.5">
        <div className="h-6 w-11/12 animate-pulse rounded-md bg-paper-deep motion-reduce:animate-none" />
        <div className="h-6 w-3/4 animate-pulse rounded-md bg-paper-deep motion-reduce:animate-none" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3.5 w-full animate-pulse rounded-full bg-paper-deep/80 motion-reduce:animate-none" />
        <div className="h-3.5 w-10/12 animate-pulse rounded-full bg-paper-deep/80 motion-reduce:animate-none" />
      </div>
    </div>
  )
}

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  message: string
  children?: ReactNode
}

export function EmptyState({ icon, title, message, children }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-surface/55 px-6 py-14 text-center sm:py-16">
      {icon ? (
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink-soft">
          {icon}
        </div>
      ) : null}
      <h3 className="mt-4 font-display text-2xl font-medium tracking-[-0.01em] text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{message}</p>
      {children ? <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">{children}</div> : null}
    </div>
  )
}
