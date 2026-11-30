// Checks a live copy of the site once (about 12 requests), e.g. right after the
// first upload to Hostinger:   node scripts/check-host.mjs https://example.com
// It tests clean URLs, the 404 page, sitemap, feed, security headers, caching
// and the HTTPS / www redirects that .htaccess (or Vercel) should provide.
const base = (process.argv[2] || '').replace(/\/+$/, '')
if (!/^https?:\/\/[^/]+$/.test(base)) {
  console.error('Usage: node scripts/check-host.mjs https://your-domain.com')
  process.exit(1)
}
const results = []
const check = (name, ok, detail = '') => results.push({ name, ok, detail })
const get = (path, opts = {}) => fetch(base + path, { redirect: 'manual', ...opts })

const home = await get('/')
const html = await home.text()
check('Home page loads (200)', home.status === 200, `status ${home.status}`)
check('Home page is the prerendered site', /<h1[\s>]/.test(html) && html.includes('id="root"'))

const viewer = await get('/json-viewer')
check('Clean URL /json-viewer (200)', viewer.status === 200 && /<h1[\s>]/.test(await viewer.text()), `status ${viewer.status}`)

const withHtml = await get('/json-viewer.html')
check('/json-viewer.html goes to /json-viewer (301), or loads', [200, 301, 308].includes(withHtml.status), `status ${withHtml.status} ${withHtml.headers.get('location') || ''}`)

const sitemap = await get('/sitemap.xml')
check('sitemap.xml (200, has URLs)', sitemap.status === 200 && (await sitemap.text()).includes('<urlset'), `status ${sitemap.status}`)

const feed = await get('/feed.xml')
check('feed.xml is served as Atom', feed.status === 200 && /atom\+xml/.test(feed.headers.get('content-type') || ''), feed.headers.get('content-type') || `status ${feed.status}`)

const missing = await get('/this-page-does-not-exist-123')
const missingHtml = await missing.text()
check('Unknown page returns 404', missing.status === 404, `status ${missing.status}`)
check('404 status shows our 404 page', /404/.test(missingHtml) && missingHtml.includes('id="root"'))

const headers = home.headers
for (const name of ['content-security-policy', 'x-content-type-options', 'x-frame-options', 'referrer-policy']) {
  check(`Header ${name}`, Boolean(headers.get(name)))
}
if (base.startsWith('https:')) check('Header strict-transport-security (HTTPS)', Boolean(headers.get('strict-transport-security')))

const asset = html.match(/\/assets\/[^"']+\.js/)?.[0]
if (asset) {
  const a = await get(asset)
  check('Build files cached for a year', /max-age=31536000/.test(a.headers.get('cache-control') || ''), a.headers.get('cache-control') || 'no cache-control')
}

if (base.startsWith('https:')) {
  const host = new URL(base).host
  const insecure = await fetch(`http://${host}/json-viewer`, { redirect: 'manual' }).catch(() => null)
  check('http:// redirects to https://', insecure && [301, 308].includes(insecure.status) && (insecure.headers.get('location') || '').startsWith('https://'), insecure ? `status ${insecure.status}` : 'no answer')
  if (!host.startsWith('www.')) {
    const www = await fetch(`https://www.${host}/`, { redirect: 'manual' }).catch(() => null)
    check('www. redirects to the main domain', www && [301, 308].includes(www.status), www ? `status ${www.status} ${www.headers.get('location') || ''}` : 'no answer (www not set up?)')
  }
}

for (const r of results) console.log(`${r.ok ? 'OK  ' : 'FAIL'} ${r.name}${r.detail ? `  (${r.detail})` : ''}`)
const failed = results.filter((r) => !r.ok).length
console.log(failed ? `\n${failed} of ${results.length} checks failed.` : `\nAll ${results.length} checks passed.`)
process.exitCode = failed ? 1 : 0
