import { Link } from 'react-router-dom'
import { ArrowLeft, Home } from 'lucide-react'
import { useAuth } from '../auth/useAuth.js'
import { Logo } from '../components/layout/Logo.jsx'

export function NotFoundPage() {
  const { isAuthenticated } = useAuth()
  const destination = isAuthenticated ? '/productos' : '/login'

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-md text-center">
        <div className="mb-10 flex justify-center">
          <Logo />
        </div>

        <p className="text-7xl font-black tracking-tighter text-slate-200">
          404
        </p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
          Página no encontrada
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          La página que buscas no existe o fue movida. Regresa al panel para
          continuar gestionando tu inventario.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-2 sm:flex-row">
          <Link
            to={destination}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-700 px-4 text-sm font-semibold text-white shadow-sm shadow-slate-700/25 transition hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-500/40"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Volver al panel
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/30"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Atrás
          </button>
        </div>
      </div>
    </div>
  )
}
