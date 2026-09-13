import { test, expect } from '@playwright/test'

test('references uses distinct project photos without floating decorations', async ({ page }) => {
  await page.goto('/references')
  await expect(page.locator('.hero-references > div > .eyebrow')).toHaveCount(0)
  await expect(page.locator('.energy-object')).toHaveCount(0)
  const images = page.locator('.project-image img')
  await expect(page.locator('.project-card .country')).toHaveCount(6)
  await expect(page.locator('.project-card .capacity')).toHaveCount(5)
  await expect(page.locator('.project-body .eyebrow')).toHaveCount(6)
  await expect(page.locator('.project-card').nth(1).locator('.capacity')).toHaveCount(0)
  await expect(images.first()).toHaveCSS('filter', 'saturate(0.2) contrast(0.85)')
  await expect(page.locator('.project-body h3')).toHaveCount(6)
  await expect(page.locator('.project-link')).toHaveCount(6)
  await expect(page.locator('.project-client-logo')).toHaveCount(6)
  await expect(page.locator('.project-card').nth(1).locator('.project-client-logo')).toHaveAttribute('src', '/assets/sab-logo.png')
  const sources = await images.evaluateAll(nodes => nodes.map(image => image.getAttribute('src')))
  expect(new Set(sources).size).toBe(6)
  expect(sources).not.toContain('/assets/wind-farm.jpg')
  expect(sources).not.toContain('/assets/wind-detail.jpg')
  for (let index = 0; index < sources.length; index++) {
    await page.locator('.project-card').nth(index).click()
    await expect(page.locator('dialog .project-detail-figure img')).toHaveAttribute('src', sources[index])
    await page.keyboard.press('Escape')
  }
})
