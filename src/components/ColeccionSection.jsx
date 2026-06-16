import { useRef, useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { cn } from "../lib/utils"

/* ── Categorías con imagen y slug ────────────────────── */
const categorias = [
  {
    slug: "gabanes",
    label: "Gabanes",
    description: "Elegancia que abriga",
    src: "/cat-gabanes.png",
  },
  {
    slug: "faldas",
    label: "Faldas",
    description: "Femineidad y estilo",
    src: "/cat-faldas.png",
  },
  {
    slug: "chaquetas",
    label: "Chaquetas",
    description: "Actitud en cada look",
    src: "/cat-chaquetas.png",
  },
  {
    slug: "bodys",
    label: "Bodys",
    description: "Comodidad y sensualidad",
    src: "/cat-bodys.png",
  },
]

/* ── Tarjeta de categoría ────────────────────────────── */
const CategoriaCard = ({ slug, label, description, src, index }) => {
  const navigate = useNavigate()

  const handleClick = () => navigate(`/categoria/${slug}`)
  const handleKeyDown = (e) => e.key === "Enter" && handleClick()

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.09, ease: "easeOut" }}
      whileHover={{ y: -6, transition: { duration: 0.22 } }}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`Ver categoría ${label}`}
      className={cn(
        "group relative shrink-0 overflow-hidden rounded-3xl cursor-pointer",
        "h-72 w-52 md:h-[420px] md:w-72",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2"
      )}
    >
      {/* Imagen de fondo */}
      <img
        src={src}
        alt={label}
        className="absolute inset-0 w-full h-full object-cover object-top z-10 transition-transform duration-700 group-hover:scale-105"
      />

      {/* Gradiente overlay */}
      <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/75 via-black/20 to-black/5 pointer-events-none" />

      {/* Contenido */}
      <div className="absolute bottom-0 left-0 right-0 z-30 p-5">
        <p className="text-white/60 text-[11px] font-semibold uppercase tracking-[0.18em] mb-1 transition-colors duration-200 group-hover:text-white/80">
          {description}
        </p>
        <h3 className="text-white text-2xl md:text-3xl font-bold leading-tight">
          {label}
        </h3>

        {/* Pill "Ver colección" que aparece en hover */}
        <div className="overflow-hidden h-0 group-hover:h-8 transition-all duration-300 ease-out mt-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-black bg-white rounded-full px-3 py-1.5 whitespace-nowrap">
            Ver colección →
          </span>
        </div>
      </div>
    </motion.div>
  )
}

/* ── Sección ─────────────────────────────────────────── */
const ColeccionSection = () => {
  const scrollRef = useRef(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(true)

  const checkScroll = () => {
    if (!scrollRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
    setCanLeft(scrollLeft > 0)
    setCanRight(scrollLeft < scrollWidth - clientWidth - 1)
  }

  useEffect(() => {
    checkScroll()
  }, [])

  const scroll = (dir) =>
    scrollRef.current?.scrollBy({ left: dir === "left" ? -300 : 300, behavior: "smooth" })

  return (
    <section id="coleccion" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-end justify-between"
        >
          <div>
            <p className="text-neutral-400 text-xs uppercase tracking-widest mb-2">Categorías</p>
            <h2 className="text-neutral-900 text-3xl md:text-5xl font-bold">
              Descubre nuestros estilos
            </h2>
          </div>

          {/* Controles */}
          <div className="hidden sm:flex gap-2 shrink-0 ml-4">
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={!canLeft}
              aria-label="Desplazar izquierda"
              className="h-10 w-10 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center disabled:opacity-30 transition-all"
            >
              <svg className="h-5 w-5 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={!canRight}
              aria-label="Desplazar derecha"
              className="h-10 w-10 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center disabled:opacity-30 transition-all"
            >
              <svg className="h-5 w-5 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Carrusel */}
      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex w-full overflow-x-auto scroll-smooth gap-4 px-4 sm:px-8 py-10"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {categorias.map((cat, i) => (
          <CategoriaCard key={cat.slug} {...cat} index={i} />
        ))}
        {/* Espaciado final */}
        <div className="shrink-0 w-4 md:w-24" aria-hidden="true" />
      </div>
    </section>
  )
}

export default ColeccionSection
