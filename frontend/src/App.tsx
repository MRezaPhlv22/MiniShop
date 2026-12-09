import { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { CartDrawer } from './components/CartDrawer'
import { Navbar } from './components/Navbar'
import { CartProvider } from './context/CartContext'
import { CatalogPage } from './pages/CatalogPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  const [cartOpen, setCartOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  return (
    <CartProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-[#FAF9F6] text-[#18181B]">
          <Navbar onOpenCart={() => setCartOpen(true)} />

          <main>
            <Routes>
              <Route path="/" element={<CatalogPage refreshKey={refreshKey} />} />
              <Route path="/admin" element={<AdminPage />} />
            </Routes>
          </main>

          <CartDrawer
            open={cartOpen}
            onClose={() => setCartOpen(false)}
            onOrderComplete={() => setRefreshKey((key) => key + 1)}
          />

          <Toaster position="top-right" richColors offset={80} />
        </div>
      </BrowserRouter>
    </CartProvider>
  )
}
