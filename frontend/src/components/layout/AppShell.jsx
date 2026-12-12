import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  Boxes,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  User,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../../auth/useAuth.js'
import { cn } from '../../lib/cn'
import { Badge } from '../ui/Badge.jsx'
import { Logo } from './Logo.jsx'

const apiDocsUrl =
  import.meta.env.VITE_API_DOCS_URL || 'http://localhost:5080/scalar/v1'

function SidebarContent({ onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pb-6 pt-6">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Navegación principal">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Menú
        </p>

        <NavLink
          to="/productos"
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
              isActive
                ? 'bg-slate-100 text-slate-700'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={cn(
                  'grid h-8 w-8 place-items-center rounded-lg transition',
                  isActive
                    ? 'bg-slate-700 text-white shadow-sm shadow-slate-700/25'
                    : 'bg-slate-100 text-slate-500 group-hover:bg-white',
                )}
              >
                <Package className="h-4 w-4" aria-hidden="true" />
              </span>
              Productos
            </>
          )}
        </NavLink>

        <a
          href={apiDocsUrl}
          target="_blank"
          rel="noreferrer"
          onClick={onNavigate}
          className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500 transition group-hover:bg-white">
            <Boxes className="h-4 w-4" aria-hidden="true" />
          </span>
          API Docs
          <ArrowUpRight
            className="ml-auto h-3.5 w-3.5 text-slate-400"
            aria-hidden="true"
          />
        </a>
      </nav>

      <div className="p-3">
        <p className="px-1 pb-1 text-center text-[10px] font-medium text-slate-400">
          Stockly v1.0 · .NET 10 + React 19
        </p>
      </div>
    </div>
  )
}

function UserAvatar() {
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-slate-500 to-slate-700 text-white shadow-sm shadow-slate-700/25">
      <User className="h-4 w-4" aria-hidden="true" />
    </span>
  )
}

export function AppShell() {
  const { user, hasRole, logout } = useAuth()
  const navigate = useNavigate()
  const isAdmin = hasRole('Admin')
  const [mobileOpen, setMobileOpen] = useState(false)

  function handleLogout() {
    logout()
    toast.success('Sesión cerrada correctamente.')
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    if (!mobileOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {
      if (event.key === 'Escape') setMobileOpen(false)
    }

    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [mobileOpen])

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-slate-200 bg-white lg:block">
        <SidebarContent />
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Logo showSubtitle={false} />
        <div className="flex items-center gap-1.5">
          <UserAvatar />
          <button
            type="button"
            onClick={handleLogout}
            className="grid h-10 w-10 place-items-center rounded-xl text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/20"
            aria-label="Cerrar sesión"
          >
            <LogOut className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-slate-500/20"
            aria-label="Abrir menú"
            aria-expanded={mobileOpen}
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 animate-fade-in bg-slate-950/45 backdrop-blur-[2px]"
            onMouseDown={() => setMobileOpen(false)}
            role="presentation"
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] animate-slide-up bg-white shadow-float">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Cerrar menú"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-6 backdrop-blur lg:flex">
          <p className="text-xs font-medium text-slate-500">
            Panel de inventario
          </p>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <UserAvatar />
              <div className="min-w-0 leading-tight">
                <p className="max-w-[180px] truncate text-sm font-semibold text-slate-800">
                  {user?.fullName}
                </p>
                <p className="max-w-[180px] truncate text-[11px] text-slate-500">
                  {user?.email}
                </p>
              </div>

              <Badge
                className={
                  isAdmin
                    ? 'bg-slate-100 text-slate-700 ring-slate-600/20'
                    : 'bg-slate-100 text-slate-600 ring-slate-500/20'
                }
              >
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {isAdmin ? 'Administrador' : 'Consulta'}
              </Badge>
            </div>

            <span className="h-6 w-px bg-slate-200" aria-hidden="true" />

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Salir
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
