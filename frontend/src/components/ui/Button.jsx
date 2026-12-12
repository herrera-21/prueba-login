import { LoaderCircle } from 'lucide-react'
import { cn } from '../../lib/cn'

const variants = {
  primary:
    'bg-slate-700 text-white shadow-sm shadow-slate-700/25 hover:bg-slate-800 focus-visible:ring-slate-500/40',
  secondary:
    'border border-slate-200 bg-white text-slate-700 shadow-sm hover:border-slate-300 hover:bg-slate-50 focus-visible:ring-slate-400/30',
  ghost:
    'text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-slate-400/30',
  danger:
    'bg-rose-600 text-white shadow-sm shadow-rose-600/20 hover:bg-rose-700 focus-visible:ring-rose-500/40',
  'danger-soft':
    'bg-rose-50 text-rose-700 hover:bg-rose-100 focus-visible:ring-rose-500/30',
}

const sizes = {
  sm: 'h-9 gap-1.5 px-3 text-xs',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-11 gap-2 px-5 text-sm',
}

export function Button({
  children,
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon: LeftIcon,
  type = 'button',
  disabled,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex select-none items-center justify-center rounded-xl font-semibold outline-none transition focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      {isLoading ? (
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : LeftIcon ? (
        <LeftIcon className="h-4 w-4" aria-hidden="true" />
      ) : null}
      {children}
    </button>
  )
}
