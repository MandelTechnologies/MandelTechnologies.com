import { Outlet, createFileRoute, notFound } from '@tanstack/react-router'
import { company, getProduct } from '@/lib/site'

export const Route = createFileRoute('/products/$productSlug')({
  loader: ({ params }) => {
    if (!getProduct(params.productSlug)) throw notFound()
  },
  head: ({ params }) => {
    const product = getProduct(params.productSlug)
    if (!product) return {}
    return {
      meta: [
        { title: `${product.name} | ${company.name}` },
        { name: 'description', content: product.description },
      ],
    }
  },
  component: Outlet,
})
