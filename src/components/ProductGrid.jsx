import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { motion } from "framer-motion"
import { useProducts, useCategories } from "../hooks/useProducts"
import { CONFIG } from "../lib/config"
import { formatPrice, getImageUrl, slugify, getCategoryName, getCategoryId } from "../lib/utils"

/* ─── Skeleton ───────────────────────────────────────── */
const SkeletonCard = () => (
  <div className="bg-white rounded-2xl overflow-hidden border border-neutral-100 animate-pulse">
    <div className="bg-neutral-100" style={{ aspectRatio: "3/4" }} />
    <div className="p-4 space-y-2">
      <div className="h-2.5 bg-neutral-100 rounded w-1/3" />
      <div className="h-4 bg-neutral-100 rounded w-3/4" />
      <div className="h-9 bg-neutral-100 rounded-xl mt-3" />
    </div>
  </div>
)

/* ─── WA Icon ─────────────────────────────────────────── */
const WaIcon = ({ size = "3.5" }) => (
  <svg className={`w-${size} h-${size} shrink-0`} fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
)

/* ─── ProductCard ─────────────────────────────────────── */
const ProductCard = ({ product, showWatermark = false }) => {
  const navigate = useNavigate()
  const attrs = product.attributes || product
  const { name, sku, price, image, category } = attrs
  const imageUrl = getImageUrl(image, CONFIG.strapiUrl)
  const categoryName =
    category?.data?.attributes?.name || category?.name || null

  // documentId para Strapi v5, id como fallback
  const productId = product.documentId ?? product.id

  const handleCardClick = () => {
    navigate(`/producto/${productId}`)
  }

  const handleWhatsApp = (e) => {
    e.stopPropagation()
    e.preventDefault()
    window.open(
      `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(CONFIG.whatsappMessage(name))}`,
      "_blank"
    )
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      onClick={handleCardClick}
      className="bg-white rounded-2xl overflow-hidden border border-neutral-100 hover:border-neutral-300 hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col"
    >
      <div className="relative overflow-hidden bg-neutral-50 shrink-0" style={{ aspectRatio: "3/4" }}>
        {imageUrl ? (
          <motion.img
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.4 }}
            src={imageUrl}
            alt={name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-200">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        )}
        {/* Watermark logo — solo en páginas de categoría */}
        {showWatermark && (
          <div className="absolute bottom-2 right-2 z-10 pointer-events-none">
            <img
              src="/logo.jpg"
              alt=""
              aria-hidden
              className="w-8 h-8 rounded-full object-cover opacity-70 border border-white/60 shadow-sm"
              loading="lazy"
            />
          </div>
        )}
      </div>
      <div className="p-3 md:p-4 flex flex-col flex-1 gap-2.5">
        <div className="flex-1 min-w-0">
          {categoryName && (
            <p className="text-neutral-400 text-[10px] uppercase tracking-widest mb-0.5 truncate">{categoryName}</p>
          )}
          <h3 className="text-neutral-900 font-semibold text-sm leading-snug line-clamp-2">{name}</h3>
          {sku && <p className="text-neutral-400 text-[11px] mt-0.5">SKU: {sku}</p>}
          <p className="text-neutral-900 font-bold text-sm md:text-base mt-1.5">{formatPrice(price)}</p>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleWhatsApp}
          className="w-full flex items-center justify-center gap-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-semibold py-2.5 rounded-xl transition-colors shrink-0"
        >
          <WaIcon /> Pedir por WhatsApp
        </motion.button>
      </div>
    </motion.article>
  )
}

/* ─── Pagination ──────────────────────────────────────── */
const Pagination = ({ page, pageCount, onChange }) => {
  if (pageCount <= 1) return null
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1)
  return (
    <div className="flex items-center justify-center gap-2 mt-12 flex-wrap">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page === 1}
        className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-600 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          onClick={() => onChange(p)}
          className={`w-9 h-9 rounded-full text-sm font-medium border transition-all ${
            p === page
              ? "bg-neutral-900 text-white border-neutral-900"
              : "border-neutral-200 text-neutral-600 hover:bg-neutral-100"
          }`}
        >
          {p}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page === pageCount}
        className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center text-neutral-600 hover:bg-neutral-900 hover:text-white hover:border-neutral-900 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  )
}

/* ─── ProductGrid ─────────────────────────────────────── */
const ProductGrid = ({
  categoryId = null,
  showCategoryLinks = false,
  showWatermark = false,
  heading = "Catálogo",
  subheading = null,
  scrollAnchorId = "catalogo",
}) => {
  const [page, setPage] = useState(1)
  const { products, total, pageCount, loading } = useProducts(page, categoryId)
  const { categories } = useCategories()

  useEffect(() => { setPage(1) }, [categoryId])

  const handlePageChange = (p) => {
    setPage(p)
    document.getElementById(scrollAnchorId)?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10"
        >
          <p className="text-neutral-400 text-xs uppercase tracking-widest mb-2">Productos</p>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-neutral-900 text-3xl md:text-4xl font-bold">{heading}</h2>
              {subheading && <p className="text-neutral-500 text-sm mt-2">{subheading}</p>}
              {!subheading && total > 0 && (
                <p className="text-neutral-400 text-sm mt-1">
                  {total} producto{total !== 1 ? "s" : ""}
                </p>
              )}
            </div>

            {showCategoryLinks && categories.length > 0 && (
              <div className="flex flex-wrap gap-2 max-w-full overflow-x-auto pb-1">
                <a
                  href="#catalogo"
                  onClick={(e) => {
                    e.preventDefault()
                    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" })
                  }}
                  className="px-4 py-1.5 rounded-full text-xs font-medium border border-neutral-200 text-neutral-600 hover:border-neutral-400 hover:bg-neutral-50 transition-all shrink-0"
                >
                  Todos
                </a>
                {categories.map((cat) => {
                  const name = getCategoryName(cat)
                  const id = getCategoryId(cat)
                  const s = slugify(name)
                  return (
                    <Link
                      key={id}
                      to={`/categoria/${s}`}
                      className="px-4 py-1.5 rounded-full text-xs font-medium border border-neutral-200 text-neutral-600 hover:border-neutral-900 hover:bg-neutral-900 hover:text-white transition-all shrink-0"
                    >
                      {name}
                    </Link>
                  )
                })}
              </div>
            )}
          </div>
        </motion.div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-5xl mb-4">📦</p>
            <p className="text-neutral-500 text-lg">
              {categoryId != null ? "No hay productos en esta categoría" : "No hay productos disponibles"}
            </p>
            {categoryId != null && (
              <Link to="/#catalogo" className="mt-4 text-sm font-medium text-neutral-900 underline underline-offset-4">
                Ver todo el catálogo
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
            {products.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                <ProductCard product={product} showWatermark={showWatermark} />
              </motion.div>
            ))}
          </div>
        )}

        <Pagination page={page} pageCount={pageCount} onChange={handlePageChange} />
      </div>
    </>
  )
}

export default ProductGrid
