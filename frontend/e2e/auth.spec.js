import { expect, test } from '@playwright/test'

async function loginAs(page, email, password) {
  await page.goto('/login')
  await page.locator('#email').fill(email)
  await page.locator('#password').fill(password)
  await page.getByRole('button', { name: 'Entrar al panel' }).click()
  await expect(page).toHaveURL(/\/productos$/)
  await expect(
    page.getByRole('heading', { name: 'Productos', exact: true }),
  ).toBeVisible()
}

test('redirige al login cuando no hay sesión', async ({ page }) => {
  await page.goto('/productos')

  await expect(page).toHaveURL(/\/login$/)
  await expect(
    page.getByRole('heading', { name: 'Iniciar sesión' }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Aplicación de inventario' }),
  ).toBeVisible()
  await expect(page.getByText('Usuarios de prueba')).toHaveCount(0)

  await page.screenshot({
    path: '../docs/screenshots/login.png',
    fullPage: true,
  })
})

test('muestra un error con credenciales incorrectas', async ({ page }) => {
  await page.goto('/login')
  await page.locator('#email').fill('admin@demo.com')
  await page.locator('#password').fill('ClaveIncorrecta!')
  await page.getByRole('button', { name: 'Entrar al panel' }).click()

  await expect(
    page.getByText(
      'El correo electrónico o la contraseña no son correctos.',
    ),
  ).toBeVisible()
  await expect(page).toHaveURL(/\/login$/)
})

test('guarda el JWT al iniciar sesión y lo elimina al salir', async ({
  page,
}) => {
  await loginAs(page, 'admin@demo.com', 'Admin123!')

  const token = await page.evaluate(() =>
    window.localStorage.getItem('stockly.auth.token'),
  )
  expect(token).toBeTruthy()

  await page.getByRole('button', { name: 'Salir' }).click()

  await expect(page).toHaveURL(/\/login$/)

  const tokenAfterLogout = await page.evaluate(() =>
    window.localStorage.getItem('stockly.auth.token'),
  )
  expect(tokenAfterLogout).toBeNull()
})
