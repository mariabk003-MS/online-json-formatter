import { useState } from 'react'
import QuickAnswer from './QuickAnswer.jsx'
import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { toonToJson } from './toonConvert.js'

const SAMPLE = `store: Northwind Books
currency: USD
products[3]{id,title,author,price,inStock}:
  101,Clean Code,Robert C. Martin,32.5,true
  102,The Pragmatic Programmer,Andrew Hunt,41.99,true
  103,Refactoring,Martin Fowler,47,false
tags[2]: books,programming`

function ToonToJson() {
  const [indent, setIndent] = useState('2')
  const [strict, setStrict] = useState(true)

  return (
    <ConverterPage
      h1="TOON to JSON Converter"
      intro="Convert TOON (Token-Oriented Object Notation) back into standard JSON, for example the output of an LLM or a TOON file from a prompt. Checks array lengths and marks the exact line of any error. Runs in your browser, so your data is never uploaded."
      inputTitle="TOON Input"
      outputTitle="JSON Result"
      inputIsJson={false}
      inputPlaceholder="Paste your TOON here, or drop a .toon file..."
      inputAccept=".toon,.txt,text/plain"
      sample={SAMPLE}
      outputType="json"
      download={{ fileName: 'converted.json', mimeType: 'application/json' }}
      actions={[
        {
          label: 'Convert to JSON',
          run: (text) => ({
            output: toonToJson(text, { strict, indent: indent === 'min' ? 0 : Number(indent) }),
            message: 'Converted to JSON successfully!',
          }),
        },
      ]}
      options={
        <>
          <label className="option">
            JSON indent
            <select value={indent} onChange={(event) => setIndent(event.target.value)}>
              <option value="2">2 spaces</option>
              <option value="4">4 spaces</option>
              <option value="min">Minified</option>
            </select>
          </label>
          <label className="option" title="Report an error when a list has more or fewer items than its [N] says">
            <input type="checkbox" checked={strict} onChange={(event) => setStrict(event.target.checked)} />
            Strict length check
          </label>
        </>
      }
    >
      <section className="seo-content">
        <QuickAnswer slug="toon-to-json" label="In short" />
        <h2>What Does This Converter Do?</h2>
        <p>
          It reads TOON, the compact Token-Oriented Object Notation used to send data to large language
          models with fewer tokens, and writes the same data as normal JSON. Use it to check what a TOON
          block really contains, to turn an LLM&apos;s TOON answer into JSON your code can read, or to
          confirm that a <a href="/json-to-toon">JSON to TOON</a> conversion kept every value.
        </p>

        <h2>How to Convert TOON to JSON</h2>
        <ol>
          <li>Paste your TOON, drop a .toon or .txt file on the box, or load it from a link with URL.</li>
          <li>Pick the JSON indentation, or Minified.</li>
          <li>Click Convert to JSON, or press Ctrl + Enter.</li>
          <li>Copy the result, download it, or send it to another tool with Open in.</li>
        </ol>

        <h2>Example</h2>
        <Code label="TOON">{`users[2]{id,name}:
  1,Emily
  2,James`}</Code>
        <Code label="JSON">{`{
  "users": [
    {
      "id": 1,
      "name": "Emily"
    },
    {
      "id": 2,
      "name": "James"
    }
  ]
}`}</Code>

        <h2>How to Read TOON</h2>
        <table>
          <thead>
            <tr><th>TOON</th><th>JSON</th></tr>
          </thead>
          <tbody>
            <tr><td><code>name: Emily</code></td><td><code>&quot;name&quot;: &quot;Emily&quot;</code></td></tr>
            <tr><td>Indented lines under <code>customer:</code></td><td>A nested object</td></tr>
            <tr><td><code>tags[2]: gift,express</code></td><td><code>&quot;tags&quot;: [&quot;gift&quot;, &quot;express&quot;]</code></td></tr>
            <tr><td><code>items[2]{'{sku,qty}'}:</code> and one row per line</td><td>An array of objects with those keys</td></tr>
            <tr><td>Lines starting with <code>- </code></td><td>Items of a list that is not a table</td></tr>
            <tr><td><code>&quot;007&quot;</code>, <code>&quot;true&quot;</code></td><td>Strings (quotes keep them from becoming numbers or booleans)</td></tr>
            <tr><td><code>42</code>, <code>true</code>, <code>null</code></td><td>Number, boolean, null</td></tr>
          </tbody>
        </table>
        <p>
          The delimiter (comma, tab or pipe) is read from each array header, so all three kinds of TOON
          work without any setting.
        </p>

        <h2>Common TOON Errors</h2>
        <ul>
          <li><strong>Wrong number of rows</strong>: the header says <code>[3]</code> but only 2 rows follow, e.g. &quot;Expected 3 tabular rows, but got 2&quot;. This often happens when an LLM shortens a list. Fix the count, or turn off Strict length check to accept it.</li>
          <li><strong>Uneven indentation</strong>: nested lines must use 2 spaces per level, e.g. &quot;Indentation must be exact multiple of 2&quot;.</li>
          <li><strong>A row with too many or too few values</strong>, usually because a value contains the delimiter and has no quotes.</li>
        </ul>
        <p>The error message shows the line number, and that line is marked red so you can fix it quickly.</p>

        <h2>Tips</h2>
        <ul>
          <li>Asking an LLM to answer in TOON? Give it a short example of the format first, then convert its answer here.</li>
          <li>Need to check the JSON afterwards? Send it to the <a href="/json-validator">JSON Validator</a> or <a href="/json-viewer">JSON Viewer</a> with Open in.</li>
          <li>TOON looks a little like YAML. For real YAML files, use <a href="/yaml-to-json">YAML to JSON</a>.</li>
        </ul>

        <FaqSection faqs={FAQS['toon-to-json']} />

        <RelatedTools
          links={[
            ['/json-to-toon', 'JSON to TOON'],
            ['/yaml-to-json', 'YAML to JSON'],
            ['/json-viewer', 'JSON Viewer'],
            ['/', 'JSON Formatter'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default ToonToJson
