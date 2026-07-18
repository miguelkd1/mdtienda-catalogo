/**
 * Formatea filas de Neon (schema Strapi v5) al shape que espera el frontend.
 */

const parseJson = (value) => {
  if (value == null) return null
  if (typeof value === "object") return value
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

const mapFile = (row) => {
  if (!row?.file_id && !row?.url) return null
  return {
    id: row.file_id,
    documentId: row.file_document_id,
    name: row.file_name,
    url: row.url,
    alternativeText: row.alternative_text,
    width: row.width,
    height: row.height,
    formats: parseJson(row.formats),
    mime: row.mime,
    size: row.size,
  }
}

export const mapProduct = (row, imagesByField = {}) => {
  const category =
    row.category_id != null
      ? {
          id: row.category_id,
          documentId: row.category_document_id,
          name: row.category_name,
        }
      : null

  const image = mapFile(imagesByField.image?.[0]) || null
  const imagesList = (imagesByField.images || []).map(mapFile).filter(Boolean)

  return {
    id: row.id,
    documentId: row.document_id,
    name: row.name,
    sku: row.sku,
    price: row.price,
    stock: row.stock,
    description: row.description,
    tallas: row.tallas,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publishedAt: row.published_at,
    category,
    image,
    images: imagesList.length ? { data: imagesList } : { data: [] },
  }
}

/** Carga imágenes relacionadas a productos (campo image / images) */
export const loadProductFiles = async (sql, productIds) => {
  if (!productIds.length) return {}

  const rows = await sql`
    SELECT
      fr.related_id AS product_id,
      fr.field,
      fr."order" AS sort_order,
      f.id AS file_id,
      f.document_id AS file_document_id,
      f.name AS file_name,
      f.url,
      f.alternative_text,
      f.width,
      f.height,
      f.formats,
      f.mime,
      f.size
    FROM files_related_mph fr
    INNER JOIN files f ON f.id = fr.file_id
    WHERE fr.related_type = 'api::product.product'
      AND fr.related_id = ANY(${productIds})
    ORDER BY fr."order" ASC NULLS LAST, f.id ASC
  `

  const byProduct = {}
  for (const row of rows) {
    const pid = row.product_id
    if (!byProduct[pid]) byProduct[pid] = { image: [], images: [] }
    const field = row.field === "images" ? "images" : "image"
    byProduct[pid][field].push(row)
  }
  return byProduct
}

export const fetchProductsPage = async (sql, { page = 1, pageSize = 12, categoryId = null }) => {
  const offset = (page - 1) * pageSize

  let totalRows
  let productRows

  if (categoryId != null && categoryId !== "") {
    const idStr = String(categoryId)
    const isNumeric = /^\d+$/.test(idStr)

    if (isNumeric) {
      totalRows = await sql`
        SELECT COUNT(DISTINCT p.id)::int AS total
        FROM products p
        INNER JOIN products_category_lnk pcl ON pcl.product_id = p.id
        INNER JOIN categories c ON c.id = pcl.category_id
        WHERE p.published_at IS NOT NULL
          AND c.id = ${Number(idStr)}
      `
      productRows = await sql`
        SELECT
          p.*,
          c.id AS category_id,
          c.document_id AS category_document_id,
          c.name AS category_name
        FROM products p
        INNER JOIN products_category_lnk pcl ON pcl.product_id = p.id
        INNER JOIN categories c ON c.id = pcl.category_id
        WHERE p.published_at IS NOT NULL
          AND c.id = ${Number(idStr)}
        ORDER BY p.id DESC
        LIMIT ${pageSize} OFFSET ${offset}
      `
    } else {
      totalRows = await sql`
        SELECT COUNT(DISTINCT p.id)::int AS total
        FROM products p
        INNER JOIN products_category_lnk pcl ON pcl.product_id = p.id
        INNER JOIN categories c ON c.id = pcl.category_id
        WHERE p.published_at IS NOT NULL
          AND c.document_id = ${idStr}
      `
      productRows = await sql`
        SELECT
          p.*,
          c.id AS category_id,
          c.document_id AS category_document_id,
          c.name AS category_name
        FROM products p
        INNER JOIN products_category_lnk pcl ON pcl.product_id = p.id
        INNER JOIN categories c ON c.id = pcl.category_id
        WHERE p.published_at IS NOT NULL
          AND c.document_id = ${idStr}
        ORDER BY p.id DESC
        LIMIT ${pageSize} OFFSET ${offset}
      `
    }
  } else {
    totalRows = await sql`
      SELECT COUNT(*)::int AS total
      FROM products
      WHERE published_at IS NOT NULL
    `
    productRows = await sql`
      SELECT
        p.*,
        c.id AS category_id,
        c.document_id AS category_document_id,
        c.name AS category_name
      FROM products p
      LEFT JOIN products_category_lnk pcl ON pcl.product_id = p.id
      LEFT JOIN categories c ON c.id = pcl.category_id
      WHERE p.published_at IS NOT NULL
      ORDER BY p.id DESC
      LIMIT ${pageSize} OFFSET ${offset}
    `
  }

  const total = totalRows[0]?.total ?? 0
  const ids = productRows.map((r) => r.id)
  const filesMap = await loadProductFiles(sql, ids)
  const data = productRows.map((row) => mapProduct(row, filesMap[row.id] || {}))

  return {
    data,
    meta: {
      pagination: {
        page,
        pageSize,
        pageCount: Math.max(1, Math.ceil(total / pageSize)),
        total,
      },
    },
  }
}

export const fetchProductById = async (sql, id) => {
  const idStr = String(id)
  const isNumeric = /^\d+$/.test(idStr)

  const rows = isNumeric
    ? await sql`
        SELECT
          p.*,
          c.id AS category_id,
          c.document_id AS category_document_id,
          c.name AS category_name
        FROM products p
        LEFT JOIN products_category_lnk pcl ON pcl.product_id = p.id
        LEFT JOIN categories c ON c.id = pcl.category_id
        WHERE p.published_at IS NOT NULL
          AND p.id = ${Number(idStr)}
        LIMIT 1
      `
    : await sql`
        SELECT
          p.*,
          c.id AS category_id,
          c.document_id AS category_document_id,
          c.name AS category_name
        FROM products p
        LEFT JOIN products_category_lnk pcl ON pcl.product_id = p.id
        LEFT JOIN categories c ON c.id = pcl.category_id
        WHERE p.published_at IS NOT NULL
          AND p.document_id = ${idStr}
        LIMIT 1
      `

  if (!rows.length) return null

  const filesMap = await loadProductFiles(sql, [rows[0].id])
  return mapProduct(rows[0], filesMap[rows[0].id] || {})
}

export const fetchCategories = async (sql, pageSize = 50) => {
  const rows = await sql`
    SELECT id, document_id, name, created_at, updated_at, published_at
    FROM categories
    WHERE published_at IS NOT NULL
    ORDER BY name ASC
    LIMIT ${pageSize}
  `

  return {
    data: rows.map((c) => ({
      id: c.id,
      documentId: c.document_id,
      name: c.name,
      createdAt: c.created_at,
      updatedAt: c.updated_at,
      publishedAt: c.published_at,
    })),
    meta: {
      pagination: {
        page: 1,
        pageSize,
        pageCount: 1,
        total: rows.length,
      },
    },
  }
}
