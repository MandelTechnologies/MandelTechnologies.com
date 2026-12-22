import { useEffect, useRef } from 'react'
import type { Spring } from '@/lib/motion'
import { advance, clamp } from '@/lib/motion'

const CENTER = 280
const CARD_EDGE = 87 // half the width of a card
const SIDE = Math.sin(Math.PI / 3) // how far round the ring a side card sits
const REST_SECONDS = 4 // stillness before the cards swap by themselves
const DRAG_PER_SWAP = 130
const SPARKS = 28
const COLORS = ['#4db2ff', '#8f9bff', '#c08cff', '#f58bdc', '#ff93c7']

type View = {
  /** Position of the ring of cards. Each whole number brings one to the front. */
  turn: number
  /** Direction the cards face, in radians. */
  yaw: number
  pitch: number
  /** 0 when closed, 1 when the hand of cards is fanned open. */
  fan: number
  /** -1 lifts the left card, 1 lifts the right one. */
  peek: number
  seconds: number
}

const STILL: View = { turn: 0, yaw: 0, pitch: 0, fan: 0, peek: 0, seconds: 0 }

const radians = (degrees: number) => (degrees * Math.PI) / 180

/**
 * Place one card. The three sit on a ring seen from the front, so turning it a
 * third swaps the front card with a side one while the last passes behind.
 * Halfway through, the two swapping cards are apart, so they can trade places
 * in the stack without a visible jump. `layer` gives the transform of a part
 * floating `z` above the card, which shifts against it as the card tilts.
 */
function pose(index: number, view: View) {
  const angle = ((index + view.turn) * 2 * Math.PI) / 3
  const depth = Math.cos(angle)
  const side = Math.sin(angle) / SIDE
  const back = (1 - depth) / 1.5 // 0 in front, 1 at the sides
  const swapping = Math.sin(Math.PI * view.turn) ** 2

  const roll = radians(side * 19 * (1 - 0.65 * swapping))
  const swing = radians(side * 36 * swapping)
  const scale = 1 - 0.04 * back
  const x = CENTER + side * (94 + 24 * view.fan) * (1 + 0.2 * swapping)
  const bob = 1 - Math.exp(-view.seconds / 3)
  const y =
    165 +
    26 * back -
    13 * Math.max(0, side * view.peek) +
    3 * bob * Math.sin(view.seconds * 1.1 + index * 2.1)

  // Swing about the card's own upright, roll it, then tilt the whole scene.
  const project = (px: number, py: number, pz: number) => {
    const x1 = px * Math.cos(swing) + pz * Math.sin(swing)
    const z1 = pz * Math.cos(swing) - px * Math.sin(swing)
    const x2 = x1 * Math.cos(roll) - py * Math.sin(roll)
    const y2 = x1 * Math.sin(roll) + py * Math.cos(roll)
    const y3 = y2 * Math.cos(view.pitch) + z1 * Math.sin(view.pitch)
    const z3 = z1 * Math.cos(view.pitch) - y2 * Math.sin(view.pitch)
    return [x2 * Math.cos(view.yaw) + z3 * Math.sin(view.yaw), y3]
  }
  const across = project(scale, 0, 0)
  const down = project(0, scale, 0)
  const normal = project(0, 0, 1)

  return {
    depth,
    veil: (0.36 * back).toFixed(3),
    foil: `translate(${(normal[0] * 480 + normal[1] * 200 - 34).toFixed(1)} 0) rotate(24)`,
    layer: (z: number) =>
      `matrix(${[...across, ...down, x + z * normal[0], y + z * normal[1]]
        .map((n) => n.toFixed(3))
        .join(' ')})`,
  }
}

// The card, the piece on it, its glints, and the veil that dims the whole card.
const LAYERS = [0, 20, 40, 0]
const swapIcon = (turn: number) =>
  `translate(${CENTER} 284) rotate(${(turn * 180).toFixed(1)})`

