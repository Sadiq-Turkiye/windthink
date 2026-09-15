import { test, expect } from '@playwright/test'

for (const width of [1440, 1024, 768, 581, 390, 320]) {
  test(`Who we are paragraphs are larger and readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about')
    await page.evaluate(() => document.fonts.ready)
    const section = page.locator('#who')
    const paragraphs = section.locator('p')
    await expect(paragraphs).toHaveCount(2)
    for (const paragraph of await paragraphs.all()) {
      await expect(paragraph).toHaveCSS('font-size', '17px')
      await expect(paragraph).toHaveCSS('line-height', '27.2px')
      expect(await paragraph.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true)
    }
    const first = await paragraphs.first().boundingBox()
    const second = await paragraphs.last().boundingBox()
    const bounds = await section.boundingBox()
    const timeline = await page.locator('#approach').boundingBox()
    expect(first.y + first.height).toBeLessThan(second.y)
    expect(second.y + second.height).toBeLessThanOrEqual(bounds.y + bounds.height)
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(timeline.y)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if ([1440, 390].includes(width)) await section.screenshot({ path: `artifacts/about-who-${width}.png` })
  })
}
