import { useEffect, useRef, useState, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { cn } from "../../lib/utils"

export const ImagesSlider = ({
  images,
  children,
  overlay = true,
  overlayClassName,
  className,
  autoplay = true,
  interval = 5000,
  direction = "up",
}) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const intervalRef = useRef(null)

  const handleNext = useCallback(
    () => setCurrentIndex((p) => (p + 1) % images.length),
    [images.length]
  )
  const handlePrevious = useCallback(
    () => setCurrentIndex((p) => (p - 1 + images.length) % images.length),
    [images.length]
  )

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") handleNext()
      if (e.key === "ArrowLeft") handlePrevious()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [handleNext, handlePrevious])

  useEffect(() => {
    if (!autoplay) return
    intervalRef.current = setInterval(handleNext, interval)
    return () => clearInterval(intervalRef.current)
  }, [autoplay, interval, handleNext])

  const slideVariants = {
    initial: { opacity: 0, scale: 1.05 },
    visible: { opacity: 1, scale: 1, transition: { duration: 1, ease: "easeOut" } },
    upExit: { opacity: 0, y: "-8%", transition: { duration: 0.8, ease: "easeIn" } },
    downExit: { opacity: 0, y: "8%", transition: { duration: 0.8, ease: "easeIn" } },
  }

  return (
    <div
      className={cn("overflow-hidden relative flex items-center justify-center", className)}
      style={{ perspective: "1000px" }}
    >
      {children && (
        <div className="absolute inset-0 z-50 flex items-center justify-center pointer-events-none">
          <div className="pointer-events-auto">{children}</div>
        </div>
      )}
      {overlay && (
        <div className={cn("absolute inset-0 bg-black/50 z-30", overlayClassName)} />
      )}
      <AnimatePresence mode="wait">
        <motion.img
          key={currentIndex}
          src={images[currentIndex]}
          initial="initial"
          animate="visible"
          exit={direction === "up" ? "upExit" : "downExit"}
          variants={slideVariants}
          className="absolute inset-0 w-full h-full object-cover object-center z-10"
          alt=""
        />
      </AnimatePresence>
      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 flex gap-2">
        {images.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setCurrentIndex(i)}
            aria-label={`Imagen ${i + 1}`}
            className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              i === currentIndex ? "bg-white w-6" : "bg-white/40 w-1.5"
            )}
          />
        ))}
      </div>
    </div>
  )
}
