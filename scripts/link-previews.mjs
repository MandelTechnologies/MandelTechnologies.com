import { spawn } from 'node:child_process'
import { mkdir, mkdtemp } from 'node:fs/promises'
import http from 'node:http'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

// Photograph each hero at 1200x630 for public/og. Needs Chrome, and a
// production build running locally (the dev server serves CSS differently).
const origin = new URL(process.argv[2] ?? 'http://127.0.0.1:3000').origin
const chrome =
  process.env.CHROME ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const outDir = resolve('public/og')

const css = `<style>
  body > div > header, aside, footer, #content section, #content ul,
  .product-hero a { display: none !important }
  * { animation: none !important; transition: none !important }
  html, body { width: 1200px; height: 630px; overflow: hidden !important }
  .page-width { max-width: none !important; padding: 0 36px 0 72px !important }
  .product-hero {
    grid-template-columns: 540px 1fr !important; gap: 12px;
    height: 630px; padding: 0 !important;
  }
  .hero-name { font-size: 104px !important }
  .hero-art { width: 100% !important; margin: 0 !important; aspect-ratio: 1.44 !important }
  .product-hero p { font-size: 27px !important; max-width: none !important }
  .product-hero .label-mono { font-size: 18px !important }
</style>`

// Pass pages through with the framing styles added.
const server = http.createServer(async (request, response) => {
  const upstream = await fetch(origin + request.url)
  const type = upstream.headers.get('content-type') ?? ''
  let body = Buffer.from(await upstream.arrayBuffer())
  if (type.includes('text/html')) {
    body = Buffer.from(body.toString().replace('</body>', `${css}</body>`))
  }
  response.writeHead(upstream.status, { 'content-type': type })
  response.end(body)
})
await new Promise((done) => server.listen(0, '127.0.0.1', done))
const base = `http://127.0.0.1:${server.address().port}`

const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text()
const slugs = Array.from(
  sitemap.matchAll(/\/products\/([^/<]+)<\/loc>/g),
  (match) => match[1],
)
const pages = [
  ['home', '/'],
  ...slugs.map((slug) => [slug, `/products/${slug}`]),
]

async function capture([name, path]) {
  const profile = await mkdtemp(join(tmpdir(), 'link-preview-'))
  const file = join(outDir, `${name}.png`)
  const child = spawn(
    chrome,
    [
      '--headless=new',
      '--hide-scrollbars',
      `--user-data-dir=${profile}`,
      '--window-size=1200,630',
      // Draws the Mandelbrot set finished instead of mid-animation.
      '--force-prefers-reduced-motion',
      // Gives the scripts that draw the art time to run before the photo.
      '--virtual-time-budget=3000',
      `--screenshot=${file}`,
      base + path,
    ],
    { stdio: 'ignore', timeout: 25000 },
  )
  const code = await new Promise((done, fail) => {
    child.on('error', fail)
    child.on('exit', done)
  })
  if (code !== 0) throw new Error(`Chrome could not capture ${path}`)
}

await mkdir(outDir, { recursive: true })
for (let i = 0; i < pages.length; i += 4) {
  await Promise.all(pages.slice(i, i + 4).map(capture))
}
server.close()
server.closeAllConnections()
console.log(`${pages.length} link previews written to public/og`)
