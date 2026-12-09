import { ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/cart'

interface NavbarProps {
  onOpenCart: () => void
}

export function Navbar({ onOpenCart }: NavbarProps) {
  const { totalItems } = useCart()

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E4DF] bg-[#FAF9F6]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="font-heading text-xl font-bold tracking-tight text-[#18181B]">
          MiniShop.
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className="text-sm font-medium text-[#18181B] transition-colors hover:text-[#D95D39]"
          >
            Katalog
          </Link>
          <Link
            to="/admin"
            className="text-sm font-medium text-[#71717A] transition-colors hover:text-[#18181B]"
          >
            Admin
          </Link>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex items-center gap-2 rounded-full border border-[#E5E4DF] bg-[#FFFFFF] px-3.5 py-2 text-sm font-medium text-[#18181B] transition-colors hover:border-[#18181B]"

          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Keranjang</span>
            {totalItems > 0 && (
              <span className="font-numeric rounded-full bg-[#D95D39] px-2 py-0.5 text-xs font-semibold text-white">
                {totalItems}
              </span>
            )}
          </button>
        </nav>
      </div>
    </header>
  )
}
