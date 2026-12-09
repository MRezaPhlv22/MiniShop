import { useEffect, useState } from 'react'
import { Search } from 'lucide-react'
import { toast } from 'sonner'
import { ProductDetailModal } from '../components/ProductDetailModal'
import { useCart } from '../context/cart'
import { fetchProducts } from '../lib/api'
import { handleImageError } from '../lib/image'
import { formatPrice } from '../lib/format'
import type { Product } from '../types'

const CATEGORIES = ['Semua', 'Elektronik', 'Fashion', 'Aksesoris'] as const

interface CatalogPageProps {
  refreshKey: number
}

export function CatalogPage({ refreshKey }: CatalogPageProps) {
  const { addToCart } = useCart()
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Semua')
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim())
    }, 300)

    return () => clearTimeout(timeout)
  }, [search])

  useEffect(() => {
    const controller = new AbortController()

    const loadProducts = async () => {
      try {
        const response = await fetchProducts(
          debouncedSearch,
          category === 'Semua' ? '' : category,
          controller.signal,
        )

        if (controller.signal.aborted) {
          return
        }

        setProducts(response)
      } catch (error: unknown) {
        if (controller.signal.aborted) {
          return
        }

        setProducts([])
        toast.error(error instanceof Error ? error.message : 'Gagal memuat produk.')
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadProducts()

    return () => controller.abort()
  }, [debouncedSearch, category, refreshKey])

  function handleAddToCart(product: Product) {
    if (addToCart(product, 1)) {
      toast.success(`${product.name} masuk keranjang.`)
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-[#18181B]">Katalog Produk</h1>
          <p className="mt-2 text-sm text-[#71717A]">Cari dan pilih produk terbaik untuk kebutuhan Anda.</p>
        </div>

        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari produk..."
            className="w-full rounded-full border border-[#E5E4DF] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#18181B] outline-none transition-colors placeholder:text-[#71717A] focus:border-[#D95D39]"
          />
        </div>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={
              category === item
                ? 'rounded-full bg-[#D95D39] px-4 py-2 text-sm font-medium text-white'
                : 'rounded-full border border-[#E5E4DF] bg-[#FFFFFF] px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:border-[#18181B]'
            }
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF]">
              <div className="aspect-[4/3] animate-pulse bg-[#F3F2EE]" />
              <div className="space-y-3 p-4">
                <div className="h-3 w-20 rounded bg-[#F3F2EE]" />
                <div className="h-4 w-3/4 rounded bg-[#F3F2EE]" />
                <div className="h-4 w-1/2 rounded bg-[#F3F2EE]" />
                <div className="h-9 w-full rounded-full bg-[#F3F2EE]" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF] p-12 text-center text-[#71717A]">
          Tidak ada produk yang cocok dengan kriteria Anda.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <article
              key={product.id}
              className="overflow-hidden rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF]"
            >
              <button
                type="button"
                onClick={() => setSelectedProduct(product)}
                aria-label={`Lihat detail ${product.name}`}
                className="block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#F3F2EE]"
              >
                <img
                  src={product.image_url}
                  alt={product.name}
                  onError={handleImageError}
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                />
              </button>

              <div className="space-y-2 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#71717A]">
                  {product.category}
                </p>

                <button
                  type="button"
                  onClick={() => setSelectedProduct(product)}
                  className="block w-full text-left"
                >
                  <h2 className="font-heading text-base font-semibold text-[#18181B] hover:text-[#D95D39]">
                    {product.name}
                  </h2>
                </button>

                <p className="font-numeric text-lg font-semibold text-[#18181B]">
                  {formatPrice(product.price)}
                </p>

                {product.stock === 0 ? (
                  <span className="inline-flex w-fit rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-600">
                    Habis
                  </span>
                ) : product.stock < 5 ? (
                  <p className="text-xs font-medium text-red-500">Sisa stok {product.stock}</p>
                ) : (
                  <p className="text-xs text-[#71717A]">Stok {product.stock}</p>
                )}

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="flex-1 rounded-full border border-[#18181B] px-4 py-2 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#18181B] hover:text-[#FAF9F6]"
                  >
                    Detail
                  </button>
                  <button
                    type="button"
                    disabled={product.stock === 0}
                    onClick={() => handleAddToCart(product)}
                    className="flex-1 rounded-full bg-[#D95D39] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#C04D2B] disabled:cursor-not-allowed disabled:bg-[#E5E4DF] disabled:text-[#71717A]"
                  >
                    + Keranjang
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <ProductDetailModal key={selectedProduct?.id ?? 'closed'} product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  )
}
