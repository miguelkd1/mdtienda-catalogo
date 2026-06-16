import ProductGrid from "./ProductGrid"

const CatalogoSection = () => (
  <section id="catalogo" className="py-20 bg-neutral-50">
    <ProductGrid categoryId={null} showCategoryLinks heading="Catálogo" scrollAnchorId="catalogo" />
  </section>
)

export default CatalogoSection
