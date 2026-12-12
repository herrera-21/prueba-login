import api from './client'

export async function fetchProducts(params, signal) {
  const { data } = await api.get('/products', { params, signal })
  return data
}

export async function fetchProductStats(signal) {
  const { data } = await api.get('/products/stats', { signal })
  return data
}

export async function fetchProduct(id, signal) {
  const { data } = await api.get(`/products/${id}`, { signal })
  return data
}

export async function createProduct(payload) {
  const { data } = await api.post('/products', payload)
  return data
}

export async function updateProduct(id, payload) {
  const { data } = await api.put(`/products/${id}`, payload)
  return data
}

export async function deleteProduct(id) {
  await api.delete(`/products/${id}`)
}
