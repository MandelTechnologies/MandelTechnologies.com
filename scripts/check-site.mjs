import assert from 'node:assert/strict'

// Check the rendered site and its same-origin links, locally or after a release.
const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:3000').origin
const site = 'https://www.mandeltechnologies.com'
const seen = new Set()
const pagePaths = new Set()
let pages = 0

async function visit(path) {
  if (seen.has(path)) return
  seen.add(path)
  const response = await fetch(new URL(path, origin), {
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
  })
  assert.equal(response.status, 200, path)
  if (!response.headers.get('content-type')?.includes('text/html')) {
    await response.body?.cancel()
    return
  }

  pages++
  pagePaths.add(path)
  const html = await response.text()
  assert.equal(html.match(/<h1\b/g)?.length, 1, path)
  assert(html.includes('Mandel Tech, Inc.'), path)
  assert(html.includes('mailto:support@mandeltechnologies.com'), path)
  assert.doesNotMatch(
    html,
    /Coming Soon|DanCoins|\/shop\b|mandeltechnologies-com/i,
    path,
  )

  // Each page names itself as canonical and has a preview image that loads.
  const canonicals = Array.from(
    html.matchAll(/<link rel="canonical" href="([^"]*)"/g),
    (match) => match[1],
  )
  assert.deepEqual(canonicals, [site + path], path)
  const images = Array.from(
    html.matchAll(/<meta property="og:image" content="([^"]*)"/g),
    (match) => match[1],
  )
  assert.equal(images.length, 1, path)
  assert(images[0].startsWith(`${site}/og/`), path)

  const links = Array.from(
    html.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g),
    (match) => match[1],
  )
  links.push(images[0].slice(site.length))
  await Promise.all(links.map(visit))
}

await visit('/')
for (const path of [
  '/about',
  '/products',
  '/products/dollshelf',
  '/products/phroob',
  '/products/thinkstrong/exercises',
]) {
  assert(seen.has(path), path)
}

// The sitemap lists exactly the pages a visitor can reach.
const sitemap = await fetch(new URL('/sitemap.xml', origin), {
  signal: AbortSignal.timeout(15000),
})
assert.equal(sitemap.status, 200)
const listed = Array.from(
  (await sitemap.text()).matchAll(/<loc>([^<]*)<\/loc>/g),
  (match) => match[1].slice(site.length),
)
assert.deepEqual(listed.sort(), Array.from(pagePaths).sort())

for (const [path, target] of [
  ['/products/brain-trainer', '/products/thinkstrong'],
  ['/products/brain-trainer/support', '/products/thinkstrong/support'],
  ['/products/lattice', '/about'],
  ['/products/lattice/features', '/about'],
]) {
  const response = await fetch(origin + path, {
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
  })
  assert.equal(response.status, 308, path)
  const location = new URL(response.headers.get('location'), origin)
  assert.equal(location.pathname, target, path)
  await response.body?.cancel()
}

for (const path of [
  '/shop',
  '/shop/merch',
  '/shop/source-code',
  '/shop/cryptocurrency',
  '/products/mandeltechnologies-com',
]) {
  const response = await fetch(origin + path, {
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
  })
  assert.equal(response.status, 404, path)
  await response.body?.cancel()
}

console.log(
  origin,
  pages,
  'pages checked,',
  seen.size,
  'linked URLs checked, sitemap and redirects match, retired routes returned 404',
)
