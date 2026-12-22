import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Page, Status, buttonPrimary } from '@/components/page'
import { ProductArt } from '@/components/product-art'
import { pageHead } from '@/lib/seo'
import { getProduct, sectionLink, sectionSummary } from '@/lib/site'

export const Route = createFileRoute('/products/$productSlug/')({
  head: ({ params }) => {
    const product = getProduct(params.productSlug)
    if (!product) return {}
    return pageHead({
      title: product.name,
      description: product.description,
      path: `/products/${product.slug}`,
      image: product.slug,
    })
  },
  component: ProductOverview,
})

function ProductOverview() {
  const { productSlug } = Route.useParams()
  const product = getProduct(productSlug)
  if (!product) return null

  const first = product.sections[0]
  const action =
    product.action ??
    (product.website && product.status === 'live'
      ? { href: product.website.href, label: `Open ${product.name}` }
      : undefined)

  return (
    <Page key={product.slug}>
      <div className="@container">
        <header className="product-hero animate-rise">
          <div className="relative z-10">
            <Status product={product} />
            <h1 className="hero-name font-display mt-4 text-balance">
              {product.name}
            </h1>
            <p className="text-muted-foreground mt-5 max-w-[25rem] text-base leading-relaxed text-pretty sm:text-lg">
              {product.description}
            </p>
            <div className="mt-7">
              {action ? (
                <a
                  href={action.href}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonPrimary}
                  style={{ backgroundImage: product.gradient }}
                >
                  {action.label} <ArrowUpRight className="size-4" />
                </a>
              ) : (
                <Link
                  {...sectionLink(product.slug, first.slug)}
                  className={buttonPrimary}
                >
                  {first.label}
                  <ArrowRight className="size-4" />
                </Link>
              )}
            </div>
          </div>
          <ProductArt slug={product.slug} />
        </header>

        <ul className="animate-rise divide-y border-y [animation-delay:80ms]">
          {product.sections.map((section) => (
            <li key={section.slug}>
              <Link
                {...sectionLink(product.slug, section.slug)}
                className="group hover:bg-surface -mx-3 grid grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-1 rounded-lg px-3 py-5 transition-colors @xl:grid-cols-[auto_27%_1fr_auto] @xl:py-6"
              >
                <section.icon
                  strokeWidth={1.6}
                  className="text-primary size-5"
                />
                <span className="font-medium tracking-tight sm:text-lg">
                  {section.label}
                </span>
                <span className="text-muted-foreground col-start-2 row-start-2 text-sm @xl:col-start-auto @xl:row-start-auto @xl:text-[15px]">
                  {sectionSummary(product, section)}
                </span>
                <ArrowRight className="text-faint group-hover:text-primary col-start-3 row-span-2 row-start-1 size-[18px] transition-[color,translate] group-hover:translate-x-1 @xl:col-start-4 @xl:row-span-1" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  )
}
