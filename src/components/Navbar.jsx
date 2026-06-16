import { motion, AnimatePresence } from "framer-motion"
import { useState, useEffect } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { CONFIG } from "../lib/config"
import { useCategories } from "../hooks/useProducts"
import { slugify, getCategoryName, getCategoryId } from "../lib/utils"
import { Search, Menu, X } from "lucide-react"
import ExportButton from "./ExportButton"

const IgSvg = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
)

const WaSvg = () => (
  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
)

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { categories } = useCategories()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener("scroll", onScroll)
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : ""
    return () => { document.body.style.overflow = "" }
  }, [menuOpen])

  const handleWhatsApp = () =>
    window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("Hola! Quiero hacer un pedido 🙏")}`, "_blank")
  const handleInstagram = () =>
    window.open(`https://instagram.com/${CONFIG.instagram}`, "_blank")

  const navLinkBase = "relative text-[11px] font-semibold tracking-[0.12em] uppercase whitespace-nowrap transition-colors duration-200 py-1 group"

  return (
    <>
      {/* ── Navbar fijo ─────────────────────────────────── */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="fixed top-0 left-0 right-0 z-50"
      >
        {/* Banda superior */}
        <div className="bg-neutral-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
            <p className="text-[10px] tracking-widest text-white/60 uppercase hidden sm:block">
              Ropa 100% colombiana · Calle 45 # 13-40
            </p>
            <p className="text-[10px] tracking-widest text-white/80 uppercase text-center flex-1 sm:flex-none">
              Envío disponible · Consulta por WhatsApp
            </p>
            <div className="hidden sm:flex items-center gap-3">
              <button
                type="button"
                onClick={handleInstagram}
                className="text-white/60 hover:text-white transition-colors"
                aria-label="Instagram"
              >
                <IgSvg />
              </button>
              <button
                type="button"
                onClick={handleWhatsApp}
                className="text-white/60 hover:text-white transition-colors"
                aria-label="WhatsApp"
              >
                <WaSvg />
              </button>
            </div>
          </div>
        </div>

        {/* Barra principal */}
        <div
          className={`transition-all duration-300 ${
            scrolled
              ? "bg-neutral-900/98 backdrop-blur-md shadow-lg"
              : "bg-neutral-900"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-6">
            {/* Nav links izquierda (desktop) */}
            <nav className="hidden lg:flex items-center gap-6">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `${navLinkBase} ${isActive ? "text-white" : "text-white/60 hover:text-white"}`
                }
              >
                Inicio
                <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-white scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
              </NavLink>
              <Link
                to="/#catalogo"
                className={`${navLinkBase} text-white/60 hover:text-white`}
              >
                Catálogo
                <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-white scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
              </Link>
              {categories.map((cat) => {
                const name = getCategoryName(cat)
                const id = getCategoryId(cat)
                const s = slugify(name)
                return (
                  <NavLink
                    key={id}
                    to={`/categoria/${s}`}
                    className={({ isActive }) =>
                      `${navLinkBase} ${isActive ? "text-white" : "text-white/60 hover:text-white"}`
                    }
                  >
                    {name}
                    <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-white scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                  </NavLink>
                )
              })}
            </nav>

            {/* Logo centro */}
            <Link
              to="/"
              className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2.5 select-none"
              aria-label="M.D. Tienda de Ropa"
            >
              <img
                src="/logo.jpg"
                alt="M.D. Tienda de Ropa"
                className="h-9 w-9 rounded-full object-cover border border-white/20 shadow-sm"
              />
              <div className="flex flex-col leading-none hidden sm:flex">
                <span
                  className="text-white font-bold text-sm tracking-[0.22em] uppercase"
                  style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
                >
                  M.D.
                </span>
                <span className="text-white/45 text-[9px] tracking-[0.3em] uppercase font-light mt-0.5">
                  Tienda de Ropa
                </span>
              </div>
            </Link>

            {/* Acciones derecha */}
            <div className="flex items-center gap-3 ml-auto">
              <button
                type="button"
                onClick={handleWhatsApp}
                className="hidden md:flex items-center gap-1.5 text-white/60 hover:text-white transition-colors"
                aria-label="WhatsApp"
              >
                <WaSvg />
                <span className="text-[11px] font-semibold tracking-widest uppercase">Pedir</span>
              </button>
              <div className="w-px h-4 bg-white/20 hidden md:block" />
              <button
                type="button"
                onClick={handleInstagram}
                className="text-white/60 hover:text-white transition-colors hidden md:block"
                aria-label="Instagram"
              >
                <IgSvg />
              </button>
              <div className="w-px h-4 bg-white/20 hidden md:block" />
              {/* Exportar catálogo PDF — solo desktop */}
              <div className="hidden md:block">
                <ExportButton compact />
              </div>

              {/* Hamburger móvil */}
              <button
                type="button"
                onClick={() => setMenuOpen((p) => !p)}
                className="lg:hidden text-white/70 hover:text-white transition-colors ml-2"
                aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* ── Menú móvil ──────────────────────────────────── */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-72 bg-neutral-900 flex flex-col shadow-2xl"
            >
              <div className="flex items-center justify-between px-6 h-[86px] border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <img src="/logo.jpg" alt="M.D." className="h-8 w-8 rounded-full object-cover border border-white/20" />
                  <span className="text-white font-bold tracking-widest uppercase text-sm" style={{ fontFamily: "Georgia, serif" }}>
                    M.D.
                  </span>
                </div>
                <button type="button" onClick={() => setMenuOpen(false)} className="text-white/60 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex flex-col px-6 py-8 gap-1 flex-1 overflow-y-auto">
                {[
                  { to: "/", label: "Inicio", end: true },
                  { to: "/#catalogo", label: "Catálogo" },
                  ...categories.map((cat) => ({
                    to: `/categoria/${slugify(getCategoryName(cat))}`,
                    label: getCategoryName(cat),
                  })),
                ].map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className="text-white/70 hover:text-white text-sm font-semibold tracking-[0.15em] uppercase py-3 border-b border-white/5 transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              <div className="px-6 pb-8 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => { handleWhatsApp(); setMenuOpen(false) }}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-semibold tracking-widest uppercase rounded-xl transition-colors"
                >
                  <WaSvg /> WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => { handleInstagram(); setMenuOpen(false) }}
                  className="w-full flex items-center justify-center gap-2 py-3 border border-white/20 hover:border-white/40 text-white/70 hover:text-white text-xs font-semibold tracking-widest uppercase rounded-xl transition-colors"
                >
                  <IgSvg /> Instagram
                </button>
                <ExportButton fullWidth />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

export default Navbar
