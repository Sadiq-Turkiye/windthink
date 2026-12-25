import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('disciplines highlight their connections on hover and never stay pressed', async ({ page }) => {
  await page.goto('/about')
  const diagram = page.getByRole('group', { name: 'Engineering disciplines connected through WINDTHINK' })
  const wind = diagram.locator('.who-discipline[data-discipline="wind"]')
  await expect(diagram.getByRole('listitem')).toHaveCount(6)
  await expect(diagram.getByRole('button')).toHaveCount(0)
  await expect(diagram.getByRole('img', { name: 'WINDTHINK' })).toBeVisible()
  await wind.hover()
  await expect(diagram.locator('.who-connection.is-active')).toHaveAttribute('data-discipline', 'wind')
  await expect(wind).toHaveCSS('background-color', 'rgb(32, 35, 68)')
  await wind.click()
  await page.mouse.move(0, 0)
  await expect(diagram.locator('.who-connection.is-active')).toHaveCount(0)
  await expect(diagram.locator('.who-discipline.is-active')).toHaveCount(0)
  await expect(wind).toHaveCSS('background-color', 'rgb(255, 255, 255)')
  const audit = await new AxeBuilder({ page }).include('.who-visual').analyze()
  expect(audit.violations).toEqual([])
})

test('tapping a discipline does not select it', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })
  const page = await context.newPage()
  await page.goto(`${test.info().project.use.baseURL}/about`)
  await page.locator('.who-discipline[data-discipline="financial"]').tap()
  await expect(page.locator('.who-connection.is-active')).toHaveCount(0)
  await expect(page.locator('.who-discipline.is-active')).toHaveCount(0)
  await context.close()
})

for (const width of [1440, 1024, 768, 390, 320]) {
  test(`diagram stays readable and contained at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/about')
    await page.evaluate(() => document.fonts.ready)
    const problems = await page.locator('.who-diagram').evaluate(diagram => {
      const bounds = diagram.getBoundingClientRect()
      const nodes = [...diagram.querySelectorAll('.who-discipline, .who-team-hub')]
      return nodes.flatMap((node, i) => {
        const r = node.getBoundingClientRect()
        const issues = []
        if (r.left < bounds.left || r.right > bounds.right || r.top < bounds.top || r.bottom > bounds.bottom) issues.push('outside diagram')
        if (node.scrollWidth > node.clientWidth) issues.push('clipped label')
        for (const other of nodes.slice(i + 1)) {
          const o = other.getBoundingClientRect()
          if (r.left < o.right && r.right > o.left && r.top < o.bottom && r.bottom > o.top) issues.push('overlapping nodes')
        }
        return issues
      })
    })
    expect(problems).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(errors).toEqual([])
  })
}
