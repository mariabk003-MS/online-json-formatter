import { useState } from 'react'
import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { parseJsonLenient } from './toolUtils.js'
import { flattenJson, unflattenJson } from './flatten.js'
import QuickAnswer from './QuickAnswer.jsx'

const SAMPLE = JSON.stringify(
  {
    user: {
      name: 'Emily Clark',
      email: 'emily@example.com',
      address: { city: 'London', postcode: 'E1 6AN' },
    },
    roles: ['admin', 'editor'],
    settings: { theme: 'dark', notifications: { email: true, sms: false } },
  },
  null,
  2
)

function JsonFlatten() {
  const [separator, setSeparator] = useState('.')
  const [arrays, setArrays] = useState('dot')
  const [numbers, setNumbers] = useState(true)
  const sepName = separator === '.' ? 'dots' : `"${separator}"`

  return (
    <ConverterPage
      h1="JSON Flatten and Unflatten Online"
      intro="Flatten nested JSON into one level of keys like user.address.city, or unflatten dot-notation keys back into nested objects. Choose the separator and how arrays are written. Runs in your browser, so your data is never uploaded."
      inputTitle="JSON Input"
      outputTitle="JSON Result"
      inputPlaceholder="Paste nested JSON to flatten, or flat JSON with dotted keys to unflatten..."
      sample={SAMPLE}
      outputType="json"
      download={{ fileName: 'flattened.json', mimeType: 'application/json' }}
      actions={[
        {
          label: 'Flatten',
          run: (text) => {
            const { data } = parseJsonLenient(text, 'JSON')
            const { data: flat, keys, clashes } = flattenJson(data, { separator, arrays })
            const warn = clashes
              ? ` ${clashes} key${clashes === 1 ? '' : 's'} already contain${clashes === 1 ? 's' : ''} ${separator}, so unflattening cannot split ${clashes === 1 ? 'it' : 'them'} back exactly. Pick another separator to avoid that.`
              : ''
            return { output: JSON.stringify(flat, null, 2), message: `Flattened into ${keys} key${keys === 1 ? '' : 's'} joined with ${sepName}.${warn}` }
          },
        },
        {
          label: 'Unflatten',
          run: (text) => {
            const { data } = parseJsonLenient(text, 'JSON')
            const { data: nested, holes } = unflattenJson(data, { separator, numbers })
            const warn = holes ? ` ${holes} missing list item${holes === 1 ? ' was' : 's were'} filled with null.` : ''
            return { output: JSON.stringify(nested, null, 2), message: `Unflattened keys split at ${sepName} into nested JSON.${warn}` }
          },
        },
      ]}
      options={
        <>
          <label className="option">
            Separator
            <select value={separator} onChange={(event) => setSeparator(event.target.value)}>
              <option value=".">. (dot)</option>
              <option value="_">_ (underscore)</option>
              <option value="__">__ (double underscore)</option>
              <option value="/">/ (slash)</option>
              <option value=":">: (colon)</option>
            </select>
          </label>
          <label className="option">
            Arrays
            <select value={arrays} onChange={(event) => setArrays(event.target.value)}>
              <option value="dot">roles.0, roles.1</option>
              <option value="bracket">roles[0], roles[1]</option>
              <option value="keep">Keep arrays as they are</option>
            </select>
          </label>
          <label className="option" title="When unflattening: keys like items.0 become a list">
            <input type="checkbox" checked={numbers} onChange={(event) => setNumbers(event.target.checked)} />
            Numbers make arrays (unflatten)
          </label>
        </>
      }
    >
      <section className="seo-content">
        <QuickAnswer slug="json-flatten" label="In short" />
        <h2>What Does Flattening JSON Mean?</h2>
        <p>
          Flattening turns nested JSON into a single level: every value gets one key that spells out its path, such
          as <code>user.address.city</code>. Flat data fits places that have no nesting: CSV and spreadsheet columns,
          database fields, environment variables, translation files and analytics events. Unflattening does the
          reverse and rebuilds the nested structure from those keys.
        </p>

        <h2>How to Flatten or Unflatten JSON</h2>
        <ol>
          <li>Paste your JSON, drop a .json file on the box, or load it from a link with URL.</li>
          <li>Pick the separator and how arrays should be written.</li>
          <li>Click Flatten to get one level of keys, or Unflatten to rebuild nested JSON.</li>
          <li>Copy or download the result, or send it to another tool with Open in.</li>
        </ol>

        <h2>Example</h2>
        <Code label="Nested JSON">{`{
  "user": {
    "name": "Emily",
    "address": { "city": "London" }
  },
  "roles": ["admin", "editor"]
}`}</Code>
        <Code label="Flattened">{`{
  "user.name": "Emily",
  "user.address.city": "London",
  "roles.0": "admin",
  "roles.1": "editor"
}`}</Code>

        <h2>Options</h2>
        <table>
          <thead>
            <tr><th>Option</th><th>Choices</th><th>Typical use</th></tr>
          </thead>
          <tbody>
            <tr><td>Separator</td><td><code>.</code> <code>_</code> <code>__</code> <code>/</code> <code>:</code></td><td>Dots for most tools, <code>__</code> for environment variables (<code>DB__HOST</code>), <code>/</code> for path-like keys, <code>:</code> for .NET configuration</td></tr>
            <tr><td>Arrays</td><td><code>roles.0</code>, <code>roles[0]</code>, or kept as lists</td><td>Brackets match JavaScript and lodash paths; keeping lists flattens objects only</td></tr>
            <tr><td>Numbers make arrays</td><td>On or off (unflatten)</td><td>On: <code>items.0</code> becomes a list. Off: <code>&quot;0&quot;</code> stays an object key</td></tr>
          </tbody>
        </table>

        <h2>Things to Know</h2>
        <ul>
          <li><strong>Empty objects and lists</strong> are kept as <code>{'{}'}</code> and <code>[]</code>, so flattening and unflattening give back exactly the same JSON.</li>
          <li><strong>Keys that already contain the separator</strong>, like <code>&quot;file.name&quot;</code> with dot as separator, cannot be split back exactly. The tool counts them and suggests another separator.</li>
          <li><strong>Conflicting keys</strong> such as <code>&quot;a&quot;: 1</code> and <code>&quot;a.b&quot;: 2</code> cannot both exist in nested JSON; unflattening names the keys that clash.</li>
          <li><strong>Gaps in lists</strong>, for example only <code>items.2</code>, are filled with <code>null</code> so the result is valid JSON.</li>
        </ul>

        <h2>Tips</h2>
        <ul>
          <li>Going to a spreadsheet? <a href="/json-to-csv">JSON to CSV</a>, <a href="/json-to-tsv">JSON to TSV</a> and <a href="/json-to-excel">JSON to Excel</a> flatten nested objects into columns for you.</li>
          <li>Need to find values instead of flattening everything? Try the <a href="/json-path">JSONPath Tester</a>.</li>
          <li>Want the keys in order after flattening? Run the result through the <a href="/json-sorter">JSON Sorter</a>.</li>
        </ul>

        <FaqSection faqs={FAQS['json-flatten']} />

        <RelatedTools
          links={[
            ['/json-to-csv', 'JSON to CSV'],
            ['/json-path', 'JSONPath Tester'],
            ['/json-sorter', 'JSON Sorter'],
            ['/json-viewer', 'JSON Viewer'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default JsonFlatten
