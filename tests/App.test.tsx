import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { feedFileSchema, metaSchema, searchFileSchema } from '../shared/schema.ts'
import App from '../src/App.tsx'

const meta = metaSchema.parse(JSON.parse(readFileSync(resolve('public/data/meta.json'), 'utf8')))
const feed = feedFileSchema.parse(JSON.parse(readFileSync(resolve('public/data/feed.json'), 'utf8')))
const search = searchFileSchema.parse(JSON.parse(readFileSync(resolve('public/data/search-index.json'), 'utf8')))
const lead = feed.articles.find((article) => article.id === meta.topWorldIds[0])!

function jsonResponse(data: unknown): Response {
  return {
    ok: true,
    status: 200,
    json: async () => data,
  } as Response
}

function stubDataFetch() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    if (url.includes('meta.json')) return jsonResponse(meta)
    if (url.includes('feed.json')) return jsonResponse(feed)
    if (url.includes('search-index.json')) return jsonResponse(search)
    throw new Error(`Unexpected request: ${url}`)
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

beforeEach(() => {
  window.history.replaceState(null, '', '/')
  stubDataFetch()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('News Engine app', () => {
  it('renders the world band and latest feed from the snapshot', async () => {
    render(<App />)

    expect(await screen.findByRole('heading', { level: 2, name: 'Latest worldwide' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Top of the world' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: new RegExp(`^${escapeRegex(lead.title)}`) }),
    ).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Filter stories by topic' })).toBeInTheDocument()
  })

  it('filters the feed by country while keeping the world band intact', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 2, name: 'Latest worldwide' })

    const [countrySelect] = screen.getAllByLabelText('Choose a country or region')
    fireEvent.change(countrySelect!, { target: { value: 'in' } })

    expect(await screen.findByRole('heading', { level: 2, name: 'Latest in India' })).toBeInTheDocument()
    expect(window.location.search).toContain('country=in')
    expect(screen.getByRole('heading', { name: 'Top of the world' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 3, name: new RegExp(`^${escapeRegex(lead.title)}`) }),
    ).toBeInTheDocument()
  })

  it('filters the feed by topic and updates the URL', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 2, name: 'Latest worldwide' })

    await userEvent.click(screen.getByRole('button', { name: 'War' }))

    expect(await screen.findByRole('heading', { level: 2, name: 'War worldwide' })).toBeInTheDocument()
    expect(window.location.search).toContain('topic=war')
    expect(screen.getByRole('button', { name: 'War' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('loads search results from the URL and supports refinements', async () => {
    window.history.replaceState(null, '', '/?q=war')
    render(<App />)

    expect(await screen.findByRole('heading', { level: 1, name: /Results for “war”/ })).toBeInTheDocument()
    expect(await screen.findByText(/\d+ stories? from \d+ sources? in this edition\./)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Filter results by topic'), { target: { value: 'politics' } })
    expect(window.location.search).toContain('q=war')
    expect(window.location.search).toContain('topic=politics')

    await userEvent.click(await screen.findByRole('button', { name: /Clear filters/i }))
    await waitFor(() => expect(window.location.search).not.toContain('topic=politics'))

    await userEvent.click(screen.getByRole('button', { name: /Back to the front page/i }))
    expect(await screen.findByRole('heading', { level: 2, name: 'Latest worldwide' })).toBeInTheDocument()
    expect(window.location.search).toBe('')
  })

  it('opens the search palette, suggests a full search and shows results', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findByRole('heading', { level: 2, name: 'Latest worldwide' })

    await user.click(screen.getAllByRole('button', { name: 'Search news' })[0]!)
    const input = await screen.findByPlaceholderText('Search events, topics, countries, sources…')
    await user.type(input, 'war')

    const searchAll = await screen.findByRole('option', { name: /Search all coverage/i })
    await waitFor(() => expect(searchAll).toHaveAttribute('aria-selected', 'true'))
    await user.click(searchAll)

    expect(await screen.findByRole('heading', { level: 1, name: /Results for “war”/ })).toBeInTheDocument()
    expect(window.location.search).toBe('?q=war')
  })

  it('shows a recoverable error when the edition cannot be loaded', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new Error('offline')
      }),
    )

    render(<App />)

    expect(await screen.findByRole('heading', { name: /The press didn’t arrive/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Try again/i })).toBeInTheDocument()
    consoleError.mockRestore()
  })
})
