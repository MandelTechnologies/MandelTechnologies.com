# mandeltechnologies.com

The Mandel Technologies site: a homepage, an about page, and a page for each
product with its features, platforms and support details.

Built with TanStack Start, React and Tailwind CSS.

## Run it

```bash
bun install
bun run dev
```

The site opens at http://localhost:3000.

## Change it

- **Products and copy** live in `src/lib/site.ts`. The routes, breadcrumbs,
  sidebar and sitemap all read from it.
- **Product art** is in `src/components/product-art.tsx`, keyed by product slug.
- **Link previews** in `public/og` are captured from each product's page. After
  adding a product or changing its description, run `bun run build`, then
  `node .output/server/index.mjs`, then `bun run previews` (needs Chrome).
- **Renaming a product's URL?** Add the old slug to `renamedProducts` in
  `src/lib/site.ts` so existing links keep working.

## Check it

```bash
bun run build
bun run lint
bunx tsc --noEmit
```

To visit every page and check its links, link preview, sitemap entry and
redirects, serve the production build:

```bash
node .output/server/index.mjs
```

Then, in another terminal:

```bash
bun run check:site
```

Use the production build because the dev server drops response headers, so
redirects don't work there. To check the live site instead:

```bash
bun run check:site https://www.mandeltechnologies.com
```
