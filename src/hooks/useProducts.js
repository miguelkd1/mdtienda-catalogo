import { useState, useEffect } from "react"
import axios from "axios"
import { CONFIG } from "../lib/config"

const ITEMS_PER_PAGE = 12

export const useProducts = (page = 1, categoryId = null) => {
  const [products, setProducts] = useState([])
  const [total, setTotal] = useState(0)
  const [pageCount, setPageCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      setError(null)
      try {
        let url = `${CONFIG.strapiUrl}/api/products?populate[image]=true&populate[images]=true&populate[category]=true&pagination[page]=${page}&pagination[pageSize]=${ITEMS_PER_PAGE}`
        if (categoryId != null && categoryId !== "") {
          const idStr = String(categoryId)
          const isNumericId = /^\d+$/.test(idStr)
          if (isNumericId) {
            url += `&filters[category][id][$eq]=${idStr}`
          } else {
            url += `&filters[category][documentId][$eq]=${encodeURIComponent(idStr)}`
          }
        }
        const res = await axios.get(url)
        setProducts(res.data.data || [])
        setTotal(res.data.meta?.pagination?.total || 0)
        setPageCount(res.data.meta?.pagination?.pageCount || 0)
      } catch (err) {
        setError(err)
        setProducts([])
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [page, categoryId])

  return { products, total, pageCount, loading, error }
}

export const useProduct = (id) => {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    const fetch = async () => {
      setLoading(true)
      try {
        const res = await axios.get(`${CONFIG.strapiUrl}/api/products/${id}?populate[image]=true&populate[images]=true&populate[category]=true`)
        setProduct(res.data.data)
      } catch {
        setProduct(null)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [id])

  return { product, loading }
}

export const useCategories = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      setLoading(true)
      try {
        const res = await axios.get(`${CONFIG.strapiUrl}/api/categories?pagination[pageSize]=50`)
        setCategories(res.data.data || [])
      } catch {
        setCategories([])
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  return { categories, loading }
}
