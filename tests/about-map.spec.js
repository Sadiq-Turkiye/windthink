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
  // The stats moved to the Home page ("Experience that moves projects forward").
  await expect(main.locator('.stats > div')).toHaveCount(0)
  await expect(main.locator('.project-footprint')).toHaveCount(1)
})

for (const width of [1440, 1101, 1024, 390, 320]) {
  test(`About uses a consistent white background at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about')
    await expect(page.locator('main.about-page')).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    for (const section of await page.locator('.about-page > section').all()) {
      await expect(section).toHaveCSS('background-color', 'rgb(255, 255, 255)')
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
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
    const list = map.locator('.footprint-list')
    const count = PROJECT_COUNTRIES.length
    await expect(list.locator('.footprint-badge')).toHaveText(String(count))
    await expect(list.getByRole('button')).toHaveCount(count)
    await expect(map.locator('path.is-active')).toHaveCount(count)
    await expect(map.locator('.footprint-tags text')).toHaveCount(count)
    await expect(map.locator('svg[role="img"]')).toHaveAccessibleName(/^Countries where WINDTHINK has been active/)
    for (const country of PROJECT_COUNTRIES) await expect(map.locator('svg[role="img"]')).toHaveAccessibleName(new RegExp(country.name))
    const bar = map.locator('.footprint-bar-text strong')
    await expect(bar).toHaveText('An international presence')

    // Every country can be selected from the list with the keyboard.
    for (const country of PROJECT_COUNTRIES) {
      const button = list.getByRole('button', { name: new RegExp(`^\\d{2}\\s?${country.name}$`) })
      await button.focus()
      await page.keyboard.press('Enter')
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect(map.locator('path.is-selected')).toHaveAttribute('data-country', country.id)
      await expect(bar).toHaveText(country.name)
    }
    // Pressing the selected country again, or "All countries", returns to the overview.
    await map.getByRole('button', { name: 'All countries' }).click()
    await expect(map.locator('path.is-selected')).toHaveCount(0)
    await expect(bar).toHaveText('An international presence')

    // Selecting a country on the map itself works too.
    await map.locator('path[data-country="TR"]').click({ force: true })
    await expect(bar).toHaveText('T\u00fcrkiye')
    await expect(map.locator('.footprint-bar-text span')).toHaveText('Headquarters in Istanbul')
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
