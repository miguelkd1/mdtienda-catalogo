import { getSql } from "./_lib/db.js"
import { fetchProductsPage } from "./_lib/products.js"

const setCors = (res) => {
  res.setHeader("Access-Control-Allow-Origin", "*")
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS")
  res.setHeader("Access-Control-Allow-Headers", "Content-Type")
}

export default async function handler(req, res) {
  setCors(res)
  if (req.method === "OPTIONS") {
    res.status(204).end()
    return
  }

  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" })
    return
  }

  try {
    const sql = getSql()
    const q = req.query || {}
    const page = Math.max(1, parseInt(q["pagination[page]"] || q.page || "1", 10))
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(q["pagination[pageSize]"] || q.pageSize || "12", 10))
    )

    const categoryId =
      q["filters[category][documentId][$eq]"] ||
      q["filters[category][id][$eq]"] ||
      q.categoryId ||
      null

    const payload = await fetchProductsPage(sql, { page, pageSize, categoryId })
    res.status(200).json(payload)
  } catch (err) {
    console.error("[api/products]", err)
    res.status(500).json({
      data: null,
      error: { message: err.message || "Error interno" },
    })
  }
}
