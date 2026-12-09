import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useCart } from '../context/cart'
import { API_URL } from '../lib/api'
import { handleImageError } from '../lib/image'
import { formatPrice } from '../lib/format'
import type { Order } from '../types'

interface CartDrawerProps {
  open: boolean
  onClose: () => void
  onOrderComplete: () => void
}

export function CartDrawer({ open, onClose, onOrderComplete }: CartDrawerProps) {
  const { items, subtotal, updateQuantity, removeFromCart, clearCart } = useCart()
  const navigate = useNavigate()
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [successOrder, setSuccessOrder] = useState<Order | null>(null)

  async function handleCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (submitting) {
      return
    }

    if (!customerName.trim()) {
      toast.error('Nama pembeli wajib diisi.')
      return
    }

    setSubmitting(true)

    try {
      const response = await fetch(`${API_URL}/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim() || null,
          items: items.map((item) => ({
            product_id: item.product.id,
            quantity: item.quantity,
          })),
        }),
      })

      const responseData: unknown = await response.json().catch(() => ({}))

      if (!response.ok) {
        const errorMessage =
          typeof responseData === 'object' &&
          responseData !== null &&
          'message' in responseData
            ? String(responseData.message)
            : 'Checkout gagal. Silakan coba lagi.'

        throw new Error(errorMessage)
      }

      clearCart()
      setCustomerName('')
      setCustomerEmail('')
      setSuccessOrder(responseData as Order)
      toast.success('Order berhasil dibuat.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Checkout gagal. Silakan coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleBackToShopping() {
    setSuccessOrder(null)
    onClose()
    onOrderComplete()
    navigate('/')
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
          <motion.div
            className="fixed inset-0 z-50 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />

          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#E5E4DF] bg-[#FFFFFF]"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E4DF] px-6 py-4">
              <h2 className="font-heading text-lg font-bold text-[#18181B]">Keranjang Belanja</h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup keranjang"
                className="rounded-full p-2 text-[#71717A] transition-colors hover:bg-[#F3F2EE] hover:text-[#18181B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-[#71717A]">
                  <ShoppingBag className="h-10 w-10" />
                  <p className="text-sm">Keranjang masih kosong.</p>
                </div>
              ) : (
                <ul className="divide-y divide-[#E5E4DF]">
                  {items.map(({ product, quantity }) => (
                    <li key={product.id} className="flex gap-3 py-4">
                      <img
                        src={product.image_url}
                        alt={product.name}
                        onError={handleImageError}
                        className="h-20 w-20 rounded-xl border border-[#E5E4DF] object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-heading text-sm font-semibold text-[#18181B]">
                            {product.name}
                          </p>

                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            aria-label={`Hapus ${product.name}`}
                            className="rounded-full p-1.5 text-[#71717A] transition-colors hover:bg-[#F3F2EE] hover:text-[#D95D39]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="mt-1 font-numeric text-xs text-[#71717A]">
                          {formatPrice(product.price)}
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="flex items-center rounded-full border border-[#E5E4DF]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, quantity - 1)}
                              disabled={quantity <= 1}
                              aria-label="Kurang 1"
                              className="px-2.5 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="font-numeric w-8 text-center text-sm">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(product.id, quantity + 1)}
                              disabled={quantity >= product.stock}
                              aria-label="Tambah 1"
                              className="px-2.5 py-1.5 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className="font-numeric text-sm font-semibold text-[#18181B]">
                            {formatPrice(product.price * quantity)}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-[#E5E4DF] bg-[#FFFFFF] p-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#71717A]">Grand Total</span>
                <span className="font-numeric text-lg font-semibold text-[#18181B]">
                  {formatPrice(subtotal)}
                </span>
              </div>

              <form onSubmit={handleCheckout} className="mt-4 space-y-3">
                <input
                  type="text"
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder="Nama Pembeli"
                  required
                  className="w-full rounded-full border border-[#E5E4DF] bg-[#FAFAF9] px-4 py-2.5 text-sm text-[#18181B] outline-none transition-colors placeholder:text-[#71717A] focus:border-[#D95D39]"
                />

                <input
                  type="email"
                  value={customerEmail}
                  onChange={(event) => setCustomerEmail(event.target.value)}
                  placeholder="Email (opsional)"
                  className="w-full rounded-full border border-[#E5E4DF] bg-[#FAFAF9] px-4 py-2.5 text-sm text-[#18181B] outline-none transition-colors placeholder:text-[#71717A] focus:border-[#D95D39]"
                />

                <button
                  type="submit"
                  disabled={submitting || items.length === 0}
                  className="w-full rounded-full bg-[#D95D39] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C04D2B] disabled:cursor-not-allowed disabled:bg-[#E5E4DF] disabled:text-[#71717A]"
                >
                  {submitting ? 'Memproses...' : 'Checkout Sekarang'}
                </button>
              </form>
            </div>
          </motion.aside>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {successOrder && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setSuccessOrder(null)}
          >
            <motion.div
              className="w-full max-w-md rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF] p-6"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              onClick={(event) => event.stopPropagation()}
            >
              <h2 className="font-heading text-xl font-bold text-[#18181B]">Order Berhasil</h2>
              <p className="mt-1 font-mono text-sm text-[#71717A]">Order number: {successOrder.order_number}</p>

              <div className="mt-4 space-y-2 text-sm text-[#71717A]">
                <p>
                  Pembeli: <span className="font-medium text-[#18181B]">{successOrder.customer_name}</span>
                </p>

                {successOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>
                      {item.product.name} x {item.quantity}
                    </span>
                    <span className="font-numeric">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}

                <div className="flex justify-between border-t border-[#E5E4DF] pt-2 font-semibold text-[#18181B]">
                  <span>Total Bayar</span>
                  <span className="font-numeric">{formatPrice(successOrder.total_amount)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleBackToShopping}
                className="mt-6 w-full rounded-full bg-[#D95D39] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C04D2B]"
              >
                Kembali Belanja
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
