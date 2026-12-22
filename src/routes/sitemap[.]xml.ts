import { createFileRoute } from '@tanstack/react-router'
import { company, products } from '@/lib/site'

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => {
        const paths = [
          '/',
          '/products',
          '/about',
          ...products.flatMap((product) => [
            `/products/${product.slug}`,
            ...product.sections.map(
              (section) => `/products/${product.slug}/${section.slug}`,
            ),
          ]),
        ]
        const urls = paths
          .map((path) => `  <url><loc>${company.url}${path}</loc></url>`)
          .join('\n')

        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
          { headers: { 'content-type': 'application/xml; charset=utf-8' } },
        )
      },
    },
  },
})
