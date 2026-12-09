import { createContext, useContext } from 'react'
import type { CartItem, Product } from '../types'

export interface CartContextValue {
  items: CartItem[]
  totalItems: number
  subtotal: number
  addToCart: (product: Product, quantity: number) => boolean
  updateQuantity: (productId: number, quantity: number) => void
  removeFromCart: (productId: number) => void
  clearCart: () => void
}

export const CartContext = createContext<CartContextValue | null>(null)

export function useCart(): CartContextValue {
  const context = useContext(CartContext)

  if (!context) {
    throw new Error('useCart harus digunakan di dalam CartProvider.')
  }

  return context
}
