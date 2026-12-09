import { useEffect, useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import type { CartItem, Product } from '../types'
import { CartContext } from './cart'

const STORAGE_KEY = 'minishop-cart'

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as CartItem[]) : []
  } catch {
    return []
  }
}

function isQuantityValid(product: Product, quantity: number): boolean {
  if (!Number.isInteger(quantity) || quantity < 1) {
    toast.error('Jumlah minimal 1.')
    return false
  }

  if (quantity > product.stock) {
    toast.error(`Stok ${product.name} tinggal ${product.stock}.`)
    return false
  }

  return true
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(readStoredCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  function addToCart(product: Product, quantity: number): boolean {
    if (!isQuantityValid(product, quantity)) {
      return false
    }

    const existing = items.find((item) => item.product.id === product.id)
    const nextQuantity = (existing?.quantity ?? 0) + quantity

    if (nextQuantity > product.stock) {
      toast.error(`Stok ${product.name} tinggal ${product.stock}.`)
      return false
    }

    setItems((current) =>
      existing
        ? current.map((item) =>
            item.product.id === product.id ? { ...item, quantity: nextQuantity } : item,
          )
        : [...current, { product, quantity }],
    )

    return true
  }

  function updateQuantity(productId: number, quantity: number) {
    const item = items.find((entry) => entry.product.id === productId)

    if (!item || !isQuantityValid(item.product, quantity)) {
      return
    }

    setItems((current) =>
      current.map((entry) =>
        entry.product.id === productId ? { ...entry, quantity } : entry,
      ),
    )
  }

  function removeFromCart(productId: number) {
    setItems((current) => current.filter((entry) => entry.product.id !== productId))
  }

  function clearCart() {
    setItems([])
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  return (
    <CartContext.Provider
      value={{ items, totalItems, subtotal, addToCart, updateQuantity, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  )
}
