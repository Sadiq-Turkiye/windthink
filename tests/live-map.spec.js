import { test, expect } from '@playwright/test'

test('Google map loads real geographic content', async ({ page }) => {
  await page.goto('/contact')
  await expect(page.getByRole('button', { name: 'Load Google Maps' })).toHaveCount(0)
  await page.locator('.live-map').scrollIntoViewIfNeeded()
  const map = page.frameLocator('.live-map')
  await expect(map.locator('img').first()).toBeVisible({ timeout: 25000 })
  await page.waitForTimeout(2500)
  await page.locator('.map').screenshot({ path: 'artifacts/live-map.png' })
})
