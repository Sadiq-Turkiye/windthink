import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { PROJECT_COUNTRIES } from '../src/data/projectCountries.js'

test('About removes the requested copy, old sections and decorative objects', async ({ page }) => {
  await page.goto('/about')
  const main = page.locator('main')
  for (const text of [
    'Renewable energy \u00b7 Engineering \u00b7 A cleaner tomorrow',
    'Corporate / About Us', 'A clearer path to a cleaner tomorrow.',
    'Turning potential into real progress', 'Expertise in motion', 'Proven capability. Real impact.',
    'Multidisciplinary by design', 'Different disciplines. A stronger tomorrow.',
    'Wind Assessment', 'Resource analysis and energy yield assessment.',
    'Electrical Engineering', 'Grid connection, substations and infrastructure design.',
    'Civil & Geotechnical', 'Foundations, roads and geotechnical solutions.',
    'Project Management', 'From concept to ready-to-build.',
    'Due Diligence', 'Technical, commercial and environmental assessments.',
    'Financial Consultancy', 'Bankable solutions and investment support.',
    'International standards. Local presence.', 'Energy knows no borders.',
    'We deliver projects across Europe, the Middle East, Central Asia and Africa, combining international standards with local knowledge.',
    'Local insight', 'Global impact',
  ]) await expect(main.getByText(text, { exact: true })).toHaveCount(0)
  await expect(page.locator('.energy-objects, .page-scanners')).toHaveCount(0)
  await expect(main.locator('#disciplines, .international, .photo-label, .photo-rings')).toHaveCount(0)
  await expect(main.getByRole('heading', { name: 'Who we are' })).toBeVisible()
  await expect(main.locator('.timeline > div')).toHaveCount(5)
  await expect(main.locator('.stats > div')).toHaveCount(6)
  await expect(main.locator('.project-footprint')).toHaveCount(1)
})

