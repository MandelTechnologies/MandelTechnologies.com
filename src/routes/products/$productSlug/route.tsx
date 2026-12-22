import {
  Outlet,
  createFileRoute,
  notFound,
  redirect,
} from '@tanstack/react-router'
import { getProduct, movedProductPath } from '@/lib/site'

export const Route = createFileRoute('/products/$productSlug')({
  beforeLoad: ({ location }) => {
    const moved = movedProductPath(location.pathname)
    if (moved) throw redirect({ href: moved, statusCode: 308 })
  },
  loader: ({ params }) => {
    if (!getProduct(params.productSlug)) throw notFound()
  },
  component: Outlet,
})
