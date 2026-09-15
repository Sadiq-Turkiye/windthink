import { test, expect } from '@playwright/test'

for (const width of [1440, 1024, 768, 390, 320]) {
  test(`partner illustration and text swap positions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    await page.goto('/partners')
    for (const label of ['Corporate / Partners', 'Shared expertise \u00b7 Stronger delivery', '01 / OUR APPROACH', 'From insight to impact', '03 / WHY PARTNERSHIP MATTERS']) {
      await expect(page.getByText(label, { exact: true })).toHaveCount(0)
    }
    await expect(page.locator('.hero-partners .hero-note')).toHaveCount(0)
    await expect(page.locator('.partner-section .group-head .eyebrow')).toHaveCount(0)
    await expect(page.locator('.lifecycle-motion-toggle')).toHaveCount(0)
    await page.evaluate(() => document.fonts.ready)
    const heroText = await page.locator('.hero-partners > div').first().boundingBox()
    const heroImage = await page.locator('.partners-hero-photo').boundingBox()
    const illustration = await page.locator('.partner-blueprint-art').boundingBox()
    await expect(page.locator('.partner-blueprint-art')).toHaveAttribute('viewBox', '30 0 620 270')
    const copy = await page.locator('.partner-intro-copy').boundingBox()
    await expect(page.locator('.partner-intro-copy h2')).toContainText('Specialist expertise.')
    if (width > 580) {
      expect(Math.abs(illustration.x - heroText.x)).toBeLessThan(2)
      if (width > 1100) expect(Math.abs(copy.x - heroImage.x)).toBeLessThan(2)
      else {
        expect(Math.abs(heroText.x - heroImage.x)).toBeLessThan(2)
        expect(heroImage.y).toBeGreaterThan(heroText.y + heroText.height)
      }
      expect(illustration.x + illustration.width).toBeLessThan(copy.x)
      expect(copy.y).toBeGreaterThan(heroImage.y + heroImage.height)
    } else {
      expect(copy.y).toBeGreaterThanOrEqual(illustration.y + illustration.height)
      expect(Math.abs(copy.x - illustration.x)).toBeLessThan(2)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const blades = page.locator('.partner-blueprint-art .partner-blades').first()
    const initialTransform = await blades.evaluate(node => getComputedStyle(node).transform)
    await expect.poll(() => blades.evaluate(node => getComputedStyle(node).transform)).not.toBe(initialTransform)
    if (width === 1440 || width === 390) {
      await page.screenshot({ path: `artifacts/partners-swapped-${width}.png`, fullPage: true })
    }
  })
}
