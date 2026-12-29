import './App.css'
import NavBar from './NavBar.jsx'
import QuickAnswer from './QuickAnswer.jsx'

function JsonVsXml() {
  return (
    <div className="app">
      <NavBar />
      <h1>JSON vs XML: Key Differences with Examples</h1>
      <p>
        A simple comparison of JSON and XML: how they look, how they differ,
        and when to use each one.
      </p>

      <section className="seo-content">
        <p>Last updated: December 11, 2026</p>
        <QuickAnswer slug="json-vs-xml" />

        <h2>Quick Answer</h2>
        <p>
          JSON is shorter, easier to read, and works naturally with modern web
          and mobile apps, so most new APIs use it. XML is longer, but it
          supports attributes, comments, and namespaces, which makes it useful
          for documents and many older or enterprise systems. Both store
          structured data as plain text.
        </p>

        <h2>What Is JSON?</h2>
        <p>
          JSON (JavaScript Object Notation) stores data as key/value pairs
          inside curly braces, with lists inside square brackets. It is the
          most common format for sending data between a server and an app. New
          to JSON? Read our <a href="/what-is-json">What Is JSON? guide</a>.
        </p>

        <h2>What Is XML?</h2>
        <p>
          XML (eXtensible Markup Language) stores data inside opening and
          closing tags that you name yourself, similar to HTML. It is used in
          RSS feeds, SVG images, office documents, Android layouts, and many
          business systems.
        </p>

        <h2>The Same Data in JSON and XML</h2>
        <p>Here is a small list of books written in JSON:</p>
        <pre className="result-output">{`{
  "books": [
    { "title": "Clean Code", "year": 2008, "available": true },
    { "title": "The Pragmatic Programmer", "year": 1999, "available": false }
  ]
}`}</pre>
        <p>And here is the same data written in XML:</p>
        <pre className="result-output">{`<books>
  <book>
    <title>Clean Code</title>
    <year>2008</year>
    <available>true</available>
  </book>
  <book>
    <title>The Pragmatic Programmer</title>
    <year>1999</year>
    <available>false</available>
  </book>
</books>`}</pre>
        <p>
          The XML version repeats every tag name twice, so it is longer. The
          JSON version is more compact and shows the list clearly with square
          brackets.
        </p>

        <h2>How Much Bigger Is XML? We Measured It</h2>
        <p>
          We wrote the same list of 100 books (title, year, available) as JSON and as XML, and measured the bytes:
        </p>
        <table>
          <thead>
            <tr><th>Version</th><th>JSON</th><th>XML</th><th>XML is bigger by</th></tr>
          </thead>
          <tbody>
            <tr><td>Formatted (indented)</td><td>9,525 bytes</td><td>11,222 bytes</td><td>18%</td></tr>
            <tr><td>Minified (no spaces)</td><td>6,117 bytes</td><td>9,121 bytes</td><td>49%</td></tr>
            <tr><td>Minified + gzip</td><td>708 bytes</td><td>762 bytes</td><td>8%</td></tr>
          </tbody>
        </table>
        <p>
          Without compression, XML is clearly bigger because every value sits between an opening and a closing
          tag. But web servers usually send both formats gzipped, and gzip removes most of that repetition, so over
          the network the difference shrinks to a few percent. Size alone is rarely a reason to choose one.
        </p>

        <h2>Which Is Faster to Parse? We Timed It</h2>
        <p>
          We made 10,000 book records and turned them into JavaScript objects
          in the browser: once from JSON with <code>JSON.parse</code>, and once
          from XML with <code>DOMParser</code> plus the code that reads each
          element into an object. Both ways produced exactly the same objects.
        </p>
        <table>
          <thead>
            <tr><th>Step (10,000 records)</th><th>Time</th></tr>
          </thead>
          <tbody>
            <tr><td>JSON: <code>JSON.parse</code></td><td>about 0.9 ms</td></tr>
            <tr><td>XML: <code>DOMParser</code> only</td><td>about 52 ms</td></tr>
            <tr><td>XML: <code>DOMParser</code> + reading into objects</td><td>about 62 ms</td></tr>
          </tbody>
        </table>
        <p>
          Times are the middle value of 25 runs, repeated three times, in Chrome
          on a laptop with an AMD Ryzen 5 7430U. The minified data was 582,235
          bytes as JSON and 882,239 bytes as XML. Your numbers will differ by
          device and browser, but the gap was large in every run: JSON was ready
          more than 50 times sooner. For a few kilobytes of data, both are
          instant and the difference does not matter.
        </p>

        <h2>JSON vs XML at a Glance</h2>
        <table>
          <thead>
            <tr><th>Feature</th><th>JSON</th><th>XML</th></tr>
          </thead>
          <tbody>
            <tr><td>Data types</td><td>string, number, boolean, null, object, array</td><td>All text, unless a schema adds types</td></tr>
            <tr><td>Lists</td><td>Real arrays <code>[ ]</code></td><td>Repeated elements</td></tr>
            <tr><td>Comments</td><td>No</td><td>Yes</td></tr>
            <tr><td>Attributes</td><td>No</td><td>Yes</td></tr>
            <tr><td>Namespaces</td><td>No</td><td>Yes</td></tr>
            <tr><td>Mixed text and markup</td><td>No</td><td>Yes</td></tr>
            <tr><td>Schema</td><td>JSON Schema</td><td>XSD, DTD</td></tr>
            <tr><td>Reading in JavaScript</td><td>Built in: <code>JSON.parse</code></td><td><code>DOMParser</code>, then walk the tree</td></tr>
            <tr><td>Media type</td><td><code>application/json</code></td><td><code>application/xml</code></td></tr>
            <tr><td>Typical use</td><td>APIs, app config, NoSQL data</td><td>Documents, feeds, SOAP, office files</td></tr>
          </tbody>
        </table>

        <h2>Key Differences Between JSON and XML</h2>
        <ul>
          <li>
            <strong>Syntax:</strong> JSON uses braces, brackets, and key/value
            pairs. XML uses opening and closing tags.
          </li>
          <li>
            <strong>Size:</strong> JSON is usually smaller because tag names are
            not repeated.
          </li>
          <li>
            <strong>Data types:</strong> JSON has strings, numbers, true/false,
            null, objects, and arrays. In XML, every value is text unless a
            schema defines its type.
          </li>
          <li>
            <strong>Lists:</strong> JSON has real arrays with [ ]. XML shows a
            list by repeating the same element.
          </li>
          <li>
            <strong>Comments:</strong> XML allows comments. Standard JSON does
            not.
          </li>
          <li>
            <strong>Attributes and namespaces:</strong> XML supports both. JSON
            has neither.
          </li>
          <li>
            <strong>Reading in code:</strong> JavaScript reads JSON directly
            with JSON.parse. XML needs a separate parser.
          </li>
          <li>
            <strong>Validation:</strong> XML often uses XSD schemas. JSON can
            use JSON Schema.
          </li>
        </ul>

        <h2>Reading Each Format in JavaScript</h2>
        <p>JSON turns straight into objects with real types; XML gives you a document tree of text:</p>
        <pre className="result-output">{`// JSON
const data = JSON.parse(jsonText)
data.books[0].title          // "Clean Code"
data.books[0].year + 1       // 2009  (year is already a number)

// XML, in the browser
const doc = new DOMParser().parseFromString(xmlText, 'application/xml')
if (doc.querySelector('parsererror')) throw new Error('Invalid XML')
const book = doc.querySelector('book')
book.querySelector('title').textContent             // "Clean Code"
Number(book.querySelector('year').textContent) + 1  // 2009  (every XML value is text)`}</pre>
        <p>
          That extra step of picking elements and converting text to numbers or booleans is a big part of why
          web APIs moved to JSON. In Python it is the same story: <code>json.loads</code> versus{' '}
          <code>xml.etree.ElementTree</code>.
        </p>

        <h2>When to Use JSON</h2>
        <ul>
          <li>Web and mobile app APIs.</li>
          <li>Configuration files, such as package.json.</li>
          <li>Data stored in NoSQL databases.</li>
          <li>Any project where small size and easy reading matter most.</li>
        </ul>

        <h2>When to Use XML</h2>
        <ul>
          <li>Documents that mix text and markup.</li>
          <li>Older enterprise systems and SOAP web services.</li>
          <li>RSS and Atom feeds, SVG images, and office file formats.</li>
          <li>Data that needs attributes, namespaces, or comments.</li>
        </ul>

        <h2>Security Differences</h2>
        <p>
          XML has features that JSON simply does not have, such as DTDs and
          entities. An XML parser that processes them can be attacked: an
          external entity (XXE) can make the server read local files, and
          nested entities (the &quot;billion laughs&quot; attack) can use up all
          its memory. Many modern XML libraries turn these features off by
          default, but check your parser&apos;s settings when you accept XML from
          users.
        </p>
        <p>
          JSON has no entities or references, so these attacks do not apply. The
          main rule for JSON is to always parse it with <code>JSON.parse</code>{' '}
          (or your language&apos;s JSON library), never with <code>eval</code>.
        </p>

        <h2>Is JSON Replacing XML?</h2>
        <p>
          For new web APIs, JSON is now the usual choice. But XML is still
          widely used in documents, feeds, and large business systems, so both
          formats remain important to know.
        </p>

        <h2>How to Convert JSON to XML</h2>
        <p>
          If a system needs XML but your data is in JSON, use our free{' '}
          <a href="/json-to-xml">JSON to XML Converter</a>. Before converting,
          check your JSON with the <a href="/json-validator">JSON Validator</a>{' '}
          or tidy it with the <a href="/">JSON Formatter</a>. If the XML you get
          is on one long line, make it readable with the <a href="/xml-formatter">XML Formatter</a>.
        </p>

        <h2>What Changes When You Convert Between JSON and XML</h2>
        <p>The two formats do not map one to one, so watch for these when you convert either way:</p>
        <table>
          <thead>
            <tr><th>XML feature</th><th>In JSON it becomes</th></tr>
          </thead>
          <tbody>
            <tr><td>Attribute: <code>&lt;book id=&quot;7&quot;&gt;</code></td><td>A key, often written <code>&quot;@id&quot;: &quot;7&quot;</code></td></tr>
            <tr><td>Text next to child elements</td><td>A special key such as <code>&quot;#text&quot;</code></td></tr>
            <tr><td>One <code>&lt;book&gt;</code></td><td>A single object</td></tr>
            <tr><td>Two or more <code>&lt;book&gt;</code> elements</td><td>An array, so code must handle both shapes</td></tr>
            <tr><td>Values like <code>2008</code> or <code>true</code></td><td>Text, unless the converter detects types</td></tr>
            <tr><td>Comments and namespaces</td><td>Usually dropped</td></tr>
          </tbody>
        </table>
        <p>
          Going the other way, each array item repeats its key as a tag, but a list at the top level (or a list
          inside a list) has no name, so a converter has to invent one, like <code>&lt;item&gt;</code>. Keys that are not valid XML names, such as <code>&quot;2fa&quot;</code>{' '}
          or <code>&quot;first name&quot;</code>, must be renamed. Try both directions with{' '}
          <a href="/json-to-xml">JSON to XML</a> and <a href="/xml-to-json">XML to JSON</a>, which keep attributes
          as <code>@</code> keys and turn repeated elements into arrays.
        </p>

        <h2>What About YAML?</h2>
        <p>
          YAML is a third option you will meet in config files such as Docker
          Compose, Kubernetes and GitHub Actions. It holds the same data as JSON
          but uses indentation instead of brackets and allows comments. Most
          teams use JSON for APIs and data exchange, YAML for hand-edited config,
          and XML where older systems or standards require it. Read the full
          comparison in <a href="/json-vs-yaml">JSON vs YAML</a>. For flat tables
          of rows, CSV is often simpler still: see <a href="/json-vs-csv">JSON vs CSV</a>.
        </p>

        <h2>Frequently Asked Questions</h2>

        <h3>Which is faster, JSON or XML?</h3>
        <p>
          JSON is usually faster to send and read in web apps because it is
          smaller and JavaScript understands it directly. In our test with
          10,000 records in Chrome, <code>JSON.parse</code> took about 0.9 ms,
          while parsing the same data from XML took about 62 ms.
        </p>

        <h3>Is JSON more secure than XML?</h3>
        <p>
          JSON avoids a whole group of XML attacks, such as XXE and &quot;billion
          laughs&quot;, because it has no entities. Both formats are safe when
          you use a well-configured parser and never run data with{' '}
          <code>eval</code>.
        </p>

        <h3>Is XML outdated?</h3>
        <p>
          No. XML is older, but it is still used in many documents, feeds, and
          enterprise systems.
        </p>

        <h3>Can JSON have comments?</h3>
        <p>
          No. Standard JSON does not allow comments; our <a href="/json-comments">JSON comments guide</a>{' '}
          shows the alternatives. See our{' '}
          <a href="/common-json-errors">Common JSON Errors guide</a> for this
          and other mistakes.
        </p>

        <h3>Which is easier to learn?</h3>
        <p>
          Most beginners find JSON easier because it has fewer rules and looks
          cleaner.
        </p>
      </section>

      <footer className="site-footer">
        <a href="/convert-json-to-excel">JSON to Excel</a>{' | '}
        <a href="/what-is-json">What Is JSON?</a>
        {' | '}
        <a href="/how-to-open-json-file">How to Open JSON</a>
        {' | '}
        <a href="/">JSON Formatter</a>
        {' | '}
        <a href="/json-viewer">JSON Viewer</a>
        {' | '}
        <a href="/json-validator">JSON Validator</a>
        {' | '}
        <a href="/json-to-xml">JSON to XML</a>
        {' | '}
        <a href="/json-to-csv">JSON to CSV Converter</a>
        {' | '}
        <a href="/csv-to-json">CSV to JSON Converter</a>
        {' | '}
        <a href="/common-json-errors">JSON Errors Guide</a>
        {' | '}
        <a href="/about">About</a>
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

export default JsonVsXml