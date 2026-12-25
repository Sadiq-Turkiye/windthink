import { test, expect } from '@playwright/test'
import { SERVICE_PAGES, servicePath, serviceEnquiryPath } from '../src/data/servicePages.js'

for (const width of [1440, 1024, 768, 390, 320]) {
  for (const service of SERVICE_PAGES) {
    test(`${service.id} detail layout at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const errors = []
      page.on('pageerror', error => errors.push(error.message))
      await page.goto(servicePath(service))
      await page.evaluate(() => document.fonts.ready)
      await expect(page.locator('h1')).toHaveText(service.name)
      await expect(page).toHaveTitle(service.name + ' | WINDTHINK')
      await expect(page.locator('.service-scope-card')).toHaveCount(3)
      await expect(page.locator('.service-scope-card li')).toHaveCount(service.scope.reduce((total, scope) => total + scope.points.length, 0))
      await expect(page.locator('#scope-heading')).toHaveText(service.scopeTitle || 'Three connected areas of expertise.')
      await expect(page.locator('.service-approach-steps > li')).toHaveCount(3)
      await expect(page.locator('#approach-heading')).toHaveText(service.approachTitle || 'Expertise through every project stage.')
      await expect(page.locator('.service-detail-cta')).toHaveCount(0)
      await expect(page.locator('.page-hero-actions .btn')).toHaveCount(2)
      const related = service.related || []
      await expect(page.locator('.service-related-link')).toHaveCount(related.length)
      for (const id of related) await expect(page.locator(`.service-related-link[href="/services/${id}"]`)).toHaveCount(1)
      const deliverables = service.feature.deliverables || []
      await expect(page.locator('.service-deliverables li')).toHaveCount(deliverables.length)
      await expect(page.locator('.service-feature-cta')).toHaveCount(deliverables.length ? 1 : 0)
      if (deliverables.length) await expect(page.locator('.service-feature-cta')).toHaveAttribute('href', serviceEnquiryPath(service))
      await expect(page.locator('.service-detail')).not.toContainText('coming soon')
      await expect(page.locator('.energy-objects, .page-scanners')).toHaveCount(0)
      await expect(page.locator('.services-menu-head > a')).toHaveAttribute('aria-current', 'page')
      await expect(page.locator('.service-detail .si')).toHaveCount(5 + related.length)
      for (const illustration of await page.locator('.service-detail .si').all()) {
        await expect(illustration).toHaveAccessibleName(/.+/)
        await expect(illustration).toHaveAttribute('viewBox', '0 0 320 180')
      }
      const frames = await page.locator('.service-scope-card .service-detail-image').evaluateAll(nodes => nodes.map(node => ({ width: node.clientWidth, height: node.clientHeight })))
      for (const frame of frames) {
        expect(Math.abs(frame.width - frames[0].width)).toBeLessThanOrEqual(1)
        expect(Math.abs(frame.height - frames[0].height)).toBeLessThanOrEqual(1)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
      const overflowingText = await page.locator('.service-detail h1, .service-detail h2, .service-detail h3, .service-detail a, .service-detail p').evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent))
      expect(overflowingText).toEqual([])
      expect(errors).toEqual([])
      await page.evaluate(() => window.scrollTo(0, 0))
      if ([1440, 390].includes(width)) await page.screenshot({ path: `artifacts/service-${service.id}-${width}.png`, fullPage: true })
    })
  }
}

for (const service of SERVICE_PAGES) {
  test(`${service.id} supports scope, refresh and enquiry`, async ({ page }) => {
    await page.route('https://www.google.com/maps/embed**', route => route.fulfill({ contentType: 'text/html', body: '<p>Map test content</p>' }))
    await page.goto(servicePath(service) + '/')
    await page.reload()
    await expect(page.locator('h1')).toHaveText(service.name)
    await page.getByRole('link', { name: 'Explore our scope' }).click()
    await expect(page.locator('#scope-heading')).toBeInViewport()
    const cta = page.locator('.page-hero-actions').getByRole('link', { name: 'Discuss your project' })
    await expect(cta).toHaveAttribute('href', serviceEnquiryPath(service))
    await cta.click()
    await expect(page.locator('#service')).toHaveValue(service.enquiryService)
    await expect(page.locator('#name')).toHaveValue('')
    await expect(page.locator('#message')).toHaveValue('')
  })
}

for (const width of [1440, 390]) {
  test(`services menu reaches every detail page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/services')
    if (width < 1101) await page.getByRole('button', { name: 'Toggle menu' }).click()
    const toggle = page.getByRole('button', { name: 'Services menu', exact: true })
    await toggle.click()
    for (const service of SERVICE_PAGES) {
      await expect(page.locator('#services-submenu').getByRole('link', { name: service.name, exact: true })).toHaveAttribute('href', servicePath(service))
    }
    await page.locator('#services-submenu a').first().focus()
    await page.keyboard.press('Escape')
    await expect(toggle).toBeFocused()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    await page.locator('#services-submenu').getByRole('link', { name: 'Building Physics', exact: true }).click()
    await expect(page).toHaveURL(/\/services\/building-physics$/)
    await expect(page.locator('h1')).toHaveText('Building Physics')
  })
}

test('unknown service has a route back to the overview', async ({ page }) => {
  await page.goto('/services/not-a-service')
  await expect(page.locator('h1')).toHaveText('Service not found')
  await page.locator('main').getByRole('link', { name: 'All services' }).click()
  await expect(page).toHaveURL(/\/services$/)
})
