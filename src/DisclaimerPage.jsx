import LegalPage from './LegalPage.jsx'

function DisclaimerPage() {
  return (
    <LegalPage title="Disclaimer" updated="December 15, 2026">
      <p>
        OnlineJSONHub is a free set of JSON tools, guides and datasets. Please read this page so you know what the site
        can and cannot promise.
      </p>

      <h2>Check Important Results</h2>
      <p>
        The tools format, validate, repair and convert data in your browser. We test them with real examples, but no
        tool handles every possible input. Before you rely on a result, check it, especially when you:
      </p>
      <ul>
        <li>use repaired JSON from <a href="/json-repair">JSON Repair</a> (look at the list of changes it made),</li>
        <li>deploy generated code, such as classes from <a href="/json-to-java">JSON to Java</a>, to production,</li>
        <li>import converted files, such as CSV or Excel, into another system.</li>
      </ul>

      <h2>Guides and Code Examples</h2>
      <p>
        We run the code examples in our guides before we publish them, and many guides name the versions we tested,
        for example Python 3.14 or Node.js 24. Libraries and error messages change between versions, so your output
        may differ. The &quot;Last updated&quot; date on a guide shows when it was last checked.
      </p>

      <h2>Datasets</h2>
      <p>
        Some datasets are reference data, such as countries, currencies and language codes. Others, such as users or
        orders, are made-up sample data for testing. Reference facts can change over time, so check them against an
        official source if accuracy is critical for you.
      </p>

      <h2>Not Professional Advice</h2>
      <p>
        The guides explain how JSON and related tools work. They are not legal, security or business advice for your
        specific project.
      </p>

      <h2>No Affiliation</h2>
      <p>
        OnlineJSONHub is an independent site. It is not affiliated with or endorsed by any company or product it
        mentions, such as Google, Microsoft, Oracle or Supabase. Their names are trademarks of their owners.
      </p>

      <h2>No Ads or Sponsored Content</h2>
      <p>
        The site has no ads, and no company has paid to be mentioned. If this changes, we will update this page and
        the <a href="/privacy-policy">Privacy Policy</a>.
      </p>

      <p>
        See also the <a href="/terms">Terms of Service</a>. Found a wrong result? Tell us on the{' '}
        <a href="/contact">Contact</a> page.
      </p>
    </LegalPage>
  )
}

export default DisclaimerPage
