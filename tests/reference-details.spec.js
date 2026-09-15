import { test, expect } from '@playwright/test'
import { PROJECTS } from '../src/data/projects.js'

for (const width of [1440, 390]) {
  test(`full project descriptions at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/references')
    let index = 0
    for (const detail of PROJECTS) {
      await page.locator('.project-card').nth(index).click()
      const dialog = page.getByRole('dialog')
      await expect(dialog).toBeVisible()
      await expect(dialog.locator('.project-detail-figure figcaption')).toHaveCount(0)
      await expect(dialog.locator('.project-detail-figure img')).toHaveAttribute('alt', detail.image.alt)
      await expect(dialog).toHaveAccessibleName(detail.title)
      await expect(dialog.locator('.reference-client')).toHaveText(detail.client)
      if (detail.logo) {
        const logo = dialog.locator('.reference-client-logo img')
        await expect(logo).toHaveAttribute('src', detail.logo)
        await expect(logo).toHaveAttribute('alt', detail.logoAlt)
        await expect(logo).toBeVisible()
        await expect.poll(() => logo.evaluate(image => image.complete && image.naturalWidth > 0)).toBe(true)
        await page.screenshot({ path: `artifacts/reference-logo-${index}-${width}.png` })
      }
      await expect(dialog.locator('dl')).toContainText(detail.country)
      if (detail.capacity) await expect(dialog.locator('dl')).toContainText(detail.capacity)
      if (detail.summary) await expect(dialog).toContainText(detail.summary)
      for (const section of detail.sections) {
        await expect(dialog.getByRole('heading', { name: section.title, exact: true })).toBeVisible()
        for (const item of section.items ?? []) await expect(dialog).toContainText(item)
        for (const paragraph of section.paragraphs ?? []) await expect(dialog).toContainText(paragraph)
        if (section.text) await expect(dialog).toContainText(section.text)
      }
      expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
      await dialog.getByRole('link', { name: 'Discuss a similar project' }).scrollIntoViewIfNeeded()
      await expect(dialog.getByRole('link', { name: 'Discuss a similar project' })).toBeVisible()
      if (index === 4) await page.screenshot({ path: `artifacts/reference-description-${width}.png` })
      await page.keyboard.press('Escape')
      await expect(dialog).toHaveCount(0)
      index++
    }
  })
}
