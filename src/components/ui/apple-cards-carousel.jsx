import { useEffect, useRef, useState, createContext, useContext } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "../../lib/utils"
import { X } from "lucide-react"

const CarouselContext = createContext({ onCardClose: () => {}, currentIndex: 0 })

export const Carousel = ({ items, initialScroll = 0 }) => {
  const ref = useRef(null)
  const [canLeft, setCanLeft] = useState(false)
  const [canRight, setCanRight] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)

  useEffect(() => {
    if (ref.current) {
      ref.current.scrollLeft = initialScroll
      check()
    }
  }, [initialScroll])

  const check = () => {
    if (!ref.current) return
    const { scrollLeft, scrollWidth, clientWidth } = ref.current
    setCanLeft(scrollLeft > 0)
    setCanRight(scrollLeft < scrollWidth - clientWidth - 1)
  }

  const scroll = (dir) => {
    ref.current?.scrollBy({ left: dir === "left" ? -360 : 360, behavior: "smooth" })
  }

  const onCardClose = (index) => {
    if (ref.current) {
      const cardW = window.innerWidth < 768 ? 220 : 360
      ref.current.scrollTo({ left: (cardW + 16) * index, behavior: "smooth" })
      setCurrentIndex(index)
    }
  }

  return (
    <CarouselContext.Provider value={{ onCardClose, currentIndex }}>
      <div className="relative w-full">
        <div
          ref={ref}
          onScroll={check}
          className="flex w-full overflow-x-auto scroll-smooth hide-scrollbar py-10 gap-4 px-4"
        >
          {items.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.08, ease: "easeOut" }}
              className="shrink-0 last:pr-8 md:last:pr-32"
            >
              {item}
            </motion.div>
          ))}
        </div>
        <div className="flex justify-end gap-2 px-4 pb-2">
          <button
            type="button"
            onClick={() => scroll("left")}
            disabled={!canLeft}
            className="h-10 w-10 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center disabled:opacity-30 transition-all"
          >
            <svg className="h-5 w-5 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            disabled={!canRight}
            className="h-10 w-10 rounded-full bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center disabled:opacity-30 transition-all"
          >
            <svg className="h-5 w-5 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </CarouselContext.Provider>
  )
}

export const Card = ({ card, index }) => {
  const [open, setOpen] = useState(false)
  const { onCardClose } = useContext(CarouselContext)

  const handleClose = () => {
    setOpen(false)
    onCardClose(index)
  }

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden"
    } else {
      document.body.style.overflow = ""
    }
    return () => { document.body.style.overflow = "" }
  }, [open])

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
            onClick={handleClose}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white rounded-3xl overflow-hidden max-w-2xl w-full max-h-[85vh] overflow-y-auto"
            >
              <button
                type="button"
                onClick={handleClose}
                className="absolute top-4 right-4 z-10 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-sm"
              >
                <X className="w-4 h-4 text-neutral-700" />
              </button>
              <img src={card.src} alt={card.title} className="w-full h-72 object-cover" />
              <div className="p-8">
                <p className="text-neutral-400 text-xs uppercase tracking-widest mb-2">{card.category}</p>
                <h3 className="text-neutral-900 text-2xl font-bold mb-4">{card.title}</h3>
                {card.content}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.2 }}
        className={cn(
          "rounded-3xl overflow-hidden flex flex-col items-start justify-end relative cursor-pointer",
          "h-72 w-52 md:h-96 md:w-72 bg-neutral-100 shrink-0"
        )}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-20 pointer-events-none" />
        <div className="relative z-30 p-5 w-full">
          <p className="text-white/70 text-xs font-medium mb-1">{card.category}</p>
          <p className="text-white text-base md:text-lg font-semibold leading-snug line-clamp-2">{card.title}</p>
        </div>
        <img src={card.src} alt={card.title} className="absolute inset-0 w-full h-full object-cover z-10" />
      </motion.button>
    </>
  )
}
