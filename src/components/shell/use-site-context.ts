import { useLocation, useParams } from '@tanstack/react-router'
import type { CompanyPageId, NavLink, Product } from '@/lib/site'
import type { LucideIcon } from 'lucide-react'
import {
  companyPages,
  getProduct,
  getSection,
  overviewIcon,
  productLink,
  products,
  sectionLink,
} from '@/lib/site'

export interface NavItem {
  key: string
  label: string
  hint?: string
  icon?: LucideIcon
  /** Set on product entries, which show the product's mark instead of an icon. */
  product?: Product
  link: NavLink
  current: boolean
}

export interface Crumb {
  key: string
  /** Label of the current page at this level. */
  label: string
  /** Heading of the dropdown: what kind of thing this level lists. */
  menuLabel: string
  /** Everything at the same level, the current one included. */
  items: Array<NavItem>
}

export interface SiteContext {
  /** The product being viewed, if any. */
  product: Product | undefined
  crumbs: Array<Crumb>
  /** Navigation for the current context: a product's pages or the company's. */
  nav: Array<NavItem>
}

const under = (pathname: string, base: string) =>
  pathname === base || pathname.startsWith(`${base}/`)

function companyPageFor(pathname: string): CompanyPageId | undefined {
  if (pathname === '/') return 'overview'
  if (under(pathname, '/products')) return 'products'
  if (under(pathname, '/about')) return 'about'
  return undefined
}

/**
 * Where the visitor is, expressed as the three things the shell draws: the
 * breadcrumb trail, the thing in the drawer's box, and the drawer's nav.
 */
export function useSiteContext(): SiteContext {
  const pathname = useLocation({ select: (location) => location.pathname })
  const params = useParams({ strict: false })

  const product = getProduct(params.productSlug)
  const section = product ? getSection(product, params.section) : undefined
  const companyPage = companyPageFor(pathname)

  const companyItems: Array<NavItem> = companyPages.map((page) => ({
    key: page.id,
    label: page.label,
    icon: page.icon,
    link: page.link,
    current: page.id === companyPage,
  }))

  const crumbs: Array<Crumb> = [
    {
      key: 'company',
      label: companyItems.find((item) => item.current)?.label ?? 'Not found',
      menuLabel: 'Mandel Technologies',
      items: companyItems,
    },
  ]

  if (!product) {
    return {
      product,
      crumbs,
      nav: companyItems,
    }
  }

  const productItems: Array<NavItem> = products.map((entry) => ({
    key: entry.slug,
    label: entry.name,
    hint: entry.category,
    product: entry,
    link: productLink(entry.slug),
    current: entry.slug === product.slug,
  }))

  const onSectionRoute = params.section !== undefined
  const sectionItems: Array<NavItem> = [
    {
      key: 'overview',
      label: 'Overview',
      icon: overviewIcon,
      link: productLink(product.slug),
      current: !onSectionRoute,
    },
    ...product.sections.map((entry) => ({
      key: entry.slug,
      label: entry.label,
      icon: entry.icon,
      link: sectionLink(product.slug, entry.slug),
      current: entry.slug === section?.slug,
    })),
  ]

  crumbs.push(
    {
      key: 'product',
      label: product.name,
      menuLabel: 'Products',
      items: productItems,
    },
    {
      key: 'section',
      label: sectionItems.find((item) => item.current)?.label ?? 'Not found',
      menuLabel: product.name,
      items: sectionItems,
    },
  )

  return {
    product,
    crumbs,
    nav: sectionItems,
  }
}
