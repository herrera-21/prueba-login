import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  PackagePlus,
  PackageSearch,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { getApiErrorMessage } from '../../api/client.js'
import {
  deleteProduct,
  fetchProductStats,
  fetchProducts,
} from '../../api/products.js'
import { useAuth } from '../../auth/useAuth.js'
import { Button } from '../../components/ui/Button.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { Select } from '../../components/ui/Select.jsx'
import { PRODUCT_TYPES } from '../../constants/productTypes.js'
import { useDebouncedValue } from '../../hooks/useDebouncedValue.js'
import { cn } from '../../lib/cn.js'
import { DeleteProductDialog } from './DeleteProductDialog.jsx'
import { ProductFormModal } from './ProductFormModal.jsx'
import { ProductStats } from './ProductStats.jsx'
import { ProductTable } from './ProductTable.jsx'

const PAGE_SIZE = 8

const sortOptions = [
  { value: 'recent', label: 'Más recientes', sortBy: 'recent', sortDir: 'desc' },
  { value: 'name-asc', label: 'Nombre (A–Z)', sortBy: 'name', sortDir: 'asc' },
  { value: 'name-desc', label: 'Nombre (Z–A)', sortBy: 'name', sortDir: 'desc' },
  { value: 'price-asc', label: 'Precio (menor)', sortBy: 'price', sortDir: 'asc' },
  { value: 'price-desc', label: 'Precio (mayor)', sortBy: 'price', sortDir: 'desc' },
  { value: 'stock-asc', label: 'Stock (menor)', sortBy: 'stock', sortDir: 'asc' },
]

function buildPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1)
  }

  const pages = new Set([
    1,
    totalPages,
    currentPage,
    currentPage - 1,
    currentPage + 1,
  ])

  const sortedPages = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b)

  const items = []

  sortedPages.forEach((page, index) => {
    if (index > 0 && page - sortedPages[index - 1] > 1) {
      items.push(`gap-${page}`)
    }
    items.push(page)
  })

  return items
}

function EmptyState({
  hasFilters,
  onClearFilters,
  onCreate,
  isAdmin,
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
        <PackageSearch className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-slate-800">
        {hasFilters ? 'Sin resultados' : 'No hay productos todavía'}
      </h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">
        {hasFilters
          ? 'No encontramos productos que coincidan con la búsqueda o los filtros seleccionados.'
          : isAdmin
            ? 'Agrega tu primer producto para comenzar a construir el inventario.'
            : 'Cuando se registren productos aparecerán en esta lista.'}
      </p>

      {hasFilters ? (
        <Button
          variant="secondary"
          className="mt-5"
          leftIcon={X}
          onClick={onClearFilters}
        >
          Limpiar filtros
        </Button>
      ) : isAdmin ? (
        <Button className="mt-5" leftIcon={Plus} onClick={onCreate}>
          Nuevo producto
        </Button>
      ) : null}
    </div>
  )
}

