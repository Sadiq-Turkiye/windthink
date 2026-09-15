import { test, expect } from '@playwright/test'

async function seek(timeline, time) {
  await timeline.evaluate((node, time) => {
    node.getAnimations({ subtree: true }).forEach(animation => { animation.pause(); animation.currentTime = time })
  }, time)
}

async function scaleOf(fill, vertical) {
  return fill.evaluate((node, vertical) => {
    const matrix = new DOMMatrixReadOnly(getComputedStyle(node).transform)
    return vertical ? matrix.d : matrix.a
  }, vertical)
}

for (const width of [1920, 1440, 1024, 901, 900, 768, 581, 580, 390, 320]) {
  test(`About timeline repeats and pauses at all five checkpoints at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about')
    await page.evaluate(() => document.fonts.ready)
    const timeline = page.locator('.about-timeline')
    const fill = timeline.locator('.timeline-progress i')
    const steps = timeline.locator('.timeline-step')
    const stepBounds = () => steps.evaluateAll(nodes => nodes.map(node => {
      const box = node.getBoundingClientRect()
      return { x: box.x + scrollX, y: box.y + scrollY, width: box.width, height: box.height }
    }))
    const numbers = timeline.locator('.step-number')
    const vertical = width <= 900
    await expect(numbers).toHaveText(['01', '02', '03', '04', '05'])
    await expect(page.locator('.timeline-motion-toggle')).toHaveCount(0)
    await expect(page.getByRole('button', { name: /(?:pause|play) timeline animation/i })).toHaveCount(0)
    for (const step of await steps.all()) {
      await expect(step.locator('.step-number')).toHaveCSS('font-size', '32px')
      await expect(step.locator('h3')).toHaveCSS('font-size', '17px')
      await expect(step.locator('p')).toHaveCSS('font-size', '16px')
      expect(await step.locator('h3, p').evaluateAll(nodes => nodes.every(node => node.scrollWidth <= node.clientWidth + 1))).toBe(true)
    }
    if (!vertical) {
      for (const selector of ['h3', 'p']) {
        const tops = await timeline.locator(selector).evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top))
        expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(1)
      }
    }
    await page.locator('footer').scrollIntoViewIfNeeded()
    await expect(timeline).not.toHaveClass(/is-visible/)
    expect(await fill.evaluate(node => node.getAnimations().every(animation => animation.playState === 'paused'))).toBe(true)
    await timeline.scrollIntoViewIfNeeded()
    await expect(timeline).toHaveClass(/is-visible/)
    await expect(fill).toHaveCSS('animation-name', vertical ? 'about-timeline-down' : 'about-timeline-forward')
    await expect(fill).toHaveCSS('animation-iteration-count', 'infinite')
    await expect(fill).toHaveCSS('animation-duration', '10s')

    const geometry = await timeline.evaluate(node => {
      const box = node.querySelector('.timeline-progress').getBoundingClientRect()
      return {
        sectionRight: node.closest('section').getBoundingClientRect().right,
        line: { x: box.x, y: box.y, width: box.width, height: box.height, right: box.right, bottom: box.bottom },
        dots: Array.from(node.querySelectorAll('.timeline-dot'), dot => {
          const bounds = dot.getBoundingClientRect()
          return { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }
        }),
        delays: Array.from(node.querySelectorAll('.step-number'), number => parseFloat(getComputedStyle(number).animationDelay) * 1000),
      }
    })
    if (vertical) {
      expect(geometry.line.y).toBeCloseTo(geometry.dots[0].y, 1)
      expect(geometry.line.bottom).toBeCloseTo(geometry.dots[4].y, 1)
      expect(geometry.line.x + geometry.line.width / 2).toBeCloseTo(geometry.dots[0].x, 1)
    } else {
      expect(geometry.line.x).toBeCloseTo(geometry.dots[0].x, 1)
      expect(geometry.line.right).toBeCloseTo(geometry.sectionRight, 1)
      expect(geometry.line.right).toBeGreaterThan(geometry.dots[4].x)
      expect(geometry.line.y + geometry.line.height / 2).toBeCloseTo(geometry.dots[0].y, 1)
    }
    const initialBounds = await stepBounds()
    const axis = vertical ? 'y' : 'x'
    const length = vertical ? geometry.line.height : geometry.line.width
    const fractions = geometry.dots.map(dot => (dot[axis] - geometry.dots[0][axis]) / length)
    expect(geometry.delays).toEqual([0, 2000, 4000, 6000, 8000])
    for (const cycle of [0, 10000]) {
      for (let index = 0; index < 5; index++) {
        // Two samples within every dwell verify a genuine stop on both cycles.
        for (const dwell of [200, 800]) {
          await seek(timeline, cycle + index * 2000 + dwell)
          expect(await scaleOf(fill, vertical)).toBeCloseTo(fractions[index], 3)
          for (let checkpoint = 0; checkpoint < 5; checkpoint++) {
            await expect(numbers.nth(checkpoint)).toHaveCSS('color', checkpoint === index ? 'rgb(38, 37, 79)' : 'rgb(181, 181, 199)')
          }
        }
        if (index === 2 && cycle === 0 && [1440, 390].includes(width)) await page.locator('#approach').screenshot({ path: `artifacts/about-timeline-${width}.png`, style: '.site-header { visibility: hidden !important; }' })
        if (index < 4) {
          await seek(timeline, cycle + index * 2000 + 1500)
          expect(await scaleOf(fill, vertical)).toBeCloseTo((fractions[index] + fractions[index + 1]) / 2, 3)
        }
      }
      if (!vertical) {
        await seek(timeline, cycle + 9300)
        expect(await scaleOf(fill, vertical)).toBeCloseTo((fractions[4] + 1) / 2, 3)
        await seek(timeline, cycle + 9600)
        expect(await scaleOf(fill, vertical)).toBe(1)
        await expect(fill).toHaveCSS('opacity', '1')
        if (cycle === 0 && width === 1440) await page.locator('#approach').screenshot({ path: 'artifacts/about-timeline-full-width.png' })
      }
    }
    await seek(timeline, 9900)
    await expect(fill).toHaveCSS('opacity', '0')
    await seek(timeline, 10200)
    expect(await scaleOf(fill, vertical)).toBe(0)
    await expect(fill).toHaveCSS('opacity', '1')
    expect(await stepBounds()).toEqual(initialBounds)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

    // Start fresh: manually seeking animations overrides their CSS playback state.
    await page.reload()
    await timeline.scrollIntoViewIfNeeded()
    await expect(timeline).toHaveClass(/is-visible/)
    await expect(fill).toHaveCSS('animation-play-state', 'running')
    await page.locator('footer').scrollIntoViewIfNeeded()
    await expect(timeline).not.toHaveClass(/is-visible/)
    await expect(fill).toHaveCSS('animation-play-state', 'paused')
    await timeline.scrollIntoViewIfNeeded()
    await expect(timeline).toHaveClass(/is-visible/)
    const before = await fill.evaluate(node => node.getAnimations()[0].currentTime)
    await expect.poll(() => fill.evaluate(node => node.getAnimations()[0].currentTime)).toBeGreaterThan(before)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(fill).toHaveCSS('animation-name', 'none')
    await expect(fill).toHaveCSS('transform', 'none')
    for (const number of await numbers.all()) await expect(number).toHaveCSS('color', 'rgb(38, 37, 79)')
    await expect(page.locator('.timeline-motion-toggle')).toHaveCount(0)
  })
}

for (const width of [1440, 390]) {
  test(`reduced-motion visitors get a static complete timeline at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/about#approach')
    const timeline = page.locator('.about-timeline')
    await expect(timeline.locator('.timeline-progress i')).toHaveCSS('transform', 'none')
    expect(await timeline.evaluate(node => node.getAnimations({ subtree: true }).length)).toBe(0)
    await expect(page.locator('.timeline-motion-toggle')).toHaveCount(0)
  })
}
