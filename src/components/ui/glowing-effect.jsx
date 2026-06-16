import { useEffect, useRef, useCallback } from "react"
import { cn } from "../../lib/utils"

export const GlowingEffect = ({
  blur = 0,
  inactiveZone = 0.7,
  proximity = 64,
  spread = 20,
  variant = "default",
  glow = false,
  className,
  disabled = false,
  movementDuration = 2,
  borderWidth = 1,
}) => {
  const containerRef = useRef(null)
  const lastPosition = useRef({ x: 0, y: 0 })
  const animationFrameRef = useRef(null)

  const handleMove = useCallback(
    (e) => {
      if (!containerRef.current) return

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }

      animationFrameRef.current = requestAnimationFrame(() => {
        const el = containerRef.current
        if (!el) return

        const { left, top, width, height } = el.getBoundingClientRect()
        const mouseX = e?.x ?? lastPosition.current.x
        const mouseY = e?.y ?? lastPosition.current.y

        if (e) {
          lastPosition.current = { x: mouseX, y: mouseY }
        }

        const center = [left + width / 2, top + height / 2]
        const distanceFromCenter = Math.hypot(mouseX - center[0], mouseY - center[1])
        const inactiveRadius = 0.5 * Math.min(width, height) * inactiveZone

        if (distanceFromCenter < inactiveRadius) {
          el.style.setProperty("--active", "0")
          return
        }

        const isActive =
          mouseX > left - proximity &&
          mouseX < left + width + proximity &&
          mouseY > top - proximity &&
          mouseY < top + height + proximity

        el.style.setProperty("--active", isActive ? "1" : "0")

        if (!isActive) return

        const currentAngle = parseFloat(el.style.getPropertyValue("--start")) || 0
        let targetAngle =
          (180 * Math.atan2(mouseY - center[1], mouseX - center[0])) / Math.PI + 90

        const angleDiff = ((targetAngle - currentAngle + 180) % 360) - 180
        const newAngle = currentAngle + angleDiff

        el.style.setProperty("--start", `${newAngle}`)
      })
    },
    [inactiveZone, proximity]
  )

  useEffect(() => {
    if (disabled) return

    const controller = new AbortController()
    window.addEventListener("pointermove", handleMove, {
      signal: controller.signal,
    })

    return () => {
      controller.abort()
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current)
    }
  }, [disabled, handleMove])

  return (
    <>
      <div
        className={cn(
          "pointer-events-none absolute -inset-px hidden rounded-[inherit] border opacity-0 transition-opacity",
          glow && "opacity-100",
          variant === "white" && "border-white",
          disabled && "!block",
          className
        )}
      />
      <div
        ref={containerRef}
        style={{
          "--blur": `${blur}px`,
          "--spread": spread,
          "--start": "0",
          "--active": "0",
          "--glowingeffect-border-width": `${borderWidth}px`,
          "--repeating-conic-gradient-times": "5",
          "--gradient":
            variant === "white"
              ? `repeating-conic-gradient(
                  from 236.84deg at 50% 50%,
                  var(--black),
                  var(--black) calc(25% / var(--repeating-conic-gradient-times))
                )`
              : `radial-gradient(circle, #dd7bbb 10%, #dd7bbb00 20%),
                 radial-gradient(circle at 40% 40%, #d79f1e 5%, #d79f1e00 15%),
                 radial-gradient(circle at 60% 60%, #5a922c 10%, #5a922c00 20%),
                 radial-gradient(circle at 40% 60%, #4c7894 10%, #4c789400 20%),
                 repeating-conic-gradient(
                   from 236.84deg at 50% 50%,
                   #dd7bbb 0%,
                   #d79f1e calc(25% / var(--repeating-conic-gradient-times)),
                   #5a922c calc(50% / var(--repeating-conic-gradient-times)),
                   #4c7894 calc(75% / var(--repeating-conic-gradient-times)),
                   #dd7bbb calc(100% / var(--repeating-conic-gradient-times))
                 )`,
        }}
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] opacity-100 transition-opacity",
          "[mask:linear-gradient(white,white)_content-box_content-box,linear-gradient(white,white)]",
          "[mask-composite:xor]",
          "before:absolute before:inset-0 before:rounded-[inherit]",
          "before:[background:var(--gradient)]",
          "before:opacity-[var(--active)]",
          "before:transition-opacity before:duration-300",
          "before:[padding:var(--glowingeffect-border-width)]",
          disabled && "!opacity-0"
        )}
      />
    </>
  )
}
