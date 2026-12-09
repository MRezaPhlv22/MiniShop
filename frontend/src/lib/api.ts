import type { Product } from '../types'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'

export async function fetchProducts(
  search: string,
  category: string,
  signal?: AbortSignal,
): Promise<Product[]> {
  const params = new URLSearchParams()

  if (search) {
    params.set('search', search)
  }

  if (category) {
    params.set('category', category)
  }

  const query = params.toString()
  const response = await fetch(`${API_URL}/products${query ? `?${query}` : ''}`, {
    signal,
    headers: { Accept: 'application/json' },
  })

  if (!response.ok) {
    throw new Error('Gagal memuat produk.')
  }

  return (await response.json()) as Product[]
}
