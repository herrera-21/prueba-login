import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { useAuth } from '../useAuth.js'
import { ProtectedRoute } from '../ProtectedRoute.jsx'

vi.mock('../useAuth.js', () => ({
  useAuth: vi.fn(),
}))

function renderProtectedRoute() {
  return render(
    <MemoryRouter initialEntries={['/productos']}>
      <Routes>
        <Route path="/login" element={<div>Pantalla de login</div>} />
        <Route
          path="/productos"
          element={
            <ProtectedRoute>
              <div>Panel de productos</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('muestra el loader mientras se valida la sesión', () => {
    useAuth.mockReturnValue({ status: 'loading' })

    renderProtectedRoute()

    expect(
      screen.getByText('Verificando tu sesión...'),
    ).toBeInTheDocument()
  })

  it('redirige al login cuando no hay sesión', () => {
    useAuth.mockReturnValue({ status: 'anonymous' })

    renderProtectedRoute()

    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
  })

  it('renderiza el contenido cuando la sesión es válida', () => {
    useAuth.mockReturnValue({ status: 'authenticated' })

    renderProtectedRoute()

    expect(screen.getByText('Panel de productos')).toBeInTheDocument()
  })
})