for (const width of [1440, 1101, 1024, 390, 320]) {
  test(`About uses a consistent background and a readable hub logo at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('main.about-page')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    for (const section of await page.locator('.about-page > section').all()) {
      await expect(section).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    }
    await expect(page.locator('.about-page .experience')).toHaveCSS('border-radius', '0px')
    const map = page.locator('.project-footprint')
    const logo = map.getByRole('img', { name: 'WINDTHINK, Istanbul headquarters', exact: true })
    await expect(logo).toBeVisible()
    await expect(logo).toHaveCSS('width', width <= 1100 ? '72px' : '82px')
    await expect(logo).toHaveCSS('height', width <= 1100 ? '24px' : '28px')
    await expect(logo.locator('.logo-mark')).toHaveText('WINDTHINK')
    await expect(map.locator('[data-marker="TR"] circle')).toHaveCount(0)
    await expect(map.locator('.footprint-marker-dot')).toHaveCount(9)
    await map.scrollIntoViewIfNeeded()
    const layout = await map.evaluate(root => {
      const stage = root.querySelector('.footprint-map-stage').getBoundingClientRect()
      const logo = root.querySelector('.footprint-hub-logo').getBoundingClientRect()
      const wordmark = root.querySelector('.footprint-hub-logo .logo-mark').getBoundingClientRect()
      const hub = new DOMPoint(0, 0).matrixTransform(root.querySelector('[data-marker="TR"]').getScreenCTM())
      const markers = Array.from(root.querySelectorAll('.footprint-marker-ring'), node => {
        const box = node.getBoundingClientRect()
        return { left: box.left, right: box.right, top: box.top, bottom: box.bottom }
      })
      return {
        offsetX: logo.x - hub.x,
        offsetY: logo.y + logo.height * (innerWidth <= 1100 ? .3 : .5) - hub.y,
        inside: logo.left >= stage.left && logo.right <= stage.right && logo.top >= stage.top && logo.bottom <= stage.bottom,
        textFits: wordmark.left >= logo.left && wordmark.right <= logo.right && wordmark.top >= logo.top && wordmark.bottom <= logo.bottom,
        coversMarker: markers.some(box => logo.left < box.right && logo.right > box.left && logo.top < box.bottom && logo.bottom > box.top),
      }
    })
    expect(layout.offsetX).toBeCloseTo(10, 1)
    expect(layout.offsetY).toBeCloseTo(0, 1)
    expect(layout.inside).toBe(true)
    expect(layout.textFits).toBe(true)
    expect(layout.coversMarker).toBe(false)
    if ([1440, 390].includes(width)) await page.screenshot({ path: `artifacts/about-unified-${width}.png`, fullPage: true })
  })
}

test('the footer opens the replacement map instead of the removed disciplines section', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/services')
    await expect(page.locator('footer a[href="/about#disciplines"]')).toHaveCount(0)
    const link = page.locator('footer').getByRole('link', { name: 'Project footprint', exact: true })
    await link.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/about#project-footprint$/)
    await expect(page.locator('#project-footprint-title')).toBeInViewport()
  }
})

for (const width of [1920, 1440, 1101, 1100, 1024, 901, 900, 768, 580, 390, 320]) {
  test(`project map is readable and selectable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/about')
    await page.evaluate(() => document.fonts.ready)
    const map = page.locator('.project-footprint')
    await map.scrollIntoViewIfNeeded()
    await expect(map.locator('[data-country]')).toHaveCount(10)
    await expect(map.locator('[data-marker]')).toHaveCount(10)
    await expect(map.locator('[data-route]')).toHaveCount(9)
    expect(await map.locator('[data-route]').evaluateAll(paths => paths.every(path => path.getTotalLength() > 0))).toBe(true)
    for (const country of PROJECT_COUNTRIES) {
      if (width > 1100) {
        const label = map.getByRole('button', { name: country.name + (country.hub ? ' Istanbul' : ''), exact: true })
        await label.focus()
        await page.keyboard.press('Enter')
        await expect(label).toHaveAttribute('aria-pressed', 'true')
      } else {
        await map.getByLabel('Country', { exact: true }).selectOption(country.id)
      }
      await expect(map.locator('.is-selected-country')).toHaveAttribute('data-country', country.id)
      await expect(map.locator('.is-selected-marker')).toHaveAttribute('data-marker', country.id)
      await expect(map.locator('.is-selected-route')).toHaveCount(country.hub ? 0 : 1)
      if (!country.hub) await expect(map.locator('.is-selected-route')).toHaveAttribute('data-route', country.id)
    }
    const bounds = await map.locator('.footprint-map-stage').boundingBox()
    const visible = await map.locator('.footprint-label:visible').all()
    const labels = []
    for (const label of visible) {
      const box = await label.boundingBox()
      expect(box.x).toBeGreaterThanOrEqual(bounds.x)
      expect(box.x + box.width).toBeLessThanOrEqual(bounds.x + bounds.width)
      expect(box.y).toBeGreaterThanOrEqual(bounds.y)
      expect(box.y + box.height).toBeLessThanOrEqual(bounds.y + bounds.height)
      expect(await label.evaluate(node => node.scrollWidth <= node.clientWidth && node.scrollHeight <= node.clientHeight)).toBe(true)
      for (const other of labels) {
        const overlapX = Math.min(box.x + box.width, other.x + other.width) - Math.max(box.x, other.x)
        const overlapY = Math.min(box.y + box.height, other.y + other.height) - Math.max(box.y, other.y)
        expect(overlapX <= 0 || overlapY <= 0).toBe(true)
      }
      labels.push(box)
    }
    if (width > 1100) await map.getByRole('button', { name: 'T\u00fcrkiye Istanbul', exact: true }).click()
    else await map.getByLabel('Country', { exact: true }).selectOption('TR')
    await expect(map.locator('svg[role="img"]')).toHaveAccessibleName('WINDTHINK project countries connected to Istanbul, T\u00fcrkiye')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(errors).toEqual([])
    if ([1440, 1024, 390].includes(width)) {
      await map.screenshot({ path: `artifacts/about-project-map-${width}.png` })
      await page.screenshot({ path: `artifacts/about-clean-${width}.png`, fullPage: true })
    }
  })
}

for (const width of [1440, 390]) {
  test(`project map passes accessibility checks at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about')
    const results = await new AxeBuilder({ page }).include('.project-footprint').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(results.violations).toEqual([])
  })
}
