import { test, expect } from '@playwright/test'

for (const width of [1440, 390]) {
  test(`Company and Services are required; Project description is optional at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/contact')
    const company = page.getByLabel('Company *', { exact: true })
    const service = page.getByLabel('Services *', { exact: true })
    const description = page.getByLabel('Project description', { exact: true })
    const submit = page.getByRole('button', { name: 'SEND MESSAGE' })
    await expect(company).toHaveAttribute('required', '')
    await expect(service).toHaveAttribute('required', '')
    await expect(description).not.toHaveAttribute('required')
    await expect(page.locator('label[for="message"] .required-mark')).toHaveCount(0)
    await expect(page.locator('#country')).not.toHaveAttribute('required')

    await page.getByLabel('Full name *').fill('Test Engineer')
    await page.getByLabel('Email *', { exact: true }).fill('engineer@example.com')
    await submit.click()
    await expect(company).toBeFocused()
    await expect(company).toHaveAttribute('aria-invalid', 'true')
    await expect(company).toHaveAccessibleDescription('Please enter your company name.')
    await expect(service).toHaveAttribute('aria-invalid', 'true')
    await expect(service).toHaveAccessibleDescription('Please select a service.')
    await expect(service).toHaveCSS('border-top-color', 'rgb(162, 50, 66)')
    await expect(page.locator('.enquiry-form .err')).toHaveCount(3)
    await page.locator('.enquiry-form').screenshot({ path: `artifacts/contact-required-fields-${width}.png` })

    await company.fill('   ')
    await submit.click()
    await expect(company).toBeFocused()
    await expect(company).toHaveAccessibleDescription('Please enter your company name.')
    await company.fill('Example Energy')
    await expect(company).toHaveAttribute('aria-invalid', 'false')
    await expect(page.locator('#company-error')).toHaveCount(0)
    await submit.click()
    await expect(service).toBeFocused()
    await service.selectOption('Wind Energy')
    await expect(service).toHaveAttribute('aria-invalid', 'false')
    await expect(page.locator('#service-error')).toHaveCount(0)

    // Leave consent unchecked so validation can be tested without opening an email app.
    for (const text of ['', 'Brief']) {
      await description.fill(text)
      await submit.click()
      await expect(page.locator('.enquiry-form .err')).toHaveCount(1)
      await expect(page.locator('.enquiry-form .err')).toHaveText('Please agree to the use of your details to respond to your enquiry.')
      await expect(page.locator('#consent')).toBeFocused()
      expect(await page.locator('.enquiry-form form').evaluate(form => form.checkValidity())).toBe(true)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  })
}

test('a preselected service satisfies the new required field', async ({ page }) => {
  await page.goto('/contact?service=wind-energy#contact')
  await page.getByLabel('Full name *').fill('Test Engineer')
  await page.getByLabel('Email *', { exact: true }).fill('engineer@example.com')
  await page.getByLabel('Company *', { exact: true }).fill('Example Energy')
  await expect(page.getByLabel('Services *', { exact: true })).toHaveValue('Wind Energy')
  await expect(page.getByLabel('Project description', { exact: true })).toHaveValue('')
  await page.getByRole('button', { name: 'SEND MESSAGE' }).click()
  await expect(page.locator('.enquiry-form .err')).toHaveCount(1)
  await expect(page.locator('#service-error')).toHaveCount(0)
  await expect(page.locator('#consent')).toBeFocused()
})
