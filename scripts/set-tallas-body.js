/**
 * set-tallas-body.js
 *
 * Busca todos los productos de la categoría "Body" sin talla asignada
 * y les pone las tallas S, M, L.
 *
 * Uso:
 *   node scripts/set-tallas-body.js
 *
 * Variables de entorno requeridas:
 *   STRAPI_URL   → URL base del API, ej. https://api.mdtienda.store
 *   STRAPI_TOKEN → Bearer token de la API de Strapi (Settings → API Tokens)
 */

const STRAPI_URL   = process.env.STRAPI_URL  || "https://api.mdtienda.store"
const STRAPI_TOKEN = process.env.STRAPI_TOKEN || ""

const CATEGORIA_NOMBRE = "Body"
const TALLAS_NUEVAS    = ["S", "M", "L"]

const PAGE_SIZE = 100

// ─── helpers ──────────────────────────────────────────────────────────────────

const headers = {
  "Content-Type": "application/json",
  ...(STRAPI_TOKEN ? { Authorization: `Bearer ${STRAPI_TOKEN}` } : {}),
}

/** Devuelve true si el producto no tiene tallas definidas */
function sinTalla(tallasField) {
  if (tallasField == null || tallasField === "") return true

  if (typeof tallasField === "string") {
    const raw = tallasField.trim()
    if (raw === "") return true
    if (raw.startsWith("{")) {
      try {
        const parsed = JSON.parse(raw)
        if (parsed.tallaUnica === true) return false
        if (Array.isArray(parsed.lista) && parsed.lista.length > 0) return false
        return true
      } catch { /* continuar */ }
    }
    const lower = raw.toLowerCase()
    if (lower.includes("única") || lower.includes("unica")) return false
    const partes = raw.split(",").map(t => t.trim()).filter(Boolean)
    return partes.length === 0
  }

  if (typeof tallasField === "object" && !Array.isArray(tallasField)) {
    if (tallasField.tallaUnica === true) return false
    if (Array.isArray(tallasField.lista) && tallasField.lista.length > 0) return false
    return true
  }

  if (Array.isArray(tallasField)) return tallasField.length === 0

  return false
}

async function fetchPage(page) {
  const params = new URLSearchParams({
    "populate[category]": "true",
    "filters[category][name][$containsi]": CATEGORIA_NOMBRE,
    "pagination[page]":     String(page),
    "pagination[pageSize]": String(PAGE_SIZE),
    "fields[0]": "name",
    "fields[1]": "tallas",
    "fields[2]": "sku",
  })

  const res = await fetch(`${STRAPI_URL}/api/products?${params}`, { headers })
  if (!res.ok) throw new Error(`Error GET página ${page}: ${res.status} ${await res.text()}`)
  return res.json()
}

async function updateProducto(documentId, name) {
  const body = JSON.stringify({
    data: {
      tallas: JSON.stringify({ tallaUnica: false, lista: TALLAS_NUEVAS }),
    },
  })

  const res = await fetch(`${STRAPI_URL}/api/products/${documentId}`, {
    method:  "PUT",
    headers,
    body,
  })

  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`Error PUT ${documentId} (${name}): ${res.status} ${txt}`)
  }

  return res.json()
}

// ─── main ─────────────────────────────────────────────────────────────────────

async function main() {
  if (!STRAPI_TOKEN) {
    console.error("⛔  STRAPI_TOKEN no definido.")
    console.error("    $env:STRAPI_TOKEN='tu_token'; node scripts/set-tallas-body.js")
    process.exit(1)
  }

  console.log(`\n🔍  Buscando productos de "${CATEGORIA_NOMBRE}" sin talla...\n`)

  let currentPage = 1
  let totalPages  = 1
  const pendientes = []

  do {
    const { data, meta } = await fetchPage(currentPage)
    totalPages = meta?.pagination?.pageCount ?? 1

    for (const item of data) {
      const attrs  = item.attributes || item
      const docId  = item.documentId || item.id
      const nombre = attrs.name ?? "(sin nombre)"
      if (sinTalla(attrs.tallas)) {
        pendientes.push({ documentId: docId, name: nombre })
      }
    }

    console.log(`   Página ${currentPage}/${totalPages} — acumulados: ${pendientes.length} para actualizar`)
    currentPage++
  } while (currentPage <= totalPages)

  if (pendientes.length === 0) {
    console.log("\n✅  Todos los productos de Body ya tienen talla. Nada que hacer.")
    return
  }

  console.log(`\n📦  Se actualizarán ${pendientes.length} productos con tallas [${TALLAS_NUEVAS.join(", ")}]:\n`)
  pendientes.forEach(p => console.log(`   • [${p.documentId}] ${p.name}`))

  console.log("\n✏️  Actualizando...\n")

  let ok = 0
  let err = 0

  for (const { documentId, name } of pendientes) {
    try {
      await updateProducto(documentId, name)
      console.log(`   ✅  [${documentId}] ${name}`)
      ok++
    } catch (e) {
      console.error(`   ❌  [${documentId}] ${name} — ${e.message}`)
      err++
    }
  }

  console.log(`\n─────────────────────────────────────────`)
  console.log(`✅  Actualizados: ${ok}`)
  if (err > 0) console.log(`❌  Con error:    ${err}`)
  console.log(`─────────────────────────────────────────\n`)
}

main().catch(e => {
  console.error("\n💥 Error inesperado:", e.message)
  process.exit(1)
})
