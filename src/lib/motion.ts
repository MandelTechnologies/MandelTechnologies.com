export type Spring = { value: number; velocity: number }

/** Advance a critically damped spring exactly, whatever the frame rate. */
export function advance(
  spring: Spring,
  target: number,
  rate: number,
  dt: number,
) {
  const offset = spring.value - target
  const slope = spring.velocity + rate * offset
  const decay = Math.exp(-rate * dt)
  spring.value = target + (offset + slope * dt) * decay
  spring.velocity = (spring.velocity - rate * slope * dt) * decay
}

export const clamp = (n: number, limit: number) =>
  Math.max(-limit, Math.min(limit, n))
