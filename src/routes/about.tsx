import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { ProductMark } from '@/components/marks'
import { Page, PageHeader } from '@/components/page'
import { pageHead } from '@/lib/seo'
import { company, products, sectionLink } from '@/lib/site'

export const Route = createFileRoute('/about')({
  head: () =>
    pageHead({
      title: 'About',
      description: `${company.legalName} ${company.description} Contact us or get help with an app.`,
      path: '/about',
    }),
  component: About,
})

function About() {
  return (
    <Page>
      <PageHeader
        eyebrow="About"
        title={company.legalName}
        lede={company.description}
      >
        <a
          className="text-primary hover:underline underline-offset-4 [overflow-wrap:anywhere]"
          href={`mailto:${company.email}`}
        >
          {company.email}
        </a>
      </PageHeader>

      <section className="mt-14">
        <h2 className="label-mono text-faint">Product support</h2>
        <ul className="mt-4 border-t">
          {products.map((product) => {
            const support = product.sections.find(
              (section) => section.kind === 'support',
            )
            if (!support) return null
            const link = sectionLink(product.slug, support.slug)

            return (
              <li key={product.slug} className="border-b">
                <Link
                  {...link}
                  style={{ '--primary': product.accent } as React.CSSProperties}
                  className="group hover:bg-card -mx-3 flex items-center gap-3 rounded-lg px-3 py-3.5 transition-colors"
                >
                  <ProductMark
                    product={product}
                    className="size-8 text-[11px]"
                  />
                  <span className="font-medium">{product.name}</span>
                  <ArrowRight className="text-faint group-hover:text-primary ml-auto size-4 transition-[color,translate] group-hover:translate-x-0.5" />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
      <section className="mt-12">
        <h2 className="label-mono text-faint">Development</h2>
        <p className="mt-4 text-muted-foreground max-w-xl text-pretty">
          Our apps share a foundation in Lattice, our in-house toolkit for Rust,
          TypeScript, React and Expo.
        </p>
      </section>
    </Page>
  )
}
