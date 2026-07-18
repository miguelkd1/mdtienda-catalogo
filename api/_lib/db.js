import { neon } from "@neondatabase/serverless"

export const getSql = () => {
  const url = process.env.DATABASE_URL
  if (!url) {
    throw new Error("Falta DATABASE_URL en las variables de entorno de Vercel")
  }
  return neon(url)
}
