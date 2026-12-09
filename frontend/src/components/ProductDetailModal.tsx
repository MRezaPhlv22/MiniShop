import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, PackageCheck, Plus, X, ZoomIn, ZoomOut } from 'lucide-react'
import { toast } from 'sonner'
import { useCart } from '../context/cart'
import { handleImageError } from '../lib/image'
import { formatPrice } from '../lib/format'
import type { Product } from '../types'

interface ProductDetailModalProps {
  product: Product | null
  onClose: () => void
}

interface PanState {
  x: number
  y: number
}

const ZOOM_MIN = 1
const ZOOM_MAX = 4

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const { addToCart } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [isZoomed, setIsZoomed] = useState(false)
  const [zoomScale, setZoomScale] = useState(ZOOM_MIN)
  const [isDragging, setIsDragging] = useState(false)
  const [pan, setPan] = useState<PanState>({ x: 0, y: 0 })
  const dragRef = useRef<{ startX: number; startY: number; baseX: number; baseY: number } | null>(null)
  const didDragRef = useRef(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const zoomScaleRef = useRef(ZOOM_MIN)

  useEffect(() => {
    zoomScaleRef.current = zoomScale
  }, [zoomScale])

  useEffect(() => {
    const node = containerRef.current

    if (!node || !isZoomed) {
      return
    }

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      const delta = event.deltaY < 0 ? 0.5 : -0.5
      const nextScale = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoomScaleRef.current + delta))
      setZoomScale(nextScale)

      if (nextScale === ZOOM_MIN) {
        setPan({ x: 0, y: 0 })
      }
    }

    node.addEventListener('wheel', handleWheel, { passive: false })

    return () => node.removeEventListener('wheel', handleWheel)
  }, [isZoomed])

  function openZoom() {
    setZoomScale(1)
    setPan({ x: 0, y: 0 })
    setIsZoomed(true)
  }

  function closeZoom() {
    setZoomScale(1)
    setPan({ x: 0, y: 0 })
    setIsZoomed(false)
  }

  function handleImagePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (zoomScale <= ZOOM_MIN) {
      return
    }

    setIsDragging(true)
    dragRef.current = { startX: event.clientX, startY: event.clientY, baseX: pan.x, baseY: pan.y }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handleImagePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current

    if (!drag) {
      return
    }

    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY

    if (Math.abs(deltaX) + Math.abs(deltaY) > 4) {
      didDragRef.current = true
    }

    setPan({ x: drag.baseX + deltaX, y: drag.baseY + deltaY })
  }

  function handleImagePointerUp() {
    setIsDragging(false)
    dragRef.current = null
  }

  function handleImageToggle() {
    if (didDragRef.current) {
      didDragRef.current = false
      return
    }

    const nextScale = zoomScale > ZOOM_MIN ? ZOOM_MIN : 2
    setZoomScale(nextScale)

    if (nextScale === ZOOM_MIN) {
      setPan({ x: 0, y: 0 })
    }
  }

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <motion.div
            className="relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E5E4DF] bg-[#FFFFFF]"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail produk"
              className="absolute top-3 right-3 z-20 rounded-full border border-[#E5E4DF] bg-white/90 p-2 text-[#18181B] shadow-sm backdrop-blur-sm transition-colors hover:bg-[#F3F2EE]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="overflow-y-auto flex-1">
              <button
                type="button"
                onClick={openZoom}
                aria-label={`Perbesar foto ${product.name}`}
                className="group relative block w-full cursor-zoom-in"
              >
                <img
                  src={product.image_url}
                  alt={product.name}
                  onError={handleImageError}
                  className="h-64 w-full object-cover sm:h-72"
                />
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-[#E5E4DF] bg-white/90 px-3 py-1.5 text-xs font-medium text-[#71717A] shadow-sm backdrop-blur-sm transition-colors group-hover:text-[#18181B]">
                  <ZoomIn className="h-3.5 w-3.5" />
                  Klik dua kali untuk memperbesar
                </span>
              </button>

            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#71717A]">
                {product.category}
              </p>

              <h2 className="mt-2 font-heading text-2xl font-bold text-[#18181B]">{product.name}</h2>
              <p className="mt-3 font-numeric text-2xl font-semibold text-[#18181B]">
                {formatPrice(product.price)}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#71717A]">{product.description}</p>

              {product.stock === 0 ? (
                <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-bold text-red-700">
                  <PackageCheck className="h-4 w-4" />
                  Stok Habis
                </p>
              ) : product.stock > 5 ? (
                <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-bold text-emerald-700">
                  <PackageCheck className="h-4 w-4" />
                  Stok: {product.stock} unit
                </p>
              ) : (
                <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-bold text-amber-800">
                  <PackageCheck className="h-4 w-4" />
                  Stok Terbatas: Tersisa {product.stock} unit
                </p>
              )}

              <div className="mt-6 flex items-center justify-end gap-3">
                <div className="inline-flex items-center gap-3 rounded-2xl border border-[#E5E4DF] bg-[#F3F2EE] px-3 py-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    disabled={quantity <= 1}
                    aria-label="Kurang 1"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E4DF] bg-[#FFFFFF] text-[#18181B] transition-all hover:bg-[#F3F2EE] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[2.5rem] text-center font-mono text-base font-semibold tabular-nums text-[#18181B]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.min(product.stock, current + 1))}
                    disabled={quantity >= product.stock}
                    aria-label="Tambah 1"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E4DF] bg-[#FFFFFF] text-[#18181B] transition-all hover:bg-[#F3F2EE] active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  disabled={product.stock === 0}
                  onClick={() => {
                    if (addToCart(product, quantity)) {
                      toast.success(`${product.name} masuk keranjang.`)
                      onClose()
                    }
                  }}
                  className="rounded-full bg-[#D95D39] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#C04D2B] disabled:cursor-not-allowed disabled:bg-[#E5E4DF] disabled:text-[#71717A]"
                >
                  Masukkan Keranjang
                </button>
              </div>

              {quantity >= product.stock && (
                <p className="mt-2 text-xs text-[#71717A]">Maksimal stok tercapai</p>
              )}
            </div>

            <AnimatePresence>
              {isZoomed && (
                <motion.div
                  className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 px-4 backdrop-blur-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={closeZoom}
                >
                  <motion.div
                    className="relative flex max-h-[85vh] w-full max-w-4xl items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-black/40"
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div
                      ref={containerRef}
                      className="h-[70vh] w-full select-none"
                      style={{ transform: `translate(${pan.x}px, ${pan.y}px)` }}
                      onPointerDown={handleImagePointerDown}
                      onPointerMove={handleImagePointerMove}
                      onPointerUp={handleImagePointerUp}
                      onPointerCancel={handleImagePointerUp}
                    >
                    <motion.img
                      src={product.image_url}
                      alt={product.name}
                      onError={handleImageError}
                      animate={{ scale: zoomScale }}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                      onDoubleClick={handleImageToggle}
                      onDragStart={(event) => event.preventDefault()}
                      draggable={false}
                      style={{ touchAction: 'none' }}
                      className={`h-[70vh] w-full object-cover ${zoomScale > ZOOM_MIN ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'}`}
                    />

                    </div>

                    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-4 py-2 backdrop-blur-sm">
                      <button
                        type="button"
                        onClick={() => {
                          const nextScale = Math.max(ZOOM_MIN, zoomScale - 1)
                          setZoomScale(nextScale)

                          if (nextScale === ZOOM_MIN) {
                            setPan({ x: 0, y: 0 })
                          }
                        }}
                        disabled={zoomScale <= ZOOM_MIN}
                        aria-label="Zoom out"
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ZoomOut className="h-4 w-4" />
                      </button>
                      <span className="min-w-[2.5rem] text-center font-mono text-sm font-semibold tabular-nums text-white">
                        {Number(zoomScale.toFixed(1))}x
                      </span>
                      <button
                        type="button"
                        onClick={() => setZoomScale(Math.min(ZOOM_MAX, zoomScale + 1))}
                        disabled={zoomScale >= ZOOM_MAX}
                        aria-label="Zoom in"
                        className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ZoomIn className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={closeZoom}
                        aria-label="Reset zoom"
                        className="rounded-full px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                      >
                        Reset
                      </button>
                      <button
                        type="button"
                        onClick={closeZoom}
                        aria-label="Tutup zoom"
                        className="rounded-full p-2 text-white transition-colors hover:bg-white/20"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
