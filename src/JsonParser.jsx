import { useRef, useState } from 'react'
import QuickAnswer from './QuickAnswer.jsx'
import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { parseJsonDetailed } from './jsonParse.js'

// A webhook event: a 19-digit id, a duplicate key and JSON stored as a string.
const SAMPLE = `{
  "event": "order.created",
  "id": 1849302746519283746,
  "created": "2026-12-03T09:15:00Z",
  "status": "pending",
  "customer": { "name": "Emily Clark", "email": "emily@example.com", "vip": true },
  "items": [
    { "sku": "K-1", "qty": 2, "price": 49.99 },
    { "sku": "M-7", "qty": 1, "price": 19.5 }
  ],
  "metadata": "{\\"source\\":\\"mobile\\",\\"campaign\\":\\"winter-sale\\"}",
  "status": "paid",
  "coupon": null
}`

const MAX_ROWS = 500

const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const plural = (n, word) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`

// Builds the report under the result. Every value is escaped.
function reportHtml(r) {
  const s = r.stats
  const parts = []
  parts.push(
    `<p><strong>${plural(r.totalValues, 'value')}</strong>: ${plural(s.object, 'object')}, ${plural(s.array, 'array')}, ` +
      `${plural(s.string, 'string')}, ${plural(s.number, 'number')}, ${plural(s.boolean, 'boolean')}, ${s.null.toLocaleString('en-US')} null. ` +
      `${plural(s.keys, 'key')} in total, nested ${plural(s.depth, 'level')} deep.</p>`
  )
  const warnings = []
  for (const d of r.duplicates) {
    warnings.push(`Duplicate key <code>${escapeHtml(d.key)}</code> in <code>${escapeHtml(d.path)}</code>: JSON.parse keeps only the last value.`)
  }
  for (const b of r.bigNumbers) {
    warnings.push(
      `<code>${escapeHtml(b.path)}</code> is ${escapeHtml(b.raw)}, which is too large for a JavaScript number and becomes ${escapeHtml(b.parsed)}. Store large ids as strings.`
    )
  }
  for (const b of r.infinite) {
    warnings.push(
      `<code>${escapeHtml(b.path)}</code> is ${escapeHtml(b.raw.length > 40 ? `${b.raw.slice(0, 37)}...` : b.raw)}, which is too large for a JavaScript number: JSON.parse turns it into ${escapeHtml(b.parsed)}, and JSON.stringify writes it back as null. Store it as a string.`
    )
  }
  if (warnings.length) parts.push(`<p><strong>Warnings</strong></p><ul>${warnings.map((w) => `<li>${w}</li>`).join('')}</ul>`)
  const rows = r.rows
    .map((row) => {
      const value = row.value.length > 120 ? `${row.value.slice(0, 117)}...` : row.value
      return `<tr><td><code>${escapeHtml(row.path)}</code></td><td>${row.type}</td><td><code>${escapeHtml(value)}</code></td></tr>`
    })
    .join('')
  const more = r.totalValues > MAX_ROWS ? `<p>Showing the first ${MAX_ROWS} of ${r.totalValues.toLocaleString('en-US')} values.</p>` : ''
  parts.push(`<table><thead><tr><th>Path</th><th>Type</th><th>Value</th></tr></thead><tbody>${rows}</tbody></table>${more}`)
  return parts.join('')
}

function JsonParser() {
  const [nested, setNested] = useState(true)
  const [indent, setIndent] = useState('2')
  const report = useRef(null)

  return (
    <ConverterPage
      h1="JSON Parser Online"
      intro="Parse JSON and see exactly what you get: every value with its path and type, escaped or stringified JSON unwrapped, JSON inside strings parsed, and warnings for duplicate keys and numbers too large for JavaScript. Runs in your browser, nothing is uploaded."
      inputTitle="JSON Input"
      outputTitle="Parsed JSON"
      inputPlaceholder={'Paste JSON, a JSON string, or escaped JSON like {\\"a\\":1}...'}
      sample={SAMPLE}
      outputType="json"
      download={{ fileName: 'parsed.json', mimeType: 'application/json' }}
      previewTitle="Parse Report"
      preview={() => (report.current ? reportHtml(report.current) : '')}
      actions={[
        {
          label: 'Parse JSON',
          run: (text) => {
            const r = parseJsonDetailed(text, { nested, maxRows: MAX_ROWS })
            report.current = r
            const notes = [`Parsed successfully: ${plural(r.totalValues, 'value')}, ${plural(r.stats.depth, 'level')} deep.`]
            if (r.unwrapped) notes.push(`Unwrapped ${plural(r.unwrapped, 'layer')} of escaped / stringified JSON.`)
            if (r.nested) notes.push(`Parsed JSON inside ${plural(r.nested, 'string value')}.`)
            const warnings = r.duplicates.length + r.bigNumbers.length + r.infinite.length
            if (warnings) notes.push(`${plural(warnings, 'warning')}, see the Parse Report below.`)
            return { output: JSON.stringify(r.data, null, indent === 'min' ? 0 : Number(indent)), message: notes.join(' ') }
          },
        },
      ]}
      options={
        <>
          <label className="option" title="Turn string values that contain a JSON object or array into real JSON">
            <input type="checkbox" checked={nested} onChange={(event) => setNested(event.target.checked)} />
            Parse JSON inside strings
          </label>
          <label className="option">
            Indent
            <select value={indent} onChange={(event) => setIndent(event.target.value)}>
              <option value="2">2 spaces</option>
              <option value="4">4 spaces</option>
              <option value="min">Minified</option>
            </select>
          </label>
        </>
      }
    >
      <section className="seo-content">
        <QuickAnswer slug="json-parser" label="In short" />
        <h2>What Does a JSON Parser Do?</h2>
        <p>
          Parsing turns JSON text into data a program can use: objects, arrays, strings, numbers, booleans
          and null. In JavaScript that is <code>JSON.parse()</code>, in Python <code>json.loads()</code>. This
          online JSON parser does the same and then shows you the result in detail, so you can see what your
          code will really receive, including the problems a plain parse hides without any error.
        </p>

        <h2>How to Parse JSON Online</h2>
        <ol>
          <li>Paste your JSON, drop a .json file on the box, or load it from a link with URL.</li>
          <li>Click Parse JSON, or press Ctrl + Enter.</li>
          <li>Read the Parse Report: the counts, any warnings, and a table with the path, type and value of every item.</li>
          <li>Copy or download the parsed JSON, or send it to another tool with Open in.</li>
        </ol>

        <h2>What It Finds That JSON.parse Does Not Tell You</h2>
        <table>
          <thead>
            <tr><th>Problem</th><th>What JSON.parse does</th><th>What this parser shows</th></tr>
          </thead>
          <tbody>
            <tr><td>Duplicate keys, e.g. <code>&quot;status&quot;</code> twice</td><td>Keeps the last value, no error</td><td>A warning with the key and where it is</td></tr>
            <tr><td>Large integers like <code>1849302746519283746</code></td><td>Rounds them to <code>1849302746519283700</code></td><td>A warning with the original and the rounded number</td></tr>
            <tr><td>Numbers too big for a double, like <code>1e400</code></td><td>Turns them into <code>Infinity</code>, which <code>JSON.stringify</code> saves as <code>null</code></td><td>A warning with the path and the original number</td></tr>
            <tr><td>Stringified JSON: <code>&quot;{'{\\"a\\":1}'}&quot;</code></td><td>Returns a string, not an object</td><td>Unwraps it, even when it was stringified several times</td></tr>
            <tr><td>Escaped JSON from a log: <code>{'{\\"a\\":1}'}</code></td><td>Syntax error</td><td>Removes the escaping and parses it</td></tr>
            <tr><td>JSON stored in a string value</td><td>Leaves it as text</td><td>Parses it into real objects (option)</td></tr>
          </tbody>
        </table>

        <h2>Example</h2>
        <Code label="JSON">{`{
  "id": 1849302746519283746,
  "status": "pending",
  "metadata": "{\\"source\\":\\"mobile\\"}",
  "status": "paid"
}`}</Code>
        <Code label="Parsed JSON">{`{
  "id": 1849302746519283700,
  "status": "paid",
  "metadata": {
    "source": "mobile"
  }
}`}</Code>
        <p>
          The report warns that <code>status</code> appears twice in <code>$</code> (only <code>&quot;paid&quot;</code> is
          kept) and that <code>$.id</code> lost its last digits. The <code>metadata</code> string became a real
          object.
        </p>

        <h2>Reading the Paths</h2>
        <p>
          Paths start at <code>$</code>, the whole document. <code>$.customer.name</code> is the{' '}
          <code>name</code> key inside <code>customer</code>, <code>$.items[0]</code> is the first item of the{' '}
          <code>items</code> array, and keys with spaces or symbols use brackets, like{' '}
          <code>$[&quot;first name&quot;]</code>. The same paths work in the <a href="/json-path">JSONPath Tester</a>.
        </p>

        <h2>Parsing JSON in Code</h2>
        <ul>
          <li><strong>JavaScript:</strong> <code>const data = JSON.parse(text)</code>. Wrap it in <code>try...catch</code>, because invalid JSON throws a SyntaxError. See <a href="/javascript-json-parse">JSON.parse in JavaScript</a>.</li>
          <li><strong>Python:</strong> <code>data = json.loads(text)</code>, or <code>json.load(f)</code> for a file. See <a href="/json-in-python">JSON in Python</a>.</li>
          <li><strong>Large ids:</strong> ask the API to send them as strings, as many APIs do with an <code>id_str</code> field next to the number.</li>
        </ul>

        <h2>Tips</h2>
        <ul>
          <li><strong>Got an error?</strong> The message shows the line and column, and the line is marked red. To fix common mistakes automatically, use <a href="/json-repair">JSON Repair</a>.</li>
          <li><strong>Only want to check it?</strong> The <a href="/json-validator">JSON Validator</a> lists every error. To browse big files, use the <a href="/json-viewer">JSON Viewer</a>.</li>
          <li><strong>Need the opposite?</strong> To turn JSON into an escaped string, use <a href="/json-escape">JSON Escape</a>.</li>
        </ul>

        <FaqSection faqs={FAQS['json-parser']} />

        <RelatedTools
          links={[
            ['/json-validator', 'JSON Validator'],
            ['/json-viewer', 'JSON Viewer'],
            ['/json-escape', 'JSON Escape / Unescape'],
            ['/json-path', 'JSONPath Tester'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default JsonParser
