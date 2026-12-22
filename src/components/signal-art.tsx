import { useEffect, useRef } from 'react'

const WIDTH = 560
const BASELINE = 305 // where the points' dashed guides end
const STRANDS = 54
const START = [162, 260, 396] // the points begin on the curve's three turns

const LAP_SECONDS = 24
const GRAVITY = 1
const CREST_SPEED = 11 // speed left over at the highest point of the curve
const FOLLOW_GAP = 66 // spacing of the points while they follow a pointer
const EDGE = 80 // points fade in and out over this distance

type Pull = { x: number; y: number }
type Spring = { value: number; velocity: number }
type Track = { x: Array<number>; y: Array<number>; time: Array<number> }

const STILL: Pull = { x: 0, y: 0 }

/**
 * Bézier control points of one strand. `depth` runs from 0, the bright leading
 * edge, to 1 at the back. The heights drift on slow sines whose periods never
 * line up, delayed by depth so each swell rolls back through the surface.
 * At `seconds` = 0 this is the still drawing the server renders.
 */
function strand(depth: number, seconds: number, pull: Pull) {
  const ripple = 60 * Math.sin(depth * Math.PI)
  const settle = 1 - Math.exp(-seconds / 3)
  const height = (x: number, y: number, size: number, rate: number) => {
    const drift = Math.sin(seconds * rate + x / 90 - depth * 2.2)
    const reach = Math.exp(-(((x - pull.x) / 120) ** 2)) * (1 - depth * 0.6)
    return y + size * settle * drift + pull.y * reach
  }
  const start = height(0, 258 - 88 * depth, 8, 0.37)
  const a = height(162, 144 + 144 * depth, 13, 0.53)
  const b = height(260, 206 - 78 * depth - ripple, 14, 0.41)
  const c = height(396, 54 + 205 * depth, 12, 0.47)
  const end = height(560, 188 + 62 * depth - ripple, 9, 0.31)

  const ax = 162 + depth * 54
  const bx = 260 + depth * 60
  const cx = 396 + depth * 14
  const aIn = 90 + depth * 58
  const bIn = 218 + depth * 47
  const cIn = 318 + depth * 51
  const bOut = 329 + depth * 33
  return [
    [0, start, 92, start - 2 * depth, aIn, a, ax, a],
    [ax, a, 2 * ax - aIn, a, bIn, b, bx, b],
    [bx, b, bOut, b, cIn, c, cx, c],
    [cx, c, 2 * cx - cIn, c, 486 - depth * 12, end, WIDTH, end],
  ]
}

function strandPath(depth: number, seconds = 0, pull = STILL) {
  return strand(depth, seconds, pull)
    .map((curve, i) => {
      const points = curve.map((n) => n.toFixed(2))
      return `${i === 0 ? `M${points.slice(0, 2).join(' ')}` : ''}C${points.slice(2).join(' ')}`
    })
    .join('')
}

/**
 * Sample the leading edge and time a frictionless bead sliding along it. Energy
 * is conserved, v² = v₀² + 2g·drop, so it lingers over crests and hurries
 * through dips. `time` is normalised so one lap runs from 0 to 1.
 */
function trackEdge(seconds: number, pull: Pull): Track {
  const track: Track = { x: [], y: [], time: [] }
  const steps = 40
  strand(0, seconds, pull).forEach(([x0, y0, x1, y1, x2, y2, x3, y3], i) => {
    for (let step = i === 0 ? 0 : 1; step <= steps; step++) {
      const t = step / steps
      const s = 1 - t
      const [p, q, r, u] = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t]
      track.x.push(p * x0 + q * x1 + r * x2 + u * x3)
      track.y.push(p * y0 + q * y1 + r * y2 + u * y3)
    }
  })

  const crest = Math.min(...track.y)
  let total = 0
  track.time.push(0)
  for (let i = 1; i < track.x.length; i++) {
    const length = Math.hypot(
      track.x[i] - track.x[i - 1],
      track.y[i] - track.y[i - 1],
    )
    const drop = (track.y[i] + track.y[i - 1]) / 2 - crest
    total += length / Math.sqrt(CREST_SPEED ** 2 + 2 * GRAVITY * drop)
    track.time.push(total)
  }
  track.time = track.time.map((time) => time / total)
  return track
}

