import { test, expect } from '@playwright/test'
import { SERVICE_PAGES, servicePath } from '../src/data/servicePages.js'
import { readFile } from 'node:fs/promises'
import AxeBuilder from '@axe-core/playwright'
import { SERVICE_CATALOGUE } from '../src/data/services.js'

test('all service pages are prerendered with metadata and sitemap entries', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173'
    const sitemap = await readFile('dist/sitemap.xml', 'utf8')
    await page.goto(base + '/services')
    await expect(page.locator('h1')).toHaveText('Our services')
    await expect(page.locator('.service-card')).toHaveCount(SERVICE_CATALOGUE.length)
    await expect(page.locator('.service-approach .eyebrow, .animated-cta')).toHaveCount(0)
    await expect(page.locator('.page-hero-actions .btn')).toHaveCount(2)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/services$/)
    const catalogue = JSON.parse(await page.locator('#service-schema').textContent())['@graph'].find(item => item['@type'] === 'ItemList')
    expect(catalogue.numberOfItems).toBe(SERVICE_CATALOGUE.length)
    for (const service of SERVICE_CATALOGUE) await expect(page.locator('main').getByRole('link', { name: service.name, exact: true })).toHaveAttribute('href', service.href)
    for (const service of SERVICE_PAGES) {
      const response = await page.goto(base + servicePath(service))
      expect(response.status()).toBe(200)
      await expect(page.locator('h1')).toHaveText(service.name)
      await expect(page.locator('.service-scope-card')).toHaveCount(3)
      await expect(page.locator('.service-approach .eyebrow, .animated-cta')).toHaveCount(0)
      await expect(page.locator('.page-hero-actions .btn')).toHaveCount(2)
      await expect(page).toHaveTitle(service.name + ' | WINDTHINK')
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(servicePath(service) + '$'))
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', service.subtitle + ' ' + service.description)
      expect(JSON.parse(await page.locator('#service-schema').textContent())['@graph'][0].name).toBe(service.name)
      expect(sitemap).toContain(servicePath(service))
    }
  } finally { await context.close() }
})

test('new service content passes automated accessibility checks', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  try {
    const page = await context.newPage()
    const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173'
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(base + '/services')
      const results = await new AxeBuilder({ page }).include('.services-overview').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
      expect(results.violations).toEqual([])
    }
    for (const id of ['lenders-engineering', 'building-physics', 'wind-energy', 'solar-energy', 'electrical-engineering']) {
      await page.goto(base + '/services/' + id)
      await page.evaluate(() => document.fonts.ready)
      const results = await new AxeBuilder({ page }).include('.service-detail').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
      expect(results.violations).toEqual([])
    }
  } finally { await context.close() }
})
