import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import type { NavItem, SiteContext } from './use-site-context'
import { MandelMark, ProductMark } from '@/components/marks'
import { company, productLink, products, productsLink } from '@/lib/site'
import { cn } from '@/lib/utils'

/**
 * Product or company navigation shared by the desktop sidebar and mobile sheet.
 */
export function Drawer({ site }: { site: SiteContext }) {
  const { product } = site
  const contextName = product?.name ?? company.name

  return (
    <div className="bg-surface flex h-full min-h-0 flex-col">
      <div className="shrink-0 p-4 pb-0">
        <ContextBox site={site} />
      </div>

      <nav
        aria-label={`${contextName} pages`}
        className="thin-scroll min-h-0 flex-1 overflow-y-auto px-3 pt-6 pb-3"
      >
        <NavGroup>
          {site.nav.map((item) => (
            <NavRow key={item.key} item={item} />
          ))}
        </NavGroup>

        {product ? (
          product.links.length > 0 ? (
            <NavGroup label="Links">
              {product.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(navRow, 'justify-between')}
                  >
                    <span className="truncate">{link.label}</span>
                    <ArrowUpRight className="text-faint size-3.5 shrink-0" />
                  </a>
                </li>
              ))}
            </NavGroup>
          ) : null
        ) : (
          <NavGroup label="Products">
            {products.map((entry) => (
              <li key={entry.slug}>
                <Link
                  {...productLink(entry.slug)}
                  activeOptions={{ exact: true }}
                  className={navRow}
                >
                  <ProductMark product={entry} className="size-5 rounded" />
                  <span className="truncate">{entry.name}</span>
                </Link>
              </li>
            ))}
          </NavGroup>
        )}
      </nav>

      {product ? (
        <div className="shrink-0 border-t px-3 py-2.5">
          <Link
            {...productsLink}
            activeOptions={{ exact: true }}
            className={navRow}
          >
            <ArrowLeft className="size-4" />
            All products
          </Link>
        </div>
      ) : null}
    </div>
  )
}

const navRow =
  'text-muted-foreground hover:bg-accent hover:text-foreground relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors'

function NavGroup({
  label,
  children,
}: {
  label?: string
  children: React.ReactNode
}) {
  return (
    <div className="mb-8 last:mb-0">
      {label ? (
        <p className="label-mono text-faint mb-2 px-3">{label}</p>
      ) : null}
      <ul className="space-y-1">{children}</ul>
    </div>
  )
}

function NavRow({ item }: { item: NavItem }) {
  const Icon = item.icon

  return (
    <li>
      <Link
        {...item.link}
        activeOptions={{ exact: true }}
        aria-current={item.current ? 'page' : undefined}
        className={cn(
          navRow,
          item.current &&
            'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary font-medium',
        )}
      >
        {Icon ? (
          <Icon
            className={cn('size-4 shrink-0', item.current && 'text-primary')}
          />
        ) : null}
        <span className="truncate">{item.label}</span>
      </Link>
    </li>
  )
}

/* The top of the drawer: a card for what you are looking at. */
function ContextBox({ site }: { site: SiteContext }) {
  const { product } = site
  const title = product?.name ?? company.name
  const tagline = product?.category ?? company.legalName

  return (
    <section
      aria-label={product ? `Current product: ${product.name}` : title}
      className="context-card relative overflow-hidden rounded-xl border p-4"
    >
      <div className="relative flex items-center gap-3">
        {product ? (
          <ProductMark
            product={product}
            className="size-10 rounded-[10px] ring-1 ring-white/10"
          />
        ) : (
          <MandelMark className="size-10 rounded-lg" />
        )}
        <h2
          className={cn(
            'font-display min-w-0 leading-none tracking-tight [overflow-wrap:anywhere]',
            title.length > 16 ? 'text-[21px]' : 'text-[26px]',
          )}
        >
          {title}
        </h2>
      </div>
      <p className="text-muted-foreground relative mt-3 text-[13px] leading-snug">
        {tagline}
      </p>
    </section>
  )
}
