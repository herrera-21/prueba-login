import { getProductType } from '../../constants/productTypes.js'
import { Badge } from '../../components/ui/Badge.jsx'

export function ProductTypeBadge({ type }) {
  const config = getProductType(type)
  const Icon = config.icon

  return (
    <Badge className={config.badge}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {config.label}
    </Badge>
  )
}

export function StockBadge({ stock }) {
  if (stock === 0) {
    return (
      <Badge className="bg-rose-50 text-rose-700 ring-rose-600/20">
        Agotado
      </Badge>
    )
  }

  if (stock <= 5) {
    return (
      <Badge className="bg-amber-50 text-amber-700 ring-amber-600/20">
        Bajo · {stock}
      </Badge>
    )
  }

  return (
    <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-600/20">
      {stock} disponibles
    </Badge>
  )
}
