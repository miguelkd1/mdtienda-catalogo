import { getSql } from "../_lib/db.js"
import { fetchProductById } from "../_lib/products.js"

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
    const id = req.query.id
    if (!id) {
      res.status(400).json({ data: null, error: { message: "id requerido" } })
      return
    }

    const product = await fetchProductById(sql, id)
    if (!product) {
      res.status(404).json({ data: null, error: { message: "Producto no encontrado" } })
      return
    }

    res.status(200).json({ data: product })
  } catch (err) {
    console.error("[api/products/[id]]", err)
    res.status(500).json({
      data: null,
      error: { message: err.message || "Error interno" },
    })
  }
}
