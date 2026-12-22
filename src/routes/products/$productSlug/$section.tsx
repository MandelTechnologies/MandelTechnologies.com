import { createFileRoute, notFound } from '@tanstack/react-router'
import type { Product } from '@/lib/site'
import { ExternalAnchor, Page, PageHeader } from '@/components/page'
import { pageHead } from '@/lib/seo'
import { getProduct, getSection, sectionSummary } from '@/lib/site'

export const Route = createFileRoute('/products/$productSlug/$section')({
  loader: ({ params }) => {
    const product = getProduct(params.productSlug)
    if (!product || !getSection(product, params.section)) throw notFound()
  },
  head: ({ params }) => {
    const product = getProduct(params.productSlug)
    const section = product && getSection(product, params.section)
    if (!product || !section) return {}
    return pageHead({
      title: `${section.label} · ${product.name}`,
      description: `${product.name} ${section.label.toLowerCase()}: ${sectionSummary(product, section)}`,
      path: `/products/${product.slug}/${section.slug}`,
      image: product.slug,
    })
  },
  component: ProductSectionPage,
})

function ProductSectionPage() {
  const { productSlug, section: sectionSlug } = Route.useParams()
  const product = getProduct(productSlug)
  const section = product && getSection(product, sectionSlug)
  if (!product || !section) return null

  return (
    // Keyed so the entrance animation replays when switching section or product.
    <Page key={`${product.slug}/${section.slug}`}>
      <PageHeader eyebrow={product.name} title={section.label} />

      <div className="animate-rise mt-12 [animation-delay:120ms]">
        {section.kind === 'features' ? <Features product={product} /> : null}
        {section.kind === 'platforms' ? (
          <Rows rows={platformRows(product)} />
        ) : null}
        {section.kind === 'support' ? (
          <Rows rows={supportRows(product)} />
        ) : null}
      </div>
    </Page>
  )
}

function Features({ product }: { product: Product }) {
  return (
    <ul className="grid gap-x-12 sm:grid-cols-2">
      {product.features.map((feature) => (
        <li key={feature.title} className="border-t py-6">
          <h2 className="text-lg font-medium tracking-tight">
            {feature.title}
          </h2>
          <p className="text-muted-foreground mt-1.5 leading-relaxed text-pretty">
            {feature.body}
          </p>
        </li>
      ))}
    </ul>
  )
}

interface Row {
  name: string
  detail?: string
  link?: { label: string; href: string }
}

const platformRows = (product: Product): Array<Row> => product.platforms
const supportRows = (product: Product): Array<Row> =>
  product.support.map((entry) => ({ ...entry, name: entry.label }))

function Rows({ rows }: { rows: Array<Row> }) {
  return (
    <ul className="border-t">
      {rows.map((row) => (
        <li
          key={row.name}
          className="grid gap-x-6 gap-y-1.5 border-b py-5 md:grid-cols-[9rem_1fr] md:items-baseline xl:grid-cols-[10rem_1fr_auto]"
        >
          <h2 className="text-lg font-medium tracking-tight">{row.name}</h2>
          {row.detail ? (
            <p className="text-muted-foreground leading-relaxed">
              {row.detail}
            </p>
          ) : null}
          {row.link ? (
            <ExternalAnchor
              link={row.link}
              className="font-sans md:col-start-2 xl:col-start-auto"
            />
          ) : null}
        </li>
      ))}
    </ul>
  )
}
