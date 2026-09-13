import { test, expect } from '@playwright/test'

const profiles = [
  ['LinkedIn', 'https://www.linkedin.com/company/windthink/'],
  ['Instagram', 'https://www.instagram.com/wind_think/']
]

for (const width of [1440, 390]) {
  test(`social profiles link from every footer and the contact card at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.route('https://www.google.com/maps/embed**', route => route.fulfill({ contentType: 'text/html', body: '<p>Map test content</p>' }))

    for (const route of ['about', 'corporate', 'services', 'partners', 'references', 'contact']) {
      await page.goto('/' + route)
      const sections = [page.locator('.site-footer')]
      if (route === 'contact') sections.push(page.locator('.info-card'))

      for (const section of sections) {
        for (const [label, href] of profiles) {
          const link = section.getByRole('link', { name: `WINDTHINK on ${label}`, exact: true })
          await expect(link).toBeVisible()
          await expect(link).toHaveAttribute('href', href)
          await expect(link).toHaveAttribute('target', '_blank')
          await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
          await expect(link.locator('svg')).toHaveCount(1)
        }
        await expect(section.locator('.socials .is-inert')).toHaveCount(0)
      }
    }
  })
}
