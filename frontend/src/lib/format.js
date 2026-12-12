const locale = import.meta.env.VITE_LOCALE || 'es-419'
const currency = import.meta.env.VITE_CURRENCY || 'USD'

export function formatCurrency(value) {
  const amount = Number(value) || 0

  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatNumber(value) {
  return new Intl.NumberFormat(locale).format(Number(value) || 0)
}

export function getCurrencySymbol() {
  const parts = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    currencyDisplay: 'narrowSymbol',
  }).formatToParts(0)

  return parts.find((part) => part.type === 'currency')?.value ?? '$'
}
