import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('drawing controls work with a keyboard and retain their state through filtering', async ({ page }) => {
  await page.goto('/services')
  const blueprint = page.getByRole('button', { name: 'Blueprint', exact: true })
  await blueprint.focus()
  await page.keyboard.press('Space')
  await expect(blueprint).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.services-overview')).toHaveAttribute('data-object-mode', 'blueprint')
  const hero = page.locator('.service-object-hero')
  const equipment = hero.locator('.so-equipment-layer')
  const initial = await equipment.boundingBox()
  await page.getByRole('button', { name: 'Explore the layers' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Assemble model' })).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(async () => (await equipment.boundingBox()).y).toBeLessThan(initial.y - 10)
  await expect(hero.getByRole('img')).toHaveAccessibleName(/Exploded blueprint view/)
  await page.getByRole('button', { name: 'Engineering', exact: true }).click()
  await expect(page.locator('.service-card')).toHaveCount(3)
  await expect(page.locator('.services-overview')).toHaveAttribute('data-object-mode', 'blueprint')
  const refs = await page.locator('.services-overview').evaluate(root => {
    const ids = [...root.querySelectorAll('svg [id]')].map(node => node.id)
    const references = [...root.querySelectorAll('[fill]')].flatMap(node => [...node.getAttribute('fill').matchAll(/url\(#([^)]+)\)/g)].map(match => match[1]))
    return { unique: ids.length === new Set(ids).size, local: references.every(id => ids.includes(id)) }
  })
  expect(refs).toEqual({ unique: true, local: true })
  await page.getByRole('button', { name: 'Model', exact: true }).click()
  await page.getByRole('button', { name: 'Assemble model' }).click()
  await expect(hero.getByRole('img')).toHaveAccessibleName(/Assembled model view/)
})

test('motion can be paused, stops outside the viewport, and respects reduced motion', async ({ page }) => {
  await page.goto('/services')
  const root = page.locator('.services-overview')
  const hero = page.locator('.service-object-hero')
  const rotor = hero.locator('.so-rotor').first()
  await expect(hero).toHaveAttribute('data-object-visible', 'true')
  await expect(rotor).toHaveCSS('animation-play-state', 'running')
  await page.getByRole('button', { name: 'Pause object animations' }).click()
  await expect(root).toHaveAttribute('data-object-motion', 'paused')
  await expect(rotor).toHaveCSS('animation-play-state', 'paused')
  await rotor.evaluate(node => Promise.all(node.getAnimations().map(animation => animation.ready)))
  const transform = await rotor.evaluate(node => getComputedStyle(node).transform)
  await page.waitForTimeout(150)
  expect(await rotor.evaluate(node => getComputedStyle(node).transform)).toBe(transform)
  await page.getByRole('button', { name: 'Play object animations' }).click()
  await expect(root).toHaveAttribute('data-object-motion', 'running')
  await page.locator('#services-approach-heading').scrollIntoViewIfNeeded()
  await expect(hero).toHaveAttribute('data-object-visible', 'false')
  await expect(rotor).toHaveCSS('animation-play-state', 'paused')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(root).toHaveAttribute('data-object-motion', 'paused')
  for (const animated of await page.locator('.so-animated').all()) await expect(animated).toHaveCSS('animation-name', 'none')
  await page.getByRole('button', { name: 'Explore the layers' }).click()
  await expect(hero).toHaveAttribute('data-exploded', 'true')
  await expect(hero.locator('.so-equipment-layer')).toHaveCSS('transition-duration', '0s')
})

test('mouse response is local to the active object and resets when motion is paused', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/services')
  const hero = page.locator('.service-object-hero')
  await hero.hover({ position: { x: 70, y: 110 } })
  await expect.poll(() => hero.evaluate(node => parseFloat(node.style.getPropertyValue('--object-rotate-y')))).toBeLessThan(0)
  await expect(page.locator('.service-object-frame').first()).toHaveCSS('--object-rotate-y', '0deg')
  await page.getByRole('button', { name: 'Pause object animations' }).click()
  await expect(hero).toHaveCSS('--object-rotate-y', '0deg')
  await expect(hero.locator('.service-object')).toHaveCSS('transform', 'none')
})

test('touch controls work without pointer tilt', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  try {
    const page = await context.newPage()
    await page.goto((process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173') + '/services')
    await page.getByRole('button', { name: 'Blueprint', exact: true }).tap()
    await page.getByRole('button', { name: 'Explore the layers' }).tap()
    const hero = page.locator('.service-object-hero')
    await expect(hero).toHaveAttribute('data-exploded', 'true')
    await expect(hero).toHaveCSS('--object-rotate-y', '0deg')
    await page.getByRole('button', { name: 'Assemble model' }).tap()
    await expect(hero).toHaveAttribute('data-exploded', 'false')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  } finally { await context.close() }
})

for (const width of [1440, 390]) {
  test(`model and blueprint views pass accessibility scans at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/services')
    for (const mode of ['Model', 'Blueprint']) {
      await page.getByRole('button', { name: mode, exact: true }).click()
      const results = await new AxeBuilder({ page }).include('.services-overview').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
      expect(results.violations).toEqual([])
    }
  })
}

test('new objects are confined to the Services overview', async ({ page }) => {
  for (const route of ['/', '/services/wind-energy', '/contact', '/about']) {
    await page.goto(route)
    await expect(page.locator('.service-object, .service-object-toolbar')).toHaveCount(0)
    if (route === '/services/wind-energy') await expect(page.locator('.service-detail-hero .si')).toBeVisible()
  }
})
