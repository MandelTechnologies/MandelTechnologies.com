import assert from 'node:assert/strict'

// Check the rendered site and its same-origin links, locally or after a release.
const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:3000').origin
const seen = new Set()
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
  const html = await response.text()
  assert.equal(html.match(/<h1\b/g)?.length, 1, path)
  assert(html.includes('Mandel Tech, Inc.'), path)
  assert(html.includes('mailto:support@mandeltechnologies.com'), path)
  assert.doesNotMatch(
    html,
    /Coming Soon|DanCoins|\/shop\b|mandeltechnologies-com/i,
    path,
  )
  const links = Array.from(
    html.matchAll(/(?:href|src)="(\/(?!\/)[^"]*)"/g),
    (match) => match[1],
  )
  await Promise.all(links.map(visit))
}

await visit('/')
for (const path of [
  '/about',
  '/products',
  '/products/dollshelf',
  '/products/phroob',
]) {
  assert(seen.has(path), path)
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
  'linked URLs checked, retired routes returned 404',
)
