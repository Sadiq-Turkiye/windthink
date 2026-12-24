import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

for (const width of [1440, 390]) {
  test(`model visuals pass accessibility scans at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/services')
    const results = await new AxeBuilder({ page }).include('.services-overview').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(results.violations).toEqual([])
  })
}

test('new objects are confined to the Services overview', async ({ page }) => {
  for (const route of ['/', '/services/wind-energy', '/contact', '/about']) {
    await page.goto(route)
    await expect(page.locator('.service-object, .service-object-toolbar')).toHaveCount(0)
    if (route === '/services/wind-energy') await expect(page.locator('.service-detail-hero .si')).toBeVisible()
  }
})
