import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Page, PageHeader, buttonGhost, buttonPrimary } from '@/components/page'
import { homeLink, productsLink } from '@/lib/site'

/** Shown inside the shell for unknown URLs, products and product pages. */
export function NotFound() {
  return (
    <Page>
      <PageHeader eyebrow="404" title="Page not found">
        <Link {...homeLink} className={buttonPrimary}>
          Home
          <ArrowRight className="size-4" />
        </Link>
        <Link {...productsLink} className={buttonGhost}>
          Products
        </Link>
      </PageHeader>
    </Page>
  )
}
