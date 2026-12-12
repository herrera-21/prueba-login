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

test.describe.configure({ mode: 'serial' })

test('el administrador puede crear, editar y eliminar productos', async ({
  page,
}) => {
  await loginAs(page, 'admin@demo.com', 'Admin123!')

  await expect(page.getByRole('table')).toBeVisible()
  await expect(page.getByText('Bienvenido, Administrador.'))
    .toBeHidden({ timeout: 8000 })
    .catch(() => {})

  await page.screenshot({
    path: '../docs/screenshots/productos-admin.png',
  })

  const uniqueName = `Producto E2E ${Date.now()}`
  const updatedPrice = '149.99'

  await page.getByRole('button', { name: 'Nuevo producto' }).click()

  const createDialog = page.getByRole('dialog')
  await expect(
    createDialog.getByRole('heading', { name: 'Nuevo producto' }),
  ).toBeVisible()

  await createDialog
    .getByRole('button', { name: 'Guardar producto' })
    .click()

  await expect(
    createDialog.getByText('El nombre debe tener al menos 2 caracteres.'),
  ).toBeVisible()
  await expect(
    createDialog.getByText('La descripción debe tener al menos 5 caracteres.'),
  ).toBeVisible()
  await expect(
    createDialog.getByText('Selecciona un tipo de producto.'),
  ).toBeVisible()
  await expect(
    createDialog.getByText('Ingresa un precio válido.'),
  ).toBeVisible()
  await expect(
    createDialog.getByText('Ingresa un stock válido.'),
  ).toBeVisible()

  await createDialog.locator('#product-name').fill(uniqueName)
  await createDialog
    .locator('#product-description')
    .fill('Producto creado automáticamente por la prueba E2E de Playwright.')
  await createDialog.locator('#product-type').selectOption('Electronics')
  await createDialog.locator('#product-price').fill('125.50')
  await createDialog.locator('#product-stock').fill('9')
  await createDialog
    .getByRole('button', { name: 'Guardar producto' })
    .click()

  await expect(
    page.getByText('Producto creado correctamente.'),
  ).toBeVisible()

  await page.locator('#product-search').fill(uniqueName)

  const row = page.getByRole('row', { name: new RegExp(uniqueName) })
  await expect(row).toBeVisible()

  await row.getByRole('button', { name: `Editar ${uniqueName}` }).click()

  const editDialog = page.getByRole('dialog')
  await expect(
    editDialog.getByRole('heading', { name: 'Editar producto' }),
  ).toBeVisible()

  await editDialog.locator('#product-price').fill(updatedPrice)
  await editDialog
    .getByRole('button', { name: 'Guardar cambios' })
    .click()

  await expect(
    page.getByText('Producto actualizado correctamente.'),
  ).toBeVisible()
  await expect(row).toContainText('149.99')

  await row.getByRole('button', { name: `Eliminar ${uniqueName}` }).click()

  const deleteDialog = page.getByRole('dialog')
  await expect(
    deleteDialog.getByRole('heading', { name: 'Eliminar producto' }),
  ).toBeVisible()

  await deleteDialog
    .getByRole('button', { name: 'Eliminar producto' })
    .click()

  await expect(
    page.getByText('Producto eliminado correctamente.'),
  ).toBeVisible()
  await expect(page.getByText(uniqueName)).toHaveCount(0)
})

test('el usuario de consulta no puede modificar productos', async ({
  page,
}) => {
  await loginAs(page, 'usuario@demo.com', 'Usuario123!')

  await expect(page.getByText('Modo consulta.')).toBeVisible()
  await expect(page.getByRole('table')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Nuevo producto' }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: /^Editar / }),
  ).toHaveCount(0)
  await expect(
    page.getByRole('button', { name: /^Eliminar / }),
  ).toHaveCount(0)

  await expect(page.getByText('Bienvenido, Usuario.'))
    .toBeHidden({ timeout: 8000 })
    .catch(() => {})

  await page.screenshot({
    path: '../docs/screenshots/productos-usuario.png',
  })
})

test.describe('captura móvil', () => {
  test.use({ viewport: { width: 390, height: 852 }, deviceScaleFactor: 2 })

  test('genera la captura del panel en móvil', async ({ page }) => {
    await loginAs(page, 'admin@demo.com', 'Admin123!')

    await expect(page.getByText('Listado de productos')).toBeVisible()
    await expect(page.getByText('Valor del inventario')).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Nuevo producto' }),
    ).toBeVisible()
    await expect(page.getByText('Bienvenido, Administrador.'))
      .toBeHidden({ timeout: 8000 })
      .catch(() => {})
    await page.evaluate(() =>
      window.scrollTo({ top: 0, behavior: 'instant' }),
    )

    await page.screenshot({
      path: '../docs/screenshots/productos-mobile.png',
    })
  })
})
