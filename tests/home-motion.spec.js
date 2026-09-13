import { test, expect } from '@playwright/test'

const base = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173'
const transform = locator => locator.evaluate(node => getComputedStyle(node).transform)

test('rotors spin on a 19-second loop independently of stationary masts', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#windthink-homepage')).toHaveAttribute('data-motion', 'running')
  const rotor = page.locator('.home-turbine--hero [data-home-rotor]')
  const mast = page.locator('.home-turbine--hero [data-home-mast]')
  await expect(rotor).toHaveCSS('animation-duration', '19s')
  await expect(mast).toHaveCSS('animation-name', 'none')
  const mastBox = await mast.boundingBox()
  const before = await transform(rotor)
  await expect.poll(() => transform(rotor)).not.toBe(before)
  expect(await mast.boundingBox()).toEqual(mastBox)
  const particle = page.locator('.home-hero-trails .home-wind-particle').first()
  const offset = await particle.evaluate(node => getComputedStyle(node).offsetDistance)
  await expect.poll(() => particle.evaluate(node => getComputedStyle(node).offsetDistance)).not.toBe(offset)
})

test('Pause and Play freeze and resume all homepage motion', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Pause animations', exact: true }).click()
  await expect(page.locator('#windthink-homepage')).toHaveAttribute('data-motion', 'paused')
  const rotor = page.locator('.home-turbine--hero [data-home-rotor]')
  const frozen = await transform(rotor)
  for (const element of await page.locator('.home-motion').all()) await expect(element).toHaveCSS('animation-play-state', 'paused')
  await page.waitForTimeout(300)
  expect(await transform(rotor)).toBe(frozen)
  await page.getByRole('tab', { name: 'Consultancy' }).click()
  const document = page.locator('.home-document')
  const documentBefore = await transform(document)
  await page.waitForTimeout(250)
  expect(await transform(document)).toBe(documentBefore)
  await page.getByRole('button', { name: 'Play animations', exact: true }).click()
  await expect.poll(() => transform(rotor)).not.toBe(frozen)
})

test('system reduced motion disables motion and parallax without hiding content', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('#windthink-homepage')).toHaveAttribute('data-motion', 'paused')
  await expect(page.getByRole('button', { name: 'Motion disabled by reduced-motion preference' })).toBeDisabled()
  for (const item of await page.locator('.home-motion').all()) await expect(item).toHaveCSS('animation-name', 'none')
  await page.getByRole('tab', { name: 'Engineering' }).click()
  await expect(page.getByRole('tabpanel')).toHaveAttribute('data-scene', 'engineering')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.getByRole('button', { name: 'Pause animations', exact: true })).toBeEnabled()
  await expect(page.locator('#windthink-homepage')).toHaveAttribute('data-motion', 'running')
})

test('visibility changes pause motion without losing the user pause choice', async ({ page }) => {
  await page.goto('/')
  const visibility = async hidden => page.evaluate(value => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => value })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
  await visibility(true)
  await expect(page.locator('#windthink-homepage')).toHaveAttribute('data-motion', 'paused')
  const rotor = page.locator('.home-turbine--hero [data-home-rotor]')
  const frozen = await transform(rotor)
  await page.waitForTimeout(200)
  expect(await transform(rotor)).toBe(frozen)
  await visibility(false)
  await expect(page.locator('#windthink-homepage')).toHaveAttribute('data-motion', 'running')
  await page.getByRole('button', { name: 'Pause animations', exact: true }).click()
  await visibility(true)
  await visibility(false)
  await expect(page.locator('#windthink-homepage')).toHaveAttribute('data-motion', 'paused')
})

test('service scenes follow pointer, keyboard and click selection', async ({ page }) => {
  await page.goto('/')
  const tabs = page.getByRole('tab')
  for (let index = 0; index < 3; index++) {
    await tabs.nth(index).hover()
    await expect(tabs.nth(index)).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', `wt-home-tab-${index}`)
  }
  await tabs.first().focus()
  await page.keyboard.press('ArrowDown')
  await expect(tabs.nth(1)).toBeFocused()
  await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('End')
  await expect(tabs.nth(2)).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(tabs.first()).toBeFocused()
  await page.keyboard.press('End')
  await page.keyboard.press('Home')
  await expect(tabs.first()).toBeFocused()
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  await tabs.nth(2).click()
  await expect(page.getByRole('tabpanel')).toHaveAttribute('data-scene', 'consultancy')
  const doc = page.locator('.home-document')
  const before = await transform(doc)
  await expect.poll(() => transform(doc)).not.toBe(before)
})

test('touch selects artwork without navigating away or enabling parallax', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  try {
    const page = await context.newPage()
    await page.goto(base + '/')
    for (const name of ['Engineering', 'Consultancy', 'Energy']) {
      await page.getByRole('tab', { name, exact: true }).tap()
      await expect(page.getByRole('tabpanel')).toHaveAttribute('data-scene', name.toLowerCase())
    }
    await expect(page).toHaveURL(/\/$/)
    await expect(page.locator('#windthink-homepage')).toHaveCSS('--home-parallax-x', '0px')
  } finally { await context.close() }
})

