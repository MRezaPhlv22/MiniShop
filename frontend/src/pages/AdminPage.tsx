import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { API_URL } from '../lib/api'
import { handleImageError } from '../lib/image'
import { formatDate, formatPrice } from '../lib/format'
import type { Order, Product } from '../types'

type AdminTab = 'products' | 'orders'

interface ProductFormState {
  name: string
  price: string
  category: string
  stock: string
  image_url: string
  description: string
}

interface ProductModalProps {
  product: Product | null
  onClose: () => void
  onSaved: () => void
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  name: '',
  price: '',
  category: '',
  stock: '',
  image_url: '',
  description: '',
}

function ProductModal({ product, onClose, onSaved }: ProductModalProps) {
  const [form, setForm] = useState<ProductFormState>(
    product
      ? {
          name: product.name,
          price: String(product.price),
          category: product.category,
          stock: String(product.stock),
          image_url: product.image_url,
          description: product.description,
        }
      : EMPTY_PRODUCT_FORM,
  )
  const [submitting, setSubmitting] = useState(false)

  const isEditing = product !== null

  function updateField(field: keyof ProductFormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const price = Number(form.price)
    const stock = Number(form.stock)

    if (!form.name.trim() || !form.category.trim() || !form.image_url.trim() || !form.description.trim()) {
      toast.error('Nama, kategori, URL gambar, dan deskripsi wajib diisi.')
      return
    }

    if (!Number.isFinite(price) || price < 0) {
      toast.error('Harga harus berupa angka tidak kurang dari 0.')
      return
    }

    if (!Number.isInteger(stock) || stock < 0) {
      toast.error('Stok harus berupa angka bulat tidak kurang dari 0.')
      return
    }

    setSubmitting(true)

    try {
      const payload = {
        name: form.name.trim(),
        price,
        category: form.category.trim(),
        stock,
        image_url: form.image_url.trim(),
        description: form.description.trim(),
      }

      const response = isEditing && product
        ? await fetch(`${API_URL}/products/${product.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch(`${API_URL}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload),
          })

      const responseData: unknown = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(
          typeof responseData === 'object' && responseData !== null && 'message' in responseData
            ? String(responseData.message)
            : 'Simpan produk gagal.',
        )
      }

      toast.success(isEditing && product ? 'Produk diperbarui.' : 'Produk ditambahkan.')
      onSaved()
      onClose()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Simpan produk gagal.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      >
        <motion.div
          className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF]"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-center justify-between border-b border-[#E5E4DF] px-6 py-4">
            <h2 className="font-heading text-lg font-bold text-[#18181B]">
              {isEditing && product ? 'Edit Produk' : 'Tambah Produk'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup form produk"
              className="rounded-full p-2 text-[#71717A] transition-colors hover:bg-[#F3F2EE] hover:text-[#18181B]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            <div>
              <label
                htmlFor="product-name"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#71717A]"
              >
                Nama Produk
              </label>
              <input
                id="product-name"
                type="text"
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                placeholder="Nama Produk"
                required
                className="w-full rounded-xl border border-[#E5E4DF] bg-[#FAFAF9] px-4 py-2.5 text-sm text-[#18181B] outline-none transition-colors placeholder:text-[#71717A] focus:border-[#D95D39]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="product-price"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#71717A]"
                >
                  Harga
                </label>
                <input
                  id="product-price"
                  type="number"
                  value={form.price}
                  onChange={(event) => updateField('price', event.target.value)}
                  placeholder="Harga"
                  min={0}
                  required
                  className="w-full rounded-xl border border-[#E5E4DF] bg-[#FAFAF9] px-4 py-2.5 text-sm text-[#18181B] outline-none transition-colors focus:border-[#D95D39]"
                />
              </div>

              <div>
                <label
                  htmlFor="product-category"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#71717A]"
                >
                  Kategori
                </label>
                <input
                  id="product-category"
                  type="text"
                  value={form.category}
                  onChange={(event) => updateField('category', event.target.value)}
                  placeholder="Kategori"
                  required
                  className="w-full rounded-xl border border-[#E5E4DF] bg-[#FAFAF9] px-4 py-2.5 text-sm text-[#18181B] outline-none transition-colors placeholder:text-[#71717A] focus:border-[#D95D39]"
                />
              </div>

              <div>
                <label
                  htmlFor="product-stock"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#71717A]"
                >
                  Stok
                </label>
                <input
                  id="product-stock"
                  type="number"
                  value={form.stock}
                  onChange={(event) => updateField('stock', event.target.value)}
                  placeholder="Stok"
                  min={0}
                  required
                  className="w-full rounded-xl border border-[#E5E4DF] bg-[#FAFAF9] px-4 py-2.5 text-sm text-[#18181B] outline-none transition-colors focus:border-[#D95D39]"
                />
              </div>

              <div>
                <label
                  htmlFor="product-image-url"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#71717A]"
                >
                  URL Gambar
                </label>
                <input
                  id="product-image-url"
                  type="url"
                  value={form.image_url}
                  onChange={(event) => updateField('image_url', event.target.value)}
                  placeholder="URL Gambar"
                  required
                  className="w-full rounded-xl border border-[#E5E4DF] bg-[#FAFAF9] px-4 py-2.5 text-sm text-[#18181B] outline-none transition-colors placeholder:text-[#71717A] focus:border-[#D95D39]"
                />
              </div>
            </div>

            {form.image_url && (
              <div className="overflow-hidden rounded-xl border border-[#E5E4DF]">
                <img
                  src={form.image_url}
                  alt={form.name || 'Preview produk'}
                  onError={handleImageError}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="product-description"
                className="mb-1 block text-xs font-semibold uppercase tracking-wide text-[#71717A]"
              >
                Deskripsi
              </label>
              <textarea
                id="product-description"
                value={form.description}
                onChange={(event) => updateField('description', event.target.value)}
                placeholder="Deskripsi"
                rows={4}
                required
                className="w-full rounded-xl border border-[#E5E4DF] bg-[#FAFAF9] px-4 py-2.5 text-sm text-[#18181B] outline-none transition-colors placeholder:text-[#71717A] focus:border-[#D95D39]"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#E5E4DF] px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F3F2EE]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-[#D95D39] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C04D2B] disabled:cursor-not-allowed disabled:bg-[#E5E4DF] disabled:text-[#71717A]"
              >
                {submitting ? 'Menyimpan...' : isEditing && product ? 'Simpan Perubahan' : 'Tambah Produk'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

interface OrderDetailModalProps {
  order: Order | null
  onClose: () => void
}

function OrderDetailModal({ order, onClose }: OrderDetailModalProps) {
  return (
    <AnimatePresence>
      {order && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF]"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E4DF] px-6 py-4">
              <h2 className="font-heading text-lg font-bold text-[#18181B]">Detail Order</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail order"
                className="rounded-full p-2 text-[#71717A] transition-colors hover:bg-[#F3F2EE] hover:text-[#18181B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {order && (
              <div className="space-y-4 p-6">
                <div className="flex flex-wrap gap-2 text-sm text-[#71717A]">
                  <span>
                    Nomor Order:{' '}
                    <span className="font-mono font-semibold text-[#18181B]">{order.order_number}</span>
                  </span>
                  <span>Status: {order.status}</span>
                </div>

                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E4DF] bg-[#FAFAF9] p-4"
                  >
                    <div>
                      <p className="font-heading text-sm font-semibold text-[#18181B]">
                        {item.product.name}
                      </p>
                      <p className="mt-1 text-xs text-[#71717A]">
                        x {item.quantity} @ {formatPrice(item.price)}
                      </p>
                    </div>
                    <p className="font-numeric text-sm font-semibold text-[#18181B]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}

                <div className="flex items-center justify-between border-t border-[#E5E4DF] pt-4">
                  <span className="text-sm font-medium text-[#71717A]">Total Pembayaran</span>
                  <span className="font-numeric text-lg font-semibold text-[#18181B]">
                    {formatPrice(order.total_amount)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="w-full rounded-full bg-[#D95D39] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C04D2B]"
                >
                  Tutup
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function AdminPage() {
  const [tab, setTab] = useState<AdminTab>('products')
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [ordersLoading, setOrdersLoading] = useState(false)
  const [modalProduct, setModalProduct] = useState<Product | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [orderDetail, setOrderDetail] = useState<Order | null>(null)

  const loadProducts = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const response = await fetch(`${API_URL}/products`, {
          signal,
          headers: { Accept: 'application/json' },
        })

        if (signal?.aborted) {
          return
        }

        if (!response.ok) {
          throw new Error('Gagal memuat produk.')
        }

        setProducts((await response.json()) as Product[])
      } catch (error) {
        if (signal?.aborted) {
          return
        }

        setProducts([])
        toast.error(error instanceof Error ? error.message : 'Gagal memuat produk.')
      } finally {
        if (!signal?.aborted) {
          setProductsLoading(false)
        }
      }
    },
    [],
  )

  useEffect(() => {
    const controller = new AbortController()

    const load = async () => {
      await loadProducts(controller.signal)
    }

    void load()

    return () => controller.abort()
  }, [loadProducts])

  useEffect(() => {
    if (tab !== 'orders') {
      return
    }

    const controller = new AbortController()

    const loadOrders = async () => {
      setOrdersLoading(true)

      try {
        const response = await fetch(`${API_URL}/orders`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        })

        if (controller.signal.aborted) {
          return
        }

        if (!response.ok) {
          throw new Error('Gagal memuat order.')
        }

        setOrders((await response.json()) as Order[])
      } catch (error) {
        if (controller.signal.aborted) {
          return
        }

        setOrders([])
        toast.error(error instanceof Error ? error.message : 'Gagal memuat order.')
      } finally {
        if (!controller.signal.aborted) {
          setOrdersLoading(false)
        }
      }
    }

    void loadOrders()

    return () => controller.abort()
  }, [tab])

  function openCreateModal() {
    setModalProduct(null)
    setIsModalOpen(true)
  }

  function openEditModal(product: Product) {
    setModalProduct(product)
    setIsModalOpen(true)
  }

  function handleDelete(product: Product) {
    setProductToDelete(product)
  }

  function confirmDeleteProduct() {
    if (!productToDelete) {
      return
    }

    void (async () => {
      const response = await fetch(`${API_URL}/products/${productToDelete.id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        toast.error('Hapus produk gagal.')
        return
      }

      toast.success('Produk berhasil dihapus.')
      setProductToDelete(null)
      await loadProducts()
    })();
  }

  function handleOrderDetail(order: Order) {
    setOrderDetail(order)
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <header>
        <h1 className="font-heading text-3xl font-bold text-[#18181B]">Admin Dashboard</h1>
        <p className="mt-2 text-sm text-[#71717A]">Kelola produk dan pantau pesanan toko.</p>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('products')}
          className={
            tab === 'products'
              ? 'rounded-full bg-[#D95D39] px-5 py-2.5 text-sm font-semibold text-white'
              : 'rounded-full border border-[#E5E4DF] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:border-[#18181B]'
          }
        >
          Kelola Produk
        </button>

        <button
          type="button"
          onClick={() => setTab('orders')}
          className={
            tab === 'orders'
              ? 'rounded-full bg-[#D95D39] px-5 py-2.5 text-sm font-semibold text-white'
              : 'rounded-full border border-[#E5E4DF] bg-[#FFFFFF] px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:border-[#18181B]'
          }
        >
          Daftar Order
        </button>
      </div>

      {tab === 'products' && (
        <section className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-xl font-semibold text-[#18181B]">Kelola Produk</h2>
            <button
              type="button"
              onClick={openCreateModal}
              className="rounded-full bg-[#D95D39] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C04D2B]"
            >
              <span className="inline-flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Tambah Produk
              </span>
            </button>
          </div>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF]">
            {productsLoading ? (
              <div className="p-12 text-center text-sm text-[#71717A]">Memuat produk...</div>
            ) : products.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#71717A]">Belum ada produk.</div>
            ) : (
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead className="bg-[#FAFAF9] text-xs uppercase tracking-wide text-[#71717A]">
                  <tr>
                    <th className="px-4 py-3">Produk</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Harga</th>
                    <th className="px-4 py-3">Stok</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E4DF]">
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.image_url}
                            alt={product.name}
                            onError={handleImageError}
                            className="h-12 w-12 rounded-xl border border-[#E5E4DF] object-cover"
                          />
                          <span className="font-medium text-[#18181B]">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#71717A]">{product.category}</td>
                      <td className="px-4 py-3 font-numeric text-[#18181B]">{formatPrice(product.price)}</td>
                      <td className="px-4 py-3 text-[#71717A]">{product.stock}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="rounded-full border border-[#18181B] p-2 text-[#18181B] transition-colors hover:bg-[#18181B] hover:text-[#FAF9F6]"
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            className="rounded-full border border-[#D95D39] p-2 text-[#D95D39] transition-colors hover:bg-[#D95D39] hover:text-[#FFFFFF]"
                            aria-label={`Hapus ${product.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      )}

      {tab === 'orders' && (
        <section className="mt-8">
          <h2 className="font-heading text-xl font-semibold text-[#18181B]">Daftar Order</h2>

          {ordersLoading ? (
            <div className="mt-6 rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF] p-12 text-center text-sm text-[#71717A]">
              Memuat order...
            </div>
          ) : orders.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF] p-12 text-center text-sm text-[#71717A]">
              Belum ada order.
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF]">
              <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                <thead className="bg-[#FAFAF9] text-xs uppercase tracking-wide text-[#71717A]">
                  <tr>
                    <th className="px-4 py-3">Nomor Order</th>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Nama Pembeli</th>
                    <th className="px-4 py-3">Total Item</th>
                    <th className="px-4 py-3">Total Pembayaran</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E4DF]">
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="px-4 py-3 font-mono font-semibold text-[#18181B]">
                        {order.order_number}
                      </td>
                      <td className="px-4 py-3 text-[#71717A]">{formatDate(order.created_at)}</td>
                      <td className="px-4 py-3 text-[#18181B]">{order.customer_name}</td>
                      <td className="px-4 py-3 text-[#71717A]">
                        {order.items.reduce((total, item) => total + item.quantity, 0)}
                      </td>
                      <td className="px-4 py-3 font-numeric text-[#18181B]">
                        {formatPrice(order.total_amount)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#F3F2EE] px-3 py-1 text-xs font-medium text-[#71717A]">
                          {order.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleOrderDetail(order)}
                          className="rounded-full border border-[#18181B] px-4 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#18181B] hover:text-[#FAF9F6]"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {productToDelete && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => setProductToDelete(null)}
        >
          <motion.div
            className="w-full max-w-md rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF] p-6"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
          >
            <h2 className="font-heading text-lg font-bold text-[#18181B]">Hapus Produk?</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#71717A]">
              Produk "{productToDelete.name}" akan dihapus permanen. Tindakan ini tidak bisa
              dibatalkan.
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                className="rounded-full border border-[#E5E4DF] px-5 py-2.5 text-sm font-medium text-[#18181B] transition-colors hover:bg-[#F3F2EE]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={confirmDeleteProduct}
                className="rounded-full bg-[#D95D39] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C04D2B]"
              >
                Hapus Produk
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}

      {isModalOpen && (
        <ProductModal
          key={modalProduct ? `edit-${modalProduct.id}` : 'create'}
          product={modalProduct}
          onClose={() => setIsModalOpen(false)}
          onSaved={() => void loadProducts()}
        />
      )}

      <OrderDetailModal order={orderDetail} onClose={() => setOrderDetail(null)} />
    </div>
  )
}
