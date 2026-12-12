import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { ProtectedRoute } from './auth/ProtectedRoute.jsx'
import { PublicOnlyRoute } from './auth/PublicOnlyRoute.jsx'
import { AppShell } from './components/layout/AppShell.jsx'
import { FullScreenLoader } from './components/ui/FullScreenLoader.jsx'
import { NotFoundPage } from './pages/NotFoundPage.jsx'

const LoginPage = lazy(() =>
  import('./features/auth/LoginPage.jsx').then((module) => ({
    default: module.LoginPage,
  })),
)

const ProductsPage = lazy(() =>
  import('./features/products/ProductsPage.jsx').then((module) => ({
    default: module.ProductsPage,
  })),
)

export default function App() {
  return (
    <>
      <Suspense fallback={<FullScreenLoader label="Cargando aplicación..." />}>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <AppShell />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<Navigate to="/productos" replace />} />
            <Route path="/productos" element={<ProductsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>

      <Toaster richColors position="top-right" closeButton />
    </>
  )
}
