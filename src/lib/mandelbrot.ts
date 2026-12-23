/** A family of closed curves: `x[level][i]`, `y[level][i]`. */
export type Contours = { x: Array<Float32Array>; y: Array<Float32Array> }

const ESCAPED = Math.log(400) // far enough out that zₙ ≈ φ(c)^(2ⁿ⁻¹)

/**
 * Follow one external ray of the Mandelbrot set inwards: the field line at
 * `angle` if the set were a charged conductor. Returns the point where it
 * crosses each of the `potentials`, which must fall slowly from 1 or more to 0.
 * Each point solves zₙ(c) = e^(2ⁿ⁻¹(potential + i·angle)) by Newton's method,
 * starting from the one before.
 */
function traceRay(angle: number, potentials: Array<number>) {
  let cr = Math.exp(potentials[0]) * Math.cos(angle) - 0.5
  let ci = Math.exp(potentials[0]) * Math.sin(angle)
  return potentials.map((potential) => {
    let steps = 1
    let power = 1
    while (potential * power < ESCAPED) {
      steps++
      power *= 2
    }
    const size = Math.exp(potential * power)
    const targetR = size * Math.cos(angle * power)
    const targetI = size * Math.sin(angle * power)

    for (let attempt = 0; attempt < 6; attempt++) {
      // z and its derivative with respect to c.
      let [zr, zi, dr, di] = [cr, ci, 1, 0]
      for (let n = 1; n < steps; n++) {
        const nextDr = 2 * (zr * dr - zi * di) + 1
        di = 2 * (zr * di + zi * dr)
        dr = nextDr
        const nextZr = zr * zr - zi * zi + cr
        zi = 2 * zr * zi + ci
        zr = nextZr
      }
      const [er, ei] = [zr - targetR, zi - targetI]
      const scale = dr * dr + di * di
      cr -= (er * dr + ei * di) / scale
      ci -= (ei * dr - er * di) / scale
      if ((er * er + ei * ei) / scale < 1e-12) break
    }
    return [cr, ci]
  })
}

/**
 * Equipotential curves around the Mandelbrot set, from one hugging its edge
 * (level 0) out to a near circle. Points sharing an index lie on the same field
 * line, and are spaced so that they are roughly even along level 0.
 */
export function traceContours(
  levels: number,
  points: number,
  inner: number,
  outer: number,
): Contours {
  const ratio = (inner / outer) ** (1 / (levels - 1))
  const potentials = Array.from(
    { length: levels },
    (_, i) => outer * ratio ** i,
  )
  // Newton's method needs a good first guess, and only far out is the map to a
  // circle simple enough to give one. Come in from there.
  const approach: Array<number> = []
  for (let p = outer * 1.2; p < 2.5; p *= 1.2) approach.unshift(p)
  const trace = (angle: number) =>
    traceRay(angle, [...approach, ...potentials]).slice(approach.length)

  // The set is symmetric, so trace the upper half and mirror it. Survey level 0
  // first, to learn how much of its length each slice of angle covers.
  const half = points / 2
  const survey = Array.from(
    { length: half + 1 },
    (_, i) => trace((Math.PI * i) / half)[levels - 1],
  )
  const length = [0]
  for (let i = 1; i <= half; i++) {
    const [x, y] = survey[i]
    const step = Math.hypot(x - survey[i - 1][0], y - survey[i - 1][1])
    // The constant keeps some points for the outer curves too.
    length.push(length[i - 1] + step + 1.5 / half)
  }

  const contours: Contours = {
    x: potentials.map(() => new Float32Array(points)),
    y: potentials.map(() => new Float32Array(points)),
  }
  let slice = 0
  for (let i = 0; i <= half; i++) {
    const reach = (length[half] * i) / half
    while (slice < half - 1 && length[slice + 1] < reach) slice++
    const share = (reach - length[slice]) / (length[slice + 1] - length[slice])
    const ray = trace((Math.PI * (slice + share)) / half)
    ray.forEach(([x, y], j) => {
      const level = levels - 1 - j
      contours.x[level][i] = x
      contours.y[level][i] = y
      contours.x[level][(points - i) % points] = x
      contours.y[level][(points - i) % points] = i % half === 0 ? y : -y
    })
  }
  return contours
}

/** Points of a square grid that lie inside the Mandelbrot set. */
export function gridInside(cell: number): Array<{ x: number; y: number }> {
  const inside = []
  const rows = Math.ceil(1.2 / cell)
  for (let row = -rows; row <= rows; row++) {
    for (let x = -2; x < 0.5; x += cell) {
      const y = row * cell
      let [zr, zi, n] = [0, 0, 0]
      while (n < 200 && zr * zr + zi * zi <= 4) {
        const next = zr * zr - zi * zi + x
        zi = 2 * zr * zi + y
        zr = next
        n++
      }
      if (n === 200) inside.push({ x, y })
    }
  }
  return inside
}
