import { Boxes } from 'lucide-react'
import { cn } from '../../lib/cn'

export function Logo({ variant = 'dark', showSubtitle = true, className }) {
  const isLight = variant === 'light'

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-slate-500 to-slate-700 text-white shadow-lg shadow-slate-700/25">
        <Boxes className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p
          className={cn(
            'text-[15px] font-semibold leading-none tracking-tight',
            isLight ? 'text-white' : 'text-slate-900',
          )}
        >
          Stockly
        </p>
        {showSubtitle && (
          <p
            className={cn(
              'mt-1 text-[11px] font-medium leading-none',
              isLight ? 'text-slate-300/80' : 'text-slate-500',
            )}
          >
            Gestión de inventario
          </p>
        )}
      </div>
    </div>
  )
}
