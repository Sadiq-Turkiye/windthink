import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { HOME_CATEGORIES, HOME_PROJECTS, HOME_SERVICE_COUNT } from '../src/data/home.js'

for (const [width, height] of [[1920, 1080], [1440, 900], [1024, 900], [768, 900], [390, 844], [320, 667]]) {
  test(`rebuilt home layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const errors = []
    const missing = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('response', response => { if (response.url().includes('/assets/') && response.status() >= 400) missing.push(response.url()) })
    await page.goto('/')
    await expect(page).toHaveTitle('WINDTHINK | Renewable Energy Engineering')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Thinkforward.')
    await expect(page.getByRole('tab')).toHaveCount(HOME_CATEGORIES.length)
    await expect(page.locator('.home-service-explorer')).toBeVisible()
    await expect(page.locator('.home-section-heading').first()).toContainText(`${HOME_SERVICE_COUNT} services`)
    await expect(page.locator('.home-metrics')).toContainText('2+ GW')
    await expect(page.locator('.home-project')).toHaveCount(HOME_PROJECTS.length)
    await page.evaluate(() => document.fonts.ready)
    for (const image of await page.locator('.home-page img').all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true)
      await expect(image).toHaveAttribute('alt', /.+/)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await page.locator('.home-page h1, .home-page h2, .home-page h3, .home-page p, .home-page a').evaluateAll(nodes => nodes.filter(node => node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 1).map(node => node.textContent))).toEqual([])
    const heroText = await page.locator('.home-hero-copy').boundingBox()
    const heroArt = await page.locator('.home-hero-figure').boundingBox()
    expect(heroText.x + heroText.width <= heroArt.x + 1 || heroText.y + heroText.height <= heroArt.y + 1).toBe(true)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({ path: `artifacts/home-final-${width}.png`, fullPage: true })
    expect(errors).toEqual([])
    expect(missing).toEqual([])
  })
}

test('every service category presents its actual services and working links', async ({ page }) => {
  await page.goto('/')
  for (const category of HOME_CATEGORIES) {
    const tab = page.getByRole('tab', { name: category.name, exact: true })
    await tab.click()
    await expect(tab).toHaveAttribute('aria-selected', 'true')
    const panel = page.getByRole('tabpanel', { name: category.name, exact: true })
    await expect(page.getByRole('tabpanel')).toHaveCount(1)
    await expect(panel.getByRole('img')).toHaveAccessibleName(category.modelLabel)
    await expect(panel.getByRole('link')).toHaveCount(category.services.length)
    for (const service of category.services) {
      await expect(panel.getByRole('link', { name: service.name, exact: true })).toHaveAttribute('href', service.href)
    }
  }
  await page.getByRole('tab', { name: 'Reliability', exact: true }).click()
  await expect(page.getByRole('tabpanel')).toContainText('coming soon')
  await page.getByRole('tabpanel').getByRole('link').click()
  await expect(page.locator('h1')).toHaveText('Reliability Engineering')
  await page.goto('/')
  await page.getByRole('tabpanel').getByRole('link', { name: 'Solar Energy', exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Solar Energy')
})

test('selected project facts and links remain accurate', async ({ page }) => {
  for (const project of HOME_PROJECTS) {
    await page.goto('/')
    const link = page.locator('.home-project').filter({ has: page.getByRole('heading', { name: project.name, exact: true }) })
    await expect(link).toContainText(project.capacity)
    await expect(link).toContainText(project.country)
    await expect(link).toContainText(project.scope)
    await link.click()
    await expect(page).toHaveURL(new RegExp(project.href + '$'))
    await expect(page.getByRole('dialog')).toBeVisible()
  }
})

test('homepage navigation and calls to action reach their destinations', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Explore our expertise', exact: true }).click()
  await expect(page).toHaveURL(/#home-services$/)
  await expect(page.locator('#home-services-heading')).toBeInViewport()
  for (const [name, url] of [
    ['View all services', /\/services$/],
    ['Explore all projects', /\/references$/],
    ['Get to know WINDTHINK', /\/about$/],
    ["Let's talk", /\/contact#contact$/],
    ['Start a conversation', /\/contact#contact$/],
  ]) {
    await page.goto('/')
    await page.locator('.home-page').getByRole('link', { name, exact: true }).click()
    await expect(page).toHaveURL(url)
  }
  await page.locator('.site-header').getByRole('link', { name: 'WindThink home', exact: true }).click()
  await expect(page.locator('.home-page')).toBeVisible()
})

test('homepage accessibility across every service category', async ({ page }) => {
  test.setTimeout(60000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    for (const category of HOME_CATEGORIES) {
      await page.getByRole('tab', { name: category.name, exact: true }).click()
      const results = await new AxeBuilder({ page }).include('.home-page').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
      expect(results.violations).toEqual([])
    }
  }
})

test('production homepage content and metadata work without JavaScript', async ({ browser }) => {
  test.skip(process.env.PLAYWRIGHT_PRODUCTION !== '1', 'Requires the prerendered production build')
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto(process.env.PLAYWRIGHT_BASE_URL + '/')
    await expect(page).toHaveTitle('WINDTHINK | Renewable Energy Engineering')
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('.home-project')).toHaveCount(HOME_PROJECTS.length)
    await expect(page.getByRole('link', { name: 'View all services', exact: true })).toBeVisible()
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', (process.env.VITE_SITE_URL || 'https://zaidoalkhateeb.github.io') + '/')
    expect(JSON.parse(await page.locator('#home-schema').textContent())['@graph'][0]['@type']).toBe('WebSite')
  } finally { await context.close() }
})
