import { createFileRoute } from '@tanstack/react-router'
import { Page, PageHeader } from '@/components/page'
import { ProductList } from '@/components/product-list'
import { company } from '@/lib/site'

export const Route = createFileRoute('/products/')({
  head: () => ({ meta: [{ title: `Products | ${company.name}` }] }),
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
