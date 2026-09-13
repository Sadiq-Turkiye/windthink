import { test, expect } from '@playwright/test'

for (const route of ['partners', 'contact', 'references']) {
for (const width of [1440, 1024, 768, 390, 320]) {
  test(`${route} closing artwork moves without overlapping content at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/' + route)
    if (route === 'partners') await expect(page.locator('.partner-section .group-head .eyebrow')).toHaveCount(0)
    const band = page.locator('.animated-cta')
    if (route === 'contact') await expect(band.locator('h2')).toHaveText('Ready to grow?')
    if (route === 'references') await expect(band.locator('h2')).toContainText('create the next reference.')
    await band.scrollIntoViewIfNeeded()
    const art = band.locator('.cta-energy-art')
    await expect(art).toHaveAttribute('aria-hidden', 'true')
    await expect(art.locator('.partner-blades')).toHaveCount(2)
    for (const selector of ['.partner-blades', '.cta-energy-radar', '.cta-energy-sun']) {
      const object = art.locator(selector).first()
      const before = await object.evaluate(node => getComputedStyle(node).transform)
      await expect.poll(() => object.evaluate(node => getComputedStyle(node).transform)).not.toBe(before)
    }
    await expect(art.locator('.cta-energy-flow')).toHaveCSS('animation-name', 'partner-flow')
    const artBox = await art.boundingBox()
    for (const object of await art.locator('.partner-blades path, .cta-energy-radar, .cta-energy-sun').all()) {
      const box = await object.boundingBox()
      expect(box.x).toBeGreaterThanOrEqual(artBox.x - 1)
      expect(box.y).toBeGreaterThanOrEqual(artBox.y - 1)
      expect(box.x + box.width).toBeLessThanOrEqual(artBox.x + artBox.width + 1)
      expect(box.y + box.height).toBeLessThanOrEqual(artBox.y + artBox.height + 1)
    }
    for (const selector of ['.cta-copy', '.btn']) {
      const box = await band.locator(selector).boundingBox()
      const intersectionWidth = Math.min(box.x + box.width, artBox.x + artBox.width) - Math.max(box.x, artBox.x)
      const intersectionHeight = Math.min(box.y + box.height, artBox.y + artBox.height) - Math.max(box.y, artBox.y)
      expect(intersectionWidth <= 0 || intersectionHeight <= 0).toBe(true)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await band.locator('h2, p, .btn').evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent))).toEqual([])
    await page.screenshot({ path: `artifacts/${route}-cta-${width}.png` })
    await band.locator('.btn').click()
    await expect(page).toHaveURL(/\/contact#contact$/)
    if (route === 'contact') await expect(page.locator('#name')).toBeFocused()
  })
}
}

test('closing artwork stops when reduced motion is enabled', async ({ page }) => {
  for (const route of ['partners', 'contact', 'references']) {
    await page.goto('/' + route)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const objects = page.locator('.cta-energy-art .partner-blades, .cta-energy-radar, .cta-energy-sun, .cta-energy-flow')
    await expect(objects).toHaveCount(5)
    for (const object of await objects.all()) await expect(object).toHaveCSS('animation-name', 'none')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    for (const object of await objects.all()) await expect(object).not.toHaveCSS('animation-name', 'none')
  }
})

test('new closing artwork is scoped to the requested pages', async ({ page }) => {
  for (const route of ['/', '/about', '/corporate', '/services']) {
    await page.goto(route)
    await expect(page.locator('.cta-energy-art')).toHaveCount(0)
  }
})
