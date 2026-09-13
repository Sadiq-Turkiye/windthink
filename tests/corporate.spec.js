import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { CORPORATE_DESTINATIONS, CORPORATE_STATS } from '../src/data/corporate.js'

for (const width of [1440, 1024, 768, 390, 320]) {
  test(`corporate overview at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/corporate')
    await expect(page).toHaveTitle('Corporate | WINDTHINK')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Corporate')
    for (const stat of CORPORATE_STATS) {
      await expect(page.locator('.corporate-stats')).toContainText(stat.value)
      await expect(page.locator('.corporate-stats')).toContainText(stat.label)
    }
    await expect(page.locator('.corporate-stats dl > div')).toHaveCount(4)
    await expect(page.locator('.corporate-approach .service-approach-steps > li')).toHaveCount(3)
    await expect(page.locator('.corporate-presence, .energy-object')).toHaveCount(0)
    await expect(page.locator('.corporate-link-card')).toHaveCount(3)
    expect(await page.locator('.corporate-link-card h3').allTextContents()).toEqual(['About Us', 'References', 'Partners'])
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('.corporate-hero-image img')).toHaveAttribute('fetchpriority', 'high')
    for (const image of await page.locator('.corporate-page img').all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true)
      await expect(image).toHaveAttribute('alt', /.+/)
      await expect(image).toHaveAttribute('srcset', /640w, .*1280w/)
    }
    const frames = await page.locator('.corporate-link-card .corporate-image').evaluateAll(nodes => nodes.map(node => ({ width: node.clientWidth, height: node.clientHeight })))
    for (const frame of frames) {
      expect(Math.abs(frame.width - frames[0].width)).toBeLessThanOrEqual(1)
      expect(Math.abs(frame.height - frames[0].height)).toBeLessThanOrEqual(1)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await page.locator('.corporate-page h1, .corporate-page h2, .corporate-page h3, .corporate-page p, .corporate-page a, .corporate-page dt, .corporate-page dd').evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent))).toEqual([])
    expect(errors).toEqual([])
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({ path: `artifacts/corporate-${width}.png`, fullPage: true })
    await page.locator('.corporate-link-card[href="/references"]').click()
    await expect(page.locator('.reference-stats')).toHaveCount(0)
    if (width < 1100) await page.getByRole('button', { name: 'Toggle menu' }).click()
    await page.getByRole('navigation').getByRole('link', { name: 'CORPORATE', exact: true }).click()
    await expect(page).toHaveURL(/corporate$/)
  })
}

test('corporate destination cards, exploration and enquiry links work', async ({ page }) => {
  for (const item of CORPORATE_DESTINATIONS) {
    await page.goto('/corporate/')
    await page.reload()
    await page.getByRole('link', { name: 'Explore WINDTHINK', exact: true }).click()
    await expect(page.locator('#corporate-directory-heading')).toBeInViewport()
    await page.locator('.corporate-link-grid').getByRole('link', { name: item.title, exact: true }).click()
    await expect(page).toHaveURL(new RegExp(item.href + '$'))
    await expect(page.locator('h1')).toBeVisible()
  }
  await page.goto('/corporate')
  await page.locator('.corporate-company').getByRole('link', { name: 'Explore our services' }).click()
  await expect(page).toHaveURL(/\/services$/)
  await expect(page.locator('.service-card')).toHaveCount(11)
  for (const selector of ['.corporate-hero', '.corporate-page .service-detail-cta']) {
    await page.goto('/corporate')
    await page.locator(selector).getByRole('link', { name: 'Discuss your project' }).click()
    await expect(page).toHaveURL(/\/contact#contact$/)
    await expect(page.locator('#service')).toHaveValue('')
  }
})

test('corporate cards are keyboard accessible and respect reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/corporate')
  const card = page.locator('.corporate-link-card').first()
  await card.focus()
  await expect(card).toBeFocused()
  await expect(card.locator('img')).toHaveCSS('transition-duration', '0s')
  await expect(card.locator('img')).toHaveCSS('transform', 'none')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/about$/)
})

test('corporate content passes automated accessibility checks', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/corporate')
    await page.evaluate(() => document.fonts.ready)
    const results = await new AxeBuilder({ page }).include('.corporate-page').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(results.violations).toEqual([])
  }
})

test('corporate production content and metadata work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    const response = await page.goto((process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173') + '/corporate')
    expect(response.status()).toBe(200)
    await expect(page.locator('h1')).toHaveText('Corporate')
    await expect(page).toHaveTitle('Corporate | WINDTHINK')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/corporate$/)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Discover WINDTHINK/)
    await expect(page.locator('.corporate-link-card')).toHaveCount(3)
    await expect(page.locator('.corporate-stats dd')).toHaveText(CORPORATE_STATS.map(stat => stat.value))
    const schema = JSON.parse(await page.locator('#corporate-schema').textContent())
    expect(schema['@graph'].find(item => item['@type'] === 'ItemList').itemListElement.map(item => item.name)).toEqual(['About Us', 'References', 'Partners'])
  } finally { await context.close() }
})
