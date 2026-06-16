import { useEffect, useId, useRef } from "react"

export const AuroraText = ({ children, className = "", colors = ["#a855f7", "#ec4899", "#3b82f6", "#8b5cf6"] }) => {
  const canvasRef = useRef(null)
  const id = useId()
  const animFrameRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    let t = 0

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio
      canvas.height = canvas.offsetHeight * window.devicePixelRatio
    }

    const draw = () => {
      const { width, height } = canvas
      ctx.clearRect(0, 0, width, height)

      const cx = width / 2
      const cy = height / 2

      colors.forEach((color, i) => {
        const angle = (i / colors.length) * Math.PI * 2 + t * 0.4
        const x = cx + Math.cos(angle) * cx * 0.6
        const y = cy + Math.sin(angle) * cy * 0.6
        const r = Math.max(width, height) * 0.7

        const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
        grad.addColorStop(0, `${color}cc`)
        grad.addColorStop(1, `${color}00`)

        ctx.globalCompositeOperation = "screen"
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, width, height)
      })

      t += 0.008
      animFrameRef.current = requestAnimationFrame(draw)
    }

    resize()
    draw()
    window.addEventListener("resize", resize)

    return () => {
      cancelAnimationFrame(animFrameRef.current)
      window.removeEventListener("resize", resize)
    }
  }, [colors])

  return (
    <span className={`relative inline-block ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 w-full h-full"
        style={{ mixBlendMode: "screen" }}
      />
      <span
        className="relative"
        style={{
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          backgroundImage: `url('#${id}')`,
        }}
      >
        <svg width="0" height="0" aria-hidden="true">
          <defs>
            <filter id={id}>
              <feBlend in="SourceGraphic" in2="BackgroundImage" mode="screen" />
            </filter>
          </defs>
        </svg>
        <span
          className="relative z-10"
          style={{
            background: "linear-gradient(135deg, #c084fc 0%, #f472b6 35%, #818cf8 65%, #a78bfa 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            filter: "brightness(1.1)",
          }}
        >
          {children}
        </span>
      </span>
    </span>
  )
}

export default AuroraText
