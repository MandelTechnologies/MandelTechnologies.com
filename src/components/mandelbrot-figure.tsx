import { useEffect, useRef } from 'react'
import type { Spring } from '@/lib/motion'
import { gridInside, traceContours } from '@/lib/mandelbrot'
import { advance, clamp } from '@/lib/motion'
import { cn } from '@/lib/utils'

const LEVELS = 42
const POINTS = 800 // per curve
const INNER = 0.005 // potential of the bright edge, just outside the set
const OUTER = 0.5 // and of the outermost curve, almost a circle

const REVEAL_SECONDS = 2.6
const FLOW = 0.45 // curves drawn in towards the set per second
const LAP_SECONDS = 48
const FOLLOW_GAP = 0.05 // spacing of the beads round a pointer, in laps
const BEADS = [0.21, 0.5, 0.86] // where they start, in laps from the cusp
const STILL_SECONDS = 7 // the moment shown when motion is reduced

const TILT = 0.62 // radians back from facing the viewer
const DISTANCE = 6.5 // from the viewer to the set, in units of the c-plane

const wrap = (n: number) => n - Math.floor(n)
const nearest = (n: number) => wrap(n + 0.5) - 0.5
const smooth = (n: number) => n * n * (3 - 2 * n)

/**
 * The Mandelbrot set as a summit in a draped surface. The strands are its true
 * equipotential curves: near circles far out that take on the set's outline as
 * they close in. They flow inwards while three beads slide round the edge, each
 * trailing the field line it sits on. A mouse or a dragging finger gathers the
 * beads, lifts the surface and tips it.
 */
