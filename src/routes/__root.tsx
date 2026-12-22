import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useParams,
} from '@tanstack/react-router'

import appCss from '../styles.css?url'

import type { QueryClient } from '@tanstack/react-query'
import { NotFound } from '@/components/not-found'
import { AppShell } from '@/components/shell/app-shell'
import { company, getProduct } from '@/lib/site'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        name: 'theme-color',
        content: '#151412',
      },
      {
        title: company.name,
      },
      {
        name: 'description',
        content: company.description,
      },
    ],
    links: [
      {
        rel: 'stylesheet',
        href: appCss,
      },
      {
        rel: 'icon',
        type: 'image/svg+xml',
        href: '/favicon.svg',
      },
      {
        rel: 'apple-touch-icon',
        href: '/apple-touch-icon.png',
      },
      {
        rel: 'manifest',
        href: '/manifest.json',
      },
    ],
  }),

  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  // The accent follows the product being viewed. It is set on <html> so that
  // menus and sheets, which render in a portal on <body>, pick it up too.
  const params = useParams({ strict: false })
  const product = getProduct(params.productSlug)
  const style = product
    ? ({ '--primary': product.accent } as React.CSSProperties)
    : undefined

  return (
    <html lang="en" className="dark" style={style}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  )
}
