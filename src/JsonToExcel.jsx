import { useState } from 'react'
import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { parseJsonLenientExact } from './toolUtils.js'
import { markerText, restoreBigNumbers } from './exactNumbers.js'
import { makeXlsx } from './xlsx.js'
import QuickAnswer from './QuickAnswer.jsx'

// Excel keeps only 15 significant digits, so a longer integer (an ID like 1849302746519283746)
// is written as text: every digit stays, instead of becoming 1.8493E+18 with zeros at the end.
const longNumbers = { count: 0 }
function cellValue(value) {
  const exact = markerText(value)
  if (exact !== undefined || (typeof value === 'number' && Number.isInteger(value) && Math.abs(value) >= 1e15)) {
    longNumbers.count++
    return exact ?? String(value)
  }
  return value
}

// { user: { name: 'Emily' } } → { 'user.name': 'Emily' }; arrays stay as JSON text.
function flatten(object, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(object)) {
    const name = prefix ? `${prefix}.${key}` : key
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) flatten(value, name, out)
    else out[name] = Array.isArray(value) ? restoreBigNumbers(JSON.stringify(value)) : cellValue(value)
  }
  return out
}

// Finds the list of rows: an array, or the first array inside an object.
function findRows(data) {
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object') {
    const inner = Object.values(data).find((value) => Array.isArray(value) && value.length)
    return inner || [data]
  }
  throw new Error('Please enter a JSON array of objects, or an object.')
}

function toTable(data) {
  const rows = findRows(data).map((row) =>
    row !== null && typeof row === 'object' && !Array.isArray(row) ? flatten(row) : { value: cellValue(row) }
  )
  if (rows.length === 0) throw new Error('The JSON array is empty, so there is nothing to put in Excel.')
  const headers = []
  for (const row of rows) for (const key of Object.keys(row)) if (!headers.includes(key)) headers.push(key)
  return { headers, rows }
}

// A short text preview of the sheet for the result box.
function preview({ headers, rows }) {
  const lines = [headers.join('\t'), ...rows.slice(0, 50).map((row) => headers.map((h) => row[h] ?? '').join('\t'))]
  if (rows.length > 50) lines.push(`… and ${rows.length - 50} more rows (all of them are in the Excel file)`)
  return lines.join('\n')
}

const SAMPLE = JSON.stringify(
  [
    { id: 1, name: 'Emily Clark', city: 'London', orders: 12, total: 1499.5, active: true, contact: { email: 'emily@example.com' } },
    { id: 2, name: 'James Smith', city: 'Manchester', orders: 3, total: 249.99, active: false, contact: { email: 'james@example.com' } },
    { id: 3, name: 'Olivia Brown', city: 'Bristol', orders: 7, total: 820, active: true, contact: { email: 'olivia@example.com' } },
  ],
  null,
  2
)

