import { useState, useEffect } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { motion, AnimatePresence } from "framer-motion"
import { useProduct } from "../hooks/useProducts"
import { CONFIG } from "../lib/config"
import { formatPrice, getImageUrl, getCategoryName, slugify } from "../lib/utils"

/* ─── Icono WhatsApp ─────────────────────────────────── */
const WaIcon = ({ size = 5 }) => (
  <svg className={`w-${size} h-${size} shrink-0`} fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
)

/* ─── Skeleton ───────────────────────────────────────── */
const ProductPageSkeleton = () => (
  <div className="min-h-screen bg-white animate-pulse">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="h-4 bg-neutral-100 rounded w-48 mb-8" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        <div className="bg-neutral-100 rounded-2xl" style={{ aspectRatio: "3/4" }} />
        <div className="space-y-5 pt-2">
          <div className="h-3 bg-neutral-100 rounded w-24" />
          <div className="h-8 bg-neutral-100 rounded w-3/4" />
          <div className="h-6 b
          g-neutral-100 rounded w-32" />
          <div className="h-px bg-neutral-100 my-6" />
          <div className="space-y-3">
            <div className="h-3 bg-neutral-100 rounded w-20" />
            <div className="flex gap-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 w-14 bg-neutral-100 rounded-lg" />
              ))}
            </div>
          </div>
          <div className="h-12 bg-neutral-100 rounded-xl mt-6" />
        </div>
      </div>
    </div>
  </div>
)

/* ─── Parsear tallas desde Strapi ───────────────────── */
const parseTallas = (tallasField) => {
  if (!tallasField) return { tallas: [], tallaUnica: false }

  // Si es objeto con tallaUnica y lista (campo json nativo)
  if (typeof tallasField === "object" && !Array.isArray(tallasField)) {
    return {
      tallas: tallasField.lista ?? [],
      tallaUnica: tallasField.tallaUnica ?? false,
    }
  }

  if (typeof tallasField === "string") {
    const raw = tallasField.trim()

    // Intentar parsear como JSON por si Strapi lo guardó así: {"tallaUnica":true,"lista":[]}
    if (raw.startsWith("{")) {
      try {
        const parsed = JSON.parse(raw)
        return {
          tallas: parsed.lista ?? [],
          tallaUnica: parsed.tallaUnica ?? false,
        }
      } catch {
        // no era JSON válido, continuar
      }
    }

    // String simple: "Talla única" o "S,M,L,XL"
    const lower = raw.toLowerCase()
    if (lower === "talla única" || lower === "talla unica" || lower === "única" || lower === "unica") {
      return { tallas: [], tallaUnica: true }
    }
    return {
      tallas: raw.split(",").map((t) => t.trim()).filter(Boolean),
      tallaUnica: false,
    }
  }

  // Array directo
  if (Array.isArray(tallasField)) {
    return { tallas: tallasField.filter(Boolean), tallaUnica: false }
  }

  return { tallas: [], tallaUnica: false }
}

