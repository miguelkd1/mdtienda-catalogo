import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, ChevronLeft, ChevronRight, MapPin } from "lucide-react"
import { CONFIG } from "../lib/config"
import { formatPrice, getImageUrl } from "../lib/utils"

const IgIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
)

const WaIcon = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
)

const ProductDetail = ({ product, onClose }) => {
  const attrs = product.attributes || product
  const { name, sku, price, description, image, images, stock, category } = attrs

  const primaryUrl = getImageUrl(image, CONFIG.strapiUrl)
  const extraUrls = images?.data
    ? images.data.map((img) => getImageUrl(img, CONFIG.strapiUrl)).filter(Boolean)
    : []
  const allImages = [
    ...(primaryUrl ? [primaryUrl] : []),
    ...extraUrls.filter((u) => u !== primaryUrl),
  ]

  const [activeIndex, setActiveIndex] = useState(0)
  const categoryName =
    category?.data?.attributes?.name || category?.name || null
  const currentImg = allImages[activeIndex] ?? null

  useEffect(() => {
    document.body.style.overflow = "hidden"
    const onKey = (e) => {
      if (e.key === "Escape") onClose()
      if (e.key === "ArrowRight" && allImages.length > 1)
        setActiveIndex((p) => (p + 1) % allImages.length)
      if (e.key === "ArrowLeft" && allImages.length > 1)
        setActiveIndex((p) => (p - 1 + allImages.length) % allImages.length)
    }
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = ""
      window.removeEventListener("keydown", onKey)
    }
  }, [onClose, allImages.length])

  const handleWhatsApp = () =>
    window.open(
      `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.whatsappMessage(name))}`,
      "_blank"
    )

  const handleInstagram = () =>
    window.open(`https://instagram.com/${CONFIG.instagram}`, "_blank")

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
      />

      {/* Panel */}
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", damping: 26, stiffness: 280 }}
        className="relative bg-white w-full sm:max-w-3xl sm:rounded-3xl overflow-hidden max-h-[94vh] flex flex-col"
      >
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-sm hover:bg-neutral-100 transition-colors"
          aria-label="Cerrar"
        >
          <X className="w-4 h-4 text-neutral-700" />
        </button>

        <div className="flex flex-col sm:flex-row overflow-y-auto sm:overflow-hidden flex-1 min-h-0">
          {/* ── Galería ─────────────────────────────── */}
          <div className="w-full sm:w-[45%] bg-neutral-50 flex flex-col shrink-0">
            {/* Imagen principal */}
            <div className="relative overflow-hidden" style={{ minHeight: "280px", maxHeight: "420px", height: "55vw" }}>
              <AnimatePresence mode="wait">
                {currentImg ? (
                  <motion.img
                    key={activeIndex}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    src={currentImg}
                    alt={name}
                    className="w-full h-full object-cover absolute inset-0"
                    style={{ maxHeight: "420px" }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-200 absolute inset-0">
                    <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </AnimatePresence>

              {/* Flechas */}
              {allImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((p) => (p - 1 + allImages.length) % allImages.length)}
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 rounded-full p-1.5 shadow hover:bg-white transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4 text-neutral-700" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveIndex((p) => (p + 1) % allImages.length)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-10 bg-white/90 rounded-full p-1.5 shadow hover:bg-white transition-colors"
                  >
                    <ChevronRight className="w-4 h-4 text-neutral-700" />
                  </button>

                  {/* Dots */}
                  <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5 z-10">
                    {allImages.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setActiveIndex(i)}
                        className={`h-1.5 rounded-full transition-all ${
                          i === activeIndex ? "bg-neutral-900 w-4" : "bg-neutral-400/60 w-1.5"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {allImages.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto hide-scrollbar bg-white border-t border-neutral-100">
                {allImages.map((url, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    className={`shrink-0 w-14 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                      i === activeIndex ? "border-neutral-900" : "border-transparent hover:border-neutral-300"
                    }`}
                  >
                    <img src={url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Info ────────────────────────────────── */}
          <div className="w-full sm:w-[55%] p-6 sm:p-8 flex flex-col justify-between gap-5 overflow-y-auto">
            <div className="flex flex-col gap-4">
              <div>
                {categoryName && (
                  <p className="text-neutral-400 text-xs uppercase tracking-widest mb-1.5">{categoryName}</p>
                )}
                <h2 className="text-neutral-900 text-xl md:text-2xl font-bold leading-tight">{name}</h2>
                {sku && <p className="text-neutral-400 text-xs mt-1">SKU: {sku}</p>}
              </div>

              <p className="text-neutral-900 text-2xl md:text-3xl font-bold">{formatPrice(price)}</p>

              {description && (
                <div>
                  <p className="text-neutral-400 text-xs uppercase tracking-widest mb-2">Descripción</p>
                  <p className="text-neutral-600 text-sm leading-relaxed whitespace-pre-line">{description}</p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                {stock !== undefined && stock !== null && (
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full shrink-0 ${stock > 0 ? "bg-green-500" : "bg-red-400"}`} />
                    <span className="text-neutral-500 text-xs">
                      {stock > 0 ? `${stock} disponible${stock !== 1 ? "s" : ""}` : "Agotado"}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-neutral-400">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="text-xs">Calle 45 # 13-40 · Ropa 100% colombiana</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleWhatsApp}
                className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold py-3.5 rounded-2xl transition-colors text-sm"
              >
                <WaIcon /> Pedir por WhatsApp
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleInstagram}
                className="w-full flex items-center justify-center gap-2 border border-neutral-200 hover:border-neutral-400 text-neutral-700 font-semibold py-3.5 rounded-2xl transition-colors text-sm"
              >
                <IgIcon /> Ver en Instagram
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default ProductDetail
