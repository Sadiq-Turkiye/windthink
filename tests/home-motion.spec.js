import { test, expect } from '@playwright/test'
import { HOME_CATEGORIES } from '../src/data/home.js'

const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173'

test('service tabs support keyboard selection, focus and wraparound', async ({ page }) => {
  await page.goto('/')
  const tabs = page.getByRole('tab')
  await tabs.first().focus()
  await page.keyboard.press('ArrowDown')
  await expect(tabs.nth(1)).toBeFocused()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByRole('tabpanel')).toHaveAccessibleName('Reliability & asset integrity')
  await page.keyboard.press('End')
  await expect(tabs.last()).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(tabs.first()).toBeFocused()
  await page.keyboard.press('ArrowUp')
  await expect(tabs.last()).toBeFocused()
  await page.keyboard.press('Home')
  await expect(tabs.first()).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'View all services', exact: true })).toBeFocused()
})

test('touch changes services without leaving the homepage', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    await page.goto(base + '/')
    for (const category of HOME_CATEGORIES) {
      await page.getByRole('tab', { name: category.name, exact: true }).tap()
      await expect(page.getByRole('tabpanel')).toHaveAccessibleName(category.name)
    }
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('#windthink-homepage')).toHaveCSS('--home-parallax-x', '0px')
  } finally { await context.close() }
})

test('reduced motion and document visibility stop motion without hiding content', async ({ page }) => {
  await page.goto('/')
  const root = page.locator('#windthink-homepage')
  await expect(root).toHaveAttribute('data-motion', 'running')
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(root).toHaveAttribute('data-motion', 'paused')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => false })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(root).toHaveAttribute('data-motion', 'paused')
  for (const section of await page.locator('[data-home-reveal]').all()) {
    await expect(section).toHaveCSS('opacity', '1')
    await expect(section).toHaveCSS('transform', 'none')
  }
  await expect(page.locator('.home-parallax')).toHaveCSS('transform', 'none')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(root).toHaveAttribute('data-motion', 'running')
  await expect(page.getByRole('button', { name: /pause|play|blueprint|layers/i })).toHaveCount(0)
})

test('hero parallax is small, desktop only and reset by reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const root = page.locator('#windthink-homepage')
  await expect(root).toHaveAttribute('data-motion', 'running')
  const hero = await page.locator('.home-hero').boundingBox()
  await page.mouse.move(hero.x + hero.width - 20, hero.y + hero.height / 2)
  await expect.poll(() => root.evaluate(node => parseFloat(getComputedStyle(node).getPropertyValue('--home-parallax-x')))).toBeGreaterThan(0)
  const offsets = await root.evaluate(node => ['x', 'y'].map(axis => parseFloat(getComputedStyle(node).getPropertyValue(`--home-parallax-${axis}`))))
  expect(Math.abs(offsets[0])).toBeLessThanOrEqual(3.5)
  expect(Math.abs(offsets[1])).toBeLessThanOrEqual(2.5)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(root).toHaveCSS('--home-parallax-x', '0px')
  await expect(root).toHaveCSS('--home-parallax-y', '0px')
})

test('SVG models use unique local references and visible content survives route changes', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  const references = await page.locator('.home-page').evaluate(root => {
    const ids = [...root.querySelectorAll('svg [id]')].map(n => n.id)
    const used = [...root.querySelectorAll('[fill], [clip-path]')].flatMap(n => [...((n.getAttribute('fill') || '') + (n.getAttribute('clip-path') || '')).matchAll(/url\(#([^)]+)\)/g)].map(m => m[1]))
    return { unique: new Set(ids).size === ids.length, local: used.every(id => ids.includes(id)) }
  })
  expect(references).toEqual({ unique: true, local: true })
  await page.locator('.home-approach').scrollIntoViewIfNeeded()
  await expect(page.locator('.home-approach')).toHaveAttribute('data-home-reveal', 'visible')
  await page.getByRole('link', { name: 'Get to know WINDTHINK', exact: true }).click()
  await expect(page.locator('#who')).toBeVisible()
  await page.goBack()
  await page.reload()
  await page.getByRole('tab', { name: 'Engineering', exact: true }).click()
  await expect(page.getByRole('tabpanel')).toHaveAccessibleName('Engineering')
  expect(errors).toEqual([])
})
