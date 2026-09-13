import { test, expect } from '@playwright/test'

for (const width of [1440, 390]) {
  test(`reference cards reveal on scroll and expertise appears in sequence at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/references')
    const lastCard = page.locator('.project-card').last()
    const expertise = page.locator('.reference-expertise ul')
    await expect(expertise).toHaveAttribute('data-reveal', 'pending')
    await expect(lastCard).toHaveAttribute('data-reveal', 'pending')
    await expect(lastCard).toHaveCSS('opacity', '0')
    await expect(lastCard).toHaveCSS('transition-property', 'none')
    await lastCard.scrollIntoViewIfNeeded()
    await expect(lastCard).toHaveAttribute('data-reveal', 'visible')
    await expect(lastCard).toHaveCSS('opacity', '1')
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(lastCard).toHaveAttribute('data-reveal', 'visible')

    await expertise.scrollIntoViewIfNeeded()
    await expect(expertise).toHaveAttribute('data-reveal', 'visible')
    const items = expertise.locator('li')
    expect(await items.evaluateAll(nodes => nodes.map(node => getComputedStyle(node).animationDelay)))
      .toEqual(['0s', '0.14s', '0.28s', '0.42s'])
    for (const item of await items.all()) await expect(item).toHaveCSS('opacity', '1')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await page.screenshot({ path: `artifacts/references-motion-${width}.png` })

    await page.getByRole('button', { name: 'Contract Advisory', exact: true }).click()
    await expect(page.locator('.project-card')).toHaveCount(1)
    await page.getByRole('button', { name: 'All', exact: true }).click()
    await expect(lastCard).toHaveAttribute('data-reveal', 'pending')
    await lastCard.scrollIntoViewIfNeeded()
    await expect(lastCard).toHaveCSS('opacity', '1')
  })
}

test('hover and keyboard focus reveal the original photo colours', async ({ page }) => {
  await page.goto('/references')
  const card = page.locator('.project-card').first()
  const image = card.locator('.project-image > img')
  const overlayOpacity = () => card.locator('.project-image').evaluate(node => getComputedStyle(node, '::after').opacity)
  await card.scrollIntoViewIfNeeded()
  await expect(image).toHaveCSS('filter', 'saturate(0.2) contrast(0.85)')
  await card.hover()
  await expect(image).toHaveCSS('filter', 'none')
  await expect.poll(overlayOpacity).toBe('0')
  await page.mouse.move(0, 0)
  await expect(image).toHaveCSS('filter', 'saturate(0.2) contrast(0.85)')
  await expect.poll(overlayOpacity).toBe('1')
  await card.focus()
  await expect(image).toHaveCSS('filter', 'none')
  await expect.poll(overlayOpacity).toBe('0')
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(card).toBeFocused()
})

test('offscreen keyboard targets are immediately visible on focus', async ({ page }) => {
  await page.goto('/references')
  const card = page.locator('.project-card').last()
  await expect(card).toHaveAttribute('data-reveal', 'pending')
  await card.focus()
  await expect(card).toHaveAttribute('data-reveal', 'visible')
  await expect(card).toHaveCSS('opacity', '1')
  await expect(card).toHaveCSS('animation-name', 'none')
  await page.locator('.project-card').first().focus()
  await expect(card).toHaveCSS('opacity', '1')
})

test('reduced motion keeps all content visible without reveal animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/references')
  for (const item of await page.locator('.project-card, .reference-expertise li').all()) {
    await expect(item).toHaveCSS('opacity', '1')
    await expect(item).toHaveCSS('animation-name', 'none')
  }
})

test('changing motion preferences reveals pending content immediately', async ({ page }) => {
  await page.goto('/references')
  const card = page.locator('.project-card').last()
  await expect(card).toHaveAttribute('data-reveal', 'pending')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(card).toHaveAttribute('data-reveal', 'visible')
  await expect(card).toHaveCSS('opacity', '1')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(card).toHaveAttribute('data-reveal', 'visible')
  await expect(card).toHaveCSS('opacity', '1')
})

test('missing scroll observer leaves references and expertise readable', async ({ page }) => {
  await page.addInitScript(() => { delete window.IntersectionObserver })
  await page.goto('/references')
  for (const item of await page.locator('.project-card, .reference-expertise li').all()) {
    await expect(item).toHaveCSS('opacity', '1')
  }
})