export function ProductsPage() {
  const { hasRole } = useAuth()
  const isAdmin = hasRole('Admin')

  const [page, setPage] = useState(1)
  const [searchInput, setSearchInput] = useState('')
  const [type, setType] = useState('')
  const [sortValue, setSortValue] = useState('recent')
  const [refreshKey, setRefreshKey] = useState(0)

  const [data, setData] = useState({
    items: [],
    page: 1,
    pageSize: PAGE_SIZE,
    totalItems: 0,
    totalPages: 0,
  })
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [deletingProduct, setDeletingProduct] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const debouncedSearch = useDebouncedValue(searchInput, 350)

  const sortOption = useMemo(
    () =>
      sortOptions.find((option) => option.value === sortValue) ??
      sortOptions[0],
    [sortValue],
  )

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadData() {
      setLoading(true)
      setError('')

      try {
        const [list, statsData] = await Promise.all([
          fetchProducts(
            {
              page,
              pageSize: PAGE_SIZE,
              search: debouncedSearch.trim() || undefined,
              type: type || undefined,
              sortBy: sortOption.sortBy,
              sortDir: sortOption.sortDir,
            },
            controller.signal,
          ),
          fetchProductStats(controller.signal),
        ])

        if (!active) return

        setData(list)
        setStats(statsData)
      } catch (requestError) {
        if (!active || controller.signal.aborted) return
        setError(getApiErrorMessage(requestError))
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()

    return () => {
      active = false
      controller.abort()
    }
  }, [page, debouncedSearch, type, sortOption, refreshKey])

  function refresh() {
    setRefreshKey((key) => key + 1)
  }

  function clearFilters() {
    setSearchInput('')
    setType('')
    setSortValue('recent')
    setPage(1)
  }

  function openCreateModal() {
    setEditingProduct(null)
    setFormOpen(true)
  }

  function openEditModal(product) {
    setEditingProduct(product)
    setFormOpen(true)
  }

  function closeFormModal() {
    setFormOpen(false)
    setEditingProduct(null)
  }

  const handleSaved = useCallback((savedProduct, mode) => {
    setFormOpen(false)
    setEditingProduct(null)

    toast.success(
      mode === 'create'
        ? 'Producto creado correctamente.'
        : 'Producto actualizado correctamente.',
    )

    if (mode === 'create') {
      setPage(1)
    }

    setRefreshKey((key) => key + 1)

    return savedProduct
  }, [])

  async function handleDelete() {
    if (!deletingProduct) return

    setIsDeleting(true)

    try {
      await deleteProduct(deletingProduct.id)
      toast.success('Producto eliminado correctamente.')
      setDeletingProduct(null)

      if (data.items.length === 1 && page > 1) {
        setPage((current) => current - 1)
      } else {
        refresh()
      }
    } catch (requestError) {
      toast.error(getApiErrorMessage(requestError))
    } finally {
      setIsDeleting(false)
    }
  }

  const hasFilters = Boolean(searchInput.trim() || type)
  const pageItems = buildPageItems(data.page, data.totalPages)
  const rangeStart =
    data.totalItems === 0 ? 0 : (data.page - 1) * data.pageSize + 1
  const rangeEnd = Math.min(
    data.page * data.pageSize,
    data.totalItems,
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-600">
            Inventario
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            Productos
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Consulta existencias, precios y tipos de producto del catálogo.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            leftIcon={RefreshCw}
            onClick={refresh}
            disabled={loading}
          >
            Actualizar
          </Button>

          {isAdmin && (
            <Button leftIcon={Plus} onClick={openCreateModal}>
              Nuevo producto
            </Button>
          )}
        </div>
      </div>

      {!isAdmin && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <ShieldAlert
            className="mt-0.5 h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <p>
            <span className="font-semibold">Modo consulta.</span> Tu rol
            permite ver el inventario, pero no crear, editar ni eliminar
            productos.
          </p>
        </div>
      )}

      <ProductStats stats={stats} loading={loading} />

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card sm:p-5">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_200px_200px]">
          <div>
            <label htmlFor="product-search" className="sr-only">
              Buscar productos
            </label>
            <div className="relative">
              <Input
                id="product-search"
                type="search"
                placeholder="Buscar por nombre o descripción..."
                icon={Search}
                className="pr-10"
                value={searchInput}
                onChange={(event) => {
                  setSearchInput(event.target.value)
                  setPage(1)
                }}
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <Select
            aria-label="Filtrar por tipo de producto"
            value={type}
            onChange={(event) => {
              setType(event.target.value)
              setPage(1)
            }}
          >
            <option value="">Todos los tipos</option>
            {PRODUCT_TYPES.map((productType) => (
              <option key={productType.value} value={productType.value}>
                {productType.label}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Ordenar productos"
            value={sortValue}
            onChange={(event) => {
              setSortValue(event.target.value)
              setPage(1)
            }}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <p>{error}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={refresh}>
            Reintentar
          </Button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-slate-800">
              Listado de productos
            </h2>
            {loading && data.items.length > 0 && (
              <RefreshCw
                className="h-3.5 w-3.5 animate-spin text-slate-500"
                aria-label="Actualizando"
              />
            )}
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
            {data.totalItems} {data.totalItems === 1 ? 'producto' : 'productos'}
          </span>
        </div>

        <div
          className={cn(
            'transition-opacity',
            loading && data.items.length > 0 && 'opacity-60',
          )}
        >
          <ProductTable
            products={data.items}
            loading={loading}
            isAdmin={isAdmin}
            onEdit={openEditModal}
            onDelete={setDeletingProduct}
            emptyState={
              <EmptyState
                hasFilters={hasFilters}
                onClearFilters={clearFilters}
                onCreate={openCreateModal}
                isAdmin={isAdmin}
              />
            }
          />
        </div>

        {data.totalItems > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Mostrando{' '}
              <span className="font-semibold text-slate-700">
                {rangeStart}–{rangeEnd}
              </span>{' '}
              de{' '}
              <span className="font-semibold text-slate-700">
                {data.totalItems}
              </span>
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={data.page <= 1 || loading}
                className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página anterior"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              {pageItems.map((item) =>
                typeof item === 'number' ? (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setPage(item)}
                    aria-current={item === data.page ? 'page' : undefined}
                    className={cn(
                      'grid h-8 min-w-8 place-items-center rounded-lg px-2 text-xs font-semibold transition',
                      item === data.page
                        ? 'bg-slate-700 text-white shadow-sm shadow-slate-700/20'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800',
                    )}
                  >
                    {item}
                  </button>
                ) : (
                  <span
                    key={item}
                    className="grid h-8 w-6 place-items-center text-xs text-slate-400"
                  >
                    …
                  </span>
                ),
              )}

              <button
                type="button"
                onClick={() =>
                  setPage((current) =>
                    Math.min(data.totalPages, current + 1),
                  )
                }
                disabled={data.page >= data.totalPages || loading}
                className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Página siguiente"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-400">
        <PackagePlus className="h-3.5 w-3.5" aria-hidden="true" />
        Los cambios se guardan directamente en la base de datos SQL Server.
      </div>

      <ProductFormModal
        key={formOpen ? (editingProduct?.id ?? 'new') : 'closed'}
        open={formOpen}
        product={editingProduct}
        onClose={closeFormModal}
        onSaved={handleSaved}
      />

      <DeleteProductDialog
        open={Boolean(deletingProduct)}
        product={deletingProduct}
        isDeleting={isDeleting}
        onClose={() => {
          if (!isDeleting) setDeletingProduct(null)
        }}
        onConfirm={handleDelete}
      />
    </div>
  )
}
