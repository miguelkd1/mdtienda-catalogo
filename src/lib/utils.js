import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export const cn = (...inputs) => twMerge(clsx(inputs))

export const formatPrice = (price) => {
  if (!price && price !== 0) return ""
  return new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(price)
}

export const getImageUrl = (imageField, strapiUrl) => {
  if (!imageField) return null
  const imgData = imageField?.data || imageField
  if (!imgData) return null
  const url = imgData?.attributes?.url || imgData?.url
  if (!url) return null
  if (url.startsWith("http")) return url
  return `${strapiUrl}${url}`
}

/** Normaliza texto a URL amigable (ej. "Chaquetas" → "chaquetas") */
export const slugify = (text) => {
  if (!text) return ""
  return String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
}

export const getCategoryName = (cat) => {
  if (!cat) return ""
  const a = cat.attributes || cat
  return a.name ?? ""
}

/** Strapi v5 prioriza documentId para filtros; v4 usa id numérico */
export const getCategoryId = (cat) => {
  if (!cat) return null
  return cat.documentId ?? cat.id ?? null
}

export const findCategoryBySlug = (categories, slug) => {
  if (!slug || !categories?.length) return null
  return categories.find((c) => slugify(getCategoryName(c)) === slug) ?? null
}
