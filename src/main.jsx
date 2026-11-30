import { StrictMode, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
// All site styles load with the page HTML (not later with each page's code),
// so the prerendered page never shows without its design.
import './App.css'
import './NavBar.css'
import './ToolPage.css'
import './JsonViewer.css'
import './PrivacyPolicy.css'
import './theme.css'
import { PAGES } from './pages.js'
import { inject } from '@vercel/analytics'

// Counts page visits with Vercel Web Analytics: no cookies, and no JSON or
// other text you type is ever sent. It only works on Vercel's own address, so
// on other hosting (Hostinger) it stays off instead of loading a missing script.
if (window.location.hostname.endsWith('.vercel.app')) inject()

// Each page's HTML is already written at build time (for Google and other
// search engines). Here we load only the code for the current page, then
// React takes over and makes it interactive.
// The 404 page is served for any unknown address, so it names its page itself.
const path =
  document.getElementById('root').dataset.page ||
  window.location.pathname.replace(/\.html$/, '').replace(/\/$/, '') ||
  '/'
const loadPage = PAGES[path] || PAGES['/']

loadPage().then(({ default: Page }) => {
  createRoot(document.getElementById('root')).render(createElement(StrictMode, null, createElement(Page)))
})
