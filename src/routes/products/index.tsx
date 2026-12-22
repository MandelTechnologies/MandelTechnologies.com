import { createFileRoute } from '@tanstack/react-router'
import { Page, PageHeader } from '@/components/page'
import { ProductList } from '@/components/product-list'
import { pageHead } from '@/lib/seo'

export const Route = createFileRoute('/products/')({
  head: () =>
    pageHead({
      title: 'Products',
      description: 'Apps from Mandel Technologies, live and in development.',
      path: '/products',
    }),
  component: Products,
})

function Products() {
  return (
    <Page>
      <PageHeader title="Products" />
      <div className="mt-10">
        <ProductList />
      </div>
    </Page>
  )
}
