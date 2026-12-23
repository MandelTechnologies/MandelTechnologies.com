import { createFileRoute } from '@tanstack/react-router'
import { Page, PageHeader } from '@/components/page'
import { pageHead } from '@/lib/seo'
import { company } from '@/lib/site'

export const Route = createFileRoute('/about')({
  head: () =>
    pageHead({
      title: 'About',
      description: `${company.legalName} ${company.description} Contact us by email.`,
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
    </Page>
  )
}