/** The ambient glints around the cards: position, size and rhythm. */
const GLINTS = [
  { x: 40, y: 151, size: 1, rate: 0.9, color: COLORS[0] },
  { x: 520, y: 224, size: 1, rate: 0.7, color: COLORS[4] },
  { x: 92, y: 52, size: 0.5, rate: 1.3, color: COLORS[1] },
  { x: 474, y: 44, size: 0.62, rate: 1.1, color: COLORS[3] },
]
const glint = (index: number, view: View) => {
  const { x, y, size, rate } = GLINTS[index]
  const twinkle =
    1 - 0.5 * Math.sin((view.seconds * rate) / 2 + index * Math.PI) ** 2
  const dx = x + 55 * Math.sin(view.yaw)
  const dy = y + 55 * Math.sin(view.pitch)
  return `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) scale(${(size * twinkle).toFixed(3)})`
}

type Spark = {
  age: number
  life: number
  x: number
  y: number
  vx: number
  vy: number
  size: number
}

/**
 * An outfit, a shoe and a bag on three foil cards that swap places. They tilt
 * towards a mouse or finger, which leaves a trail of glints. Drag to turn the
 * cards, or tap one to bring it forward.
 */
export function CollectionArt() {
  const cardsRef = useRef<SVGGElement>(null)
  const glintsRef = useRef<SVGGElement>(null)
  const sparksRef = useRef<SVGGElement>(null)
  const swapRef = useRef<SVGGElement>(null)
  const areaRef = useRef<SVGRectElement>(null)

  useEffect(() => {
    const area = areaRef.current
    const stack = cardsRef.current
    const swap = swapRef.current
    if (!area || !stack || !swap || !glintsRef.current || !sparksRef.current)
      return
    const cards = Array.from(stack.children)
      .map((element) => ({
        element,
        index: Number(element.getAttribute('data-card')),
        layers: Array.from(element.querySelectorAll('[data-layer]')),
        veil: element.querySelector('[data-veil]'),
        foil: element.querySelector('linearGradient'),
      }))
      .sort((a, b) => a.index - b.index)
    const glints = Array.from(glintsRef.current.children)
    const sparkMarks = Array.from(sparksRef.current.children)
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    let frame = 0
    let last: number | undefined
    let seconds = 0
    let visible = false
    let resting = 0
    let target = 0
    let pointer: { x: number; y: number } | null = null
    let drag: { id: number; x: number; turn: number; moved: boolean } | null =
      null
    let order = ''

    const spring = (): Spring => ({ value: 0, velocity: 0 })
    const turn = spring()
    const yaw = spring()
    const pitch = spring()
    const fan = spring()
    const peek = spring()

    const sparks = sparkMarks.map(
      (): Spark => ({ age: 1, life: 1, x: 0, y: 0, vx: 0, vy: 0, size: 0 }),
    )
    let nextSpark = 0
    const emit = (x: number, y: number, speed: number, size: number) => {
      const angle = Math.random() * 2 * Math.PI
      const push = speed * (0.4 + 0.6 * Math.random())
      sparks[nextSpark] = {
        age: 0,
        life: 0.6 + 0.6 * Math.random(),
        x,
        y,
        vx: Math.cos(angle) * push,
        vy: Math.sin(angle) * push,
        size: size * (0.6 + 0.6 * Math.random()),
      }
      // Blue on the left through to pink on the right, like the cards.
      const place = Math.floor(
        ((x + Math.cos(angle) * push) / 560) * COLORS.length,
      )
      const color = COLORS[Math.max(0, Math.min(COLORS.length - 1, place))]
      sparkMarks[nextSpark].setAttribute('color', color)
      nextSpark = (nextSpark + 1) % SPARKS
    }

    const draw = () => {
      const view: View = {
        turn: turn.value,
        yaw: yaw.value,
        pitch: pitch.value,
        fan: fan.value,
        peek: peek.value,
        seconds,
      }
      const placed = cards.map((card) => ({ card, at: pose(card.index, view) }))
      for (const { card, at } of placed) {
        card.layers.forEach((layer, i) =>
          layer.setAttribute('transform', at.layer(LAYERS[i])),
        )
        card.veil?.setAttribute('opacity', at.veil)
        card.foil?.setAttribute('gradientTransform', at.foil)
      }
      placed.sort((a, b) => a.at.depth - b.at.depth)
      const nextOrder = placed.map(({ card }) => card.index).join()
      if (nextOrder !== order) {
        order = nextOrder
        stack.append(...placed.map(({ card }) => card.element))
      }
      swap.setAttribute('transform', swapIcon(turn.value))
      glints.forEach((mark, i) =>
        mark.setAttribute('transform', glint(i, view)),
      )
    }

    const swapTo = (next: number) => {
      target = next
      resting = 0
      if (reducedMotion.matches) {
        turn.value = next
        draw()
        return
      }
      for (let i = 0; i < 10; i++) emit(CENTER, 284, 210, 0.7)
    }

    const step = (now: number) => {
      // Cap the gap after a pause, so nothing jumps when the tab comes back.
      const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
      last = now
      seconds += dt
      resting += dt
      if (!drag && resting > REST_SECONDS) swapTo(target + 1)

      advance(turn, target, drag ? 20 : 5.5, dt)
      const settle = 1 - Math.exp(-seconds / 2)
      const faceX = pointer
        ? clamp((pointer.x - CENTER) / 280, 1) * 0.34
        : 0.12 * settle * Math.sin(seconds * 0.8)
      const faceY = pointer
        ? clamp((pointer.y - 180) / 180, 1) * 0.26
        : 0.07 * settle * Math.sin(seconds * 0.57)
      advance(yaw, faceX, 7, dt)
      advance(pitch, faceY, 7, dt)
      advance(fan, pointer ? 1 : 0, 6, dt)
      const reach = pointer && !drag ? pointer.x - CENTER : 0
      advance(peek, Math.abs(reach) > CARD_EDGE ? Math.sign(reach) : 0, 9, dt)
      draw()

      sparks.forEach((spark, i) => {
        if (spark.age >= spark.life && spark.size === 0) return
        spark.age += dt
        const share = Math.min(1, spark.age / spark.life)
        const slow = Math.exp(-3 * dt)
        spark.vx *= slow
        spark.vy = spark.vy * slow + 70 * dt
        spark.x += spark.vx * dt
        spark.y += spark.vy * dt
        const size =
          share < 1 ? spark.size * Math.sin(Math.PI * share ** 0.6) : 0
        if (share === 1) spark.size = 0
        sparkMarks[i].setAttribute(
          'transform',
          `translate(${spark.x.toFixed(1)} ${spark.y.toFixed(1)}) rotate(${(share * 90).toFixed(0)}) scale(${size.toFixed(3)})`,
        )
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

    const locate = (event: PointerEvent) => {
      const matrix = area.getScreenCTM()
      if (!matrix) return null
      return new DOMPoint(event.clientX, event.clientY).matrixTransform(
        matrix.inverse(),
      )
    }
    let trail = { x: 0, y: 0 }
    const move = (event: PointerEvent) => {
      const point = locate(event)
      if (!point) return
      if (!pointer) trail = point
      pointer = { x: point.x, y: point.y }
      resting = 0
      if (Math.hypot(point.x - trail.x, point.y - trail.y) > 20) {
        trail = point
        emit(point.x, point.y, 45, 0.6)
      }
      if (drag?.id === event.pointerId) {
        const distance = point.x - drag.x
        if (Math.abs(distance) > 6) drag.moved = true
        if (drag.moved && !reducedMotion.matches)
          target = drag.turn + distance / DRAG_PER_SWAP
      }
    }
    const press = (event: PointerEvent) => {
      const point = locate(event)
      if (!point || drag || event.button !== 0) return
      // Keep a mouse drag from selecting the text around the art.
      event.preventDefault()
      area.setPointerCapture(event.pointerId)
      drag = {
        id: event.pointerId,
        x: point.x,
        turn: Math.round(target),
        moved: false,
      }
    }
    const lift = (event: PointerEvent) => {
      if (drag?.id !== event.pointerId) return
      const { x, turn: start, moved } = drag
      drag = null
      const point = locate(event)
      if (!moved) {
        // The right-hand card comes forward by turning the ring back.
        swapTo(start + (x - CENTER > CARD_EDGE ? -1 : 1))
      } else if (point && !reducedMotion.matches) {
        const distance = point.x - x
        const swaps = Math.round(distance / DRAG_PER_SWAP)
        // A short flick still counts as a swap.
        const flick = Math.abs(distance) > 30 ? Math.sign(distance) : 0
        swapTo(start + (swaps || flick))
      }
    }
    // Fires when a swipe turns into a page scroll, so undo the drag.
    const cancel = () => {
      if (drag) target = drag.turn
      drag = null
      pointer = null
    }
    const leave = () => {
      if (!drag) pointer = null
    }
    area.addEventListener('pointerenter', move)
    area.addEventListener('pointermove', move)
    area.addEventListener('pointerdown', press)
    area.addEventListener('pointerup', lift)
    area.addEventListener('pointercancel', cancel)
    area.addEventListener('pointerleave', leave)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      reducedMotion.removeEventListener('change', update)
      area.removeEventListener('pointerenter', move)
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerdown', press)
      area.removeEventListener('pointerup', lift)
      area.removeEventListener('pointercancel', cancel)
      area.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        {/* Measured on the card, so its outline and its piece share one sweep. */}
        <linearGradient
          id="swap"
          gradientUnits="userSpaceOnUse"
          x1="-80"
          y1="-110"
          x2="70"
          y2="100"
        >
          <stop stopColor="#38a8ff" />
          <stop offset=".45" stopColor="#b18aff" />
          <stop offset=".85" stopColor="#ff7dbd" />
        </linearGradient>
        <linearGradient id="face" x2=".7" y2="1">
          <stop stopColor="#25304d" />
          <stop offset="1" stopColor="#1d1626" />
        </linearGradient>
        <radialGradient id="cool">
          <stop stopColor="#3b82f6" stopOpacity=".26" />
          <stop offset="1" stopColor="#3b82f6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="warm">
          <stop stopColor="#fa52a0" stopOpacity=".24" />
          <stop offset="1" stopColor="#fa52a0" stopOpacity="0" />
        </radialGradient>
        <path
          id="glint"
          d="M0 -14 Q2 -2 11 0 Q2 2 0 14 Q-2 2 -11 0 Q-2 -2 0 -14Z"
          fill="currentColor"
          stroke="none"
        />
      </defs>
      <ellipse
        cx="170"
        cy="150"
        rx="210"
        ry="170"
        fill="url(#cool)"
        stroke="none"
      />
      <ellipse
        cx="390"
        cy="220"
        rx="210"
        ry="170"
        fill="url(#warm)"
        stroke="none"
      />

      <g ref={cardsRef} stroke="url(#swap)">
        {[1, 2, 0].map((index) => {
          const { layer, veil, foil } = pose(index, STILL)
          const { Piece, glints } = pieces[index]
          return (
            <g key={index} data-card={index}>
              <linearGradient
                id={`foil-${index}`}
                gradientUnits="userSpaceOnUse"
                x1="-62"
                x2="62"
                y1="0"
                y2="0"
                gradientTransform={foil}
              >
                <stop stopColor="#7cc4ff" stopOpacity="0" />
                <stop offset=".3" stopColor="#7cc4ff" stopOpacity=".16" />
                <stop offset=".5" stopColor="#fff" stopOpacity=".26" />
                <stop offset=".7" stopColor="#ff93c7" stopOpacity=".18" />
                <stop offset="1" stopColor="#ff93c7" stopOpacity="0" />
              </linearGradient>
              <g data-layer transform={layer(LAYERS[0])}>
                <rect
                  x="-87"
                  y="-119"
                  width="174"
                  height="238"
                  rx="20"
                  fill="var(--background)"
                  strokeWidth="1.8"
                />
                <rect
                  x="-80"
                  y="-112"
                  width="160"
                  height="224"
                  rx="14"
                  fill="url(#face)"
                  strokeOpacity=".35"
                />
                <rect
                  x="-80"
                  y="-112"
                  width="160"
                  height="224"
                  rx="14"
                  fill={`url(#foil-${index})`}
                  stroke="none"
                />
              </g>
              <g data-layer transform={layer(LAYERS[1])} strokeWidth="1.8">
                <Piece />
              </g>
              <g data-layer transform={layer(LAYERS[2])}>
                {glints.map(([x, y, size, color]) => (
                  <use
                    key={`${x} ${y}`}
                    href="#glint"
                    color={COLORS[color]}
                    transform={`translate(${x} ${y}) scale(${size})`}
                  />
                ))}
              </g>
              <g data-layer transform={layer(LAYERS[3])}>
                <rect
                  data-veil
                  x="-88"
                  y="-120"
                  width="176"
                  height="240"
                  rx="21"
                  fill="var(--background)"
                  stroke="none"
                  opacity={veil}
                />
              </g>
            </g>
          )
        })}
      </g>

      <g ref={swapRef} transform={swapIcon(0)}>
        <circle
          r="17"
          fill="#1b2136"
          stroke="var(--background)"
          strokeWidth="4"
        />
        <path
          d="M-4.5 6V-6M-8 -2.5L-4.5 -6L-1 -2.5"
          stroke="#4db2ff"
          strokeWidth="1.8"
        />
        <path
          d="M4.5 -6V6M8 2.5L4.5 6L1 2.5"
          stroke="#ff7dbd"
          strokeWidth="1.8"
        />
      </g>

      <g ref={glintsRef}>
        {GLINTS.map(({ color }, i) => (
          <use
            key={i}
            href="#glint"
            color={color}
            transform={glint(i, STILL)}
          />
        ))}
      </g>
      <g ref={sparksRef}>
        {Array.from({ length: SPARKS }, (_, i) => (
          <use key={i} href="#glint" transform="scale(0)" />
        ))}
      </g>
      <rect
        ref={areaRef}
        width="560"
        height="360"
        stroke="none"
        pointerEvents="all"
        cursor="pointer"
      />
    </g>
  )
}

/** A glint on a card: x, y, scale, and its place in COLORS. */
type CardGlint = [number, number, number, number]

const pieces: Array<{
  Piece: () => React.ReactNode
  glints: Array<CardGlint>
}> = [
  {
    Piece: Dress,
    glints: [
      [-51, -3, 1, 1],
      [49, -55, 1, 4],
      [58, -69, 0.42, 4],
    ],
  },
  {
    Piece: Shoe,
    glints: [
      [50, -78, 1, 3],
      [-46, -42, 0.7, 1],
    ],
  },
  {
    Piece: Bag,
    glints: [
      [-50, -78, 1, 0],
      [54, -34, 0.7, 4],
    ],
  },
]

/** The outline of a piece, filled with a tint of the gradient. */
function Shape({ d }: { d: string }) {
  return (
    <>
      <path d={d} fill="#1f2338" stroke="none" />
      <path d={d} fill="url(#swap)" fillOpacity=".26" />
    </>
  )
}

function Dress() {
  return (
    <>
      <path d="M-10 -77a10 10 0 1 1 15 8 Q0 -66 0 -60L-43 -38H43L0 -60" />
      <Shape d="M-23 -52L-14 -56Q0 -23 14 -56L23 -52L26 -32L17 -9Q47 19 60 61Q0 89 -60 61Q-47 19 -17 -9L-26 -32Z" />
      <path d="M-19 -15Q0 -11 19 -15M-17 -9Q0 -5 17 -9 M-56 52Q0 77 56 52" />
      <path
        d="M-12 -8 Q-29 22 -35 60M-5 -7L-11 64M5 -7L11 64 M12 -8Q29 22 35 60"
        opacity=".55"
      />
    </>
  )
}

function Shoe() {
  return (
    <>
      <g transform="translate(4 -4)">
        <Shape d="M40 -40C32 -14 10 6 -12 14Q-38 20 -56 34Q-64 44 -50 46H-24Q-2 44 14 24Q22 13 33 9L37 46H43L49 2Q53 -20 45 -40Q42 -42 40 -40Z" />
        <path d="M-57 40Q-40 41 -25 39Q-4 36 12 16Q22 4 48 2" opacity=".55" />
        <Shape d="M-14 13Q-34 -6 -34 8Q-34 20 -14 13Q2 -8 6 5Q8 16 -14 13Z" />
      </g>
      <path d="M-34 78H34M-20 89H20" opacity=".45" />
    </>
  )
}

function Bag() {
  return (
    <>
      <g transform="translate(0 -8)">
        <path d="M-25 -8V-22A25 27 0 0 1 25 -22V-8M-17 -8V-21A17 19 0 0 1 17 -21V-8" />
        <Shape d="M-46 -8H46L54 46Q55 56 45 56H-45Q-55 56 -54 46Z" />
        <path d="M-46 -8Q-40 24 0 25Q40 24 46 -8" />
        <path d="M0 32C-14 23 -9 14 0 20C9 14 14 23 0 32Z" fill="url(#swap)" />
      </g>
      <path d="M-34 78H34M-20 89H20" opacity=".45" />
    </>
  )
}
