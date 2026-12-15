import LegalPage from './LegalPage.jsx'

const ISSUES_URL = 'https://github.com/mariabk003-MS/online-json-formatter/issues'

function ContactPage() {
  return (
    <LegalPage title="Contact">
      <p>
        Found a bug, a wrong result or a missing feature? We read every message. These are the ways to reach us.
      </p>

      <h2>Report a Problem or Suggest a Tool</h2>
      <p>
        The best way is to open an issue on GitHub. You need a free GitHub account, and you can see when the problem
        is fixed.
      </p>
      <p>
        <a href={`${ISSUES_URL}/new`} target="_blank" rel="noopener">Open an issue on GitHub</a>
        {' '}(or see <a href={ISSUES_URL} target="_blank" rel="noopener">existing issues</a>)
      </p>
      <p>Please include:</p>
      <ul>
        <li>the page address, for example onlinejsonhub.com/json-repair,</li>
        <li>a small sample of the input that causes the problem,</li>
        <li>what you expected and what you got instead.</li>
      </ul>
      <p>
        <strong>Do not post private data.</strong> GitHub issues are public, so remove passwords, API keys, tokens and
        personal details from your sample first. A shortened, made-up version of the data is usually enough.
      </p>

      <h2>Comment on Our Articles</h2>
      <p>
        You can also leave a comment under one of our articles. Several tools were improved because of reader
        comments there.
      </p>
      <ul>
        <li><a href="https://dev.to/mariabk003ms" target="_blank" rel="noopener">Our articles on DEV</a></li>
        <li><a href="https://jsontools.hashnode.dev" target="_blank" rel="noopener">JSON Tools Blog on Hashnode</a></li>
      </ul>

      <h2>About Your Data</h2>
      <p>
        The tools run in your browser, so we never see the JSON you work with. That also means we cannot look up or
        recover anything you pasted. Read the <a href="/privacy-policy">Privacy Policy</a> to learn more, or the{' '}
        <a href="/about">About</a> page to learn who builds the site.
      </p>
    </LegalPage>
  )
}

export default ContactPage
