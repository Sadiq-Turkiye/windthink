import { test, expect } from '@playwright/test'

const animatedItems = '.original-partner, .partner-lifecycle .lifecycle-steps > div'

for (const width of [1440, 768, 390]) {
  test(`partners and lifecycle reveal while scrolling at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/partners')
    const cards = page.locator('.original-partner')
    const steps = page.locator('.partner-lifecycle .lifecycle-steps > div')
    for (const item of await page.locator(animatedItems).all()) {
      await expect(item).toHaveAttribute('data-reveal', 'pending')
      await expect(item).toHaveCSS('opacity', '0')
    }
    const grid = page.locator('.original-partners')
    const originalHeight = (await grid.boundingBox()).height
    await grid.evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }))
    for (const card of await cards.all()) {
      await card.scrollIntoViewIfNeeded()
      await expect(card).toHaveAttribute('data-reveal', 'visible')
      await expect(card).toHaveCSS('opacity', '1')
    }
    expect((await grid.boundingBox()).height).toBe(originalHeight)
    if (width === 1440) {
      expect(await cards.evaluateAll(nodes => nodes.map(node => node.style.getPropertyValue('--reveal-delay'))))
        .toEqual(['0ms', '160ms', '320ms'])
    }
    await page.locator('.partner-lifecycle').evaluate(node => node.scrollIntoView({ block: 'start', behavior: 'instant' }))
    for (const step of await steps.all()) {
      await expect(step).toHaveAttribute('data-reveal', 'visible')
      await expect(step).toHaveCSS('opacity', '1')
    }
    if (width === 1440) {
      expect(await steps.evaluateAll(nodes => nodes.map(node => node.style.getPropertyValue('--reveal-delay'))))
        .toEqual(['0ms', '160ms', '320ms', '480ms'])
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    for (const item of await page.locator(animatedItems).all()) await expect(item).toHaveCSS('opacity', '1')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `artifacts/partners-reveal-${width}.png`, fullPage: true })
  })
}

test('keyboard focus reveals a pending partner immediately', async ({ page }) => {
  await page.goto('/partners')
  const card = page.locator('.original-partner').last()
  await expect(card).toHaveAttribute('data-reveal', 'pending')
  await card.focus()
  await expect(card).toHaveAttribute('data-reveal', 'visible')
  await expect(card).toHaveCSS('opacity', '1')
  await expect(card).toHaveCSS('transition-property', 'none')
  await expect(card).toHaveAttribute('href', 'https://sarajinzenjering.ba/')
  await page.locator('.original-partner').first().focus()
  await expect(card).toHaveCSS('opacity', '1')
})

test('reduced motion and missing observer keep all partner content readable', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/partners')
  for (const item of await page.locator(animatedItems).all()) {
    await expect(item).toHaveCSS('opacity', '1')
    await expect(item).toHaveCSS('transition-property', 'none')
  }
  await page.addInitScript(() => { delete window.IntersectionObserver })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.reload()
  for (const item of await page.locator(animatedItems).all()) await expect(item).toHaveCSS('opacity', '1')
})

test('enabling reduced motion reveals pending partner content', async ({ page }) => {
  await page.goto('/partners')
  const card = page.locator('.original-partner').last()
  await expect(card).toHaveAttribute('data-reveal', 'pending')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(card).toHaveAttribute('data-reveal', 'visible')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const item of await page.locator(animatedItems).all()) await expect(item).toHaveCSS('opacity', '1')
})
