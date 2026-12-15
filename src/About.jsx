import './App.css'
import NavBar from './NavBar.jsx'
import { TOOL_GROUPS, GUIDES, DATASETS } from './toolsList.js'

// Counted from the same lists the menu uses, so the numbers stay right when tools are added.
const TOOL_COUNT = TOOL_GROUPS.reduce((sum, group) => sum + group.tools.length, 0)
const GUIDE_COUNT = GUIDES.length
const DATASET_COUNT = DATASETS.filter((item) => item.href !== '/datasets').length

function About() {
  return (
    <div className="app">
      <NavBar />
      <h1>About Online JSON Formatter</h1>
      <p>Free, fast, and private tools for working with JSON data.</p>

      <section className="seo-content">
        <aside className="quick-answer" aria-label="In short">
          <strong>In short</strong>
          <p>
            Online JSON Formatter (onlinejsonhub.com) is a free collection of {TOOL_COUNT} JSON tools,{' '}
            {GUIDE_COUNT} guides and {DATASET_COUNT} datasets, made by Maria. Everything runs in your browser: no
            sign-up, no ads, and your data is never uploaded.
          </p>
        </aside>

        <h2>Who Built This Site</h2>
        <p>
          Hi, I&apos;m Maria, the maker of Online JSON Formatter. I work with JSON every day, and I kept running into
          JSON websites that were slow, full of ads, or quietly sent my data to a server. So I started building my
          own tools, one at a time. The first version had a handful of tools; today there are more than 50, and in
          December 2026 the site moved to its own domain, onlinejsonhub.com.
        </p>
        <p>
          I write about what I learn while building it. My articles are on{' '}
          <a href="https://dev.to/mariabk003ms" rel="noopener" target="_blank">DEV Community</a> and on{' '}
          <a href="https://jsontools.hashnode.dev/" rel="noopener" target="_blank">Hashnode</a>, for example about
          how many LLM tokens TOON really saves, and why <code>JSON.parse</code> silently changes 19-digit IDs.
        </p>

        <h2>How Your Data Stays Private</h2>
        <ul>
          <li><strong>Everything runs in your browser.</strong> We checked this with the browser&apos;s network log: formatting JSON and creating a share link send zero requests.</li>
          <li><strong>Share links keep the data in the link itself</strong>, after the <code>#</code>, a part of the address that browsers never send to a server.</li>
          <li><strong>No ads, no sign-up, and no analytics or third-party scripts</strong> on onlinejsonhub.com.</li>
          <li>The site is a set of static pages hosted on Hostinger. Read the <a href="/privacy-policy">Privacy Policy</a> for details.</li>
        </ul>

        <h2>How Every Tool and Guide Is Checked</h2>
        <p>Nothing goes live without being tested, and the guides only show results we actually got:</p>
        <ul>
          <li><strong>Code examples are run before they are published</strong>, in Node.js, Python, PowerShell and, for the Ruby generator, real Ruby 3.4.</li>
          <li><strong>Converters are round-trip tested:</strong> data is converted and converted back to make sure nothing is lost.</li>
          <li><strong>Numbers on the pages are measured</strong>, for example token counts with a real tokenizer, file sizes, and minify and gzip savings.</li>
          <li><strong>Every page is checked in a browser</strong> on a phone-sized screen, for accessibility, and for broken links before each update.</li>
          <li><strong>Edge cases are handled on purpose</strong>, such as 19-digit IDs, which the formatter and several other tools keep exact instead of rounding like <code>JSON.parse</code> does.</li>
        </ul>

        <h2>What You Will Find Here</h2>
        <ul>
          <li><strong>Format and check:</strong> the <a href="/">JSON Formatter</a> with auto-repair, <a href="/json-viewer">JSON Viewer</a>, <a href="/json-editor">JSON Editor</a>, <a href="/json-validator">JSON Validator</a> and <a href="/json-parser">JSON Parser</a>.</li>
          <li><strong>Convert:</strong> CSV, Excel, TSV, XML, YAML, TOML, SQL, Markdown and HTML tables, and <a href="/json-to-toon">JSON to TOON</a> for smaller LLM prompts.</li>
          <li><strong>Generate code:</strong> types and models for <a href="/json-to-typescript">TypeScript</a>, <a href="/json-to-zod">Zod</a>, <a href="/json-to-python">Python</a>, <a href="/json-to-java">Java</a>, <a href="/json-to-go">Go</a>, C#, Kotlin, Dart, Swift, Rust, PHP and <a href="/json-to-ruby">Ruby</a>, plus JSON Schema.</li>
          <li><strong>Test data:</strong> the <a href="/json-generator">JSON Generator</a> for realistic fake records, and free <a href="/datasets">JSON datasets</a>.</li>
          <li><strong>Guides:</strong> from <a href="/what-is-json">What Is JSON?</a> and the <a href="/json-cheat-sheet">JSON Cheat Sheet</a> to fixes for real error messages like <a href="/unexpected-token-in-json">Unexpected token</a>.</li>
        </ul>
        <p>See everything on one page in <a href="/tools">All Tools</a>.</p>

        <h2>Feedback</h2>
        <p>
          Found a bug, or missing a tool? Leave a comment on one of my articles on{' '}
          <a href="https://dev.to/mariabk003ms" rel="noopener" target="_blank">DEV</a> or{' '}
          <a href="https://jsontools.hashnode.dev/" rel="noopener" target="_blank">Hashnode</a>, or on the site's{' '}
          <a href="https://www.producthunt.com/products/online-json-formatter" rel="noopener" target="_blank">Product Hunt page</a>. I read every
          comment, and new tools are added based on what developers need.
        </p>
        <p>
          You can also{' '}
          <a href="https://github.com/mariabk003-MS/online-json-formatter/issues" rel="noopener" target="_blank">report a problem on GitHub</a>.
          The site&apos;s code is public there, so anyone can see how the tools work.
        </p>
      </section>

      <footer className="site-footer">
        <a href="/convert-json-to-excel">JSON to Excel</a>{' | '}
        <a href="/json-vs-xml">JSON vs XML</a>{' | '}
        <a href="/how-to-open-json-file">How to Open JSON</a>{' | '}
        <a href="/what-is-json">What Is JSON?</a>{' | '}
        <a href="/json-to-xml">JSON to XML</a>{' | '}
        <a href="/">JSON Formatter</a>
        {' | '}
        <a href="/json-viewer">JSON Viewer</a>
        {' | '}
        <a href="/json-validator">JSON Validator</a>
        {' | '}
        <a href="/json-to-csv">JSON to CSV Converter</a>
        {' | '}
        <a href="/csv-to-json">CSV to JSON Converter</a>
        {' | '}
        <a href="/common-json-errors">JSON Errors Guide</a>
        {' | '}
        <a href="/privacy-policy">Privacy Policy</a>
        {' | '}
        <a href="/terms">Terms</a>
        {' | '}
        <a href="/disclaimer">Disclaimer</a>
        {' | '}
        <a href="/contact">Contact</a>
      </footer>
    </div>
  )
}

export default About
