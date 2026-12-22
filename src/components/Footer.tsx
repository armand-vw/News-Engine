import { ChevronDown, ExternalLink } from 'lucide-react'
import type { Meta } from '../../shared/schema.ts'
import { formatTimestamp } from '../lib/format.ts'
import { LogoMark } from './Logo.tsx'

interface FooterProps {
  meta: Meta
}

export function Footer({ meta }: FooterProps) {
  const year = meta.generatedAt.slice(0, 4)

  return (
    <footer className="mt-20 border-t border-line bg-paper-deep/45">
      <div className="container-page py-10 sm:py-12">
        <div className="grid gap-8 md:grid-cols-[1.1fr_1fr] md:gap-12">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="h-7 w-7" />
              <span className="font-display text-[23px] font-semibold leading-none tracking-[-0.02em] text-ink">
                News Engine
              </span>
            </div>
            <p className="mt-4 max-w-md text-[14.5px] leading-[1.7] text-muted">
              A calm desk for a noisy world. Headlines from publishers across the globe, gathered in one place and
              organised around the things you want to follow.
            </p>
            <p className="mt-4 text-[12.5px] text-muted">
              {meta.counts.articles.toLocaleString('en')} stories · {meta.counts.sources} sources ·{' '}
              {meta.counts.healthyFeeds}/{meta.counts.feeds} feeds responding
            </p>
          </div>

          <div>
            <h2 className="kicker text-rust">How this works</h2>
            <p className="mt-3.5 text-[14px] leading-[1.7] text-ink-soft/85">
              News Engine reads public RSS feeds from newsrooms around the world. We keep the headline, a short excerpt
              and a link to the original reporting. Full articles always live with their publisher.
            </p>
            <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
              This edition was assembled on{' '}
              <time dateTime={meta.generatedAt} className="font-medium text-ink-soft">
                {formatTimestamp(meta.generatedAt)}
              </time>
              . Updates are collected automatically.
            </p>
          </div>
        </div>

        <details className="group mt-9 border-t border-line pt-5">
          <summary className="flex list-none flex-wrap items-center justify-between gap-2 rounded-lg text-[13px] font-semibold text-ink-soft [&::-webkit-details-marker]:hidden">
            <span>Sources in this edition</span>
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-muted">
              {meta.sources.length} publishers
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
            </span>
          </summary>
          <div className="mt-5 grid max-h-80 grid-cols-1 gap-x-7 gap-y-2 overflow-y-auto pr-2 sm:grid-cols-2 lg:grid-cols-3">
            {meta.sources.map((source) =>
              source.homepage ? (
                <a
                  key={source.id}
                  href={source.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 rounded-md py-1 text-[13px] text-ink-soft/85 transition-colors hover:text-rust"
                >
                  <span className="truncate">{source.name}</span>
                  <span className="flex shrink-0 items-center gap-1.5 text-[11.5px] text-muted">
                    {source.articleCount}
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </span>
                </a>
              ) : (
                <span
                  key={source.id}
                  className="flex items-center justify-between gap-3 py-1 text-[13px] text-ink-soft/85"
                >
                  <span className="truncate">{source.name}</span>
                  <span className="text-[11.5px] text-muted">{source.articleCount}</span>
                </span>
              ),
            )}
          </div>
        </details>

        <div className="mt-8 flex flex-col gap-2 border-t border-line pt-5 text-[11.5px] leading-relaxed text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>© {year} News Engine. Headlines and excerpts belong to their publishers.</span>
          <span>No accounts. No trackers. Just the news.</span>
        </div>
      </div>
    </footer>
  )
}
