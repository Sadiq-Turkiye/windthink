import { test, expect } from '@playwright/test'
import { PROJECTS, getProject, SERVICE_FILTERS } from '../src/data/projects.js'
import { readFile } from 'node:fs/promises'

test('project data has stable IDs, valid categories and matching assets', async () => {
  expect(new Set(PROJECTS.map(project => project.slug)).size).toBe(PROJECTS.length)
  for (const project of PROJECTS) {
    expect(getProject(project.slug)).toBe(project)
    expect(project.categories.every(category => SERVICE_FILTERS.some(filter => filter.id === category))).toBe(true)
    await readFile('public' + project.image.src)
    await readFile('public' + project.logo)
  }
})

test('filters, refresh, sharing and browser history preserve selection', async ({ page }) => {
  await page.goto('/references')
  await page.getByRole('button', { name: 'Due Diligence', exact: true }).click()
  await expect(page).toHaveURL(/references\?service=due-diligence$/)
  await page.locator('.project-card').first().click()
  await expect(page).toHaveURL(/references\/ivan-sedlo\?service=due-diligence$/)
  await expect(page).toHaveTitle('Ivan Sedlo WEPP | WINDTHINK References')
  await page.goBack()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('.project-card')).toHaveCount(3)
  await page.goForward()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.reload()
  await expect(page.getByRole('dialog')).toContainText('IPSA INSTITUT')
  await page.getByRole('button', { name: 'Close project' }).click()
  await expect(page).toHaveURL(/references\?service=due-diligence$/)
  await expect(page.locator('.project-card')).toHaveCount(3)
})

test('direct links, metadata and enquiries use the same project', async ({ page }) => {
  for (const project of PROJECTS) {
    await page.goto('/references/' + project.slug)
    await expect(page.getByRole('dialog')).toHaveAccessibleName(project.title)
    await expect(page).toHaveTitle(project.name + ' | WINDTHINK References')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp('/references/' + project.slug + '$'))
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', project.name + ' | WINDTHINK References')
    await page.getByRole('link', { name: 'Discuss a similar project' }).click()
    await expect(page).toHaveURL(new RegExp('/contact\\?project=' + project.slug + '#contact$'))
    await expect(page.locator('.enquiry-reference')).toContainText(project.name)
    await expect(page.locator('#service')).toHaveValue(project.enquiryService)
    await expect(page.locator('#message')).toHaveValue('I would like to discuss a project similar to ' + project.name + '.')
  }
})

test('dialog traps focus, restores opener and keeps close available while scrolling', async ({ page }) => {
  await page.goto('/references')
  const card = page.locator('.project-card').nth(4)
  await card.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate(element => element.contains(document.activeElement))).toBe(true)
  }
  await dialog.getByRole('link', { name: 'Discuss a similar project' }).scrollIntoViewIfNeeded()
  const buttonBox = await page.getByRole('button', { name: 'Close project' }).boundingBox()
  const dialogBox = await dialog.boundingBox()
  expect(buttonBox.y).toBeGreaterThanOrEqual(dialogBox.y)
  expect(buttonBox.y + buttonBox.height).toBeLessThanOrEqual(dialogBox.y + dialogBox.height)
  await page.keyboard.press('Escape')
  await expect(card).toBeFocused()
})

test('invalid project has recovery and does not index invented content', async ({ page }) => {
  await page.goto('/references/unknown-project')
  await expect(page.getByRole('heading', { name: 'Project not found' })).toBeVisible()
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow')
  await page.getByRole('link', { name: 'Browse all references' }).click()
  await expect(page.locator('.project-card')).toHaveCount(6)
})

test('production output includes project content and metadata without JavaScript', async () => {
  for (const project of PROJECTS) {
    const html = await readFile('dist/references/' + project.slug + '/index.html', 'utf8')
    expect(html).toContain('reference-dialog-title')
    expect(html).toContain(project.country)
    expect(html).toContain('application/ld+json')
    expect(html).toContain('property="og:title"')
    expect(html).toContain('/contact?project=' + project.slug)
    expect(html).toContain('rel="canonical"')
  }
  const sitemap = await readFile('dist/sitemap.xml', 'utf8')
  expect(PROJECTS.every(project => sitemap.includes('/references/' + project.slug))).toBe(true)
})
