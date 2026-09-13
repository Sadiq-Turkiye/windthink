import { test, expect } from '@playwright/test'

for (const width of [1440, 390]) {
  test(`partnership benefits lift independently on hover at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/partners')
    const items = page.locator('.why .benefits > div')
    await expect(items).toHaveCount(3)
    for (let index = 0; index < 3; index++) {
      const item = items.nth(index)
      await item.scrollIntoViewIfNeeded()
      const initialLayout = await items.evaluateAll(nodes => nodes.map(node => [node.offsetWidth, node.offsetHeight]))
      await item.hover()
      await expect(item).not.toHaveCSS('transform', 'none')
      await expect(item).not.toHaveCSS('box-shadow', 'none')
      for (let sibling = 0; sibling < 3; sibling++) {
        if (sibling !== index) await expect(items.nth(sibling)).toHaveCSS('transform', 'none')
      }
      expect(await items.evaluateAll(nodes => nodes.map(node => [node.offsetWidth, node.offsetHeight]))).toEqual(initialLayout)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      await expect.poll(() => item.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).m42)).toBeLessThan(-5)
      await page.screenshot({ path: `artifacts/partner-benefit-${width}-${index}.png` })
      await page.mouse.move(0, 0)
      await expect(item).toHaveCSS('transform', 'none')
      await expect(item).toHaveCSS('box-shadow', 'none')
    }
  })
}

test('partnership hover respects reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/partners')
  const item = page.locator('.why .benefits > div').first()
  await item.hover()
  await expect(item).toHaveCSS('transform', 'none')
  await expect(item).toHaveCSS('transition-duration', '0s')
  await expect(item).not.toHaveCSS('box-shadow', 'none')
})

test('touch devices retain the static benefits layout', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    await page.goto((process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173') + '/partners')
    const item = page.locator('.why .benefits > div').first()
    await item.tap()
    await expect(item).toHaveCSS('transform', 'none')
    await expect(item).toHaveCSS('box-shadow', 'none')
  } finally { await context.close() }
})
