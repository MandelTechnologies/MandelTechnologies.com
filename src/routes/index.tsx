import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { MandelbrotFigure } from '@/components/mandelbrot-figure'
import { Page } from '@/components/page'
import { ProductList } from '@/components/product-list'
import { pageHead } from '@/lib/seo'
import { aboutLink, company, productsLink } from '@/lib/site'

export const Route = createFileRoute('/')({
  head: () => pageHead({ path: '/' }),
  component: Overview,
})

function Overview() {
  return (
    <Page>
      <div className="@container">
        <header className="product-hero animate-rise">
          <div>
            <p className="label-mono text-primary mb-5">{company.tagline}</p>
            <h1 className="hero-name font-display">
              Mandel
              <br />
              <em>Technologies</em>
            </h1>
            <p className="text-muted-foreground mt-5 text-base leading-relaxed sm:text-lg">
              {company.description}
            </p>
            <Link
              {...aboutLink}
              className="group mt-7 inline-flex items-center gap-2 text-sm font-medium hover:text-primary"
            >
              About us{' '}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
          <div className="hero-art">
            <MandelbrotFigure className="absolute inset-0" />
          </div>
        </header>
      </div>

      <section>
        <h2 className="label-mono text-muted-foreground mb-4">
          <Link
            {...productsLink}
            className="hover:text-foreground inline-flex items-center gap-2"
          >
            Products <ArrowRight className="size-3.5" />
          </Link>
        </h2>
        <ProductList compact />
      </section>
    </Page>
  )
}
