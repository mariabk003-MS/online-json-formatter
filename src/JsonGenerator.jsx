import { useState } from 'react'
import QuickAnswer from './QuickAnswer.jsx'
import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { parseJsonLenient } from './toolUtils.js'
import { generateJson } from './jsonGenerator.js'

const SAMPLE = `{
  "id": "{{index}}",
  "uuid": "{{uuid}}",
  "name": "{{fullName}}",
  "email": "{{email}}",
  "age": "{{int(18, 65)}}",
  "role": "{{pick(admin, editor, viewer)}}",
  "active": "{{bool}}",
  "balance": "{{float(0, 5000, 2)}}",
  "joined": "{{date(2023-01-01, 2026-12-31)}}",
  "address": {
    "street": "{{street}}",
    "city": "{{city}}",
    "country": "{{country}}"
  },
  "tags": ["{{repeat(2)}}", "{{word}}"]
}`

const PLACEHOLDER_ROWS = [
  ['{{index}}', 'Record number: 1, 2, 3 ... (inside a repeat, the item number)', '1'],
  ['{{uuid}}', 'Random UUID version 4', '"0f8b8673-8b42-4835-884f-3e32248c1e89"'],
  ['{{objectId}}', '24-character hex id, like a MongoDB ObjectId', '"d9ff8d085b8cf8d6ab84300f"'],
  ['{{int(min, max)}}', 'Whole number, min and max included (default 0 to 100)', '42'],
  ['{{float(min, max, digits)}}', 'Decimal number (default 0 to 1, 2 digits)', '164.6'],
  ['{{bool}}', 'true or false', 'true'],
  ['{{pick(a, b, c)}}', 'One of the choices; numbers and true/false keep their type', '"editor"'],
  ['{{firstName}} {{lastName}} {{fullName}}', 'Made-up names', '"Grace Turner"'],
  ['{{username}} {{email}}', 'Built from the same name as the rest of the object', '"grace.turner62@test.example"'],
  ['{{phone}}', 'Phone number in a fictional 555 range', '"+1-352-555-6322"'],
  ['{{company}}', 'Made-up company name', '"Silver Labs"'],
  ['{{street}} {{city}} {{country}} {{zip}}', 'Address parts', '"369 Hill Street"'],
  ['{{latitude}} {{longitude}}', 'Coordinates with 6 decimals', '70.391684'],
  ['{{date(start, end)}}', 'Date as YYYY-MM-DD (default 2020 to 2026)', '"2024-01-23"'],
  ['{{datetime(start, end)}}', 'Date and time in ISO 8601, UTC', '"2020-08-13T04:47:20Z"'],
  ['{{word}} {{lorem(count)}}', 'One word, or a sentence of count words', '"Stone green quick yellow engine."'],
  ['{{url}} {{ip}}', 'Link on an example domain, IPv4 address', '"185.167.235.29"'],
  ['{{color}} {{hexColor}}', 'Color name, or a hex code', '"#87a96e"'],
]