/** Look `value` up in the rising list `from` and read off the matching `to`. */
function lookUp(from: Array<number>, to: Array<number>, value: number) {
  let low = 0
  let high = from.length - 1
  if (value <= from[low]) return to[low]
  if (value >= from[high]) return to[high]
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (from[middle] <= value) low = middle
    else high = middle
  }
  const share = (value - from[low]) / (from[high] - from[low])
  return to[low] + share * (to[high] - to[low])
}

/** Advance a critically damped spring exactly, whatever the frame rate. */
function advance(spring: Spring, target: number, rate: number, dt: number) {
  const offset = spring.value - target
  const slope = spring.velocity + rate * offset
  const decay = Math.exp(-rate * dt)
  spring.value = target + (offset + slope * dt) * decay
  spring.velocity = (spring.velocity - rate * slope * dt) * decay
}

const wrap = (n: number) => n - Math.floor(n)
const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit, n))
const guide = (y: number) => `M0 -28V${(BASELINE - y).toFixed(2)}`

/**
 * Two profiles interpolated into a rippling surface, with three points sliding
 * along its leading edge. The points gather around a mouse or a dragging finger
 * and the surface leans towards it. Decorative, not based on financial data.
 */
export function SignalArt() {
  const strandsRef = useRef<SVGGElement>(null)
  const pointsRef = useRef<SVGGElement>(null)
  const areaRef = useRef<SVGRectElement>(null)

  useEffect(() => {
    const area = areaRef.current
    if (!area || !strandsRef.current || !pointsRef.current) return
    const paths = Array.from(strandsRef.current.children)
    const markers = Array.from(pointsRef.current.children)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    let frame = 0
    let last: number | undefined
    let seconds = 0
    let visible = false
    let pointer: Pull | null = null
    let following = false

    const lean = { x: 0, y: { value: 0, velocity: 0 } }
    let track = trackEdge(0, STILL)
    let lap = lookUp(track.x, track.time, START[1])
    // Each point has a `home` a third of a lap from the next. `stray` is how
    // far off it is, at the start or after a pointer, and eases back to 0.
    const points = START.map((x, i) => ({
      home: (i - 1) / 3,
      stray: {
        value: lookUp(track.x, track.time, x) - lap - (i - 1) / 3,
        velocity: 0,
      },
      x: { value: x, velocity: 0 },
      rank: 0,
    }))

    const release = () => {
      following = false
      const phases = points.map((p) => lookUp(track.x, track.time, p.x.value))
      const middle = points.findIndex((p) => p.rank === 0)
      lap = phases[middle] - points[middle].home
      points.forEach((point, i) => {
        // Hand over the speed too, converted from distance to share of a lap.
        const ahead = lookUp(track.x, track.time, point.x.value + 1)
        const behind = lookUp(track.x, track.time, point.x.value - 1)
        const velocity = (point.x.velocity * (ahead - behind)) / 2
        point.stray.value = wrap(phases[i] - point.home - lap + 0.5) - 0.5
        point.stray.velocity = velocity - 1 / LAP_SECONDS
      })
    }

    const step = (now: number) => {
      // Cap the gap after a pause, so nothing jumps when the tab comes back.
      const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
      last = now
      seconds += dt
      lap += dt / LAP_SECONDS

      if (pointer && !following) {
        following = true
        // Keep the points in order: one either side, the middle on the pointer.
        const ordered = [...points].sort((p, q) => p.x.value - q.x.value)
        ordered.forEach((point, place) => (point.rank = place - 1))
      } else if (!pointer && following) {
        release()
      }

      if (pointer) {
        // Ease the centre of the lean across, but start it under the pointer.
        const settled = Math.abs(lean.y.value) < 0.5
        lean.x = settled
          ? pointer.x
          : lean.x + (pointer.x - lean.x) * (1 - Math.exp(-8 * dt))
      }
      const reach = pointer
        ? clamp((pointer.y - lookUp(track.x, track.y, pointer.x)) * 0.4, 26)
        : 0
      advance(lean.y, reach, 5, dt)

      const pull = { x: lean.x, y: lean.y.value }
      track = trackEdge(seconds, pull)
      paths.forEach((path, i) =>
        path.setAttribute('d', strandPath(i / (STRANDS - 1), seconds, pull)),
      )

      points.forEach((point, i) => {
        if (pointer) {
          // The outer points are on softer springs, so they trail a little.
          const target = pointer.x + point.rank * FOLLOW_GAP
          advance(point.x, target, point.rank === 0 ? 11 : 6.5, dt)
        } else {
          advance(point.stray, 0, 0.7, dt)
          const phase = wrap(point.home + lap + point.stray.value)
          const x = lookUp(track.time, track.x, phase)
          const moved = x - point.x.value
          const lapped = Math.abs(moved) > WIDTH / 2
          point.x.velocity = dt > 0 && !lapped ? moved / dt : 0
          point.x.value = x
        }
        const x = Math.max(0, Math.min(WIDTH, point.x.value))
        const y = lookUp(track.x, track.y, x)
        const opacity = Math.min(1, x / EDGE, (WIDTH - x) / EDGE)
        const marker = markers[i]
        marker.setAttribute(
          'transform',
          `translate(${x.toFixed(2)} ${y.toFixed(2)})`,
        )
        marker.setAttribute('opacity', opacity.toFixed(3))
        marker.firstElementChild?.setAttribute('d', guide(y))
      })

      frame = requestAnimationFrame(step)
    }

    // Run only while the art is on screen and motion is welcome.
    const update = () => {
      cancelAnimationFrame(frame)
      last = undefined
      if (visible && !reducedMotion.matches) frame = requestAnimationFrame(step)
    }
    const observer = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting
      update()
    })
    observer.observe(area)
    reducedMotion.addEventListener('change', update)

    const follow = (event: PointerEvent) => {
      const matrix = area.getScreenCTM()
      if (!matrix) return
      const { x, y } = new DOMPoint(
        event.clientX,
        event.clientY,
      ).matrixTransform(matrix.inverse())
      pointer = { x, y }
    }
    // Also fires when a finger lifts, or when its swipe becomes a page scroll.
    const leave = () => {
      pointer = null
    }
    area.addEventListener('pointerenter', follow)
    area.addEventListener('pointermove', follow)
    area.addEventListener('pointerleave', leave)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      reducedMotion.removeEventListener('change', update)
      area.removeEventListener('pointerenter', follow)
      area.removeEventListener('pointermove', follow)
      area.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <>
      <defs>
        <linearGradient id="signal">
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop offset=".24" stopColor="currentColor" stopOpacity=".75" />
          <stop offset=".52" stopColor="currentColor" stopOpacity=".45" />
          <stop offset=".72" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="glow">
          <stop stopColor="currentColor" stopOpacity=".45" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g ref={strandsRef} stroke="url(#signal)">
        {Array.from({ length: STRANDS }, (_, i) => {
          const depth = i / (STRANDS - 1)
          return (
            <path
              key={i}
              strokeWidth={i === 0 ? 2 : 1}
              opacity={i === 0 ? 1 : 0.78 - 0.52 * depth}
              d={strandPath(depth)}
            />
          )
        })}
      </g>
      <g ref={pointsRef}>
        {[144, 206, 54].map((y, i) => (
          <g key={y} transform={`translate(${START[i]} ${y})`}>
            <path d={guide(y)} strokeDasharray="2 5" opacity=".45" />
            <circle r="27" stroke="none" fill="url(#glow)" />
            <circle r="9" opacity=".5" />
            <circle
              r="4"
              fill="currentColor"
              stroke="var(--background)"
              strokeWidth="1.5"
            />
          </g>
        ))}
      </g>
      <rect
        ref={areaRef}
        width={WIDTH}
        height="360"
        stroke="none"
        pointerEvents="all"
      />
    </>
  )
}
