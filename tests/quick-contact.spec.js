import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { CONTACT } from '../src/data/site.js'
import { SERVICE_PAGES, servicePath } from '../src/data/servicePages.js'

const hints = [CONTACT.phone, CONTACT.whatsappHref ? CONTACT.whatsapp : 'WhatsApp unavailable', CONTACT.email, 'WINDTHINK on LinkedIn']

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
    for (const [index, hint] of hints.entries()) {
      const action = actions.nth(index)
      await action.hover()
      const tooltip = action.getByRole('tooltip')
      await expect(tooltip).toBeVisible()
      await expect(tooltip).toHaveText(hint)
      const box = await tooltip.boundingBox()
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.y + box.height).toBeLessThanOrEqual(900)
      if ([1440, 390].includes(width) && index === 0) await page.screenshot({ path: `artifacts/quick-contact-phone-${width}.png` })
    }
    await page.mouse.move(0, 0)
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
    await expect(action).toHaveAccessibleDescription(await action.locator('.quick-contact-tooltip').textContent())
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

for (const route of ['/', '/about', '/partners', '/references', '/contact', '/corporate', '/services', ...SERVICE_PAGES.map(servicePath)]) {
  test(`contact details appear on hover on ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(route)
    const rail = page.getByRole('navigation', { name: 'Quick contact' })
    const actions = rail.locator('.quick-contact-action')
    await expect(rail).toHaveCount(1)
    const initialBounds = await actions.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()))
    for (const [index, hint] of hints.entries()) {
      const action = actions.nth(index)
      await action.hover()
      await expect(action.getByRole('tooltip')).toHaveText(hint)
      await expect(action.getByRole('tooltip')).toBeVisible()
      await expect(action).toHaveAccessibleDescription(hint)
      await page.mouse.move(0, 0)
      await expect(action.getByRole('tooltip')).toBeHidden()
    }
    expect(await actions.evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().toJSON()))).toEqual(initialBounds)
  })
}

test('contact tooltip stays open under the pointer and Escape dismisses it', async ({ page }) => {
  await page.goto('/about')
  const phone = page.getByRole('link', { name: 'Call WINDTHINK', exact: true })
  const tooltip = phone.getByRole('tooltip')
  await phone.hover()
  await expect(tooltip).toBeVisible()
  const box = await tooltip.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 })
  await expect(tooltip).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(tooltip).toBeHidden()
  await phone.focus()
  await expect(tooltip).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(tooltip).toBeHidden()
})

test('contact details pass accessibility checks on desktop and mobile', async ({ page }) => {
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/contact')
    await page.getByRole('link', { name: 'Email WINDTHINK', exact: true }).hover()
    const result = await new AxeBuilder({ page }).include('.quick-contact').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(result.violations).toEqual([])
  }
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
