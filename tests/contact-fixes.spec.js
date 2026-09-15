import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('the removed expertise tagline no longer appears on About or Contact', async ({ page }) => {
  for (const route of ['/about', '/contact']) {
    await page.goto(route)
    await expect(page.getByText('Same expertise. A brighter tomorrow.', { exact: false })).toHaveCount(0)
    await expect(page.getByText('SAME EXPERTISE. A BRIGHTER TOMORROW.', { exact: false })).toHaveCount(0)
  }
  await expect(page.locator('.contact .section-head .kicker')).toHaveCount(0)
  await expect(page.locator('.contact .section-head')).toHaveText('Start a conversation')
})

test('email is required with accessible validation and focus', async ({ page }) => {
  await page.goto('/contact')
  await page.getByLabel('Full name *').fill('Test Engineer')
  await page.getByLabel('Project description', { exact: true }).fill('A renewable energy project enquiry.')
  await page.locator('#consent').check()
  await page.getByRole('button', { name: 'SEND MESSAGE' }).click()
  const email = page.getByLabel('Email *', { exact: true })
  await expect(email).toHaveAttribute('required', '')
  await expect(email).toBeFocused()
  await expect(email).toHaveAttribute('aria-invalid', 'true')
  await expect(email).toHaveAccessibleDescription('Please enter your email address.')
  await email.fill('invalid')
  await page.getByRole('button', { name: 'SEND MESSAGE' }).click()
  await expect(email).toHaveAccessibleDescription('Please enter a valid email address.')
  await email.fill('name@company.com')
  await expect(email).toHaveAttribute('aria-invalid', 'false')
  await expect(page.getByRole('status')).toHaveCount(0)
})

for (const width of [1440, 390]) {
  test(`automatic contact map fills its container at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const googleRequests = []
    page.on('request', request => { if (/google\.|gstatic\./.test(request.url())) googleRequests.push(request.url()) })
    await page.route('https://www.google.com/maps/embed**', route => route.fulfill({ contentType: 'text/html', body: '<p>Map test content</p>' }))
    await page.goto('/contact')
    await page.locator('.map').scrollIntoViewIfNeeded()
    await expect(page.locator('.live-map')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Load Google Maps' })).toHaveCount(0)
    await expect(page.locator('.energy-object')).toHaveCount(0)
    await expect(page.locator('.contact-closing, .animated-cta')).toHaveCount(0)
    const frame = await page.locator('.live-map').boundingBox()
    const container = await page.locator('.map').boundingBox()
    expect(frame.width).toBeCloseTo(container.width, 0)
    expect(frame.height).toBeCloseTo(container.height, 0)
    expect(googleRequests.length).toBeGreaterThan(0)
  })
}

for (const width of [1680, 1440, 1024, 768, 390, 320]) {
  test(`contact actions are at the top and reach their destinations at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.route('https://www.google.com/maps/embed**', route => route.fulfill({ contentType: 'text/html', body: '<p>Map test content</p>' }))
    await page.goto('/contact')
    await expect(page.getByRole('heading', { name: 'Ready to grow?' })).toHaveCount(0)
    await expect(page.locator('.info-foot, .form-note, #send-note')).toHaveCount(0)
    for (const text of ['PEOPLE', 'TECHNOLOGY', 'A CLEANER TOMORROW', 'Opens a pre-filled draft in your email app.']) {
      await expect(page.getByText(text, { exact: true })).toHaveCount(0)
    }
    await expect(page.getByRole('button', { name: 'SEND MESSAGE' })).not.toHaveAttribute('aria-describedby')
    await expect(page.locator('.animated-cta')).toHaveCount(0)
    const actions = page.locator('.contact-hero-actions')
    const conversation = actions.getByRole('link', { name: 'Start a conversation' })
    const office = actions.getByRole('link', { name: 'Find our office' })
    await expect(actions.getByRole('link')).toHaveCount(2)
    await expect(conversation).toBeInViewport()
    await expect(office).toBeInViewport()
    const copyBox = await page.locator('.contact-hero .intro').boundingBox()
    const actionBox = await actions.boundingBox()
    expect(actionBox.y).toBeGreaterThan(copyBox.y + copyBox.height)
    for (const link of [conversation, office]) {
      const box = await link.boundingBox()
      expect(box.height).toBe(46)
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
    }
    expect(await actions.locator('a').evaluateAll(nodes => nodes.every(node => node.scrollWidth <= node.clientWidth + 1))).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: `artifacts/contact-top-actions-${width}.png` })
    await conversation.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/contact#contact$/)
    await expect(page.locator('#name')).toBeFocused()
    await expect(page.locator('#name')).toBeInViewport()
    await office.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/contact#office$/)
    await expect(page.locator('#office')).toBeFocused()
    await expect(page.locator('.live-map')).toBeInViewport()
  })
}

test('contact hero actions and form pass accessibility checks', async ({ page }) => {
  await page.goto('/contact')
  const results = await new AxeBuilder({ page }).include('.contact-hero').include('.enquiry-form').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
  expect(results.violations).toEqual([])
})
