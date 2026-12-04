import { expect, test } from '@playwright/test'

test.describe('Frontend', () => {
  test('renders the home page', async ({ page }) => {
    await page.goto('http://localhost:3000')

    await expect(page).toHaveTitle(/Escuela de arte número diez/)
    await expect(page.locator('main')).toBeVisible()
    await expect(page.locator('.blog-card').first()).toBeVisible()
  })
})
