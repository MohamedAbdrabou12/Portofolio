/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test'

/**
 * Mobile navigation (P010 Phase 1). The drawer used to render inside the header, whose
 * `backdrop-filter` makes it the containing block for `position: fixed` children, so the menu was
 * clipped to the header's height. It is now portalled to <body>. These checks run real interactions
 * at every width the brief lists, in English (LTR) and Arabic (RTL).
 */
const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 1024, 1440]
const LOCALES = [
  { locale: 'en', dir: 'ltr', menu: 'Open menu', close: 'Close menu', projects: 'Projects' },
  { locale: 'ar', dir: 'rtl', menu: 'فتح القائمة', close: 'إغلاق القائمة', projects: 'المشاريع' },
] as const

// Each test sets its own viewport, so the emulated-phone project would only repeat the desktop run.
test.skip(({ isMobile }) => isMobile, 'viewport is set per test')

async function setup(page: Page, width: number, locale: string) {
  await page.setViewportSize({ width, height: width < 768 ? 740 : 900 })
  await page.addInitScript((l) => {
    localStorage.setItem('mai-locale', l)
    sessionStorage.setItem('mai-mira-greeted', '1')
  }, locale)
  await page.goto('/')
}

for (const L of LOCALES) {
  for (const width of WIDTHS) {
    test(`nav ${L.locale} @ ${width}px`, async ({ page }) => {
      await setup(page, width, L.locale)
      await expect(page.locator('html')).toHaveAttribute('dir', L.dir)
      const toggle = page.getByRole('button', { name: L.menu })
      const desktopNav = page.getByRole('navigation', { name: L.locale === 'en' ? 'Primary' : 'التنقل الرئيسي' })

      // No horizontal overflow at any width.
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)

      if (width >= 1024) {
        await expect(toggle).toBeHidden()
        await expect(desktopNav.getByRole('link', { name: L.projects })).toBeVisible()
        return
      }

      // Scroll a little first: the bug only showed once the header turned to glass.
      await page.mouse.wheel(0, 600)
      await page.waitForTimeout(150)
      await toggle.click()
      await expect(toggle).toHaveAttribute('aria-expanded', 'true')
      const drawer = page.getByRole('dialog', { name: /menu|القائمة/i })
      await expect(drawer).toBeVisible()

      // Fully on screen, full height, never clipped by the header.
      const vp = page.viewportSize()!
      const box = (await drawer.boundingBox())!
      expect(box.y).toBeLessThanOrEqual(0.5)
      expect(box.height).toBeGreaterThanOrEqual(vp.height - 1)
      expect(box.x).toBeGreaterThanOrEqual(-0.5)
      expect(box.x + box.width).toBeLessThanOrEqual(vp.width + 0.5)
      // Slides from the inline end: right edge in LTR, left edge in RTL.
      if (L.dir === 'ltr') expect(Math.round(box.x + box.width)).toBe(vp.width)
      else expect(Math.round(box.x)).toBe(0)

      // Every link is reachable and the drawer is the topmost layer, above MIRA's launcher.
      const links = drawer.getByRole('link')
      expect(await links.count()).toBeGreaterThanOrEqual(6)
      const top = await page.evaluate(() => {
        const at = (x: number, y: number) => document.elementFromPoint(x, y)?.closest('[data-menu-layer]') !== null
        return {
          centre: at(window.innerWidth / 2, window.innerHeight / 2),
          miraCorner: at(window.innerWidth - 30, window.innerHeight - 30) && at(30, window.innerHeight - 30),
        }
      })
      expect(top).toEqual({ centre: true, miraCorner: true })

      // Background is locked and inert; focus moved into the drawer.
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden')
      await expect(page.locator('#root')).toHaveAttribute('inert', '')
      await expect(drawer.getByRole('link').first()).toBeFocused()

      // Escape closes and returns focus to the toggle.
      await page.keyboard.press('Escape')
      await expect(drawer).toBeHidden()
      await expect(toggle).toBeFocused()
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden')

      // Backdrop closes.
      await toggle.click()
      await expect(drawer).toBeVisible()
      await page.mouse.click(L.dir === 'ltr' ? 8 : vp.width - 8, vp.height / 2)
      await expect(drawer).toBeHidden()

      // Choosing a destination navigates and closes.
      await toggle.click()
      await drawer.getByRole('link', { name: L.projects }).click()
      await expect(page).toHaveURL(/\/projects$/)
      await expect(drawer).toBeHidden()
      await expect(page.locator('#root')).not.toHaveAttribute('inert', '')
    })
  }
}

test('nav: Tab stays inside the open drawer', async ({ page }) => {
  await setup(page, 390, 'en')
  await page.getByRole('button', { name: 'Open menu' }).click()
  const drawer = page.getByRole('dialog', { name: /menu/i })
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press(i % 3 === 2 ? 'Shift+Tab' : 'Tab')
    expect(await drawer.evaluate((d) => d.contains(document.activeElement))).toBe(true)
  }
})
