import { useState } from "react"
import axios from "axios"
import jsPDF from "jspdf"
import "jspdf-autotable"
import { CONFIG } from "../lib/config"
import { formatPrice, getImageUrl } from "../lib/utils"

// ─── Constantes de layout ──────────────────────────────────────────────────────
// Tarjeta inspirada en la plantilla Mobile Product Card (9:16 compactado a 3:4)
const M        = 13        // margen lateral mm
const PW       = 210       // ancho A4
const PH       = 297       // alto A4
const COL_GAP  = 5         // espacio entre columnas
const FOOTER_H = 8         // zona inferior reservada (solo línea fina + página #)
const MAX_Y    = PH - FOOTER_H

const COL_W  = (PW - 2 * M - COL_GAP) / 2  // ~87 mm
const CARD_H = 116                           // alto tarjeta mm  (ratio ≈ 3:4)

// Secciones internas de la tarjeta (suma = CARD_H)
const CP_TOP    = 5    // padding superior
const HOURS_H   = 9    // zona horario
const GAP1      = 3
const NAME_H    = 8    // zona nombre producto
const GAP2      = 3
const IMG_SZ    = 62   // imagen cuadrada
const SHADOW_H  = 5    // elipse sombra debajo de imagen
const GAP3      = 4
const LOGO_SZ   = 16   // logo cuadrado dentro de la tarjeta
const CP_BOT    = 6    // padding inferior
// CP_TOP + HOURS_H + GAP1 + NAME_H + GAP2 + IMG_SZ + SHADOW_H + GAP3 + LOGO_SZ + CP_BOT
// = 5 + 9 + 3 + 8 + 3 + 62 + 5 + 4 + 16 + 6 = 121 → usamos CARD_H=116 comprimiendo GAPs

// ─── Conversión imagen → base64 (via canvas) ───────────────────────────────────
const toBase64 = (url) =>
  new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas")
        canvas.width  = img.naturalWidth
        canvas.height = img.naturalHeight
        canvas.getContext("2d").drawImage(img, 0, 0)
        resolve(canvas.toDataURL("image/jpeg", 0.82))
      } catch {
        resolve(null)
      }
    }
    img.onerror = () => resolve(null)
    img.src = url.includes("?") ? url : `${url}?pdf=1`
  })

const preloadImages = async (urls, batchSize = 8) => {
  const cache  = {}
  const unique = [...new Set(urls.filter(Boolean))]
  for (let i = 0; i < unique.length; i += batchSize) {
    const batch   = unique.slice(i, i + batchSize)
    const results = await Promise.all(batch.map(toBase64))
    batch.forEach((url, j) => { cache[url] = results[j] })
  }
  return cache
}

// ─── Fetch helpers ─────────────────────────────────────────────────────────────
const fetchAllProducts = async () => {
  let page = 1, all = []
  while (true) {
    const { data } = await axios.get(`${CONFIG.strapiUrl}/api/products`, {
      params: {
        "populate[image]":      "true",
        "populate[category]":   "true",
        "pagination[page]":     page,
        "pagination[pageSize]": 100,
      },
    })
    all.push(...(data.data || []))
    if (page >= (data.meta?.pagination?.pageCount || 1)) break
    page++
  }
  return all
}

const fetchCategories = async () => {
  const { data } = await axios.get(`${CONFIG.strapiUrl}/api/categories`, {
    params: { "pagination[pageSize]": 50 },
  })
  return data.data || []
}

