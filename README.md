# News Engine

[![Live site](https://img.shields.io/badge/Live%20site-armand--vw.github.io%2FNews--Engine-b9472e?style=flat-square)](https://armand-vw.github.io/News-Engine/)
[![CI](https://github.com/armand-vw/News-Engine/actions/workflows/ci.yml/badge.svg)](https://github.com/armand-vw/News-Engine/actions/workflows/ci.yml)

**[Open News Engine →](https://armand-vw.github.io/News-Engine/)**

A calm, independent desk for world news. News Engine gathers headlines from publishers around the world using their public RSS feeds, organises them by topic and country, and links readers straight to the original reporting.

The site is a static React app hosted on GitHub Pages. A scheduled GitHub Action collects and publishes fresh editions, so there is no server to maintain and no API keys in the browser.

![News Engine front page](docs/preview.jpg)

## What it does

- **Top of the world** — a global lead story and four more headlines, always visible regardless of the country or topic selected below.
- **Topics** — World, Politics, War, Business, Technology, Science, Health, Climate, Sports and Culture.
- **Countries and regions** — select a country or region to filter the main feed. Recent stories are tagged from feed metadata, country editions and keyword rules.
- **Search** — a keyboard-friendly command palette (`Ctrl/⌘ K` or `/`) suggests topics, places, publishers and matching stories. Pressing Enter opens a full results view with filters for topic, place, source, time window and sort order.
- **Freshness** — editions are collected every 30 minutes. Every page shows when it was assembled and warns when an edition is more than two hours old.
- **Editorial, text-first design** — typographic cards, no hotlinked article images, responsive layouts, loading skeletons, empty states and reduced-motion support.

Search covers the recent stories collected in the current edition (roughly the last seven days). It is not a live web search.

## Architecture

```text
Publisher RSS/Atom feeds ─┐
Google News RSS feeds ────┴─> GitHub Action
                               fetch → parse → normalise → classify → dedupe
                               → score → validate → public/data/*.json
                                                        ↓
GitHub Pages <─ deploy artifact <─ Vite build <──────────┘
```

The collector reads public feeds at build time and writes three compact files:

| File                            | Purpose                                                                                         |
| ------------------------------- | ----------------------------------------------------------------------------------------------- |
| `public/data/meta.json`         | Edition timestamp, counts, topics, countries, regions, source directory and world-top story ids |
| `public/data/feed.json`         | Normalised articles with source, timestamps, topics, countries and regions                      |
| `public/data/search-index.json` | Compact documents loaded lazily by the browser and indexed with MiniSearch                      |

Only headlines, short feed excerpts and links are stored. Full articles remain on the publisher's site.

### Collection rules

- Feeds are fetched from a config-driven registry in `scripts/sources.ts`: 95 direct publisher feeds plus 22 Google News topic and country feeds (117 feeds from 37 hosts).
- Direct feeds provide the richest metadata. Google News feeds are used for breadth; their noisy related-story descriptions are discarded.
- Topics come from feed section labels plus keyword rules. Countries and regions come from feed metadata and keyword detection. Google News editions are not force-tagged with their edition country.
- Duplicate URLs and duplicate headlines from the same publisher are merged. Matching headlines from different publishers are kept as separate coverage.
- Articles older than seven days are dropped. A 900-article cap protects page weight.
- Each feed is isolated: a failing feed is logged and skipped. The workflow fails before deployment if the edition falls below minimum article, source, healthy-feed or world-top thresholds.
- Requests are throttled per host, retried on transient failures, and identify the collector where a publisher expects bot traffic.

## Local development

Requires Node.js 22.12+ (Node 24 is used in CI). The repository includes a generated snapshot in `public/data`, so the site runs immediately.

```bash
npm install
npm run dev
```

Useful commands:

| Command                 | What it does                                                   |
| ----------------------- | -------------------------------------------------------------- |
| `npm run dev`           | Start the Vite dev server                                      |
| `npm run collect`       | Fetch all feeds, build the data files and validate the edition |
| `npm run validate:data` | Validate the files currently in `public/data`                  |
| `npm run build`         | Type-check and build the production site into `dist/`          |
| `npm run preview`       | Preview the production build locally                           |
| `npm run lint`          | Run oxlint                                                     |
| `npm run typecheck`     | Run the TypeScript project build                               |
| `npm test`              | Run unit and component tests with Vitest                       |
| `npm run test:e2e`      | Build and run Playwright browser tests                         |
| `npm run format`        | Format with Prettier                                           |

For browser tests, install Chromium once with `npx playwright install chromium` (the CI workflow installs it with system dependencies).

## Deployment

The live site is deployed at **[https://armand-vw.github.io/News-Engine/](https://armand-vw.github.io/News-Engine/)**.

1. Push the repository to GitHub.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main` (or run the **Deploy site** workflow manually). The included workflow builds with the correct project-site base path, uploads the artifact and deploys it.
4. Run **Update news edition** manually once to verify live collection. After that it runs at `:07` and `:37` past every hour.

Workflows:

- **CI** (`ci.yml`) — validates data, lints, type-checks, runs unit tests, builds, and runs Playwright on desktop and mobile viewports for pull requests.
- **Deploy site** (`deploy.yml`) — builds and deploys the checked-in edition on pushes to `main`.
- **Update news edition** (`update-news.yml`) — collects fresh data, validates it, builds and deploys every 30 minutes, or on manual dispatch.

GitHub Actions schedules can be delayed, especially at busy times. The UI shows the real assembly time rather than promising a precise refresh time. Public repositories can also have scheduled workflows disabled after 60 days without repository activity, so the update workflow makes a small daily snapshot push to a `news-data` branch as a heartbeat. That push should not trigger another workflow because it uses `GITHUB_TOKEN`.

## Customising

- **Add or replace a feed:** edit `FEEDS` and `SOURCES` in `scripts/sources.ts`. A feed entry sets the URL, default topics, optional locations, item cap and (rarely) the user-agent mode.
- **Change topics, countries or regions:** edit `shared/config.ts`. Country-to-region mapping and UI ordering live there. Keyword rules for classification live in `scripts/classify.ts`.
- **Change ranking:** `scoreArticle` and `selectWorldTop` in `scripts/pipeline.ts` control recency decay, source priority, topic weighting and source diversity in the world band.
- **Change validation floors:** adjust the constants at the top of `scripts/validate.ts`.
- **Use a custom domain or user site:** update `VITE_BASE_PATH` in the deploy workflows if the site is not served from `/<repository-name>/`.

## Project structure

```text
.github/workflows/       CI, Pages deploy and scheduled collection
public/data/             Generated edition files (validated, never hand-edited)
scripts/
  sources.ts             Feed and publisher registry
  collect.ts             Fetch, normalise and write the edition
  parse-feed.ts          RSS, Atom, RDF and Google News parsing
  classify.ts            Topic and location tagging
  pipeline.ts            Dedupe, scoring, world-top selection, output builders
  validate.ts            Schema and threshold validation
  text.ts                Cleaning, URL canonicalisation and hashing
shared/
  config.ts              Topics, countries and regions
  schema.ts              Shared Zod schemas and TypeScript types
src/
  components/            Header, world band, topic bar, feed, cards, search, footer
  lib/                   Data loading, URL state, search index and formatting
  App.tsx                Page orchestration
tests/
  fixtures/              RSS, Atom, RDF and Google News fixtures
  e2e/                   Playwright browser tests
```

## Notes and limitations

- Coverage is English-first. Adding other languages means adding local-language feeds and language-aware parsing; the schema does not need to change.
- Google News links point to Google News redirect URLs. Direct publisher feeds link straight to the publisher.
- Story ranking is transparent and deterministic: recency, publisher priority, hard-news weighting and source diversity. There is no personalisation, account, tracker or analytics script.
- The tagger uses deterministic keyword rules. It is intentionally simple and testable; occasional misclassification is possible.
- Headlines and excerpts belong to their publishers. News Engine links to every source and does not republish full articles.
