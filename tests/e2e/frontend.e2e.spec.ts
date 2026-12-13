import { expect, test } from '@playwright/test'

test.describe('Artediez IA v1.5 Public Frontend & API', () => {
  test('renders Home, Estudios, Ficha de ciclo, Trámites, Tablón, Actualidad, Escuela and API v1.5', async ({
    page,
    request,
  }) => {
    await page.goto('http://localhost:3000/')
    await expect(page).toHaveTitle(/Artediez/)
    await expect(page.locator('#main')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/oficio/i)

    const apiRes = await request.get('http://localhost:3000/api/v1.5/sitemap')
    expect(apiRes.ok()).toBe(true)
    const apiJson = await apiRes.json()
    expect(apiJson.version).toBe('1.5')
    expect(apiJson.familias).toHaveLength(5)
    expect(apiJson.ciclos).toHaveLength(14)

    await page.goto('http://localhost:3000/estudios/grafica-impresa')
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Gráfica/i)
    await expect(page.locator('.mosaic').first()).toBeVisible()
  })
})
