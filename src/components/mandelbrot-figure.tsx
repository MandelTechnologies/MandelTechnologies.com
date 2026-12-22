import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

const CELL = 7 // CSS pixels between dots
// Below about four steps nearly every point still counts as inside, which would
// flash the whole plate solid. Start where the outline is already a rough blob.
const MIN_ITERATIONS = 4
const MAX_ITERATIONS = 64
const REVEAL_MS = 1600

/** How many steps z -> z² + c takes to escape, capped at `limit`. */
function escapeTime(cr: number, ci: number, limit: number): number {
  let zr = 0
  let zi = 0
  let n = 0
  while (n < limit && zr * zr + zi * zi <= 4) {
    const next = zr * zr - zi * zi + cr
    zi = 2 * zr * zi + ci
    zr = next
    n++
  }
  return n
}

/**
 * The Mandelbrot set as a dot matrix, drawn in the current text color. On load
 * the iteration limit climbs from a few steps to its maximum, so the shape
 * resolves out of a rough blob: the same rule, applied a few more times each frame.
 */
export function MandelbrotFigure({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    let frame = 0
    let revealed = reducedMotion

    // `strength` dims the filled dots, so the early, blobby frames stay quiet.
    const draw = (limit: number, strength = 1) => {
      const { width, height } = canvas.getBoundingClientRect()
      if (width === 0 || height === 0) return

      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)
      context.fillStyle = getComputedStyle(canvas).color

      // Fit the region [-2.15, 0.75] x [-1.2, 1.2] inside the canvas.
      const scale = Math.max(2.9 / width, 2.4 / height)
      const originX = -0.7 - (width / 2) * scale
      const originY = -(height / 2) * scale

      const columns = Math.floor(width / CELL)
      const rows = Math.floor(height / CELL)
      const offsetX = (width - columns * CELL) / 2 + CELL / 2
      const offsetY = (height - rows * CELL) / 2 + CELL / 2

      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns; column++) {
          const x = offsetX + column * CELL
          const y = offsetY + row * CELL
          const n = escapeTime(originX + x * scale, originY + y * scale, limit)

          let radius: number
          if (n >= limit) {
            // Inside the set.
            context.globalAlpha = 0.92 * strength
            radius = CELL * 0.33
          } else {
            // Outside: brighter the longer the point held on.
            const held = n / MAX_ITERATIONS
            if (held < 0.05) continue
            context.globalAlpha = Math.min(0.75, 0.1 + held * 1.6)
            radius = CELL * Math.min(0.26, 0.07 + held * 0.5)
          }

          context.beginPath()
          context.arc(x, y, radius, 0, Math.PI * 2)
          context.fill()
        }
      }
    }

    const reveal = () => {
      // Timed from the first frame actually drawn, so a tab that loads in the
      // background still plays the whole reveal once it becomes visible.
      let start: number | undefined
      const step = (now: number) => {
        start ??= now
        const progress = Math.min(1, (now - start) / REVEAL_MS)
        // Ease in: the early iterations change the picture most, so linger there.
        const limit = Math.round(
          MIN_ITERATIONS + progress ** 2.2 * (MAX_ITERATIONS - MIN_ITERATIONS),
        )
        draw(limit, 0.2 + 0.8 * progress)
        if (progress < 1) {
          frame = requestAnimationFrame(step)
        } else {
          revealed = true
        }
      }
      frame = requestAnimationFrame(step)
    }

    if (reducedMotion) draw(MAX_ITERATIONS)
    else reveal()

    const observer = new ResizeObserver(() => {
      if (revealed) draw(MAX_ITERATIONS)
    })
    observer.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="The Mandelbrot set, drawn as a grid of dots"
      className={cn('text-primary block h-full w-full', className)}
    />
  )
}
