import { test, expect } from '@playwright/test'
import { preview } from 'vite'
import { PROJECTS, projectPath } from '../src/data/projects.js'

test('built reference URLs work with and without JavaScript', async ({ browser }) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, strictPort: true, open: false } })
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  const context = await browser.newContext({ javaScriptEnabled: false })
  const interactive = await browser.newContext()
  try {
    const page = await context.newPage()
    await page.goto(origin + '/references')
    await expect(page.locator('h1')).toContainText('Proven work')
    await expect(page.locator('.project-card')).toHaveCount(6)
    await expect(page.getByText('Photography is illustrative and does not depict the named project sites.', { exact: true })).toHaveCount(0)
    for (const project of PROJECTS) {
      const response = await page.goto(origin + projectPath(project))
      expect(response.status()).toBe(200)
      await expect(page.locator('h1')).toHaveText(project.title)
      await expect(page.locator('.project-detail-figure figcaption')).toHaveCount(0)
      await expect(page.locator('.reference-facts')).toContainText(project.country)
      await expect(page).toHaveTitle(project.name + ' | WINDTHINK References')
      await expect(page.getByRole('link', { name: 'Discuss a similar project' })).toHaveAttribute('href', '/contact?project=' + project.slug + '#contact')
      await page.goto(origin + projectPath(project) + '/?service=all')
      await expect(page.locator('h1')).toHaveText(project.title)
    }
    const livePage = await interactive.newPage()
    await livePage.goto(origin + '/references/ivan-sedlo')
    await expect(livePage.getByRole('dialog')).toBeVisible()
    await expect(livePage.locator('.project-detail-figure figcaption')).toHaveCount(0)
    await livePage.getByRole('button', { name: 'Close project' }).click()
    await expect(livePage).toHaveURL(origin + '/references')
    await expect(livePage.locator('.project-card')).toHaveCount(6)
    await expect(livePage.getByText('Photography is illustrative and does not depict the named project sites.', { exact: true })).toHaveCount(0)
  } finally {
    await context.close()
    await interactive.close()
    await new Promise((resolve, reject) => server.httpServer.close(error => error ? reject(error) : resolve()))
  }
})
