import { useState } from 'react'
import QuickAnswer from './QuickAnswer.jsx'
import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { parseJsonLenient } from './toolUtils.js'
import { jsonToTsv } from './tsvConvert.js'

const SAMPLE = JSON.stringify(
  [
    { id: 101, product: 'Desk Lamp', price: 24.99, stock: { warehouse: 'London', units: 140 }, tags: ['home', 'light'], note: 'Warm white, 3 levels' },
    { id: 102, product: 'Office Chair', price: 189, stock: { warehouse: 'Leeds', units: 12 }, tags: ['office'], note: 'Ships in 2 boxes.\nAssembly needed.' },
    { id: 103, product: 'USB-C Cable, 2 m', price: 9.5, stock: { warehouse: 'London', units: 860 }, tags: [], note: null },
  ],
  null,
  2
)

function JsonToTsv() {
  const [nested, setNested] = useState('flatten')
  const [special, setSpecial] = useState('escape')
  const [header, setHeader] = useState(true)

  return (
    <ConverterPage
      h1="JSON to TSV Converter"
      intro="Convert JSON to TSV (tab-separated values) that you can paste straight into Excel or Google Sheets, or load into a database. Nested objects become their own columns, and tabs or line breaks inside values never break a row. Runs in your browser, nothing is uploaded."
      inputTitle="JSON Input"
      outputTitle="TSV"
      inputPlaceholder="Paste a JSON array of objects..."
      sample={SAMPLE}
      outputType="plain"
      download={{ fileName: 'data.tsv', mimeType: 'text/tab-separated-values' }}
      actions={[
        {
          label: 'Convert to TSV',
          run: (text) => {
            const { data } = parseJsonLenient(text, 'JSON')
            const r = jsonToTsv(data, { nested, special, header })
            const notes = [`Converted ${r.rowCount.toLocaleString('en-US')} row${r.rowCount === 1 ? '' : 's'} and ${r.columns} column${r.columns === 1 ? '' : 's'} to TSV.`]
            if (r.changed) {
              notes.push(`${r.changed} value${r.changed === 1 ? '' : 's'} had tabs or line breaks, ${special === 'space' ? 'replaced with spaces' : 'written as \\t / \\n'}.`)
            }
            notes.push('Copy it and paste into Excel or Google Sheets: each value lands in its own cell.')
            return { output: r.tsv, message: notes.join(' ') }
          },
        },
      ]}
      options={
        <>
          <label className="option">
            Nested objects
            <select value={nested} onChange={(event) => setNested(event.target.value)}>
              <option value="flatten">Own columns (stock.units)</option>
              <option value="json">One column as JSON</option>
            </select>
          </label>
          <label className="option" title="TSV fields cannot hold a tab or a line break">
            Tabs and line breaks in values
            <select value={special} onChange={(event) => setSpecial(event.target.value)}>
              <option value="escape">Escape as \t and \n</option>
              <option value="space">Replace with a space</option>
            </select>
          </label>
          <label className="option">
            <input type="checkbox" checked={header} onChange={(event) => setHeader(event.target.checked)} />
            Header row
          </label>
        </>
      }
    >
      <section className="seo-content">
        <QuickAnswer slug="json-to-tsv" label="In short" />
        <h2>What Is TSV?</h2>
        <p>
          TSV (tab-separated values) is a plain text table: one row per line, with a tab character between
          the values. It is like CSV, but because tabs almost never appear in real data, values with commas,
          such as <code>USB-C Cable, 2 m</code> or an address, need no quotes. That makes TSV the format
          spreadsheets use on the clipboard, and a common choice for database imports, bioinformatics and
          data science tools.
        </p>

        <h2>How to Convert JSON to TSV</h2>
        <ol>
          <li>Paste a JSON array of objects, drop a .json file on the box, or load it from a link with URL.</li>
          <li>Choose how nested objects and special characters are handled.</li>
          <li>Click Convert to TSV, or press Ctrl + Enter.</li>
          <li>Click Copy and paste into Excel or Google Sheets, or download a .tsv file.</li>
        </ol>

        <h2>Example</h2>
        <Code label="JSON">{`[
  { "id": 101, "product": "Desk Lamp", "stock": { "warehouse": "London", "units": 140 } },
  { "id": 103, "product": "USB-C Cable, 2 m", "stock": { "warehouse": "London", "units": 860 } }
]`}</Code>
        <Code label="TSV (tabs shown as →)">{`id→product→stock.warehouse→stock.units
101→Desk Lamp→London→140
103→USB-C Cable, 2 m→London→860`}</Code>
        <p>
          Every key becomes a column, nested keys are joined with a dot, and the comma in{' '}
          <code>USB-C Cable, 2 m</code> needs no quotes. In the real output each → is a tab.
        </p>

        <h2>How JSON Becomes TSV</h2>
        <table>
          <thead>
            <tr><th>JSON</th><th>TSV</th></tr>
          </thead>
          <tbody>
            <tr><td>Array of objects</td><td>One row per object, one column per key (keys from all objects are combined)</td></tr>
            <tr><td>Nested object</td><td>Columns like <code>stock.units</code>, or one column with the object as JSON</td></tr>
            <tr><td>Array, e.g. <code>[&quot;home&quot;, &quot;light&quot;]</code></td><td>JSON text in one cell: <code>[&quot;home&quot;,&quot;light&quot;]</code></td></tr>
            <tr><td><code>null</code> or a missing key</td><td>An empty cell</td></tr>
            <tr><td>Tab or line break inside a value</td><td><code>\t</code> and <code>\n</code> (and <code>\</code> becomes <code>\\</code>), or a space</td></tr>
            <tr><td>Array of simple values, e.g. <code>[1, 2, 3]</code></td><td>A single <code>value</code> column</td></tr>
          </tbody>
        </table>

        <h2>TSV vs CSV: Which One Should You Use?</h2>
        <ul>
          <li><strong>Pasting into a spreadsheet:</strong> TSV. Excel and Google Sheets split pasted text on tabs, so every value lands in its own cell without an import wizard.</li>
          <li><strong>Data full of commas</strong> (addresses, sentences, prices like 1,299): TSV stays readable, with no quotes around every value.</li>
          <li><strong>Sharing a file with people</strong> who double-click to open it: CSV is more familiar. Use <a href="/json-to-csv">JSON to CSV</a>, or make a real spreadsheet with <a href="/json-to-excel">JSON to Excel</a>.</li>
          <li><strong>Loading into PostgreSQL or MySQL:</strong> TSV with escaped <code>\t</code> and <code>\n</code> matches the default text format of <code>COPY</code> and <code>LOAD DATA</code>.</li>
        </ul>

        <h2>Tips</h2>
        <ul>
          <li><strong>Why escape instead of quotes?</strong> The TSV standard (IANA <code>text/tab-separated-values</code>) does not allow tabs or line breaks inside a field, and has no quoting. Escaping keeps one record on one line.</li>
          <li><strong>Values in a different order?</strong> Columns follow the order in which keys first appear. Use the <a href="/json-sorter">JSON Sorter</a> first if you want them A to Z.</li>
          <li><strong>Very nested data?</strong> Flatten it first with <a href="/json-flatten">JSON Flatten</a> to see every column name.</li>
          <li><strong>Broken JSON?</strong> Trailing commas and single quotes are repaired automatically. For anything else, use <a href="/json-repair">JSON Repair</a>.</li>
        </ul>

        <FaqSection faqs={FAQS['json-to-tsv']} />

        <RelatedTools
          links={[
            ['/json-to-csv', 'JSON to CSV'],
            ['/json-to-excel', 'JSON to Excel'],
            ['/csv-to-json', 'CSV to JSON'],
            ['/json-flatten', 'JSON Flatten / Unflatten'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default JsonToTsv
