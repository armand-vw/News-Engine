import { expect, test, type Page } from '@playwright/test'

const searchButton = (page: Page) => page.getByRole('button', { name: 'Search news' }).filter({ visible: true })
const countrySelect = (page: Page) => page.getByLabel('Choose a country or region').filter({ visible: true }).first()

async function waitForEdition(page: Page) {
  await expect(page.getByRole('heading', { level: 2, name: 'Latest worldwide' })).toBeVisible()
}

test('front page shows the world desk and keeps it in view when a country is selected', async ({ page }) => {
  await page.goto('/')
  await waitForEdition(page)

  const topWorld = page.locator('section[aria-labelledby="top-world-heading"]')
  await expect(topWorld.getByRole('heading', { name: 'Top of the world' })).toBeVisible()
  const leadLink = topWorld.locator('h3 a').first()
  const leadHref = await leadLink.getAttribute('href')
  expect(leadHref).toBeTruthy()

  await countrySelect(page).selectOption('in')
  await expect(page.getByRole('heading', { level: 2, name: 'Latest in India' })).toBeVisible()
  await expect(page).toHaveURL(/country=in/)
  await expect(topWorld.locator('h3 a').first()).toHaveAttribute('href', leadHref!)
  await expect(page.getByText(/World headlines above stay in view/)).toBeVisible()

  await page.getByRole('button', { name: 'War', exact: true }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'War in India' })).toBeVisible()
  await expect(page).toHaveURL(/topic=war/)
  await expect(topWorld.getByRole('heading', { name: 'Top of the world' })).toBeVisible()

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test('search suggests a full search and supports refining results', async ({ page }) => {
  await page.goto('/')
  await waitForEdition(page)

  await expect(searchButton(page)).toBeVisible()
  await searchButton(page).click()

  const input = page.locator('[cmdk-input]')
  await expect(input).toBeFocused()
  await input.fill('war')
  await expect(page.locator('[cmdk-item][aria-selected="true"]')).toContainText('Search all coverage')
  await expect(page.locator('[cmdk-item]').filter({ hasText: 'War' }).first()).toBeVisible()

  await input.press('Enter')
  await expect(page.getByRole('heading', { level: 1, name: /Results for “war”/ })).toBeVisible()
  await expect(page).toHaveURL(/\?q=war/)
  await expect(page.getByText(/\d+ stories? from \d+ sources? in this edition\./)).toBeVisible()

  await page.getByLabel('Filter results by topic').selectOption('politics')
  await expect(page).toHaveURL(/topic=politics/)
  await page.getByRole('button', { name: /Clear filters/i }).click()
  await expect(page).not.toHaveURL(/topic=politics/)

  await page.getByRole('button', { name: /Back to the front page/i }).click()
  await expect(page.getByRole('heading', { level: 2, name: 'Latest worldwide' })).toBeVisible()
  await expect(page).not.toHaveURL(/q=war/)
})

test('keyboard shortcut opens and closes the search palette', async ({ page }) => {
  await page.goto('/')
  await waitForEdition(page)

  await page.keyboard.press('Control+k')
  await expect(page.locator('[cmdk-input]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('[cmdk-input]')).toHaveCount(0)
})
