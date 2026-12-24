import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { LEGAL_PAGES } from '../src/data/legal.js'

for (const page of LEGAL_PAGES) {
  test(`${page.title} renders with its sections and passes accessibility checks`, async ({ page: browser }) => {
    await browser.goto('/' + page.id)
    await expect(browser).toHaveTitle(`${page.title} | WINDTHINK`)
    await expect(browser.getByRole('heading', { level: 1, name: page.title })).toBeVisible()
    await expect(browser.getByText(/Last updated/)).toHaveCount(0)
    await expect(browser.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0)
    await expect(browser.locator('.legal-content > section')).toHaveCount(page.sections.length)
    const onPage = browser.getByRole('navigation', { name: 'On this page' })
    await expect(onPage.getByRole('link')).toHaveCount(page.sections.length)
    await expect(browser.getByRole('navigation', { name: 'Legal' }).first().getByRole('link', { name: page.title })).toHaveAttribute('aria-current', 'page')
    const results = await new AxeBuilder({ page: browser }).include('.legal-page').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(results.violations).toEqual([])
  })
}

test('the footer links to every legal page on every page', async ({ page }) => {
  for (const path of ['/', '/services', '/contact']) {
    await page.goto(path)
    const legal = page.locator('footer').getByRole('navigation', { name: 'Legal' })
    for (const item of LEGAL_PAGES) await expect(legal.getByRole('link', { name: item.title, exact: true })).toHaveAttribute('href', '/' + item.id)
  }
  await page.goto('/')
  await page.locator('footer').getByRole('link', { name: 'Cookie Policy', exact: true }).click()
  await expect(page).toHaveURL(/\/cookie-policy$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Cookie Policy' })).toBeVisible()
})

test('the contact form consent links to the Privacy Policy', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.locator('#contact .check').getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute('href', '/privacy-policy')
})

for (const width of [1440, 768, 390, 320]) {
  test(`legal pages fit the screen at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const item of LEGAL_PAGES) {
      await page.goto('/' + item.id)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  })
}
