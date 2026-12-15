// Shared layout for the short site pages (Terms, Disclaimer, Contact):
// the top bar, the same text styles as the Privacy Policy, and the full footer.
import './App.css'
import './PrivacyPolicy.css'
import NavBar from './NavBar.jsx'
import SiteFooter from './SiteFooter.jsx'

function LegalPage({ title, updated, children }) {
  return (
    <>
      <NavBar />
      <main className="privacy-policy">
        <h1>{title}</h1>
        {updated && <p>Last updated: {updated}</p>}
        {children}
      </main>
      <SiteFooter />
    </>
  )
}

export default LegalPage