export function MandelbrotFigure({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const contours = traceContours(LEVELS, POINTS, INNER, OUTER)
    const dots = gridInside(0.066)
    const color = getComputedStyle(canvas).color

    // Drawn once and stamped under each bead.
    const glow = document.createElement('canvas')
    glow.width = glow.height = 128
    const glowContext = glow.getContext('2d')
    if (glowContext) {
      const fade = glowContext.createRadialGradient(64, 64, 0, 64, 64, 64)
      // Eased by hand: a plain two-stop fade leaves a visible rim.
      for (let i = 0; i <= 8; i++) {
        const alpha = Math.round(50 * (1 - i / 8) ** 2)
        fade.addColorStop(
          i / 8,
          `color-mix(in srgb, ${color} ${alpha}%, transparent)`,
        )
      }
      glowContext.fillStyle = fade
      glowContext.fillRect(0, 0, 128, 128)
    }

    let frame = 0
    let last: number | undefined
    let seconds = reducedMotion.matches ? STILL_SECONDS : 0
    let visible = false
    let width = 0
    let height = 0
    let sheen: CanvasGradient | string = color
    let pointer: { x: number; y: number } | null = null
    let following = false

    // Where the surface is lifted, in the c-plane, and how strongly.
    const lift = { x: 0, y: 0, size: { value: 0, velocity: 0 } }
    const yaw: Spring = { value: 0, velocity: 0 }
    const pitch: Spring = { value: 0, velocity: 0 }
    const beads = BEADS.map((lap) => ({
      lap: { value: lap, velocity: 1 / LAP_SECONDS },
      home: lap,
      rank: 0,
    }))

    // The view for the current frame, set by `aim`.
    const view = { cosYaw: 1, sinYaw: 0, cosTilt: 1, sinTilt: 0, scale: 1 }
    const aim = () => {
      const turn = 0.16 * Math.sin(seconds * 0.23) + yaw.value
      const tilt = TILT + 0.05 * Math.sin(seconds * 0.31) + pitch.value
      view.cosYaw = Math.cos(turn)
      view.sinYaw = Math.sin(turn)
      view.cosTilt = Math.cos(tilt)
      view.sinTilt = Math.sin(tilt)
      view.scale = Math.min(width / 3.6, height / 3)
    }

    /** Height of the surface over c = x + iy; `level` is 0 at the edge. */
    const heightAt = (x: number, y: number, level: number) => {
      const depth = level / (LEVELS - 1)
      const angle = Math.atan2(y, x + 0.5)
      // Swells whose periods never line up, rolling round and outwards.
      const swell =
        Math.sin(3 * angle + seconds * 0.53 - depth * 4.2) * 0.6 +
        Math.sin(2 * angle - seconds * 0.37 - depth * 2.6) * 0.7
      const pull =
        lift.size.value > 0.001
          ? Math.exp(-((x - lift.x) ** 2 + (y - lift.y) ** 2) / 0.32)
          : 0
      return (
        0.34 -
        0.5 * smooth(depth) +
        (0.02 + 0.2 * depth) * swell +
        lift.size.value * pull
      )
    }

    // Projected position, written here rather than returned to spare garbage.
    let px = 0
    let py = 0
    const project = (x: number, y: number, z: number) => {
      const across = (x + 0.62) * view.cosYaw - y * view.sinYaw
      const along = (x + 0.62) * view.sinYaw + y * view.cosYaw
      const up = along * view.cosTilt + z * view.sinTilt
      const away = along * view.sinTilt - z * view.cosTilt
      const size = (view.scale * DISTANCE) / (DISTANCE + away)
      px = width / 2 + across * size
      py = height / 2 - up * size
    }

    /** Project point `i` of a curve that may lie between two traced levels. */
    const locate = (level: number, i: number) => {
      const low = Math.min(LEVELS - 2, Math.floor(level))
      const share = level - low
      const { x, y } = contours
      const cx = x[low][i] + (x[low + 1][i] - x[low][i]) * share
      const cy = y[low][i] + (y[low + 1][i] - y[low][i]) * share
      project(cx, cy, heightAt(cx, cy, level))
    }

    const strand = (level: number) => {
      // The detail is all near the set, so the outer curves need fewer points.
      const stride = level < 8 ? 1 : level < 18 ? 2 : 4
      context.beginPath()
      for (let i = 0; i < POINTS; i += stride) {
        locate(level, i)
        if (i === 0) context.moveTo(px, py)
        else context.lineTo(px, py)
      }
      context.closePath()
      context.stroke()
    }

    /** Project a place on the edge given in laps, between traced points. */
    const locateOnEdge = (lap: number, level = 0) => {
      const at = wrap(lap) * POINTS
      const i = Math.floor(at) % POINTS
      locate(level, i)
      const [x, y] = [px, py]
      locate(level, (i + 1) % POINTS)
      px = x + (px - x) * (at % 1)
      py = y + (py - y) * (at % 1)
    }

    const draw = () => {
      if (width === 0 || height === 0) return
      aim()
      context.clearRect(0, 0, width, height)
      context.lineJoin = 'round'
      context.strokeStyle = sheen
      context.fillStyle = color

      // On load every curve starts out as the outer circle and falls inwards.
      const reveal = Math.min(1, seconds / REVEAL_SECONDS)
      const settled = 1 - (1 - reveal) ** 3
      const fall = (level: number) =>
        LEVELS - 1 - (LEVELS - 1 - level) * settled

      const phase = 1 - wrap(seconds * FLOW)
      context.lineWidth = Math.min(1, Math.max(0.6, width / 480))
      for (let i = LEVELS - 2; i >= 0; i--) {
        const level = i + phase
        const depth = level / (LEVELS - 1)
        // Fades out at the rim, and in the crush of curves along the edge.
        const rim = Math.min(1, (1 - depth) * 3)
        const edge = Math.min(1, level / 6)
        context.globalAlpha = (0.85 - 0.5 * depth) * rim * edge * reveal
        strand(fall(level))
      }

      // The set itself: a grid of dots that brightens in passing waves.
      const filled = smooth(Math.max(0, reveal * 2 - 1))
      for (const { x, y } of dots) {
        const z = heightAt(x, y, 0)
        project(x, y, z)
        const wave = Math.sin(Math.hypot(x + 0.3, y) * 5 - seconds * 1.3)
        const near = Math.exp(-((x - lift.x) ** 2 + (y - lift.y) ** 2) / 0.12)
        const shine =
          0.5 + 0.3 * wave + 0.9 * near * Math.min(1, lift.size.value * 4)
        context.globalAlpha = Math.min(1, 0.2 + 0.5 * shine) * filled
        context.beginPath()
        const radius = view.scale * (0.0085 + 0.0075 * shine)
        context.arc(px, py, Math.max(0.1, radius), 0, Math.PI * 2)
        context.fill()
      }

      context.strokeStyle = color
      context.lineWidth = Math.min(1.6, Math.max(1.2, width / 300))
      context.globalAlpha = reveal
      strand(fall(0))

      const size = Math.min(1, Math.max(0.75, width / 460))
      for (const bead of beads) {
        // The bead's field line, out to the rim.
        context.globalAlpha = 0.6 * filled
        context.lineWidth = 1
        context.setLineDash([2, 5])
        context.beginPath()
        for (let level = 0; level < LEVELS; level++) {
          locateOnEdge(bead.lap.value, level)
          if (level === 0) context.moveTo(px, py)
          else context.lineTo(px, py)
        }
        context.stroke()
        context.setLineDash([])

        locateOnEdge(bead.lap.value)
        context.globalAlpha = filled
        context.drawImage(
          glow,
          px - 30 * size,
          py - 30 * size,
          60 * size,
          60 * size,
        )
        context.globalAlpha = 0.55 * filled
        context.beginPath()
        context.arc(px, py, 9 * size, 0, Math.PI * 2)
        context.stroke()
        // Punch a dark ring round the bead so that it sits off the strands.
        context.globalAlpha = filled
        context.globalCompositeOperation = 'destination-out'
        context.beginPath()
        context.arc(px, py, 5.5 * size, 0, Math.PI * 2)
        context.fill()
        context.globalCompositeOperation = 'source-over'
        context.beginPath()
        context.arc(px, py, 3.75 * size, 0, Math.PI * 2)
        context.fill()
      }
      context.globalAlpha = 1
    }

    /** The c-plane point under the pointer, on the level of the summit. */
    const underPointer = (at: { x: number; y: number }) => {
      const across = (at.x - width / 2) / view.scale
      const up = (height / 2 - at.y) / view.scale
      const z = 0.34
      // Undo `project`: solve for `along`, then turn back by the yaw.
      const along =
        (up * (DISTANCE - z * view.cosTilt) - z * view.sinTilt * DISTANCE) /
        (view.cosTilt * DISTANCE - up * view.sinTilt)
      const away = along * view.sinTilt - z * view.cosTilt
      const flat = (across * (DISTANCE + away)) / DISTANCE
      return {
        x: flat * view.cosYaw + along * view.sinYaw - 0.62,
        y: along * view.cosYaw - flat * view.sinYaw,
      }
    }

    /** The place on the edge closest to a point of the c-plane, in laps. */
    const closestLap = (x: number, y: number) => {
      let best = 0
      let least = Infinity
      for (let i = 0; i < POINTS; i++) {
        const gap = (contours.x[0][i] - x) ** 2 + (contours.y[0][i] - y) ** 2
        if (gap < least) {
          least = gap
          best = i
        }
      }
      return best / POINTS
    }

    const step = (now: number) => {
      // Cap the gap after a pause, so nothing jumps when the tab comes back.
      const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
      last = now
      seconds += dt

      if (pointer) {
        const target = underPointer(pointer)
        const lap = closestLap(target.x, target.y)
        if (!following) {
          following = true
          // Keep the beads in order: one either side of the closest.
          const ordered = [...beads].sort(
            (a, b) => nearest(a.lap.value - lap) - nearest(b.lap.value - lap),
          )
          ordered.forEach((bead, place) => (bead.rank = place - 1))
        }
        // Ease the lift across, but start it under the pointer.
        const ease = lift.size.value < 0.02 ? 1 : 1 - Math.exp(-9 * dt)
        lift.x += (target.x - lift.x) * ease
        lift.y += (target.y - lift.y) * ease
        for (const bead of beads) {
          // Go round whichever way is shorter. The outer two trail a little.
          const goal = lap + bead.rank * FOLLOW_GAP
          const ahead = nearest(goal - bead.lap.value)
          const rate = bead.rank === 0 ? 8 : 5
          advance(bead.lap, bead.lap.value + ahead, rate, dt)
        }
      } else {
        if (following) {
          following = false
          // Resume the lap from wherever the middle bead was left.
          const middle = beads.find((bead) => bead.rank === 0) ?? beads[0]
          const shift = middle.lap.value - middle.home
          for (const bead of beads) bead.home += shift
        }
        for (const bead of beads) {
          bead.home += dt / LAP_SECONDS
          const ahead = nearest(bead.home - bead.lap.value)
          advance(bead.lap, bead.lap.value + ahead, 1.4, dt)
        }
      }
      advance(lift.size, pointer ? 0.3 : 0, 5, dt)
      const lean = pointer
        ? { x: pointer.x / width - 0.5, y: pointer.y / height - 0.5 }
        : { x: 0, y: 0 }
      advance(yaw, clamp(lean.x * 0.5, 0.25), 3.5, dt)
      advance(pitch, clamp(lean.y * -0.4, 0.2), 3.5, dt)

      draw()
      frame = requestAnimationFrame(step)
    }

    // Run only while the figure is on screen and motion is welcome.
    const update = () => {
      cancelAnimationFrame(frame)
      last = undefined
      if (reducedMotion.matches) {
        seconds = Math.max(seconds, STILL_SECONDS)
        draw()
      } else if (visible) {
        frame = requestAnimationFrame(step)
      }
    }
    const onScreen = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      update()
    })
    onScreen.observe(canvas)
    reducedMotion.addEventListener('change', update)

    const resized = new ResizeObserver(() => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      const gradient = context.createLinearGradient(0, height, width, 0)
      const stops = [0.3, 0.8, 0.5, 1, 0.35]
      stops.forEach((alpha, i) =>
        gradient.addColorStop(
          i / (stops.length - 1),
          `color-mix(in srgb, ${color} ${alpha * 100}%, transparent)`,
        ),
      )
      sheen = gradient
      draw()
    })
    resized.observe(canvas)

    const follow = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top }
    }
    // Also fires when a finger lifts, or when its swipe becomes a page scroll.
    const leave = () => {
      pointer = null
    }
    canvas.addEventListener('pointerenter', follow)
    canvas.addEventListener('pointermove', follow)
    canvas.addEventListener('pointerleave', leave)

    return () => {
      cancelAnimationFrame(frame)
      onScreen.disconnect()
      resized.disconnect()
      reducedMotion.removeEventListener('change', update)
      canvas.removeEventListener('pointerenter', follow)
      canvas.removeEventListener('pointermove', follow)
      canvas.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="The Mandelbrot set, drawn as a surface of flowing contour lines"
      className={cn(
        'text-primary pointer-events-auto block h-full w-full',
        className,
      )}
    />
  )
}
