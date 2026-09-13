import { test, expect } from '@playwright/test'

test('email is required with accessible validation and focus', async ({ page }) => {
  await page.goto('/contact')
  await page.getByLabel('Full name *').fill('Test Engineer')
  await page.getByLabel('Project description *').fill('A renewable energy project enquiry.')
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
  test(`automatic contact map, dimensions and closing band at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const googleRequests = []
    page.on('request', request => { if (/google\.|gstatic\./.test(request.url())) googleRequests.push(request.url()) })
    await page.route('https://www.google.com/maps/embed**', route => route.fulfill({ contentType: 'text/html', body: '<p>Map test content</p>' }))
    await page.goto('/contact')
    await page.locator('.map').scrollIntoViewIfNeeded()
    await expect(page.locator('.live-map')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Load Google Maps' })).toHaveCount(0)
    await expect(page.locator('.energy-object')).toHaveCount(0)
    await expect(page.locator('.contact-closing')).toBeVisible()
    await page.locator('.contact-closing a').click()
    await expect(page.locator('#name')).toBeFocused()
    const frame = await page.locator('.live-map').boundingBox()
    const container = await page.locator('.map').boundingBox()
    expect(frame.width).toBeCloseTo(container.width, 0)
    expect(frame.height).toBeCloseTo(container.height, 0)
    expect(googleRequests.length).toBeGreaterThan(0)
  })
}
