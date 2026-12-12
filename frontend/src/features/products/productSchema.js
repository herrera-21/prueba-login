import { z } from 'zod'
import { PRODUCT_TYPE_VALUES } from '../../constants/productTypes.js'

const priceSchema = z.preprocess(
  (value) =>
    value === '' || value === null || value === undefined || Number.isNaN(value)
      ? undefined
      : Number(value),
  z
    .number({ error: 'Ingresa un precio válido.' })
    .min(0.01, 'El precio debe ser mayor que 0.')
    .max(1_000_000, 'El precio no puede superar 1,000,000.')
    .refine(
      (value) => /^\d+(\.\d{1,2})?$/.test(String(value)),
      'El precio admite como máximo 2 decimales.',
    ),
)

const stockSchema = z.preprocess(
  (value) =>
    value === '' || value === null || value === undefined || Number.isNaN(value)
      ? undefined
      : Number(value),
  z
    .number({ error: 'Ingresa un stock válido.' })
    .int('El stock debe ser un número entero.')
    .min(0, 'El stock no puede ser negativo.')
    .max(1_000_000, 'El stock no puede superar 1,000,000.'),
)

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres.')
    .max(120, 'El nombre no puede superar los 120 caracteres.'),
  description: z
    .string()
    .trim()
    .min(5, 'La descripción debe tener al menos 5 caracteres.')
    .max(500, 'La descripción no puede superar los 500 caracteres.'),
  type: z.enum(PRODUCT_TYPE_VALUES, {
    error: 'Selecciona un tipo de producto.',
  }),
  price: priceSchema,
  stock: stockSchema,
})

export const emptyProductValues = {
  name: '',
  description: '',
  type: '',
  price: '',
  stock: '',
}
