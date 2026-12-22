import { ArrowUpRight } from 'lucide-react'
import type { Article } from '../../shared/schema.ts'
import { formatRelativeTime, formatTimestamp } from '../lib/format.ts'

interface TopWorldProps {
  articles: Article[]
  generatedAt: string
}

export function TopWorld({ articles, generatedAt }: TopWorldProps) {
  const [lead, ...rest] = articles
  if (!lead) return null

  return (
    <section aria-labelledby="top-world-heading" className="container-page pt-5 sm:pt-7">
      <div className="relative overflow-hidden rounded-2xl bg-night text-cream shadow-[0_24px_60px_-36px_rgba(28,27,24,0.8)]">
        <div
          className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full bg-rust/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-40 left-1/3 h-72 w-72 rounded-full bg-gold/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid gap-7 p-5 sm:p-8 lg:grid-cols-12 lg:gap-10 lg:p-10">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-rust opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-rust" />
                </span>
                <h2 id="top-world-heading" className="kicker text-gold">
                  Top of the world
                </h2>
              </div>
              <time
                dateTime={generatedAt}
                title={formatTimestamp(generatedAt)}
                className="text-[11.5px] font-medium text-cream/45"
              >
                Updated {formatRelativeTime(generatedAt).toLowerCase()}
              </time>
            </div>

            <article className="mt-5 sm:mt-6">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-semibold uppercase tracking-[0.13em]">
                <span className="text-gold">{lead.sourceName}</span>
                <span className="h-1 w-1 rounded-full bg-cream/25" aria-hidden="true" />
                <time dateTime={lead.publishedAt} title={formatTimestamp(lead.publishedAt)} className="text-cream/50">
                  {formatRelativeTime(lead.publishedAt)}
                </time>
              </div>

              <h3 className="mt-3.5 text-balance font-display text-[32px] font-medium leading-[1.07] tracking-[-0.022em] text-cream sm:text-[44px] lg:text-[54px]">
                <a
                  href={lead.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-gold focus-visible:text-gold"
                >
                  {lead.title}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </h3>

              {lead.summary ? (
                <p className="mt-4 line-clamp-3 max-w-2xl text-[15px] leading-[1.7] text-cream/65 sm:text-base">
                  {lead.summary}
                </p>
              ) : null}

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={lead.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-cream px-4.5 text-[13px] font-semibold text-ink transition-colors hover:bg-white"
                >
                  Read the story
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <span className="text-xs text-cream/40">via {lead.sourceName}</span>
              </div>
            </article>
          </div>

          {rest.length > 0 ? (
            <div className="border-t border-cream/10 pt-6 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-9 lg:pt-1">
              <div className="kicker flex items-center justify-between gap-4 text-cream/35">
                <span>More world headlines</span>
                <span className="hidden sm:inline">Global desk</span>
              </div>

              <ol className="mt-3 divide-y divide-cream/10">
                {rest.map((article, index) => (
                  <li key={article.id}>
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group grid grid-cols-[28px_1fr] gap-x-3 py-4 first:pt-3"
                    >
                      <span
                        className="pt-0.5 font-display text-[17px] font-medium leading-none text-gold/60"
                        aria-hidden="true"
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="min-w-0">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-cream/45">
                          <span className="text-cream/65">{article.sourceName}</span>
                          <span className="h-0.5 w-0.5 rounded-full bg-cream/30" aria-hidden="true" />
                          <time dateTime={article.publishedAt} title={formatTimestamp(article.publishedAt)}>
                            {formatRelativeTime(article.publishedAt)}
                          </time>
                        </span>
                        <span className="mt-1.5 block text-balance font-display text-[19px] font-medium leading-[1.25] tracking-[-0.008em] text-cream/95 transition-colors group-hover:text-gold sm:text-[20px]">
                          {article.title}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
