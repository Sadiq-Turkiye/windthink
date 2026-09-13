import { test, expect } from '@playwright/test'

for (const width of [1440, 390]) {
  test(`lifecycle icons repeat in order without a toggle at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/partners')
    const section = page.locator('.partner-lifecycle')
    const icons = section.locator('.lifecycle-steps > div > span > svg')
    await expect(icons.first()).toHaveCSS('animation-name', 'none')
    await section.scrollIntoViewIfNeeded()
    for (const step of await section.locator('.lifecycle-steps > div').all()) await expect(step).toHaveCSS('opacity', '1')
    await expect(icons.first()).toHaveCSS('animation-name', 'lifecycle-icon-lift')
    await expect(icons.first()).toHaveCSS('animation-iteration-count', 'infinite')
    expect(await icons.evaluateAll(nodes => nodes.map(node => getComputedStyle(node).animationDelay)))
      .toEqual(['1s', '3s', '5s', '7s'])
    const before = await icons.first().evaluate(node => node.getAnimations()[0].currentTime)
    await expect.poll(() => icons.first().evaluate(node => node.getAnimations()[0].currentTime)).toBeGreaterThan(before)

    await expect(section.getByRole('button')).toHaveCount(0)
    const iconBounds = await icons.evaluateAll(nodes => nodes.map(node => node.parentElement.getBoundingClientRect().toJSON()))
    for (let stage = 0; stage < 5; stage++) {
      // Seek the loop to each stage, including its repeat, without a slow timing-based assertion.
      await section.evaluate((node, time) => {
        node.getAnimations({ subtree: true }).filter(animation => animation instanceof CSSAnimation)
          .forEach(animation => { animation.pause(); animation.currentTime = time })
      }, 1800 + stage * 2000)
      const transforms = await icons.evaluateAll(nodes => nodes.map(node => getComputedStyle(node).transform))
      const active = stage % 4
      expect(transforms[active]).toBe('matrix(1.12, 0, 0, 1.12, 0, -4)')
      transforms.forEach((transform, index) => {
        if (index !== active) expect(transform).toBe('matrix(1, 0, 0, 1, 0, 0)')
      })
    }
    expect(await icons.evaluateAll(nodes => nodes.map(node => node.parentElement.getBoundingClientRect().toJSON()))).toEqual(iconBounds)
    await section.screenshot({ path: `artifacts/lifecycle-loop-${width}.png` })
    await section.evaluate(node => node.getAnimations({ subtree: true }).forEach(animation => animation.play()))
    await expect(icons.first()).toHaveCSS('animation-play-state', 'running')
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const icon of await icons.all()) await expect(icon).toHaveCSS('animation-name', 'none')
    await expect(section.locator('.lifecycle-motion-toggle')).toHaveCount(0)
  })
}