// ─── Construcción del PDF ──────────────────────────────────────────────────────
const buildPDF = (categories, grouped, imageCache, logoB64) => {
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" })

  let curY = M
  let col  = 0

  const colX = (c) => M + c * (COL_W + COL_GAP)

  // ── Pie de página minimalista (número de página) ─────────────────────────────
  const stampFooter = () => {
    const pageNum = doc.internal.getNumberOfPages()
    doc.setDrawColor(220, 220, 220)
    doc.setLineWidth(0.25)
    doc.line(M, PH - FOOTER_H + 1, PW - M, PH - FOOTER_H + 1)
    doc.setFontSize(7)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(190, 190, 190)
    doc.text(String(pageNum), PW / 2, PH - 2, { align: "center" })
  }

  // ── Nueva página ─────────────────────────────────────────────────────────────
  const newPage = () => {
    stampFooter()
    doc.addPage()
    curY = M
    col  = 0
  }

  // ── Encabezado de categoría ───────────────────────────────────────────────────
  const drawCategoryHeader = (name) => {
    if (col === 1) { col = 0; curY += CARD_H + COL_GAP }
    const HDR = 16
    if (curY + HDR + CARD_H > MAX_Y) newPage()

    // Pill / badge de categoría
    doc.setFillColor(20, 20, 20)
    doc.roundedRect(M, curY + 2, PW - 2 * M, 11, 2, 2, "F")

    doc.setFontSize(10)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(255, 255, 255)
    doc.text(name.toUpperCase(), PW / 2, curY + 9.5, { align: "center", charSpace: 1.5 })

    curY += HDR
  }

  // ── Tarjeta de producto (estilo plantilla M.D.) ────────────────────────────────
  const drawCard = (x, y, imgB64, name, price) => {
    // — Fondo blanco con borde muy suave —
    doc.setFillColor(255, 255, 255)
    doc.setDrawColor(225, 225, 225)
    doc.setLineWidth(0.35)
    doc.roundedRect(x, y, COL_W, CARD_H, 3, 3, "FD")

    let iy = y + CP_TOP

    // — Horario (Times italic, centro) — estilo "lunes a sabado / 9a.m - 7p.m"
    doc.setFontSize(7)
    doc.setFont("times", "italic")
    doc.setTextColor(60, 60, 60)
    doc.text("lunes a sabado", x + COL_W / 2, iy + 3.5, { align: "center" })
    doc.text("9a.m – 7p.m",   x + COL_W / 2, iy + 7.5, { align: "center" })
    iy += HOURS_H + GAP1

    // — Nombre del producto (Helvetica italic grande, Dancing Script approx.) —
    doc.setFontSize(13)
    doc.setFont("helvetica", "bolditalic")
    doc.setTextColor(10, 10, 10)
    const nameLines = doc.splitTextToSize(name || "", COL_W - 8)
    doc.text(nameLines.slice(0, 2), x + COL_W / 2, iy + 5, { align: "center", lineHeightFactor: 1.25 })
    iy += NAME_H + GAP2

    // — Sombra elipse debajo de la imagen (simula ground shadow) —
    const imgX    = x + (COL_W - IMG_SZ) / 2
    const shadowY = iy + IMG_SZ + 1

    doc.setFillColor(200, 200, 200)
    doc.setDrawColor(200, 200, 200)
    // 3 elipses concéntricas para degradado suave
    ;[[IMG_SZ * 0.62, 3.5, 45], [IMG_SZ * 0.48, 2.5, 80], [IMG_SZ * 0.30, 1.5, 130]].forEach(
      ([rw, rh, gray]) => {
        doc.setFillColor(gray, gray, gray)
        doc.ellipse(x + COL_W / 2, shadowY + rh / 2, rw / 2, rh / 2, "F")
      }
    )

    // — Imagen del producto —
    if (imgB64) {
      doc.addImage(imgB64, "JPEG", imgX, iy, IMG_SZ, IMG_SZ)
    } else {
      // placeholder
      doc.setFillColor(245, 245, 245)
      doc.rect(imgX, iy, IMG_SZ, IMG_SZ, "F")
      doc.setFontSize(7.5)
      doc.setFont("times", "italic")
      doc.setTextColor(180, 180, 180)
      doc.text("product image", x + COL_W / 2, iy + IMG_SZ / 2, { align: "center" })
    }
    iy += IMG_SZ + SHADOW_H + GAP3

    // — Logo de la marca centrado en la tarjeta —
    if (logoB64) {
      const lx = x + (COL_W - LOGO_SZ) / 2
      doc.addImage(logoB64, "JPEG", lx, iy, LOGO_SZ, LOGO_SZ)
    }
    iy += LOGO_SZ

    // — Precio pequeño debajo del logo —
    if (price) {
      doc.setFontSize(7.5)
      doc.setFont("helvetica", "normal")
      doc.setTextColor(140, 140, 140)
      doc.text(price, x + COL_W / 2, iy + 4, { align: "center" })
    }
  }

  // ── Render ────────────────────────────────────────────────────────────────────
  for (const catId of categories.map((c) => c.documentId || c.id)) {
    const entry = grouped[catId]
    if (!entry || !entry.items.length) continue

    const catName = entry.cat.attributes?.name || entry.cat.name || "Sin categoría"
    drawCategoryHeader(catName)

    for (const item of entry.items) {
      const attrs  = item.attributes || item
      const imgUrl = getImageUrl(attrs.image, CONFIG.strapiUrl)
      const imgB64 = imgUrl ? (imageCache[imgUrl] ?? null) : null
      const name   = attrs.name || ""
      const price  = formatPrice(attrs.price)

      if (col === 0 && curY + CARD_H > MAX_Y) newPage()

      drawCard(colX(col), curY, imgB64, name, price)

      if (col === 0) {
        col = 1
      } else {
        col   = 0
        curY += CARD_H + COL_GAP
      }
    }

    if (col === 1) { col = 0; curY += CARD_H + COL_GAP }
    curY += 5
  }

  stampFooter()
  doc.save("catalogo-md-tienda.pdf")
}

// ─── Hook público ──────────────────────────────────────────────────────────────
export const usePDFExport = () => {
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const generate = async () => {
    setLoading(true)
    setError(null)
    try {
      const [products, categories] = await Promise.all([
        fetchAllProducts(),
        fetchCategories(),
      ])

      // Agrupar por categoría manteniendo orden
      const grouped = {}
      categories.forEach((cat) => {
        grouped[cat.documentId || cat.id] = { cat, items: [] }
      })
      products.forEach((p) => {
        const attrs = p.attributes || p
        const cat   = attrs.category?.data || attrs.category
        if (!cat) return
        const id = cat.documentId || cat.id
        if (!grouped[id]) grouped[id] = { cat, items: [] }
        grouped[id].items.push(p)
      })

      const imgUrls = products.map((p) =>
        getImageUrl((p.attributes || p).image, CONFIG.strapiUrl)
      )

      const [logoB64, imageCache] = await Promise.all([
        toBase64(`${window.location.origin}/logo.jpg`),
        preloadImages(imgUrls),
      ])

      buildPDF(categories, grouped, imageCache, logoB64)
    } catch (err) {
      console.error("[usePDFExport] Error:", err)
      setError(err?.message || "Error generando el PDF")
    } finally {
      setLoading(false)
    }
  }

  return { generate, loading, error }
}
