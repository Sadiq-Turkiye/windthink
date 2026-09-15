import { test, expect } from '@playwright/test'
import { SERVICE_PAGES, servicePath } from '../src/data/servicePages.js'

const routes = ['/services', ...SERVICE_PAGES.map(servicePath)]

async function checkSteps(page, screenshotPrefix) {
  const band = page.locator('.service-approach')
  const steps = band.locator('.service-approach-steps > li')
  await expect(steps).toHaveCount(3)
  await band.scrollIntoViewIfNeeded()
  await page.mouse.move(0, 0)
  const initialLayout = await steps.evaluateAll(nodes => nodes.map(node => [node.offsetTop, node.offsetLeft, node.offsetWidth, node.offsetHeight]))

  for (let index = 0; index < 3; index++) {
    const step = steps.nth(index)
    const icon = step.locator('.service-approach-icon')
    const copy = step.locator(':scope > div')
    await step.hover()
    await expect.poll(() => copy.evaluate(node => new DOMMatrix(getComputedStyle(node).transform).m42)).toBeLessThan(-5.9)
    await expect(icon).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    await expect(icon).toHaveCSS('color', 'rgb(38, 37, 79)')
    await expect(icon).not.toHaveCSS('box-shadow', 'none')
    await expect(step).toHaveCSS('transform', 'none')
    for (let other = 0; other < 3; other++) {
      if (other !== index) {
        await expect(steps.nth(other).locator('.service-approach-icon')).toHaveCSS('transform', 'none')
        await expect(steps.nth(other).locator(':scope > div')).toHaveCSS('transform', 'none')
      }
    }
    expect(await steps.evaluateAll(nodes => nodes.map(node => [node.offsetTop, node.offsetLeft, node.offsetWidth, node.offsetHeight]))).toEqual(initialLayout)
    const iconBox = await icon.boundingBox()
    const copyBox = await copy.boundingBox()
    expect(iconBox.x + iconBox.width <= copyBox.x || iconBox.y + iconBox.height <= copyBox.y).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await band.locator('h2, h3, p').evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent))).toEqual([])
    if (screenshotPrefix) await band.screenshot({ path: `artifacts/${screenshotPrefix}-${index}.png` })
    await page.mouse.move(0, 0)
    await expect(icon).toHaveCSS('transform', 'none')
    await expect(copy).toHaveCSS('transform', 'none')
  }
}

for (const route of routes) {
  test(`approach steps pop independently on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(route)
    await checkSteps(page)
  })
}

for (const width of [1440, 768, 390]) {
  test(`approach hover stays framed at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/services/wind-energy')
    await checkSteps(page, `service-approach-hover-${width}`)
  })
}

test('reduced motion keeps the highlight without lifting the steps', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const route of ['/services', '/services/wind-energy']) {
    await page.goto(route)
    const step = page.locator('.service-approach-steps > li').first()
    await step.hover()
    await expect(step.locator('.service-approach-icon')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    for (const item of await step.locator(':scope > div, .service-approach-icon').all()) {
      await expect(item).toHaveCSS('transform', 'none')
      await expect(item).toHaveCSS('transition-duration', '0s')
    }
  }
})

test('touch devices keep the approach steps static', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    for (const route of ['/services', '/services/wind-energy']) {
      await page.goto((process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173') + route)
      const step = page.locator('.service-approach-steps > li').first()
      await step.tap()
      for (const item of await step.locator(':scope > div, .service-approach-icon').all()) await expect(item).toHaveCSS('transform', 'none')
      await expect(step.locator('.service-approach-icon')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    }
  } finally { await context.close() }
})
