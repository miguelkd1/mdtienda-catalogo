import { useEffect } from "react"
import { useLocation } from "react-router-dom"
import HeroSection from "../components/HeroSection"
import ColeccionSection from "../components/ColeccionSection"
import CatalogoSection from "../components/CatalogoSection"
import NosotrosSection from "../components/NosotrosSection"
import ContactoSection from "../components/ContactoSection"

const HomePage = () => {
  const location = useLocation()

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.slice(1)
    if (!id) return
    const t = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
    }, 100)
    return () => window.clearTimeout(t)
  }, [location])

  return (
    <>
      <HeroSection />
      <ColeccionSection />
      <CatalogoSection />
      <NosotrosSection />
      <ContactoSection />
    </>
  )
}

export default HomePage
