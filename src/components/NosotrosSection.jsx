import { motion } from "framer-motion"
import { FocusCards } from "./ui/focus-cards"
import { MapPin } from "lucide-react"
import { CONFIG } from "../lib/config"

const galeria = [
  { title: "Estilo urbano", src: "/producto6.jpg" },
  { title: "Moda colombiana", src: "/producto8.jpg" },
  { title: "Colección actual", src: "/producto10.jpg" },
  { title: "Diseño exclusivo", src: "/producto12.jpg" },
  { title: "Para cada ocasión", src: "/producto16.jpg" },
  { title: "Hecho en Colombia", src: "/producto18.jpg" },
]

const infoItems = [
  {
    icon: (
      <MapPin className="w-4 h-4" />
    ),
    text: "Calle 45 # 13-40",
  },
  {
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
      </svg>
    ),
    text: "313 885 3576",
  },
  {
    icon: (
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    ),
    text: "@mdtiendaropa",
  },
]

const gridImages = ["/producto19.jpg", "/producto20.jpg", "/producto21_1.jpg", "/producto17.jpg"]

const NosotrosSection = () => (
  <section id="nosotros" className="py-20 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-20">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-neutral-400 text-xs uppercase tracking-widest mb-3">Nuestra historia</p>
          <h2 className="text-neutral-900 text-3xl md:text-5xl font-bold leading-tight mb-6">
            Moda con identidad{" "}
            <span className="text-neutral-400">colombiana</span>
          </h2>
          <p className="text-neutral-500 text-base leading-relaxed mb-4">
            En M.D. Tienda de Ropa creemos que vestirse bien es una forma de expresión. Cada prenda que
            ofrecemos está pensada para resaltar tu personalidad con estilo, comodidad y calidad.
          </p>
          <p className="text-neutral-500 text-base leading-relaxed mb-8">
            Somos una tienda 100% colombiana, comprometida con la moda local y con prendas que combinan
            tendencia y durabilidad.
          </p>
          <div className="flex flex-col gap-3">
            {infoItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-neutral-600">
                <div className="w-8 h-8 rounded-full bg-neutral-100 flex items-center justify-center shrink-0 text-neutral-500">
                  {item.icon}
                </div>
                <span className="text-sm">{item.text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-2 gap-3"
        >
          {gridImages.map((src, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl overflow-hidden aspect-square bg-neutral-100"
            >
              <img src={src} alt="" className="w-full h-full object-cover" loading="lazy" />
            </motion.div>
          ))}
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5 }}
      >
        <p className="text-neutral-400 text-xs uppercase tracking-widest mb-2">Galería</p>
        <h3 className="text-neutral-900 text-2xl md:text-4xl font-bold mb-10">Nuestras prendas</h3>
        <FocusCards cards={galeria} />
      </motion.div>
    </div>
  </section>
)

export default NosotrosSection
