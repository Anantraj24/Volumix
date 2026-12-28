import { readFile, writeFile } from 'node:fs/promises'

const dir = new URL('../dist/', import.meta.url)
const raw = process.env.SITE_URL?.trim()
let metadata = '<meta name="robots" content="noindex, nofollow">'
let robots = 'User-agent: *\nDisallow: /\n'
if (raw && process.env.VERCEL_ENV !== 'preview') {
  const url = new URL(raw)
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL must be a verified HTTPS origin without a path.')
  }
  const canonical = url.origin + '/'
  metadata = [
    `<link rel="canonical" href="${canonical}">`,
    `<meta property="og:url" content="${canonical}">`,
    `<meta property="og:image" content="${canonical}assets/social.jpg">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    `<meta name="twitter:image" content="${canonical}assets/social.jpg">`,
    '<meta property="og:image:alt" content="Volumix volume controls and app icon">',
  ].join('\n    ')
  robots = `User-agent: *\nAllow: /\nSitemap: ${canonical}sitemap.xml\n`
  await writeFile(new URL('sitemap.xml', dir), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${canonical}</loc></url></urlset>\n`)
}
const index = new URL('index.html', dir)
await writeFile(index, (await readFile(index, 'utf8')).replace('<!-- production-metadata -->', metadata))
await writeFile(new URL('robots.txt', dir), robots)
