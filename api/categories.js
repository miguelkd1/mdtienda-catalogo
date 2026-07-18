import { getSql } from "./_lib/db.js"
import { fetchCategories } from "./_lib/products.js"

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
    const pageSize = Math.min(
      100,
      Math.max(1, parseInt(req.query["pagination[pageSize]"] || "50", 10))
    )
    const payload = await fetchCategories(sql, pageSize)
    res.status(200).json(payload)
  } catch (err) {
    console.error("[api/categories]", err)
    res.status(500).json({
      data: null,
      error: { message: err.message || "Error interno" },
    })
  }
}