/* ─── Página principal ───────────────────────────────── */
const ProductPage = () => {
  const { documentId } = useParams()
  const navigate = useNavigate()
  const { product, loading } = useProduct(documentId)
  const [selectedTalla, setSelectedTalla] = useState(null)
  const [whatsappReady, setWhatsappReady] = useState(false)

  const attrs = product?.attributes || product || {}
  const { sku, price, description, image, category } = attrs
  const name = (attrs.name ?? "").trim()
  const imageUrl = getImageUrl(image, CONFIG.strapiUrl)
  const categoryName = category?.data?.attributes?.name || category?.name || null
  const categorySlug = categoryName ? slugify(categoryName) : null

  const { tallas, tallaUnica } = parseTallas(attrs.tallas)

  // Si hay talla única, la pre-seleccionamos
  useEffect(() => {
    if (tallaUnica) setSelectedTalla("Talla única")
    else setSelectedTalla(null)
  }, [tallaUnica, documentId])

  // WhatsApp habilitado solo cuando hay talla seleccionada
  useEffect(() => {
    setWhatsappReady(!!selectedTalla)
  }, [selectedTalla])

  const handleWhatsApp = () => {
    if (!selectedTalla) return
    const productUrl = `${CONFIG.siteUrl}/producto/${documentId}`
    const msg = CONFIG.whatsappProductMessage({
      name: name ?? "",
      price: formatPrice(price),
      talla: selectedTalla,
      url: productUrl,
    })
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank")
  }

  if (loading) return <ProductPageSkeleton />

  if (!product) {
    return (
      <main className="min-h-[60vh] bg-white flex flex-col items-center justify-center px-4 py-20">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
          <p className="text-5xl mb-4">🔍</p>
          <h1 className="text-neutral-900 text-2xl font-bold mb-2">Producto no encontrado</h1>
          <p className="text-neutral-500 text-sm mb-6">Es posible que el producto ya no esté disponible.</p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center px-6 py-3 bg-neutral-900 text-white text-sm font-semibold rounded-full hover:bg-neutral-800 transition-colors"
          >
            Volver
          </button>
        </motion.div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-white pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-neutral-400 mb-8" aria-label="Migas de pan">
          <Link to="/" className="hover:text-neutral-900 transition-colors">Inicio</Link>
          <span aria-hidden>/</span>
          {categorySlug ? (
            <>
              <Link to={`/categoria/${categorySlug}`} className="hover:text-neutral-900 transition-colors capitalize">
                {categoryName}
              </Link>
              <span aria-hidden>/</span>
            </>
          ) : null}
          <span className="text-neutral-700 font-medium truncate max-w-[180px]">{name}</span>
        </nav>

        {/* Layout principal */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">

          {/* ── Imagen ─────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45 }}
            className="relative bg-neutral-50 rounded-2xl overflow-hidden"
            style={{ aspectRatio: "3/4" }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-neutral-200">
                <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            )}

            {/* Watermark logo */}
            <div className="absolute bottom-3 right-3 pointer-events-none z-10">
              <img
                src="/logo.jpg"
                alt=""
                aria-hidden
                className="w-10 h-10 rounded-full object-cover opacity-75 border border-white/60 shadow-md"
              />
            </div>
          </motion.div>

          {/* ── Info ───────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.06 }}
            className="flex flex-col gap-5 pt-1"
          >
            {/* Categoría */}
            {categoryName && (
              <div>
                <Link
                  to={categorySlug ? `/categoria/${categorySlug}` : "/"}
                  className="text-xs font-medium text-neutral-500 border border-neutral-200 rounded-full px-3 py-0.5 hover:border-neutral-900 hover:text-neutral-900 transition-colors"
                >
                  {categoryName}
                </Link>
              </div>
            )}

            {/* Nombre */}
            <h1 className="text-neutral-900 text-2xl sm:text-3xl font-bold leading-tight tracking-tight uppercase">
              {name || "Sin nombre"}
            </h1>

            {/* SKU */}
            {sku && (
              <span className="text-neutral-400 text-xs tracking-widest uppercase -mt-3">
                Item: {sku}
              </span>
            )}

            {/* Precio */}
            <p className="text-neutral-900 text-xl font-semibold">
              {formatPrice(price)}
            </p>

            <div className="h-px bg-neutral-100" />

            {/* ── Selector de tallas ─────────────────── */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-neutral-600">
                  {tallaUnica ? "Talla" : "Selecciona una talla"}
                </p>
                {!tallaUnica && tallas.length === 0 && (
                  <span className="text-[11px] text-neutral-400 italic">Sin tallas configuradas</span>
                )}
              </div>

              {tallaUnica ? (
                /* Chip talla única — auto-seleccionado */
                <div className="flex gap-2">
                  <div className="px-5 py-2.5 rounded-lg border-2 border-neutral-900 bg-neutral-900 text-white text-sm font-semibold select-none">
                    Talla única
                  </div>
                </div>
              ) : tallas.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {tallas.map((t) => {
                    const isSelected = selectedTalla === t
                    return (
                      <motion.button
                        key={t}
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelectedTalla(isSelected ? null : t)}
                        className={`px-5 py-2.5 rounded-lg border-2 text-sm font-semibold transition-all duration-150 ${
                          isSelected
                            ? "border-neutral-900 bg-neutral-900 text-white"
                            : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
                        }`}
                      >
                        {t}
                      </motion.button>
                    )
                  })}
                </div>
              ) : null}
            </div>

            {/* ── Descripción ────────────────────────── */}
            {description && (
              <div className="text-neutral-500 text-sm leading-relaxed border-t border-neutral-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-neutral-600 mb-2">
                  Sobre el producto
                </p>
                <p>{description}</p>
              </div>
            )}

            {/* ── Botón WhatsApp ─────────────────────── */}
            <div className="flex flex-col gap-3 pt-2">
              <AnimatePresence mode="wait">
                {!selectedTalla && !tallaUnica && tallas.length > 0 && (
                  <motion.p
                    key="hint"
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-xs text-neutral-400 text-center"
                  >
                    Selecciona una talla para continuar
                  </motion.p>
                )}
              </AnimatePresence>

              <motion.button
                type="button"
                onClick={handleWhatsApp}
                disabled={!whatsappReady}
                whileTap={whatsappReady ? { scale: 0.97 } : {}}
                className={`w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 ${
                  whatsappReady
                    ? "bg-neutral-900 text-white hover:bg-neutral-700 shadow-sm"
                    : "bg-neutral-100 text-neutral-400 cursor-not-allowed"
                }`}
              >
                <WaIcon size={4} />
                {whatsappReady
                  ? `Pedir por WhatsApp${selectedTalla && !tallaUnica ? ` — ${selectedTalla}` : ""}`
                  : "Selecciona una talla"}
              </motion.button>

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="w-full py-3 rounded-xl border border-neutral-200 text-neutral-600 text-sm font-medium hover:border-neutral-400 hover:text-neutral-900 transition-colors"
              >
                ← Volver
              </button>
            </div>

            {/* Nota ropa colombiana */}
            <p className="text-[11px] text-neutral-400 text-center tracking-wide pt-1">
              Ropa 100% colombiana · M.D. Tienda de Ropa
            </p>
          </motion.div>
        </div>
      </div>
    </main>
  )
}

export default ProductPage
