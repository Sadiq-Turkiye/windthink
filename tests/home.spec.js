import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { HOME_CATEGORIES, HOME_PROJECTS } from '../src/data/home.js'

for (const [width, height] of [[1920, 1080], [1440, 900], [1024, 900], [768, 900], [390, 844], [320, 667]]) {
  test(`home layout and navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    await page.goto('/')
    await expect(page).toHaveTitle('WINDTHINK | Renewable Energy Engineering')
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName('WINDTHINK. Think forward.')
    await expect(page.locator('.home-category-list [role="tab"]')).toHaveCount(3)
    await expect(page.locator('.home-projects li')).toHaveCount(2)
    await expect(page.locator('.home-portfolio')).toContainText('2+ GW')
    await expect(page.locator('.energy-object')).toHaveCount(0)
    await page.evaluate(() => document.fonts.ready)
    await page.getByRole('button', { name: 'Pause animations', exact: true }).click()
    await expect(page.locator('.home-hero-image img')).toHaveAttribute('fetchpriority', 'high')
    for (const image of await page.locator('.home-page img:visible').all()) {
      await image.scrollIntoViewIfNeeded()
      await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true)
      expect(await image.evaluate(node => node.hasAttribute('alt'))).toBe(true)
      const visibleDetail = await image.evaluate(node => {
        const canvas = document.createElement('canvas')
        canvas.width = 64
        canvas.height = 36
        const context = canvas.getContext('2d')
        context.drawImage(node, 0, 0, 64, 36)
        const pixels = context.getImageData(0, 0, 64, 36).data
        let dark = 0
        for (let i = 0; i < pixels.length; i += 4) if (pixels[i + 3] > 128 && pixels[i] < 253) dark++
        return dark / (64 * 36)
      })
      expect(visibleDetail).toBeGreaterThan(.015)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(await page.locator('.home-page h1, .home-page h2, .home-page h3, .home-page p, .home-page a').evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent))).toEqual([])
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    const hero = await page.locator('.home-hero').boundingBox()
    expect(hero.y + hero.height).toBeLessThan(height - 15)
    await page.screenshot({ path: `artifacts/home-${width}.png`, fullPage: true })
    await page.screenshot({ path: `artifacts/home-viewport-${width}.png` })

    const nav = page.getByRole('navigation', { name: 'Main' })
    if (width < 1100) await page.getByRole('button', { name: 'Toggle menu' }).click()
    await expect(nav.getByRole('link', { name: 'HOME', exact: true })).toHaveAttribute('aria-current', 'page')
    await nav.getByRole('link', { name: 'CORPORATE', exact: true }).click()
    await expect(page).toHaveURL(/\/corporate$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Corporate')
    if (width < 1100) await page.getByRole('button', { name: 'Toggle menu' }).click()
    await nav.getByRole('link', { name: 'HOME', exact: true }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('.home-page')).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('home service categories switch the matching artwork in place', async ({ page }) => {
  await page.goto('/')
  for (const category of HOME_CATEGORIES) {
    const tab = page.getByRole('tab', { name: category.name, exact: true })
    await tab.click()
    await expect(tab).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tabpanel')).toHaveCount(1)
    await expect(page.getByRole('tabpanel')).toHaveAttribute('data-scene', category.name.toLowerCase())
    await expect(page).toHaveURL(/\/$/)
  }
})

test('home featured projects preserve the published facts and open their details', async ({ page }) => {
  for (const project of HOME_PROJECTS) {
    await page.goto('/')
    const link = page.locator('.home-projects').getByRole('link', { name: new RegExp(project.name) })
    await expect(link).toContainText(project.capacity)
    await expect(link).toContainText(project.country)
    await link.click()
    await expect(page).toHaveURL(new RegExp(project.href + '$'))
    await expect(page.getByRole('dialog')).toBeVisible()
  }
})

test('home actions, logo links and breadcrumbs reach their destinations', async ({ page }) => {
  await page.goto('/')
  await page.locator('.home-hero-actions .btn').click()
  await expect(page).toHaveURL(/#home-services$/)
  await expect(page.locator('#home-services-heading')).toBeInViewport()
  for (const selector of ['.home-services .home-text-link']) {
    await page.goto('/')
    await page.locator(selector).click()
    await expect(page).toHaveURL(/\/services$/)
  }
  await page.goto('/')
  await page.locator('.home-projects > a').click()
  await expect(page).toHaveURL(/\/references$/)
  for (const selector of ['.home-hero-actions .home-text-link', '.home-next-link']) {
    await page.goto('/')
    await page.locator(selector).click()
    await expect(page).toHaveURL(/\/contact#contact$/)
    await expect(page.locator('#service')).toHaveValue('')
  }
  for (const route of ['/services', '/services/wind-energy', '/corporate']) {
    await page.goto(route)
    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Home' }).click()
    await expect(page.locator('.home-page')).toBeVisible()
  }
  for (const selector of ['.site-header', '.site-footer']) {
    await page.goto('/about')
    await page.locator(selector).getByRole('link', { name: 'WindThink home', exact: true }).click()
    await expect(page.locator('.home-page')).toBeVisible()
  }
})

test('home links support keyboard use and reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const link = page.getByRole('tab').first()
  await link.focus()
  await expect(link).toBeFocused()
  await expect(link.locator('.home-category-arrow')).toHaveCSS('transition-duration', '0s')
  await page.keyboard.press('Enter')
  await expect(link).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tabpanel')).toHaveAttribute('data-scene', 'energy')
})

test('home content passes automated accessibility checks', async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    for (const section of await page.locator('[data-home-reveal]').all()) {
      await section.scrollIntoViewIfNeeded()
      await expect(section).toHaveAttribute('data-home-reveal', 'visible')
      await expect(section).toHaveCSS('opacity', '1')
    }
    const results = await new AxeBuilder({ page }).include('.home-page').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(results.violations).toEqual([])
  }
})

test('home content and metadata are available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  try {
    const page = await context.newPage()
    await page.goto((process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173') + '/')
    await expect(page).toHaveTitle('WINDTHINK | Renewable Energy Engineering')
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.getByRole('tab')).toHaveCount(3)
    await expect(page.locator('.home-projects li')).toHaveCount(2)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://wind-think.com/')
    expect(JSON.parse(await page.locator('#home-schema').textContent())['@graph'][0]['@type']).toBe('WebSite')
  } finally { await context.close() }
})