function JsonGenerator() {
  const [count, setCount] = useState('10')

  return (
    <ConverterPage
      h1="JSON Generator"
      intro="Generate fake JSON data for testing, mock APIs and demos. Write a template with placeholders like {{fullName}}, {{email}} or {{int(1, 100)}}, choose how many records you need, and get realistic random JSON in one click. Runs in your browser, nothing is uploaded."
      inputTitle="JSON Template"
      outputTitle="Generated JSON"
      inputPlaceholder="Paste a JSON template, or click Sample..."
      sample={SAMPLE}
      outputType="json"
      autoRun={false}
      download={{ fileName: 'mock-data.json', mimeType: 'application/json' }}
      actions={[
        {
          label: 'Generate JSON',
          run: (text) => {
            const { data } = parseJsonLenient(text, 'template')
            const records = Math.max(0, Math.floor(Number(count) || 0))
            const result = generateJson(data, { count: records })
            const isList = data && typeof data === 'object' && !Array.isArray(data) && records > 0
            const what = isList
              ? `Generated ${records.toLocaleString('en-US')} record${records === 1 ? '' : 's'}.`
              : 'Generated JSON from your template.'
            return {
              output: JSON.stringify(result, null, 2),
              message: `${what} Click Generate JSON again for new random values.`,
            }
          },
        },
      ]}
      options={
        <label className="option" title="How many objects to create when the template is one object">
          Records
          <input
            type="number"
            min="1"
            max="10000"
            value={count}
            onChange={(event) => setCount(event.target.value)}
            aria-label="Number of records"
            style={{ width: '6em' }}
          />
        </label>
      }
    >
      <section className="seo-content">
        <QuickAnswer slug="json-generator" label="In short" />
        <h2>What Is a JSON Generator?</h2>
        <p>
          A JSON generator creates sample data so you do not have to type it by hand. Developers use it to
          fill a mock API, test a table or chart with many rows, seed a database, write unit tests, or show a
          design with realistic content. This one works from a template: you write the shape of one record in
          normal JSON, put placeholders where random values should go, and the tool creates as many records
          as you need. Some people call this a JSON maker or a mock data generator.
        </p>
        <p>
          Want to make a JSON file by hand instead of random data? Build it in the{' '}
          <a href="/json-editor">JSON Editor</a>, which keeps it valid as you type, or follow{' '}
          <a href="/how-to-create-json-file">How to Create a JSON File</a>.
        </p>

        <h2>How to Generate JSON Data</h2>
        <ol>
          <li>Click Sample to load an example template, or write your own.</li>
          <li>Put placeholders in strings, like <code>&quot;{'{{email}}'}&quot;</code> or <code>&quot;{'{{int(1, 100)}}'}&quot;</code>.</li>
          <li>Enter the number of records (up to 10,000) and click Generate JSON, or press Ctrl + Enter.</li>
          <li>Copy the result, download it as a .json file, or open it in another tool.</li>
        </ol>

        <h2>Example</h2>
        <Code label="Template">{`{
  "id": "{{index}}",
  "name": "{{fullName}}",
  "email": "{{email}}",
  "age": "{{int(18, 65)}}",
  "role": "{{pick(admin, editor, viewer)}}"
}`}</Code>
        <Code label="Generated JSON (2 records)">{`[
  {
    "id": 1,
    "name": "Grace Turner",
    "email": "grace.turner62@test.example",
    "age": 57,
    "role": "editor"
  },
  {
    "id": 2,
    "name": "Ava Taylor",
    "email": "ava.taylor43@example.net",
    "age": 26,
    "role": "admin"
  }
]`}</Code>
        <p>
          A string that holds only one placeholder takes its type, so <code>&quot;{'{{int(18, 65)}}'}&quot;</code> becomes
          the number <code>57</code>, not the text <code>&quot;57&quot;</code>. Placeholders inside longer text are
          joined in: <code>&quot;User #{'{{index}}'} from {'{{city}}'}&quot;</code> gives <code>&quot;User #1 from Dublin&quot;</code>.
          Values without placeholders, like <code>42</code> or <code>null</code>, stay as they are.
        </p>

        <h2>Placeholders</h2>
        <table>
          <thead>
            <tr><th>Placeholder</th><th>Gives</th><th>Example value</th></tr>
          </thead>
          <tbody>
            {PLACEHOLDER_ROWS.map(([name, text, example]) => (
              <tr key={name}><td><code>{name}</code></td><td>{text}</td><td><code>{example}</code></td></tr>
            ))}
          </tbody>
        </table>

        <h2>Lists and Nested Data</h2>
        <p>
          Nested objects work as you would expect. For a list of random length, put <code>&quot;{'{{repeat(n)}}'}&quot;</code> or{' '}
          <code>&quot;{'{{repeat(min, max)}}'}&quot;</code> as the first item of an array, followed by the item to repeat:
        </p>
        <Code label="Template">{`{
  "customer": "{{fullName}}",
  "orders": [
    "{{repeat(1, 3)}}",
    { "line": "{{index}}", "total": "{{float(5, 500)}}" }
  ]
}`}</Code>
        <p>
          If the template itself is an array or a single value, it is filled once and the Records number is
          not used. That way you can build any shape, for example <code>[&quot;{'{{repeat(50)}}'}&quot;, &quot;{'{{email}}'}&quot;]</code> for
          a plain list of 50 email addresses.
        </p>

        <h2>Tips</h2>
        <ul>
          <li><strong>Safe fake data:</strong> names, emails, phone numbers and companies are made up. Emails use example domains and phone numbers use the fictional 555 range, so test data never reaches a real person.</li>
          <li><strong>Need the types?</strong> Send the result to <a href="/json-to-typescript">JSON to TypeScript</a> or <a href="/json-schema-generator">JSON Schema Generator</a> with Open in.</li>
          <li><strong>Need a spreadsheet?</strong> Convert the records with <a href="/json-to-csv">JSON to CSV</a> or <a href="/json-to-excel">JSON to Excel</a>.</li>
          <li><strong>Want real-world data instead?</strong> Browse the free <a href="/datasets">JSON datasets</a>.</li>
        </ul>

        <FaqSection faqs={FAQS['json-generator']} />

        <RelatedTools
          links={[
            ['/json-schema-generator', 'JSON Schema Generator'],
            ['/json-to-typescript', 'JSON to TypeScript'],
            ['/json-to-csv', 'JSON to CSV'],
            ['/', 'JSON Formatter'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default JsonGenerator