test('mouse parallax is clamped, wide-screen only and resets on pause', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await expect(page.locator('#home-services')).toHaveAttribute('data-home-reveal', 'visible')
  await page.mouse.move(1410, 730)
  const root = page.locator('#windthink-homepage')
  await expect.poll(() => root.evaluate(node => parseFloat(getComputedStyle(node).getPropertyValue('--home-parallax-x')))).toBeGreaterThan(0)
  const offsets = await root.evaluate(node => ['x', 'y'].map(axis => parseFloat(getComputedStyle(node).getPropertyValue(`--home-parallax-${axis}`))))
  expect(Math.abs(offsets[0])).toBeLessThanOrEqual(3.5)
  expect(Math.abs(offsets[1])).toBeLessThanOrEqual(2.5)
  await page.getByRole('button', { name: 'Pause animations', exact: true }).click()
  await expect(root).toHaveCSS('--home-parallax-x', '0px')
  await expect(root).toHaveCSS('--home-parallax-y', '0px')
  await page.getByRole('button', { name: 'Play animations', exact: true }).click()
  await page.setViewportSize({ width: 768, height: 900 })
  await page.mouse.move(730, 450)
  await expect(root).toHaveCSS('--home-parallax-x', '0px')
})

test('SVG references are local and unique and entrance transitions leave the hero stable', async ({ page }) => {
  await page.goto('/')
  const result = await page.locator('#windthink-homepage').evaluate(root => {
    const ids = [...root.querySelectorAll('svg [id]')].map(node => node.id)
    const references = [...root.querySelectorAll('[fill], [clip-path]')].flatMap(node => [...(node.getAttribute('fill') + ' ' + node.getAttribute('clip-path')).matchAll(/url\(#([^)]+)\)/g)].map(match => match[1]))
    return { unique: ids.length === new Set(ids).size, local: references.every(id => ids.includes(id)) }
  })
  expect(result).toEqual({ unique: true, local: true })
  await expect(page.locator('.home-hero h1')).toHaveCSS('animation-name', 'none')
  await page.locator('.home-next').scrollIntoViewIfNeeded()
  await expect(page.locator('.home-next')).toHaveAttribute('data-home-reveal', 'visible')
})

test('home controls survive leaving, returning and reloading the route', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  for (let index = 0; index < 2; index++) {
    await page.goto('/')
    await page.getByRole('tab', { name: 'Consultancy' }).click()
    await page.locator('.home-services .home-text-link').click()
    await expect(page).toHaveURL(/\/services$/)
    await page.goBack()
    await expect(page.locator('#windthink-homepage')).toBeVisible()
    await page.reload()
    await page.getByRole('button', { name: 'Pause animations', exact: true }).click()
    await expect(page.locator('#windthink-homepage')).toHaveAttribute('data-motion', 'paused')
    await page.getByRole('tab', { name: 'Engineering' }).click()
    await expect(page.getByRole('tabpanel')).toHaveAttribute('data-scene', 'engineering')
  }
  expect(errors).toEqual([])
})

for (const width of [1440, 390]) {
  test(`all service artwork is framed and accessible at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const missingAssets = []
    page.on('response', response => {
      if (response.url().includes('/assets/') && response.status() >= 400) missingAssets.push(response.url())
    })
    await page.goto('/')
    await page.getByRole('button', { name: 'Pause animations', exact: true }).click()
    for (const name of ['Energy', 'Engineering', 'Consultancy']) {
      await page.getByRole('tab', { name, exact: true }).click()
      const panel = page.getByRole('tabpanel')
      await panel.scrollIntoViewIfNeeded()
      const bounds = await panel.boundingBox()
      expect(bounds.width).toBeGreaterThan(200)
      expect(bounds.height).toBeGreaterThan(200)
      expect(bounds.x).toBeGreaterThanOrEqual(0)
      expect(bounds.x + bounds.width).toBeLessThanOrEqual(width)
      await expect(panel.getByRole('img')).toHaveAccessibleName(/.+/)
      await page.locator('#home-services').screenshot({ path: `artifacts/home-scene-${name.toLowerCase()}-${width}.png` })
    }
    expect(missingAssets).toEqual([])
  })
}

test('capture a short homepage motion recording', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, recordVideo: { dir: 'artifacts/home-motion-recording', size: { width: 1440, height: 900 } } })
  const page = await context.newPage()
  const video = page.video()
  try {
    await page.goto(base + '/')
    await page.waitForTimeout(2500)
    await page.getByRole('button', { name: 'Pause animations', exact: true }).click()
    await page.waitForTimeout(700)
    await page.getByRole('button', { name: 'Play animations', exact: true }).click()
    await page.waitForTimeout(900)
    await page.locator('.home-hero-actions .btn').click()
    await page.waitForTimeout(1800)
    for (const name of ['Engineering', 'Consultancy', 'Energy']) {
      await page.getByRole('tab', { name, exact: true }).click()
      await page.waitForTimeout(1500)
    }
  } finally {
    await context.close()
    await video.saveAs('artifacts/home-motion-demo.webm')
  }
})