function JsonToExcel() {
  const [fileName, setFileName] = useState('data')

  return (
    <ConverterPage
      autoRun={false}
      h1="JSON to Excel Converter – Download .xlsx"
      intro="Turn JSON into a real Excel spreadsheet (.xlsx) with a bold header row, frozen headers and proper numbers. No upload, no sign-up."
      inputTitle="JSON Input"
      outputTitle="Sheet Preview"
      inputPlaceholder="Paste a JSON array of objects, or drop a .json file..."
      sample={SAMPLE}
      outputType="plain"
      download={{ fileName: `${fileName || 'data'}-preview.tsv`, mimeType: 'text/tab-separated-values' }}
      actions={[
        {
          label: 'Download Excel',
          run: (text) => {
            const { data, report } = parseJsonLenientExact(text, 'JSON')
            longNumbers.count = 0
            const table = toTable(data)
            const longNote = longNumbers.count
              ? ` ${longNumbers.count} long number${longNumbers.count === 1 ? ' was' : 's were'} saved as text so Excel keeps every digit.`
              : ''
            const name = (fileName || 'data').replace(/[\\/:*?"<>|]+/g, '-')
            return {
              output: preview(table),
              download: { blob: makeXlsx(table.headers, table.rows, name), fileName: `${name}.xlsx` },
              message: `Excel file "${name}.xlsx" created with ${table.rows.length} rows and ${table.headers.length} columns.${report ? ' Small JSON mistakes were fixed first.' : ''}${longNote}`,
            }
          },
        },
      ]}
      options={
        <label className="option">
          File name
          <input type="text" value={fileName} onChange={(event) => setFileName(event.target.value)} />
        </label>
      }
    >
      <section className="seo-content">
        <QuickAnswer slug="json-to-excel" label="In short" />
        <h2>What Is a JSON to Excel Converter?</h2>
        <p>
          A JSON to Excel converter turns JSON data, like an API response or an
          export from an app, into a spreadsheet you can open in Microsoft
          Excel, Google Sheets, Numbers or LibreOffice. Every object becomes a
          row and every key becomes a column.
        </p>

        <h2>How to Convert JSON to Excel</h2>
        <ol>
          <li>Paste your JSON array, click Upload, or drop a .json file on the box.</li>
          <li>Type a file name if you want.</li>
          <li>Click Download Excel, or press Ctrl + Enter. The .xlsx file downloads straight away.</li>
          <li>Open it in Excel or upload it to Google Sheets.</li>
        </ol>

        <h2>Features</h2>
        <ul>
          <li>Creates a real .xlsx file, not a CSV, with a bold and frozen header row.</li>
          <li>Numbers and true/false are stored as real values, so you can sum and filter them.</li>
          <li>Nested objects become columns like contact.email.</li>
          <li>Finds the list automatically, even if it is inside an object like {'{"users": [...]}'}.</li>
          <li>Runs in your browser. Your data is never uploaded.</li>
        </ul>

        <h2>How Your JSON Becomes a Sheet</h2>
        <Code label="JSON">{`[
  { "id": 1, "name": "Emily Clark", "contact": { "email": "emily@example.com" }, "orders": 12 },
  { "id": 2, "name": "James Smith", "contact": { "email": "james@example.com" }, "orders": 3 }
]`}</Code>
        <Code label="Excel sheet">{`id | name        | contact.email     | orders
1  | Emily Clark | emily@example.com | 12
2  | James Smith | james@example.com | 3`}</Code>
        <p>
          Each object is one row, each key is one column, and the nested
          <code> contact</code> object becomes the <code>contact.email</code> column.
          The <code>orders</code> column holds real numbers, so Excel formulas like
          <code> =SUM(D2:D3)</code> work straight away.
        </p>

        <h2>Common Problems When Putting JSON Data in Excel</h2>
        <table>
          <thead>
            <tr><th>Problem</th><th>Why it happens</th><th>What this tool does</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>An ID like <code>1849302746519283746</code> shows as <code>1.8493E+18</code>, and the last digits turn into zeros</td>
              <td>Excel stores numbers with only 15 significant digits</td>
              <td>Integers longer than 15 digits are saved as text, so every digit stays</td>
            </tr>
            <tr>
              <td>Leading zeros disappear, so ZIP code <code>&quot;02134&quot;</code> becomes <code>2134</code></td>
              <td>Excel turns number-like text from a CSV into numbers</td>
              <td>Strings in your JSON stay text cells</td>
            </tr>
            <tr>
              <td>Letters like é, ü or 日本 look broken</td>
              <td>A UTF-8 CSV opened without the right import settings</td>
              <td>.xlsx stores text as Unicode, so it always shows correctly</td>
            </tr>
            <tr>
              <td>Opening the .json file in Excel shows one long column</td>
              <td>Excel does not read JSON directly without Power Query</td>
              <td>Turns each object into a row and each key into a column</td>
            </tr>
          </tbody>
        </table>
        <p>
          <strong>Dates</strong> such as <code>&quot;2026-11-01T10:00:00Z&quot;</code> arrive as text, because JSON
          has no date type. To get a real Excel date from a cell in column A, use a formula that works in every
          language setting: <code>=DATE(LEFT(A2,4), MID(A2,6,2), MID(A2,9,2))</code>, then format the column as a
          date. To import JSON inside Excel itself with Power Query, follow the{' '}
          <a href="/convert-json-to-excel">JSON to Excel guide</a>.
        </p>

        <h2>Excel or CSV?</h2>
        <ul>
          <li><strong>Choose Excel (.xlsx)</strong> when people will open the file: numbers stay numbers, the header is bold and frozen, and letters like é and ü always show correctly.</li>
          <li><strong>Choose CSV</strong> when another program or database will import the file, or when you need a plain text format. Use <a href="/json-to-csv">JSON to CSV</a>.</li>
          <li><strong>Need a table for a web page or a README?</strong> Use <a href="/json-to-html-table">JSON to HTML Table</a> or <a href="/json-to-markdown-table">JSON to Markdown Table</a>.</li>
        </ul>

        <h2>Tips</h2>
        <ul>
          <li>Excel holds up to 1,048,576 rows and 16,384 columns per sheet. For bigger data, split the file or use a database.</li>
          <li>Arrays inside a record, like a list of tags, are kept as JSON text in one cell.</li>
          <li>To open the file in Google Sheets, go to File → Import and upload the .xlsx file.</li>
          <li>Doing this in code? See <a href="/json-to-csv-python">JSON to CSV in Python</a> or the <a href="/convert-json-to-excel">JSON to Excel guide</a>.</li>
          <li>Have an Excel file and need JSON? Use <a href="/excel-to-json">Excel to JSON</a>.</li>
          <li>Only need to paste the rows into an open sheet? <a href="/json-to-tsv">JSON to TSV</a> gives text that drops into cells with Ctrl + V.</li>
        </ul>

        <FaqSection faqs={FAQS['json-to-excel']} />

        <RelatedTools
          links={[
            ['/excel-to-json', 'Excel to JSON'],
            ['/json-to-csv', 'JSON to CSV'],
            ['/csv-to-json', 'CSV to JSON'],
            ['/convert-json-to-excel', 'JSON to Excel guide'],
            ['/', 'JSON Formatter'],
            ['/json-to-csv-python', 'JSON to CSV in Python'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default JsonToExcel
