import { test, expect } from '@playwright/test'

for (const width of [1440, 390]) {
  test(`overview pages stay accessible without duplicate menu entries at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/corporate')
    const nav = page.getByRole('navigation', { name: 'Main' })
    if (width < 1100) await page.getByRole('button', { name: 'Toggle menu' }).click()

    await expect(page.getByRole('link', { name: 'Corporate Overview', exact: true })).toHaveCount(0)
    await nav.getByRole('button', { name: 'Corporate menu' }).click()
    const corporateMenu = page.locator('#corporate-submenu')
    await expect(corporateMenu.getByRole('link')).toHaveText(['About Us', 'Partners', 'References'])
    await corporateMenu.getByRole('link').first().focus()
    await page.keyboard.press('Escape')
    await expect(corporateMenu).toBeHidden()
    await expect(nav.getByRole('button', { name: 'Corporate menu' })).toBeFocused()

    await nav.getByRole('button', { name: 'Services menu' }).click()
    await expect(page.locator('#services-submenu').getByRole('link')).toHaveCount(11)
    await expect(page.locator('#services-submenu').getByRole('link', { name: 'All services', exact: true })).toHaveCount(0)
    await page.screenshot({ path: `artifacts/navigation-${width}.png` })
    await nav.getByRole('link', { name: 'Services', exact: true }).click()
    await expect(page).toHaveURL(/\/services$/)
    if (width < 1100) await page.getByRole('button', { name: 'Toggle menu' }).click()
    await nav.getByRole('link', { name: 'CORPORATE', exact: true }).click()
    await expect(page).toHaveURL(/\/corporate$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Corporate')
  })
}
