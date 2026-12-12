import { Boxes, LoaderCircle } from 'lucide-react'

export function FullScreenLoader({ label = 'Cargando...' }) {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-6">
      <div className="flex flex-col items-center gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-slate-500 to-slate-700 text-white shadow-lg shadow-slate-700/25">
          <Boxes className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
          <LoaderCircle
            className="h-4 w-4 animate-spin text-slate-600"
            aria-hidden="true"
          />
          {label}
        </div>
      </div>
    </div>
  )
}
