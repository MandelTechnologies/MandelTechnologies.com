import { company } from '@/lib/site'

/** Title, description, canonical URL and link preview for one page. */
export function pageHead({
  title,
  description = company.description,
  path,
  image = 'home',
}: {
  title?: string
  description?: string
  path: string
  /** File name in public/og, without the extension. */
  image?: string
}) {
  const fullTitle = title ? `${title} | ${company.name}` : company.name
  const url = company.url + path

  return {
    meta: [
      { title: fullTitle },
      { name: 'description', content: description },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: company.name },
      { property: 'og:title', content: title ?? company.name },
      { property: 'og:description', content: description },
      { property: 'og:url', content: url },
      { property: 'og:image', content: `${company.url}/og/${image}.png` },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '630' },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    links: [{ rel: 'canonical', href: url }],
  }
}
