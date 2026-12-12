import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { getApiErrorMessage, getFieldErrors } from '../../api/client.js'
import {
  createProduct,
  updateProduct,
} from '../../api/products.js'
import { PRODUCT_TYPES } from '../../constants/productTypes.js'
import { getCurrencySymbol } from '../../lib/format.js'
import { Button } from '../../components/ui/Button.jsx'
import { Field } from '../../components/ui/Field.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { Modal } from '../../components/ui/Modal.jsx'
import { Select } from '../../components/ui/Select.jsx'
import { Textarea } from '../../components/ui/Textarea.jsx'
import {
  emptyProductValues,
  productSchema,
} from './productSchema.js'

const serverFieldMap = {
  Name: 'name',
  Description: 'description',
  Price: 'price',
  Stock: 'stock',
  Type: 'type',
}

export function ProductFormModal({ open, product, onClose, onSaved }) {
  const [serverError, setServerError] = useState('')
  const isEditing = Boolean(product)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: product
      ? {
          name: product.name,
          description: product.description,
          type: product.type,
          price: product.price,
          stock: product.stock,
        }
      : { ...emptyProductValues },
    mode: 'onTouched',
  })

  async function onSubmit(values) {
    setServerError('')

    const payload = {
      name: values.name.trim(),
      description: values.description.trim(),
      type: values.type,
      price: Number(values.price),
      stock: Number(values.stock),
    }

    try {
      const savedProduct = product
        ? await updateProduct(product.id, payload)
        : await createProduct(payload)

      onSaved?.(savedProduct, product ? 'update' : 'create')
    } catch (error) {
      const fieldErrors = getFieldErrors(error)

      Object.entries(fieldErrors).forEach(([key, messages]) => {
        const field = serverFieldMap[key]
        if (!field) return

        setError(field, {
          type: 'server',
          message: Array.isArray(messages) ? messages[0] : String(messages),
        })
      })

      setServerError(getApiErrorMessage(error))
    }
  }

  function handleClose() {
    if (!isSubmitting) onClose?.()
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={isEditing ? 'Editar producto' : 'Nuevo producto'}
      description={
        isEditing
          ? 'Actualiza la información del producto seleccionado.'
          : 'Completa los datos para agregar un producto al inventario.'
      }
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="product-form"
            isLoading={isSubmitting}
          >
            {isEditing ? 'Guardar cambios' : 'Guardar producto'}
          </Button>
        </>
      }
    >
      <form
        id="product-form"
        className="space-y-5"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        {serverError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
          >
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p className="leading-5">{serverError}</p>
          </div>
        )}

        <Field
          label="Nombre"
          htmlFor="product-name"
          error={errors.name?.message}
          required
        >
          <Input
            id="product-name"
            placeholder="Ej. Laptop Pro 14"
            maxLength={120}
            aria-required="true"
            invalid={Boolean(errors.name)}
            aria-describedby={
              errors.name ? 'product-name-error' : undefined
            }
            data-autofocus
            {...register('name')}
          />
        </Field>

        <Field
          label="Descripción"
          htmlFor="product-description"
          error={errors.description?.message}
          hint="Describe brevemente el producto y sus características."
          required
        >
          <Textarea
            id="product-description"
            placeholder="Producto con acabados premium, ideal para uso diario..."
            maxLength={500}
            aria-required="true"
            invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? 'product-description-error' : undefined
            }
            {...register('description')}
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Tipo de producto"
            htmlFor="product-type"
            error={errors.type?.message}
            required
          >
            <Select
              id="product-type"
              aria-required="true"
              invalid={Boolean(errors.type)}
              aria-describedby={
                errors.type ? 'product-type-error' : undefined
              }
              {...register('type')}
            >
              <option value="">Selecciona un tipo</option>
              {PRODUCT_TYPES.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </Select>
          </Field>

          <Field
            label="Precio unitario"
            htmlFor="product-price"
            error={errors.price?.message}
            required
          >
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-sm font-medium text-slate-400">
                {getCurrencySymbol()}
              </span>
              <Input
                id="product-price"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                max="1000000"
                placeholder="0.00"
                className="pl-7"
                aria-required="true"
                invalid={Boolean(errors.price)}
                aria-describedby={
                  errors.price ? 'product-price-error' : undefined
                }
                {...register('price', { valueAsNumber: true })}
              />
            </div>
          </Field>
        </div>

        <Field
          label="Stock disponible"
          htmlFor="product-stock"
          error={errors.stock?.message}
          hint="Cantidad de unidades disponibles en inventario."
          required
        >
          <Input
            id="product-stock"
            type="number"
            inputMode="numeric"
            step="1"
            min="0"
            max="1000000"
            placeholder="0"
            aria-required="true"
            invalid={Boolean(errors.stock)}
            aria-describedby={
              errors.stock ? 'product-stock-error' : undefined
            }
            {...register('stock', { valueAsNumber: true })}
          />
        </Field>
      </form>
    </Modal>
  )
}
