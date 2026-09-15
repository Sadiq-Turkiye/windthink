import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const metrics = [
  ['Project portfolio', '2+ GW'],
  ['Development support', '600+ MW'],
  ['Solar EBOP design', '1,000 MW'],
  ['Wind-farm access roads', '72 KM'],
  ['Hardstands', '80+'],
  ['Technical due diligence', '592 MW'],
]

for (const width of [1920, 1440, 1024, 768, 761, 760, 580, 390, 320]) {
  test(`About experience metrics use an aligned readable grid at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about')
    await page.evaluate(() => document.fonts.ready)
    const section = page.getByRole('region', { name: 'Experience that moves projects forward' })
    const items = section.locator('.experience-metric')
    await expect(items).toHaveCount(6)
    for (const [index, [label, value]] of metrics.entries()) {
      await expect(items.nth(index).locator('dt')).toHaveText(label)
      await expect(items.nth(index).locator('dd')).toHaveText(value)
    }
    await expect(section).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await section.scrollIntoViewIfNeeded()
    const bounds = await items.evaluateAll(nodes => nodes.map(node => {
      const box = node.getBoundingClientRect()
      const value = node.querySelector('dd')
      const label = document.createRange()
      label.selectNodeContents(node.querySelector('dt'))
      const labelBounds = label.getBoundingClientRect()
      return {
        x: box.x, y: box.y, width: box.width, height: box.height,
        valueTop: node.querySelector('dd').getBoundingClientRect().top,
        labelTop: node.querySelector('dt').getBoundingClientRect().top,
        labelBottom: node.querySelector('dt').getBoundingClientRect().bottom,
        valueCenter: (value.firstElementChild.getBoundingClientRect().left + value.lastElementChild.getBoundingClientRect().right) / 2,
        labelCenter: labelBounds.left + labelBounds.width / 2,
        bottom: box.bottom,
      }
    }))
    const columns = width > 760 ? 3 : 2
    for (let row = 0; row < 6 / columns; row++) {
      const baseline = bounds[row * columns]
      for (let column = 0; column < columns; column++) {
        const box = bounds[row * columns + column]
        expect(box.width).toBeCloseTo(baseline.width, 1)
        expect(box.height).toBe(baseline.height)
        expect(box.y).toBe(baseline.y)
        expect(box.valueTop).toBe(baseline.valueTop)
        expect(box.labelTop).toBe(baseline.labelTop)
        expect(box.labelBottom).toBeLessThanOrEqual(box.bottom)
        expect(box.valueCenter).toBeCloseTo(box.x + box.width / 2, 1)
        expect(box.labelCenter).toBeCloseTo(box.x + box.width / 2, 1)
        if (column > 0) expect(box.x).toBeGreaterThan(bounds[row * columns + column - 1].x + box.width - 1)
      }
    }
    expect(await section.locator('h2, dt, dd').evaluateAll(nodes => nodes.every(node => node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1))).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    if ([1440, 390].includes(width)) await section.screenshot({ path: `artifacts/about-experience-${width}.png` })
  })
}

for (const width of [1440, 390]) {
  test(`experience metrics pass accessibility checks at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about')
    const results = await new AxeBuilder({ page }).include('.about-experience').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(results.violations).toEqual([])
  })
}
