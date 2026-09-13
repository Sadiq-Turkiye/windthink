import { test, expect } from '@playwright/test'
import { CONTACT } from '../src/data/site.js'

for (const width of [1440, 1024, 768, 390, 320]) {
  test(`quick contact stays visible and fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/partners')
    const rail = page.getByRole('navigation', { name: 'Quick contact' })
    const actions = rail.locator('.quick-contact-action')
    await expect(actions).toHaveCount(4)
    const bounds = await actions.evaluateAll(nodes => nodes.map(node => {
      const { x, y, width, height, right, bottom } = node.getBoundingClientRect()
      return { x, y, width, height, right, bottom }
    }))
    for (const box of bounds) {
      expect(box.width).toBeGreaterThanOrEqual(44)
      expect(box.height).toBe(box.width)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.right).toBeLessThanOrEqual(width)
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.bottom).toBeLessThanOrEqual(900)
    }
    if (width > 850) {
      expect(bounds.every(box => box.x === bounds[0].x)).toBe(true)
      const hero = await page.locator('.hero-partners').boundingBox()
      expect(bounds[0].x).toBeGreaterThan(hero.x + hero.width)
    } else {
      expect(bounds.every(box => box.y === bounds[0].y)).toBe(true)
    }
    await expect(actions.first()).toHaveCSS('background-color', 'rgb(38, 37, 79)')
    await expect(actions.first()).toHaveCSS('color', 'rgb(255, 255, 255)')
    await expect(rail.getByRole('link', { name: 'Call WINDTHINK', exact: true })).toHaveAttribute('href', CONTACT.phoneHref)
    await expect(rail.getByRole('link', { name: 'Email WINDTHINK', exact: true })).toHaveAttribute('href', CONTACT.emailHref)
    if (CONTACT.whatsappHref) {
      await expect(rail.getByRole('link', { name: 'WhatsApp', exact: true })).toHaveAttribute('href', CONTACT.whatsappHref)
    } else {
      await expect(rail.getByRole('button', { name: 'WhatsApp unavailable' })).toHaveAttribute('aria-disabled', 'true')
    }
    const firstBox = await rail.boundingBox()
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    expect(await rail.boundingBox()).toEqual(firstBox)
    if (width <= 850) {
      const footerLink = await page.locator('.footer-bar a').boundingBox()
      expect(footerLink.y + footerLink.height).toBeLessThan(firstBox.y)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.evaluate(() => window.scrollTo(0, 0))
    if (width === 1440 || width === 390) {
      await page.screenshot({ path: `artifacts/quick-contact-${width}.png` })
    }
  })
}

test('quick contact labels are keyboard accessible and LinkedIn opens the supplied profile', async ({ page, context }) => {
  await page.goto('/contact')
  const rail = page.getByRole('navigation', { name: 'Quick contact' })
  await rail.getByRole('link', { name: 'Call WINDTHINK', exact: true }).focus()
  for (const action of await rail.locator('.quick-contact-action').all()) {
    await expect(action).toBeFocused()
    await expect(action.locator('.quick-contact-tooltip')).toBeVisible()
    await page.keyboard.press('Tab')
  }
  const linkedIn = rail.getByRole('link', { name: 'WINDTHINK LinkedIn profile' })
  await expect(linkedIn).toHaveAttribute('rel', 'noopener noreferrer')
  await context.route('https://www.linkedin.com/company/windthink/', route => route.fulfill({ contentType: 'text/html', body: '<p>LinkedIn profile test</p>' }))
  const popupPromise = page.waitForEvent('popup')
  await linkedIn.click()
  const popup = await popupPromise
  await expect(popup).toHaveURL('https://www.linkedin.com/company/windthink/')
  await popup.close()
})

test('quick contact does not compete with project dialogs', async ({ page }) => {
  await page.goto('/references')
  const rail = page.getByRole('navigation', { name: 'Quick contact' })
  await expect(rail).toBeVisible()
  await page.locator('.project-card').first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(rail).toBeHidden()
  await page.keyboard.press('Escape')
  await expect(rail).toBeVisible()
})
