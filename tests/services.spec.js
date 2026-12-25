import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { getServicePage, servicePath } from '../src/data/servicePages.js'
import { SERVICE_CATALOGUE, SERVICE_CATEGORIES } from '../src/data/services.js'

for (const width of [1440, 1024, 768, 390, 320]) {
  test(`services layout at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/services')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('h1')).toHaveText('Our services')
    await expect(page.locator('.services-overview .service-breadcrumb')).toHaveCount(0)
    for (const label of ['Engineering & consultancy', 'Our expertise', 'Our engineering approach']) {
      await expect(page.locator('.services-overview').getByText(label, { exact: true })).toHaveCount(0)
    }
    await expect(page.locator('#expertise-heading')).toHaveText(`${SERVICE_CATALOGUE.length} services. One engineering partner.`)
    await expect(page.locator('.services-overview .service-approach')).toHaveCount(0)
    await expect(page.locator('.service-card')).toHaveCount(SERVICE_CATALOGUE.length)
    await expect(page.locator('.service-help')).toHaveCount(1)
    const heroActions = page.locator('.services-overview-hero .service-detail-actions')
    await expect(heroActions.locator('.lucide-arrow-right')).toHaveCount(2)
    await expect(heroActions.locator('.lucide-arrow-down')).toHaveCount(0)
    for (const icon of await heroActions.locator('svg').all()) {
      await expect(icon).toHaveCSS('width', '17px')
      await expect(icon).toHaveCSS('height', '17px')
      await expect(icon).toHaveAttribute('aria-hidden', 'true')
    }
    if (width === 1440 || width === 390) await heroActions.screenshot({ path: `artifacts/services-hero-arrows-${width}.png` })
    await expect(page.locator('.services-overview-hero-image .service-object')).toHaveAccessibleName(/Wind turbines, solar arrays and a transformer/)
    await expect(page.locator('.service-catalogue-image .service-object')).toHaveCount(SERVICE_CATALOGUE.length)
    for (const model of await page.locator('.services-overview .service-object').all()) {
      await expect(model).toHaveAccessibleName(/.+/)
      await expect(model).toHaveAttribute('viewBox', '80 0 440 390')
    }
    const frames = await page.locator('.service-catalogue-image').evaluateAll(nodes => nodes.map(node => ({ width: node.clientWidth, height: node.clientHeight })))
    for (const frame of frames) {
      expect(Math.abs(frame.width - frames[0].width)).toBeLessThanOrEqual(1)
      expect(Math.abs(frame.height - frames[0].height)).toBeLessThanOrEqual(1)
    }
    expect(await page.locator('.services-overview h1, .services-overview h2, .services-overview h3, .services-overview a, .services-overview button, .services-overview p:not(.sr-only)').evaluateAll(nodes => nodes.filter(node => node.scrollWidth > node.clientWidth + 1).map(node => node.textContent))).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await expect(page.locator('.energy-object, .service-stats, .services-intro')).toHaveCount(0)
    await page.evaluate(() => window.scrollTo(0, 0))
    if (width === 1440 || width === 390) {
      await page.screenshot({ path: `artifacts/services-${width}.png`, fullPage: true })
    }
  })
}

test('concept-to-completion section appears once on Home and is accessible', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/services')
    await expect(page.getByRole('heading', { name: 'Support from concept to completion.', exact: true })).toHaveCount(0)
    await page.goto('/')
    const approach = page.getByRole('region', { name: 'Support from concept to completion.', exact: true })
    await expect(approach).toHaveCount(1)
    await expect(approach.getByRole('heading', { level: 3 })).toHaveText(['Assess', 'Design', 'Deliver'])
    await expect(approach.locator('li p')).toHaveText([
      'Review the site, project requirements and available data. Identify key constraints and technical risks to establish a clear basis for the next stage.',
      'Bring the engineering disciplines together to develop practical, coordinated solutions. Align the design with site conditions, project priorities and technical requirements.',
      'Support execution through technical reviews, coordination and progress monitoring. Help resolve engineering issues and keep the project aligned with its requirements through completion.',
    ])
    await approach.scrollIntoViewIfNeeded()
    await approach.screenshot({ path: `artifacts/home-approach-${width}.png` })
    const results = await new AxeBuilder({ page }).include('.home-approach').withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze()
    expect(results.violations).toEqual([])
  }
})

test('all services open the matching details', async ({ page }) => {
  await page.goto('/services')
  const cards = page.locator('.service-card')
  await expect(page.locator('a.service-card')).toHaveCount(SERVICE_CATALOGUE.length)
  for (let i = 0; i < SERVICE_CATALOGUE.length; i++) {
    const detail = getServicePage(await cards.nth(i).getAttribute('id'))
    expect(detail).toBeDefined()
    await cards.nth(i).click()
    await expect(page).toHaveURL(new RegExp(servicePath(detail) + '$'))
    await expect(page.locator('h1')).toHaveText(detail.name)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await page.goBack()
  }
  await page.locator('.page-hero-actions').getByRole('link', {name:'Discuss your project'}).click()
  await expect(page).toHaveURL(/contact#contact$/)
})

for (const width of [1440, 768, 390, 320]) {
  test(`service filters show the correct cards at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/services')
    const filters = page.getByRole('group', { name: 'Filter services' })
    for (const category of [...SERVICE_CATEGORIES.slice(1), SERVICE_CATEGORIES[0]]) {
      const button = filters.getByRole('button', { name: category.label, exact: true })
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect(filters.locator('[aria-pressed="true"]')).toHaveCount(1)
      const expected = SERVICE_CATALOGUE.filter(service => category.id === 'expertise' || service.category === category.id)
      expect(await page.locator('.service-card').evaluateAll(nodes => nodes.map(node => node.id))).toEqual(expected.map(service => service.id))
      await expect(page.getByRole('status')).toHaveText(`${expected.length} services shown. ${category.label}.`)
      await expect(page.locator('.service-help')).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    }
  })
}

