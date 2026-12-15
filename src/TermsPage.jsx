import LegalPage from './LegalPage.jsx'

function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated="December 15, 2026">
      <p>
        These terms apply when you use OnlineJSONHub (onlinejsonhub.com). By using the site you agree to them. If you
        do not agree, please do not use the site.
      </p>

      <h2>Free to Use</h2>
      <p>
        All tools, guides and datasets on this site are free. You do not need an account, and there is no paid plan.
        You may use the tools for personal and commercial work.
      </p>

      <h2>Your Data Stays in Your Browser</h2>
      <p>
        The tools run in your browser. The JSON and other text you paste, type or upload is not sent to us. You are
        responsible for the data you use with the tools and for keeping your own copies. Read the{' '}
        <a href="/privacy-policy">Privacy Policy</a> for details.
      </p>

      <h2>Provided As Is</h2>
      <p>
        The site is provided &quot;as is&quot;, without any warranty. We test the tools and the code examples in the
        guides, but we cannot promise that every result is correct for every input. Check important results before you
        use them, for example before you deploy converted data or generated code to production. See the{' '}
        <a href="/disclaimer">Disclaimer</a>.
      </p>

      <h2>Limitation of Liability</h2>
      <p>
        To the extent the law allows, OnlineJSONHub is not liable for any loss or damage that comes from using the
        site, including lost data, lost profits or errors in results.
      </p>

      <h2>Fair Use</h2>
      <ul>
        <li>Do not try to break, overload or attack the site.</li>
        <li>Do not use the site for anything illegal.</li>
        <li>Do not present the site&apos;s tools or guides as your own product.</li>
      </ul>

      <h2>Content and Datasets</h2>
      <p>
        The text, design and code of this site belong to OnlineJSONHub unless stated otherwise. The files on the{' '}
        <a href="/datasets">Datasets</a> pages are free to use under the CC BY 4.0 license: you may use and share them,
        including commercially, as long as you credit the source with a link.
      </p>
      <p>
        Product names mentioned on the site (for example Python, Java, Excel or Supabase) are trademarks of their
        owners. OnlineJSONHub is not affiliated with them.
      </p>

      <h2>Links to Other Sites</h2>
      <p>
        Some pages link to other websites, such as documentation or our articles on DEV and Hashnode. We are not
        responsible for the content of those sites.
      </p>

      <h2>Changes</h2>
      <p>
        We may change the tools or these terms at any time. The date at the top of this page shows the latest
        update.
      </p>

      <h2>Questions</h2>
      <p>
        If you have a question about these terms, see the <a href="/contact">Contact</a> page.
      </p>
    </LegalPage>
  )
}

export default TermsPage
