import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { ProductMark } from './marks'
import { Status } from './page'
import { productLink, products } from '@/lib/site'

export function ProductList({ compact = false }: { compact?: boolean }) {
  return (
    <ul className="animate-rise @container divide-y border-y [animation-delay:80ms]">
      {products.map((product) => (
        <li key={product.slug}>
          <Link
            {...productLink(product.slug)}
            style={{ '--primary': product.accent } as React.CSSProperties}
            className="group hover:bg-surface -mx-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 rounded-lg px-3 py-5 transition-colors @2xl:grid-cols-[auto_27%_1fr_8.5rem_auto] @2xl:gap-x-6"
          >
            <ProductMark
              product={product}
              className="size-10 self-start rounded-[10px] ring-1 ring-white/10 @2xl:self-center"
            />
            <span className="self-center text-[17px] font-medium tracking-tight">
              {product.name}
            </span>
            <span className="text-muted-foreground col-span-2 col-start-2 text-sm leading-relaxed text-pretty @2xl:col-span-1 @2xl:col-start-auto">
              {compact ? product.category : product.description}
            </span>
            <span className="col-start-2 @2xl:col-start-auto @2xl:text-right">
              <Status product={product} />
            </span>
            <ArrowRight className="text-faint group-hover:text-primary col-start-3 row-start-1 size-[18px] transition-[color,translate] group-hover:translate-x-1 @2xl:col-start-5" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
