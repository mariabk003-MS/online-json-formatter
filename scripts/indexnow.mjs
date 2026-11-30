// Tells Bing (and other IndexNow search engines like Yandex and Seznam) about
// every page in the sitemap, so new and changed pages are crawled quickly.
// Run after a deploy:  npm.cmd run indexnow   (also pings the WebSub hub for feed.xml)
// The key file public/<key>.txt must already be live on the website.
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const host = 'online-json-formatter-ten.vercel.app'

const keyFile = readdirSync(`${root}public`).find((name) => /^[a-f0-9]{32}\.txt$/.test(name))
if (!keyFile) throw new Error('No IndexNow key file (32 hex characters + .txt) found in public/')
const key = keyFile.replace('.txt', '')

// IndexNow asks for new or changed pages only, not the whole site every time.
// By default this sends pages whose sitemap <lastmod> is within the last 2 days
// (so update <lastmod> when a page changes).
//   npm.cmd run indexnow                 changed pages only
//   npm.cmd run indexnow -- --days=7     changed in the last 7 days
//   npm.cmd run indexnow -- --all        every page (e.g. after moving to a new domain)
const args = process.argv.slice(2)
const sendAll = args.includes('--all')
const days = Number(args.find((a) => a.startsWith('--days='))?.split('=')[1] || 2)
const since = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10)

const sitemap = readFileSync(`${root}public/sitemap-final.xml`, 'utf8')
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map((m) => ({
  url: m[1].trim(),
  lastmod: (m[2] || '').trim(),
}))
const urlList = pages.filter((p) => sendAll || !p.lastmod || p.lastmod >= since).map((p) => p.url)

if (!urlList.length) {
  console.log(`IndexNow: no pages changed since ${since}, nothing sent. Use --all to send every page.`)
} else {
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key, keyLocation: `https://${host}/${keyFile}`, urlList }),
  })
  // 200 = accepted, 202 = accepted (key check pending). Anything else is a problem.
  console.log(
    `IndexNow: sent ${urlList.length} of ${pages.length} URLs (${sendAll ? 'all pages' : `changed since ${since}`}), response ${response.status} ${response.statusText}`
  )
  if (response.status >= 400) {
    console.log(await response.text())
    process.exitCode = 1
  }
}

// WebSub: tell Google's public hub that feed.xml changed, so subscribers
// (including Google) fetch it again. 204 = accepted.
const hub = await fetch('https://pubsubhubbub.appspot.com/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ 'hub.mode': 'publish', 'hub.url': `https://${host}/feed.xml` }),
})
console.log(`WebSub ping for feed.xml: response ${hub.status} ${hub.statusText}`)
