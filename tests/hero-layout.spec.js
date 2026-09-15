import { test, expect } from '@playwright/test'

const routes = ['/contact', '/references', '/partners', '/about']

for (const width of [1920, 1680, 1440, 1439, 1280, 1150, 1101, 1100, 1024, 768, 580, 390, 320]) {
  test(`image-led introductions have a consistent layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const measurements = []
    for (const route of routes) {
      await page.goto(route)
      await page.evaluate(() => document.fonts.ready)
      const hero = page.locator('.hero-aligned')
      await expect(hero).toHaveCount(1)
      const image = hero.locator('.photo img')
      await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true)
      const layout = await hero.evaluate(node => {
        const rect = selector => {
          const box = node.querySelector(selector).getBoundingClientRect()
          return { x: box.x, y: box.y, width: box.width, height: box.height, right: box.right, bottom: box.bottom }
        }
        const textBottom = selector => {
          const range = document.createRange()
          range.selectNodeContents(node.querySelector(selector))
          return range.getBoundingClientRect().bottom
        }
        const headingRange = document.createRange()
        headingRange.selectNodeContents(node.querySelector('h1'))
        return {
          heading: rect('h1'), description: rect('.intro'), actions: rect('.page-hero-actions'), image: rect('.photo'),
          headingFont: getComputedStyle(node.querySelector('h1')).fontSize,
          descriptionFont: getComputedStyle(node.querySelector('.intro')).fontSize,
          headingTextBottom: textBottom('h1'), descriptionTextBottom: textBottom('.intro'),
          headingLines: new Set(Array.from(headingRange.getClientRects()).filter(rect => rect.width > 0).map(rect => Math.round(rect.top))).size,
        }
      })
      measurements.push(layout)
      expect(layout.heading.bottom).toBeLessThanOrEqual(layout.description.y)
      expect(layout.description.bottom).toBeLessThan(layout.actions.y)
      expect(layout.headingTextBottom).toBeLessThan(layout.description.y)
      expect(layout.descriptionTextBottom).toBeLessThan(layout.actions.y)
      if (width > 1100) {
        expect(layout.headingLines, `${route} heading uses two lines`).toBe(2)
        expect(layout.actions.bottom).toBeLessThanOrEqual(layout.image.bottom)
        expect(layout.actions.right).toBeLessThan(layout.image.x)
      } else {
        expect(layout.actions.bottom).toBeLessThan(layout.image.y)
      }
      expect(await hero.locator('h1, .intro, .hero-action').evaluateAll(nodes => nodes.every(node => node.scrollWidth <= node.clientWidth + 1))).toBe(true)
      expect(await hero.locator('.hero-action').evaluateAll(nodes => nodes.every(node => node.scrollHeight <= node.clientHeight + 1))).toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if ([1440, 1101, 390].includes(width)) await hero.screenshot({ path: `artifacts/aligned-hero-${route.slice(1)}-${width}.png` })
    }
    const baseline = measurements[0]
    for (const layout of measurements.slice(1)) {
      expect(layout.headingFont).toBe(baseline.headingFont)
      expect(layout.descriptionFont).toBe(baseline.descriptionFont)
      expect(layout.image.width).toBeCloseTo(baseline.image.width, 1)
      expect(layout.image.height).toBe(baseline.image.height)
      if (width > 1100) {
        for (const part of ['heading', 'description', 'actions', 'image']) {
          expect(layout[part].x, `${part} horizontal alignment`).toBeCloseTo(baseline[part].x, 1)
          expect(layout[part].y, `${part} vertical alignment`).toBeCloseTo(baseline[part].y, 1)
        }
      }
    }
  })
}

test('About uses the new two-line heading and preserves its hero links', async ({ page }) => {
  await page.goto('/about')
  const hero = page.locator('.hero-about')
  await expect(hero.locator('h1')).toHaveText('Energy expertiseOne connected team')
  await expect(hero.locator('h1 br')).toHaveCount(1)
  await expect(hero.getByRole('link', { name: 'Start a conversation' })).toHaveAttribute('href', '/contact#contact')
  await expect(hero.getByRole('link', { name: 'About our team' })).toHaveAttribute('href', '#who')
})
