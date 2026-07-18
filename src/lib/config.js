export const CONFIG = {
  storeName: "M.D. Tienda de Ropa",
  whatsapp: "573138853576",
  instagram: "mdtiendaropa",
  siteUrl: import.meta.env.VITE_SITE_URL || "https://mdtienda.store",
  /** Mensaje rápido desde el catálogo (sin talla seleccionada) */
  whatsappMessage: (productName) =>
    `Hola! Me interesa el producto: *${productName}*. ¿Está disponible? 🙏`,
  /** Mensaje desde la página de detalle con talla seleccionada */
  whatsappProductMessage: ({ name, price, talla, url }) =>
    `Hola me interesa mas informacion sobre el producto ${url} *${name}* con valor *${price}* en la talla *${talla}*`,
  /**
   * Base URL de la API.
   * Vacío = misma origen (Vercel /api → Neon).
   * En local puedes apuntar a https://mdtienda.store o correr `vercel dev`.
   */
  strapiUrl: import.meta.env.VITE_STRAPI_URL ?? "",
}
