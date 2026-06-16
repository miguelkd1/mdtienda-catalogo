/**
 * set-talla-unica-gabanes.js
 *
 * Busca todos los productos de la categoría "Gabanes" (o la que indiques)
 * cuyo campo `tallas` esté vacío / nulo / sin tallaUnica y los actualiza
 * con { tallaUnica: true, lista: [] }.
 *
 * Uso:
 *   node scripts/set-talla-unica-gabanes.js
 *
 * Variables de entorno requeridas (o edita las constantes abajo):
 *   STRAPI_URL   → URL base del API, ej. https://api.mdtienda.store
 *   STRAPI_TOKEN → Bearer token de la API de Strapi (Settings → API Tokens)
 */

const STRAPI_URL  = process.env.STRAPI_URL  || "https://api.mdtienda.store"
const STRAPI_TOKEN = process.env.STRAPI_TOKEN || "f5888da729341841c98b4481a7f42d812a6a2031e2e8eaf32da97033a8741b32210580c7cd0146d75efe974992825f0069159c5b03a67b2f496054c3b85cf445df7126bb0cb2f096f1a7d42b4a2f858c9533716b62e856c619473931bce07641af3aeb8bd10ac9562c4b2f501352e3d23334c2fe0a02d03e4b91d0fb29b1accd"   // ← pon tu token aquí si no usas env

// Nombre exacto de la categoría en Strapi (se busca case-insensitive)
const CATEGORIA_NOMBRE = "chaqueta"

const PAGE_SIZE = 100   // máximo por petición

// ─── helpers ──────────────────────────────────────────────────────────────────

const headers = {
  "Content-Type": "application/json",
  ...(STRAPI_TOKEN ? { Authorization: `Bearer ${STRAPI_TOKEN}` } : {}),
}

/** Determina si un producto necesita talla única */
function necesitaTallaUnica(tallasField) {
  // Nulo / undefined / string vacío → sí
  if (tallasField == null || tallasField === "") return true

  // Objeto con tallaUnica ya en true → ya tiene talla, no tocar
  if (typeof tallasField === "object" && !Array.isArray(tallasField)) {
    if (tallasField.tallaUnica === true) return false
    // Si tiene lista con valores tampoco tocamos
    if (Array.isArray(tallasField.lista) && tallasField.lista.length > 0) return false
    return true  // objeto vacío o lista vacía sin tallaUnica
  }

  // String: revisar si ya dice "talla única" de alguna forma
  if (typeof tallasField === "string") {
    const raw = tallasField.trim()
    if (raw === "") return true
    // Intentar parsear JSON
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
    // Si tiene tallas definidas no tocar
    const partes = raw.split(",").map(t => t.trim()).filter(Boolean)
    return partes.length === 0
  }

  // Array vacío → sí
  if (Array.isArray(tallasField)) return tallasField.length === 0

  return false
}

/** Obtiene una página de productos filtrando por nombre de categoría */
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

/** Actualiza un producto poniendo talla única */
async function updateProducto(documentId, name) {
  // tallas está definido como tipo `string` en Strapi, hay que serializar el objeto
  const body = JSON.stringify({
    data: {
      tallas: JSON.stringify({ tallaUnica: true, lista: [] }),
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
    console.error("⛔  STRAPI_TOKEN no definido. Agrega tu token de API.")
    console.error("    Ejecútalo así:")
    console.error("    $env:STRAPI_TOKEN='tu_token'; node scripts/set-talla-unica-gabanes.js")
    process.exit(1)
  }

  console.log(`\n🔍  Buscando productos de categoría "${CATEGORIA_NOMBRE}" sin talla...\n`)

  let currentPage = 1
  let totalPages  = 1
  const pendientes = []   // productos que necesitan actualización

  // 1. Recorrer todas las páginas y recolectar los que necesitan talla única
  do {
    const { data, meta } = await fetchPage(currentPage)
    totalPages = meta?.pagination?.pageCount ?? 1

    for (const item of data) {
      const attrs     = item.attributes || item
      const tallas    = attrs.tallas
      const docId     = item.documentId || item.id
      const nombre    = attrs.name ?? "(sin nombre)"

      if (necesitaTallaUnica(tallas)) {
        pendientes.push({ documentId: docId, name: nombre })
      }
    }

    console.log(`   Página ${currentPage}/${totalPages} revisada — acumulados: ${pendientes.length} para actualizar`)
    currentPage++
  } while (currentPage <= totalPages)

  if (pendientes.length === 0) {
    console.log("\n✅  Todos las chaquetas  ya tienen talla asignada. Nada que hacer.")
    return
  }

  console.log(`\n📦  Se actualizarán ${pendientes.length} productos:\n`)
  pendientes.forEach(p => console.log(`   • [${p.documentId}] ${p.name}`))

  // 2. Confirmar antes de ejecutar (comentar si quieres automatizar sin pausa)
  // Para PowerShell no hay readline interactivo fácil, así que lo ejecuta directamente.
  // Descomenta el bloque de abajo si quieres una pausa de confirmación.

  /*
  const readline = require("readline")
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  await new Promise(resolve => rl.question("\n¿Continuar? (s/N) ", ans => {
    rl.close()
    if (!ans.toLowerCase().startsWith("s")) { console.log("Cancelado."); process.exit(0) }
    resolve()
  }))
  */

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
