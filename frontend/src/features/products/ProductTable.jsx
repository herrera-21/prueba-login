import { Pencil, Trash2 } from 'lucide-react'
import { getProductType } from '../../constants/productTypes.js'
import { cn } from '../../lib/cn.js'
import { formatCurrency } from '../../lib/format.js'
import { ProductTypeBadge, StockBadge } from './ProductBadges.jsx'

function ProductIcon({ type, className }) {
  const config = getProductType(type)
  const Icon = config.icon

  return (
    <div
      className={cn(
        'grid h-10 w-10 shrink-0 place-items-center rounded-xl',
        config.tile,
        className,
      )}
    >
      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
    </div>
  )
}

function RowActions({ product, onEdit, onDelete }) {
  return (
    <div className="flex items-center justify-end gap-1">
      <button
        type="button"
        onClick={() => onEdit(product)}
        className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-500/20"
        aria-label={`Editar ${product.name}`}
        title="Editar producto"
      >
        <Pencil className="h-4 w-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => onDelete(product)}
        className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/20"
        aria-label={`Eliminar ${product.name}`}
        title="Eliminar producto"
      >
        <Trash2 className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

function TableSkeleton() {
  return (
    <>
      <div className="hidden overflow-hidden md:block">
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center gap-4 px-6 py-4"
            >
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
              <div className="flex-1">
                <div className="h-3.5 w-40 animate-pulse rounded bg-slate-100" />
                <div className="mt-2 h-3 w-64 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100" />
              <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
              <div className="h-5 w-24 animate-pulse rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      </div>

      <div className="divide-y divide-slate-100 md:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="space-y-3 p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
              <div className="flex-1">
                <div className="h-3.5 w-32 animate-pulse rounded bg-slate-100" />
                <div className="mt-2 h-3 w-48 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
            <div className="flex gap-2">
              <div className="h-5 w-20 animate-pulse rounded-full bg-slate-100" />
              <div className="h-5 w-24 animate-pulse rounded-full bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

export function ProductTable({
  products,
  loading,
  isAdmin,
  onEdit,
  onDelete,
  emptyState,
}) {
  if (loading && products.length === 0) {
    return <TableSkeleton />
  }

  if (products.length === 0) {
    return emptyState
  }

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full table-fixed text-left">
          <colgroup>
            <col />
            <col className="w-32" />
            <col className="w-28" />
            <col className="w-36" />
            {isAdmin && <col className="w-28" />}
          </colgroup>
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60">
              <th
                scope="col"
                className="px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Producto
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Tipo
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Precio
              </th>
              <th
                scope="col"
                className="px-4 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Stock
              </th>
              {isAdmin && (
                <th
                  scope="col"
                  className="px-4 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500"
                >
                  Acciones
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {products.map((product) => (
              <tr
                key={product.id}
                className="group transition hover:bg-slate-50/70"
              >
                <td className="overflow-hidden px-5 py-4">
                  <div className="flex items-center gap-3">
                    <ProductIcon type={product.type} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {product.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {product.description}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-4 py-4">
                  <ProductTypeBadge type={product.type} />
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-sm font-semibold tabular-nums text-slate-800">
                  {formatCurrency(product.price)}
                </td>
                <td className="whitespace-nowrap px-4 py-4">
                  <StockBadge stock={product.stock} />
                </td>
                {isAdmin && (
                  <td className="px-4 py-4">
                    <RowActions
                      product={product}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-slate-100 md:hidden">
        {products.map((product) => (
          <article key={product.id} className="p-4">
            <div className="flex items-start gap-3">
              <ProductIcon type={product.type} />

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-800">
                  {product.name}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs leading-5 text-slate-500">
                  {product.description}
                </p>
              </div>

              {isAdmin && (
                <RowActions
                  product={product}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <ProductTypeBadge type={product.type} />
              <StockBadge stock={product.stock} />
              <span className="ml-auto text-sm font-semibold tabular-nums text-slate-800">
                {formatCurrency(product.price)}
              </span>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}
