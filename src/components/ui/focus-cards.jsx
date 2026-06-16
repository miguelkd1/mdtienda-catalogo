import { useState } from "react"
import { motion } from "framer-motion"
import { cn } from "../../lib/utils"

const FocusCard = ({ card, index, hovered, setHovered }) => (
  <motion.div
    onMouseEnter={() => setHovered(index)}
    onMouseLeave={() => setHovered(null)}
    whileHover={{ scale: 1.01 }}
    transition={{ duration: 0.25 }}
    className={cn(
      "relative rounded-2xl overflow-hidden h-56 md:h-72 bg-neutral-100 cursor-pointer",
      "transition-all duration-300",
      hovered !== null && hovered !== index ? "opacity-50 scale-[0.98]" : "opacity-100"
    )}
  >
    <img
      src={card.src}
      alt={card.title}
      className="absolute inset-0 w-full h-full object-cover"
      loading="lazy"
    />
    <div
      className={cn(
        "absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent",
        "flex items-end p-5 transition-opacity duration-300",
        hovered === index ? "opacity-100" : "opacity-0"
      )}
    >
      <p className="text-white font-semibold text-lg leading-snug drop-shadow">{card.title}</p>
    </div>
  </motion.div>
)

export const FocusCards = ({ cards }) => {
  const [hovered, setHovered] = useState(null)
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full">
      {cards.map((card, i) => (
        <FocusCard key={card.title} card={card} index={i} hovered={hovered} setHovered={setHovered} />
      ))}
    </div>
  )
}
