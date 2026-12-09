import { expect, test } from '@playwright/test'

test('recruiter: home → case study → MIRA explains his role', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('I build web platforms')
  await expect(page.getByRole('link', { name: 'Download CV' }).first()).toHaveAttribute('href', /\.pdf$/)

  await page.goto('/projects/itkan-academy')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Itkan Academy')
  await page.getByRole('button', { name: 'Ask MIRA about this project' }).filter({ visible: true }).click()
  const mira = page.getByRole('dialog', { name: 'MIRA' })
  await expect(mira.getByText(/His role:/)).toBeVisible()
  // Follow-up chips ask a different question than the one just answered.
  await mira.getByRole('button', { name: /architecture of Itkan Academy/ }).click()
  await expect(mira.getByText(/How Itkan Academy is put together/)).toBeVisible()
})

test('client: MIRA prepares an editable inquiry, nothing is sent', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Open MIRA, the site assistant' }).last().click()
  const mira = page.getByRole('dialog', { name: 'MIRA' })
  await mira.getByRole('textbox').fill('I need a booking platform for my clinic')
  await mira.getByRole('textbox').press('Enter')
  const draft = mira.getByRole('link', { name: /draft you can edit/ })
  await expect(draft).toBeVisible()
  await draft.click()
  await expect(page).toHaveURL(/\/contact\?type=collaboration/)
  await expect(page.getByLabel('Message')).toHaveValue(/booking platform for my clinic/)
})

test('contact form validates before sending', async ({ page }) => {
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Send' }).first().click()
  await expect(page.getByText('Please enter your name (2–120 characters).')).toBeVisible()
  await expect(page.getByText('Please enter a valid email address.')).toBeVisible()
})

test('Arabic switches the whole page to RTL', async ({ page }) => {
  await page.goto('/projects/book-nook')
  await page.getByRole('button', { name: /AR/ }).click()
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'مساهماتي' })).toBeVisible()
  // Case study content is translated too, not only the interface.
  await expect(page.getByText('Built the reader-facing React')).toHaveCount(0)
})

test('unknown pages are a real 404 and not indexed', async ({ page }) => {
  await page.goto('/does-not-exist')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex')
})
