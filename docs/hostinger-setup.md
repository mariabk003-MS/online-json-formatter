# Moving the site to Hostinger

The site is plain static files (`dist/` after `npm run build`), so any Apache or
LiteSpeed host can serve it. `npm run build` also writes `dist/.htaccess`
(clean URLs, sitemap, 404 page, security headers, HTTPS and www redirects,
caching), generated from `vercel.json` by `scripts/make-htaccess.mjs`.

## 1. In Hostinger hPanel

1. Add the domain to the hosting plan (Websites → Add website / Domains).
2. Turn on the free SSL certificate for the domain (Security → SSL).
3. Create an FTP account limited to the domain's `public_html` folder
   (Files → FTP Accounts). Note the FTP host name and user name.
   Keep the password private: it only goes into GitHub secrets (step 2).

## 2. In GitHub (repository → Settings → Secrets and variables → Actions)

Secrets (typed in by the account owner, never shared in chat):

| Name | Value |
| --- | --- |
| `FTP_SERVER` | FTP host from hPanel, e.g. `ftp.example.com` |
| `FTP_USERNAME` | FTP user name |
| `FTP_PASSWORD` | FTP password |

Variables (optional):

| Name | Default | When to change |
| --- | --- | --- |
| `FTP_SERVER_DIR` | `public_html/` | Use `./` if the FTP account already opens inside `public_html` |
| `FTP_PROTOCOL` | `ftps` | Use `ftp` only if FTPS is refused |

Then run **Actions → Deploy to Hostinger → Run workflow** once. After that, every
push to `main` builds and uploads the site automatically.

## 3. Switch the address and check

1. `node scripts/switch-domain.mjs example.com` — puts the new domain in every
   page, sitemap, feed and README, and adds a 301 redirect from the old
   vercel.app address (the Vercel project stays on only for that redirect).
2. Update the Privacy Policy: hosting is now Hostinger, and Vercel Web Analytics
   is off on the new domain (`src/main.jsx` only loads it on `*.vercel.app`).
3. Build, test, push. Then run `node scripts/check-host.mjs https://example.com`
   once: it checks clean URLs, the 404 page, sitemap, feed, headers, caching and
   the HTTPS / www redirects.
4. Add the domain in Google Search Console and Bing Webmaster Tools, submit
   `sitemap.xml` and `feed.xml`, and run `npm.cmd run indexnow -- --all` (all pages once, for the new domain).
5. Google had indexed pages on the vercel.app address, so in the OLD property use
   Search Console → Settings → **Change of address** to point it at the new domain
   (needs the 301 redirect from step 1 to be live). Bing has the same tool under
   Site Move.
