import { useMemo } from "react"
import { Link, useParams } from "react-router-dom"
import { motion } from "framer-motion"
import { useCategories } from "../hooks/useProducts"
import { findCategoryBySlug, getCategoryName, getCategoryId } from "../lib/utils"
import ProductGrid from "../components/ProductGrid"

const CategoryPage = () => {
  const { slug } = useParams()
  const { categories, loading } = useCategories()

  const category = useMemo(() => findCategoryBySlug(categories, slug), [categories, slug])
  const categoryId = category ? getCategoryId(category) : null
  const title = getCategoryName(category)

  if (loading) {
    return (
      <main className="min-h-[50vh] bg-neutral-50 flex items-center justify-center">
        <p className="text-neutral-500 text-sm">Cargando categoría…</p>
      </main>
    )
  }

  if (!category) {
    return (
      <main className="min-h-[60vh] bg-neutral-50 flex flex-col items-center justify-center px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
          <p className="text-4xl mb-4">🔍</p>
          <h1 className="text-neutral-900 text-2xl font-bold mb-2">Categoría no encontrada</h1>
          <p className="text-neutral-500 text-sm mb-6">
            No existe la categoría «{slug}». Revisa el nombre o vuelve al inicio.
          </p>
          <Link
            to="/"
            className="inline-flex items-center justify-center px-6 py-3 bg-neutral-900 text-white text-sm font-semibold rounded-full hover:bg-neutral-800 transition-colors"
          >
            Volver al inicio
          </Link>
        </motion.div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-neutral-50 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <nav className="text-sm text-neutral-500 mb-2" aria-label="Migas de pan">
          <Link to="/" className="hover:text-neutral-900 transition-colors">
            Inicio
          </Link>
          <span className="mx-2 text-neutral-300" aria-hidden>
            /
          </span>
          <span className="text-neutral-900 font-medium">{title}</span>
        </nav>
        <p className="text-neutral-400 text-xs uppercase tracking-widest mb-8">Categoría</p>
      </div>
      <section id="catalogo-categoria" className="py-6">
        <ProductGrid
          categoryId={categoryId}
          showCategoryLinks={false}
          showWatermark
          heading={title}
          subheading={null}
          scrollAnchorId="catalogo-categoria"
        />
      </section>
    </main>
  )
}

export default CategoryPage
