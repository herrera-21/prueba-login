import { Apple, Cpu, Package, Shirt, Sofa } from 'lucide-react'

export const PRODUCT_TYPES = [
  {
    value: 'Electronics',
    label: 'Electrónica',
    icon: Cpu,
    badge: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    dot: 'bg-sky-500',
    tile: 'bg-sky-50 text-sky-600',
  },
  {
    value: 'Clothing',
    label: 'Ropa',
    icon: Shirt,
    badge: 'bg-pink-50 text-pink-700 ring-pink-600/20',
    dot: 'bg-pink-500',
    tile: 'bg-pink-50 text-pink-600',
  },
  {
    value: 'Food',
    label: 'Alimentos',
    icon: Apple,
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    dot: 'bg-amber-500',
    tile: 'bg-amber-50 text-amber-600',
  },
  {
    value: 'Home',
    label: 'Hogar',
    icon: Sofa,
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    dot: 'bg-emerald-500',
    tile: 'bg-emerald-50 text-emerald-600',
  },
  {
    value: 'Other',
    label: 'Otros',
    icon: Package,
    badge: 'bg-slate-100 text-slate-700 ring-slate-600/20',
    dot: 'bg-slate-500',
    tile: 'bg-slate-100 text-slate-600',
  },
]

export const PRODUCT_TYPE_VALUES = PRODUCT_TYPES.map((type) => type.value)

export function getProductType(value) {
  return (
    PRODUCT_TYPES.find((type) => type.value === value) ??
    PRODUCT_TYPES[PRODUCT_TYPES.length - 1]
  )
}
