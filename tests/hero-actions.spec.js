import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { SERVICE_PAGES, serviceEnquiryPath, servicePath } from '../src/data/servicePages.js'

const pages = [
  { path: '/', links: ['#home-services', '/contact#contact'] },
  { path: '/about', links: ['/contact#contact', '#who'] },
  { path: '/corporate', links: ['#explore-windthink', '/contact#contact'] },
  { path: '/services', links: ['#expertise', '/contact#contact'] },
  { path: '/partners', links: ['/contact#contact', '#partners'] },
  { path: '/references', links: ['/contact#contact', '#projects'] },
  { path: '/contact', links: ['#contact', '#office'] },
  ...SERVICE_PAGES.map(service => ({ path: servicePath(service), links: [serviceEnquiryPath(service), '#scope'], enquiryService: service.enquiryService })),
]

for (const entry of pages) {
  test(`${entry.path} uses equal top buttons without a closing banner`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(entry.path)
    await page.evaluate(() => document.fonts.ready)
    const actions = page.locator('.page-hero-actions')
    await expect(actions).toHaveCount(1)
    await expect(page.locator('.animated-cta, .home-next, .service-detail-cta')).toHaveCount(0)
    const buttons = actions.getByRole('link')
    await expect(buttons).toHaveCount(2)
    expect(await buttons.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))).toEqual(entry.links)

    for (const width of [1680, 1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 })
      await page.evaluate(() => window.scrollTo(0, 0))
      const first = await buttons.nth(0).boundingBox()
      const second = await buttons.nth(1).boundingBox()
      expect(first.width).toBeCloseTo(second.width, 1)
      expect(first.height).toBe(46)
      expect(second.height).toBe(46)
      if (width > 580) expect(first.width).toBe(200)
      for (const box of [first, second]) {
        expect(box.x).toBeGreaterThanOrEqual(0)
        expect(box.x + box.width).toBeLessThanOrEqual(width)
      }
      const overlapX = Math.min(first.x + first.width, second.x + second.width) - Math.max(first.x, second.x)
      const overlapY = Math.min(first.y + first.height, second.y + second.height) - Math.max(first.y, second.y)
      expect(overlapX <= 0 || overlapY <= 0).toBe(true)
      for (const icon of await actions.locator('svg').all()) {
        await expect(icon).toHaveCSS('width', '19px')
        await expect(icon).toHaveCSS('height', '19px')
        await expect(icon).toHaveClass(/lucide-arrow-right/)
      }
      expect(await buttons.locator('span').evaluateAll(nodes => nodes.every(node => node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1))).toBe(true)
      expect(await buttons.evaluateAll(nodes => nodes.every(node => {
        const button = node.getBoundingClientRect()
        const label = node.querySelector('span').getBoundingClientRect()
        const icon = node.querySelector('svg').getBoundingClientRect()
        return label.right <= icon.left && label.top >= button.top && label.bottom <= button.bottom
      }))).toBe(true)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      if (width === 1440 || width === 390) await page.screenshot({ path: `artifacts/top-actions-${entry.path.replaceAll('/', '-') || 'home'}-${width}.png` })
    }
  })

  test(`${entry.path} top buttons support keyboard navigation and preserve destinations`, async ({ page }) => {
    await page.route('https://www.google.com/maps/embed**', route => route.fulfill({ contentType: 'text/html', body: '<p>Map test content</p>' }))
    for (const [index, href] of entry.links.entries()) {
      await page.goto(entry.path)
      const destination = new URL(href, page.url()).href
      const button = page.locator('.page-hero-actions a').nth(index)
      await button.focus()
      await expect(button).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(page).toHaveURL(destination)
      if (href.startsWith('#')) {
        await expect(page.locator(href)).toBeInViewport()
        if (href === '#contact') await expect(page.locator('#name')).toBeFocused()
      } else {
        await expect(page.locator('#service')).toHaveValue(entry.enquiryService || '')
        await expect(page.locator('#contact')).toBeInViewport()
      }
    }
  })
}

test('shared top buttons pass accessibility checks on every page', async ({ page }) => {
  test.setTimeout(90000)
  for (const entry of pages) {
    await page.goto(entry.path)
    const results = await new AxeBuilder({ page }).include('.page-hero-actions').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(results.violations, entry.path).toEqual([])
  }
})