test('service filters support keyboard, refresh, history and legacy anchors', async ({ page }) => {
  await page.goto('/services')
  const filters = page.getByRole('group', { name: 'Filter services' })
  const engineering = filters.getByRole('button', { name: 'Engineering', exact: true })
  await engineering.focus()
  await page.keyboard.press('Space')
  await expect(engineering).toBeFocused()
  await expect(page).toHaveURL(/services#engineering-design$/)
  await expect(page.locator('.service-card')).toHaveCount(3)
  await page.reload()
  await expect(engineering).toHaveAttribute('aria-pressed', 'true')
  await filters.getByRole('button', { name: 'Project advisory' }).click()
  await expect(page.locator('.service-card')).toHaveCount(SERVICE_CATALOGUE.filter(service => service.category === 'project-advisory').length)
  await page.goBack()
  await expect(engineering).toHaveAttribute('aria-pressed', 'true')
  await page.goForward()
  await expect(page.locator('.service-card')).toHaveCount(SERVICE_CATALOGUE.filter(service => service.category === 'project-advisory').length)
  await page.locator('footer').getByRole('link', { name: 'Engineering & Design' }).click()
  await expect(engineering).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/services#hydro-power')
  await expect(page.locator('.service-card')).toHaveCount(SERVICE_CATALOGUE.length)
  await expect(page.locator('#hydro-power')).toBeInViewport()
  await page.goto('/services#project-advisory')
  await expect(page.locator('.service-card')).toHaveCount(SERVICE_CATALOGUE.filter(service => service.category === 'project-advisory').length)
  await page.getByRole('link', { name: 'Explore our services' }).click()
  await expect(page.locator('.service-card')).toHaveCount(SERVICE_CATALOGUE.length)
  await expect(page.locator('#expertise-heading')).toBeInViewport()
})

test('overview enquiries open the contact form without a preselected service', async ({ page }) => {
  for (const selector of ['.services-overview-hero', '.service-help']) {
    await page.goto('/services')
    await page.locator(selector).getByRole('link', { name: /Discuss your project|Let's talk/ }).click()
    await expect(page).toHaveURL(/contact#contact$/)
    await expect(page.locator('#service')).toHaveValue('')
  }
})
