import {
  CircleDollarSign,
  Package,
  TriangleAlert,
  Warehouse,
} from 'lucide-react'
import { formatCurrency, formatNumber } from '../../lib/format.js'

const cards = [
  {
    key: 'totalProducts',
    label: 'Productos',
    hint: 'En el catálogo',
    icon: Package,
    iconClass: 'bg-slate-100 text-slate-600',
    format: formatNumber,
  },
  {
    key: 'totalStock',
    label: 'Unidades en stock',
    hint: 'Existencias totales',
    icon: Warehouse,
    iconClass: 'bg-sky-50 text-sky-600',
    format: formatNumber,
  },
  {
    key: 'inventoryValue',
    label: 'Valor del inventario',
    hint: 'Precio × existencias',
    icon: CircleDollarSign,
    iconClass: 'bg-emerald-50 text-emerald-600',
    format: formatCurrency,
  },
  {
    key: 'lowStock',
    label: 'Requieren reposición',
    hint: '5 unidades o menos',
    icon: TriangleAlert,
    iconClass: 'bg-amber-50 text-amber-600',
    format: formatNumber,
  },
]

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5"
        >
          <div className="h-9 w-9 rounded-xl bg-slate-100 sm:h-10 sm:w-10" />
          <div className="mt-3 h-6 w-20 rounded bg-slate-100 sm:mt-4 sm:h-7 sm:w-24" />
          <div className="mt-2 h-3 w-28 rounded bg-slate-100 sm:w-32" />
        </div>
      ))}
    </div>
  )
}

export function ProductStats({ stats, loading }) {
  if (loading && !stats) {
    return <StatsSkeleton />
  }

  const values = stats ?? {
    totalProducts: 0,
    totalStock: 0,
    inventoryValue: 0,
    lowStock: 0,
    outOfStock: 0,
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        const value = card.format(values[card.key])

        return (
          <div
            key={card.key}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <div
                className={`grid h-9 w-9 place-items-center rounded-xl sm:h-10 sm:w-10 ${card.iconClass}`}
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>

              {card.key === 'lowStock' && values.outOfStock > 0 && (
                <span className="whitespace-nowrap rounded-full bg-rose-50 px-1.5 py-0.5 text-[9px] font-semibold text-rose-600 ring-1 ring-inset ring-rose-600/15 sm:px-2 sm:text-[10px]">
                  {values.outOfStock} agotado{values.outOfStock === 1 ? '' : 's'}
                </span>
              )}
            </div>

            <p className="mt-3 truncate text-xl font-semibold tracking-tight text-slate-900 sm:mt-4 sm:text-2xl">
              {value}
            </p>
            <p className="mt-0.5 text-[13px] font-medium text-slate-600 sm:text-sm">
              {card.label}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-400 sm:text-[11px]">
              {card.hint}
            </p>
          </div>
        )
      })}
    </div>
  )
}
