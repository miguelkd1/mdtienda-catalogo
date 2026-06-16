import { motion } from "framer-motion"
import { ImagesSlider } from "./ui/images-slider"
import { CONFIG } from "../lib/config"

const heroImages = [
  "/producto1.jpg",
  "/producto4.jpg",
  "/producto13.jpg",
  "/producto15.jpg",
  "/producto3.jpg",
  "/producto7.jpg",
]

const HeroSection = () => {
  const handleCatalogo = () =>
    document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" })

  const handleWhatsApp = () =>
    window.open(
      `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("Hola! Quiero conocer más sobre sus productos 🙏")}`,
      "_blank"
    )

  return (
    <ImagesSlider className="h-screen min-h-[600px]" images={heroImages}>
      <motion.div
        initial={{ opacity: 0, y: -60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="flex flex-col items-center text-center px-4 max-w-2xl mx-auto"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.5 }}
          className="mb-6"
        >
          <img
            src="/logo.jpg"
            alt="M.D. Tienda de Ropa"
            className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-2 border-white/50 shadow-2xl"
          />
        </motion.div>

        <h1 className="font-bold text-5xl md:text-7xl bg-clip-text text-transparent bg-gradient-to-b from-white to-white/70 py-1 tracking-tight">
          M.D.
        </h1>
        <p className="text-white/80 text-base md:text-xl mt-2 mb-2 tracking-[0.3em] uppercase font-light">
          Tienda de Ropa
        </p>
        <p className="text-white/55 text-xs md:text-sm mb-8 tracking-wide">
          Ropa 100% colombiana &nbsp;·&nbsp; Calle 45 # 13-40
        </p>

        <div className="flex gap-3 flex-wrap justify-center">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleCatalogo}
            className="px-7 py-3 bg-white text-neutral-900 font-semibold rounded-full text-sm hover:bg-white/90 transition-colors shadow-lg"
          >
            Ver catálogo →
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={handleWhatsApp}
            className="px-7 py-3 backdrop-blur-sm border border-white/40 bg-white/10 text-white font-semibold rounded-full text-sm hover:bg-white/20 transition-colors"
          >
            Contáctanos
          </motion.button>
        </div>
      </motion.div>
    </ImagesSlider>
  )
}

export default HeroSection
