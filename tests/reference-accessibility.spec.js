import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

for (const width of [1440, 390]) {
  test(`reference accessibility at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/references')
    // Audit every card at its settled appearance, not a frame during the reveal.
    for (const card of await page.locator('.project-card').all()) {
      await card.scrollIntoViewIfNeeded()
      await expect(card).toHaveCSS('opacity', '1')
    }
    await page.locator('.reference-expertise').scrollIntoViewIfNeeded()
    for (const item of await page.locator('.reference-expertise li').all()) await expect(item).toHaveCSS('opacity', '1')
    const grid = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(grid.violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) }))).toEqual([])
    await page.locator('.project-card').nth(4).click()
    const modal = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(modal.violations.map(item => ({ id: item.id, nodes: item.nodes.map(node => ({ target: node.target, summary: node.failureSummary })) }))).toEqual([])
  })
}
