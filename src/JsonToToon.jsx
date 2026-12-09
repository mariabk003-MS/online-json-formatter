import { useState } from 'react'
import QuickAnswer from './QuickAnswer.jsx'
import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { parseJsonLenient } from './toolUtils.js'
import { jsonToToon, describeSavings } from './toonConvert.js'

const SAMPLE = JSON.stringify(
  {
    store: 'Northwind Books',
    currency: 'USD',
    products: [
      { id: 101, title: 'Clean Code', author: 'Robert C. Martin', price: 32.5, inStock: true },
      { id: 102, title: 'The Pragmatic Programmer', author: 'Andrew Hunt', price: 41.99, inStock: true },
      { id: 103, title: 'Refactoring', author: 'Martin Fowler', price: 47, inStock: false },
      { id: 104, title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', price: 45.25, inStock: true },
      { id: 105, title: 'Eloquent JavaScript', author: 'Marijn Haverbeke', price: 29.95, inStock: true },
    ],
  },
  null,
  2
)

const DELIMITERS = { comma: ',', tab: '\t', pipe: '|' }

function JsonToToon() {
  const [delimiter, setDelimiter] = useState('comma')

  return (
    <ConverterPage
      h1="JSON to TOON Converter"
      intro="Convert JSON to TOON (Token-Oriented Object Notation), a compact format that sends the same data to ChatGPT, Claude or Gemini with fewer tokens. See how many characters and tokens you save. Runs in your browser, so your data is never uploaded."
      inputTitle="JSON Input"
      outputTitle="TOON"
      inputPlaceholder="Paste your JSON..."
      sample={SAMPLE}
      outputType="plain"
      download={{ fileName: 'data.toon', mimeType: 'text/plain' }}
      actions={[
        {
          label: 'Convert to TOON',
          run: (text) => {
            const { data } = parseJsonLenient(text, 'JSON')
            const { toon, stats } = jsonToToon(data, { delimiter: DELIMITERS[delimiter] })
            return { output: toon, message: `Converted to TOON successfully! ${describeSavings(stats)}` }
          },
        },
      ]}
      options={
        <label className="option">
          Delimiter
          <select value={delimiter} onChange={(event) => setDelimiter(event.target.value)}>
            <option value="comma">Comma ( , )</option>
            <option value="tab">Tab</option>
            <option value="pipe">Pipe ( | )</option>
          </select>
        </label>
      }
    >
      <section className="seo-content">
        <QuickAnswer slug="json-to-toon" label="In short" />
        <h2>What Is TOON?</h2>
        <p>
          TOON (Token-Oriented Object Notation) is an open, human-readable format for the same data that
          JSON holds: objects, arrays, strings, numbers, booleans and null. It was made for prompts to large
          language models (LLMs). LLM APIs charge per token and have a limited context window, and JSON
          spends many tokens on repeated keys, quotes and braces. TOON writes the keys of a list of objects
          only once, like a table header, and leaves out most quotes and brackets.
        </p>
        <p>
          The result is usually much smaller for lists of similar records, such as products, users, orders
          or log rows, and the data stays exactly the same: converting it back with{' '}
          <a href="/toon-to-json">TOON to JSON</a> gives equal JSON.
        </p>

        <h2>How to Convert JSON to TOON</h2>
        <ol>
          <li>Paste your JSON, drop a .json file on the box, or load it from a link with URL.</li>
          <li>Pick a delimiter: comma (the default), tab or pipe.</li>
          <li>Click Convert to TOON, or press Ctrl + Enter.</li>
          <li>Read how much smaller the TOON is, then copy it into your prompt or download it.</li>
        </ol>

        <h2>Example</h2>
        <Code label="JSON">{`{
  "users": [
    { "id": 1, "name": "Emily Clark", "role": "admin", "active": true },
    { "id": 2, "name": "James Smith", "role": "editor", "active": false },
    { "id": 3, "name": "Olivia Brown", "role": "viewer", "active": true }
  ]
}`}</Code>
        <Code label="TOON (115 characters)">{`users[3]{id,name,role,active}:
  1,Emily Clark,admin,true
  2,James Smith,editor,false
  3,Olivia Brown,viewer,true`}</Code>
        <p>
          <code>users[3]</code> says the list has 3 items, and <code>{'{id,name,role,active}'}</code> names the
          fields once. Each line below is one record. Here TOON is 115 characters, 65% smaller than the same
          JSON formatted with 2 spaces (326 characters) and 40% smaller than minified JSON (192 characters).
        </p>

        <h2>How JSON Becomes TOON</h2>
        <table>
          <thead>
            <tr><th>JSON</th><th>TOON</th></tr>
          </thead>
          <tbody>
            <tr><td>Object</td><td>Indented <code>key: value</code> lines, like YAML</td></tr>
            <tr><td>Array of objects with the same keys</td><td>A table: <code>items[2]{'{sku,qty,price}'}:</code> and one row per item</td></tr>
            <tr><td>Array of simple values</td><td>One line: <code>tags[2]: gift,express</code></td></tr>
            <tr><td>Array of mixed items, or objects with different keys</td><td>A list with <code>- </code> in front of each item</td></tr>
            <tr><td>Strings</td><td>Without quotes when that is safe; quoted when they contain the delimiter or a colon, are empty, or look like a number or <code>true</code> (e.g. <code>&quot;007&quot;</code>)</td></tr>
            <tr><td>Numbers, <code>true</code>, <code>false</code>, <code>null</code></td><td>The same values</td></tr>
          </tbody>
        </table>

        <h2>A Nested Example</h2>
        <Code label="TOON">{`order:
  id: A-100
  customer:
    name: Emily
    city: London
  tags[2]: gift,express
  items[2]{sku,qty,price}:
    K-1,2,49.99
    M-7,1,19.5`}</Code>

        <h2>When Should You Use TOON?</h2>
        <ul>
          <li><strong>Good fit:</strong> sending tables of records to an LLM, such as search results, product lists, rows from a database or analytics data. The more rows with the same keys, the bigger the saving.</li>
          <li><strong>Smaller gain:</strong> deeply nested data where every object has different keys. TOON still works, but it can be close to minified JSON in size.</li>
          <li><strong>Keep JSON for:</strong> APIs, config files and anything another program reads. TOON is meant for LLM input, not as a replacement for JSON everywhere.</li>
        </ul>

        <h2>Tips</h2>
        <ul>
          <li><strong>Delimiter:</strong> if your values contain many commas (addresses, sentences), choose tab or pipe so fewer values need quotes.</li>
          <li><strong>Token counts</strong> shown here are an estimate (about 4 characters per token). The real number depends on the model&apos;s tokenizer.</li>
          <li><strong>In code:</strong> the official JavaScript library is <code>npm install @toon-format/toon</code>, then <code>encode(data)</code> and <code>decode(text)</code>.</li>
          <li><strong>Broken JSON?</strong> Trailing commas and single quotes are repaired automatically. For anything else, use <a href="/json-repair">JSON Repair</a>.</li>
          <li>Want a table for people instead of a model? Try <a href="/json-to-markdown-table">JSON to Markdown Table</a> or <a href="/json-to-csv">JSON to CSV</a>.</li>
        </ul>

        <FaqSection faqs={FAQS['json-to-toon']} />

        <RelatedTools
          links={[
            ['/toon-to-json', 'TOON to JSON'],
            ['/json-minifier', 'JSON Minifier'],
            ['/json-to-yaml', 'JSON to YAML'],
            ['/json-size-calculator', 'JSON Size Calculator'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default JsonToToon
