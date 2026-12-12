import { describe, expect, it } from 'vitest'
import { productSchema } from '../productSchema.js'

const validProduct = {
  name: 'Laptop Pro 14',
  description: 'Portátil ligero con 16 GB de RAM.',
  type: 'Electronics',
  price: 1299.99,
  stock: 12,
}

describe('productSchema', () => {
  it('acepta un producto válido y recorta los textos', () => {
    const result = productSchema.safeParse({
      ...validProduct,
      name: '  Laptop Pro 14  ',
    })

    expect(result.success).toBe(true)
    expect(result.data.name).toBe('Laptop Pro 14')
  })

  it.each([
    ['precio cero', { price: 0 }],
    ['precio negativo', { price: -10 }],
    ['precio con más de dos decimales', { price: 12.345 }],
    ['precio superior al máximo', { price: 1_000_001 }],
    ['stock negativo', { stock: -1 }],
    ['stock decimal', { stock: 1.5 }],
    ['tipo inválido', { type: 'Invalid' }],
    ['nombre demasiado corto', { name: 'A' }],
    ['descripción demasiado corta', { description: 'Cor' }],
  ])('rechaza %s', (_caseName, overrides) => {
    const result = productSchema.safeParse({
      ...validProduct,
      ...overrides,
    })

    expect(result.success).toBe(false)
  })

  it('rechaza los campos vacíos obligatorios', () => {
    const result = productSchema.safeParse({
      name: '',
      description: '',
      type: '',
      price: '',
      stock: '',
    })

    expect(result.success).toBe(false)
    expect(result.error.issues).toHaveLength(5)
  })
})
