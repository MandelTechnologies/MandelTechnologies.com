import type { Product } from '@/lib/site'
import { cn } from '@/lib/utils'

/*
 * The company mark is the silhouette of the Mandelbrot set: the main cardioid,
 * the period-2 bulb to its left, and the three largest buds. The cardioid is
 * precomputed so the server and the browser render the same string.
 */
const CARDIOID =
  'M0.250 0.000L0.253 0.000L0.262 0.003L0.276 0.009L0.295 0.021L0.315 0.041L0.335 0.068L0.354 0.104L0.367 0.147L0.374 0.198L0.373 0.255L0.361 0.316L0.337 0.379L0.300 0.441L0.250 0.500L0.188 0.552L0.114 0.596L0.030 0.628L-0.061 0.646L-0.158 0.649L-0.256 0.635L-0.354 0.604L-0.447 0.555L-0.532 0.491L-0.606 0.412L-0.667 0.321L-0.713 0.220L-0.741 0.112L-0.750 0.000L-0.741 -0.112L-0.713 -0.220L-0.667 -0.321L-0.606 -0.412L-0.532 -0.491L-0.447 -0.555L-0.354 -0.604L-0.256 -0.635L-0.158 -0.649L-0.061 -0.646L0.030 -0.628L0.114 -0.596L0.188 -0.552L0.250 -0.500L0.300 -0.441L0.337 -0.379L0.361 -0.316L0.373 -0.255L0.374 -0.198L0.367 -0.147L0.354 -0.104L0.335 -0.068L0.315 -0.041L0.295 -0.021L0.276 -0.009L0.262 -0.003L0.253 -0.000Z'

export function MandelGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-1.47 -0.95 1.9 1.9"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d={CARDIOID} />
      <circle cx="-1" cy="0" r="0.25" />
      <circle cx="-1.31" cy="0" r="0.06" />
      <circle cx="-0.125" cy="0.744" r="0.094" />
      <circle cx="-0.125" cy="-0.744" r="0.094" />
    </svg>
  )
}

/** The company mark on its amber tile. Always brand colored, never the accent. */
export function MandelMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'bg-brand text-brand-foreground inline-flex size-7 shrink-0 items-center justify-center rounded-md',
        className,
      )}
    >
      <MandelGlyph className="size-[72%]" />
    </span>
  )
}

export function ProductMark({
  product,
  className,
}: {
  product: Product
  className?: string
}) {
  return (
    <img
      src={product.icon}
      alt=""
      className={cn('size-7 shrink-0 rounded-md object-cover', className)}
    />
  )
}
