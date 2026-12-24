import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { SERVICE_CATEGORIES, SERVICE_CATALOGUE } from '../src/data/services.js'

// The Services menu lists only categories that already have services.
const menuCategories = SERVICE_CATEGORIES.slice(1).filter(category => SERVICE_CATALOGUE.some(service => service.category === category.id))

const primaryLinks = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services' },
  { label: 'About Us', href: '/about' },
  { label: 'Partners', href: '/partners' },
  { label: 'References', href: '/references' },
  { label: 'Contact Us', href: '/contact' },
]

for (const width of [1920, 1440, 1101, 1024, 768, 390, 320]) {
  test(`six direct navigation links stay ordered and usable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/corporate')
    const nav = page.getByRole('navigation', { name: 'Main' })
    const openNavigation = async () => {
      if (width <= 1100) await page.getByRole('button', { name: 'Toggle menu' }).click()
    }
    await openNavigation()
    const links = nav.locator('.nav-list > li > a, .services-menu-head > a')
    await expect(links).toHaveText(primaryLinks.map(link => link.label))
    await expect(nav.getByRole('link', { name: 'Corporate', exact: true })).toHaveCount(0)
    await expect(nav.getByRole('button', { name: 'Corporate menu' })).toHaveCount(0)
    for (let index = 0; index < primaryLinks.length; index++) {
      const link = links.nth(index)
      await expect(link).toHaveAttribute('href', primaryLinks[index].href)
      await expect(link).toHaveCSS('text-transform', 'none')
      const box = await link.boundingBox()
      expect(box.height).toBeGreaterThanOrEqual(44)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      if (width > 1100 && index > 0) {
        const previous = await links.nth(index - 1).boundingBox()
        expect(box.x).toBeGreaterThan(previous.x + previous.width)
        expect(Math.abs(box.y - previous.y)).toBeLessThan(1)
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `artifacts/navbar-six-links-${width}.png` })
    await nav.getByRole('button', { name: 'Services menu' }).click()
    await expect(page.locator('#services-submenu').getByRole('link')).toHaveCount(SERVICE_CATALOGUE.length)
    await expect(page.locator('#services-submenu').getByRole('link', { name: 'All services', exact: true })).toHaveCount(0)
    await nav.getByRole('button', { name: 'Services menu' }).click()
    for (const destination of primaryLinks) {
      await nav.getByRole('link', { name: destination.label, exact: true }).click()
      expect(new URL(page.url()).pathname).toBe(destination.href)
      await openNavigation()
      await expect(nav.getByRole('link', { name: destination.label, exact: true })).toHaveAttribute('aria-current', 'page')
      await expect(nav.locator('.nav-list > li > a[aria-current="page"], .services-menu-head > a[aria-current="page"]')).toHaveCount(1)
    }
  })
}

for (const [width, height] of [[1920, 900], [1440, 900], [1101, 640], [1024, 768], [768, 900], [390, 844], [320, 640], [740, 390]]) {
  test(`grouped services menu stays usable at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    await page.goto('/services/wind-energy')
    if (width <= 1100) await page.getByRole('button', { name: 'Toggle menu', exact: true }).click()
    await page.getByRole('button', { name: 'Services menu', exact: true }).click()
    const menu = page.locator('#services-submenu')
    await expect(menu.getByRole('link')).toHaveCount(SERVICE_CATALOGUE.length)
    await expect(menu.locator('.services-menu-group-title')).toHaveText(menuCategories.map(category => category.label))
    for (const category of menuCategories) {
      await expect(menu.getByRole('list', { name: category.label, exact: true }).getByRole('link'))
        .toHaveText(SERVICE_CATALOGUE.filter(service => service.category === category.id).map(service => service.name))
    }
    const current = menu.locator('a[aria-current="page"]')
    await expect(current).toHaveText('Wind Energy')
    await expect(current).toHaveCSS('background-color', 'rgb(236, 239, 246)')
    expect(await current.evaluate(node => getComputedStyle(node, '::after').content)).toBe('none')
    for (const link of await menu.getByRole('link').all()) {
      await link.scrollIntoViewIfNeeded()
      await expect(link).toBeInViewport()
      expect(await link.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true)
      const box = await link.boundingBox()
      expect(box.height).toBeGreaterThanOrEqual(44)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await current.scrollIntoViewIfNeeded()
    await page.locator('.site-header .nav').evaluate(node => { node.scrollTop = 0 })
    await page.screenshot({ path: `artifacts/services-menu-${width}-${height}.png` })
  })
}

test('service selection uses a check and background without the inherited underline', async ({ page }) => {
  for (const service of SERVICE_CATALOGUE) {
    await page.goto(service.href)
    await page.getByRole('button', { name: 'Services menu', exact: true }).click()
    const selected = page.locator('#services-submenu a[aria-current="page"]')
    await expect(selected).toHaveCount(1)
    await expect(selected).toHaveAttribute('href', service.href)
    await expect(selected.locator('.lucide-check')).toHaveCount(1)
    expect(await selected.evaluate(node => getComputedStyle(node, '::after').display)).toBe('none')
  }
})

test('grouped services retain keyboard navigation, dismissal, and real destinations', async ({ page }) => {
  await page.goto('/services')
  const toggle = page.getByRole('button', { name: 'Services menu', exact: true })
  const menu = page.locator('#services-submenu')
  await toggle.focus()
  await page.keyboard.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Tab')
  await expect(menu.getByRole('link').first()).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(menu.getByRole('link').nth(1)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(toggle).toBeFocused()
  await expect(menu).toBeHidden()
  await toggle.click()
  await page.mouse.click(8, 150)
  await expect(menu).toBeHidden()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.click()
  await menu.getByRole('link', { name: 'Hydro Power', exact: true }).click()
  await expect(page).toHaveURL(/\/services\/hydro-power$/)
  await expect(page.locator('h1')).toHaveText('Hydro Power')
})

for (const width of [1440, 390]) {
  test(`services navigation accessibility at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/services/wind-energy')
    if (width <= 1100) await page.getByRole('button', { name: 'Toggle menu', exact: true }).click()
    await page.getByRole('button', { name: 'Services menu', exact: true }).click()
    const results = await new AxeBuilder({ page }).include('.site-header').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(results.violations).toEqual([])
  })
}
