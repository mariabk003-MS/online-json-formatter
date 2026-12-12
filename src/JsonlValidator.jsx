import QuickAnswer from './QuickAnswer.jsx'
import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { validateJsonl, jsonlToArray, arrayToJsonl } from './jsonlTools.js'

// Line 4 has a trailing comma inside the object, so the sample shows how an error is reported.
const SAMPLE = [
  '{"id": 1, "event": "login", "user": "emily", "ok": true}',
  '{"id": 2, "event": "search", "user": "james", "query": "json lines"}',
  '{"id": 3, "event": "logout", "user": "emily", "ok": true}',
  '{"id": 4, "event": "login", "user": "olivia", "ok": false,}',
  '{"id": 5, "event": "login", "user": "olivia", "ok": true}',
].join('\n')

function JsonlValidator() {
  return (
    <ConverterPage
      h1="JSONL Validator and Converter"
      intro="Check a JSON Lines (JSONL / NDJSON) file line by line. Every broken line is listed with its line number, column and reason, so one bad record never hides the rest. Convert JSONL to a JSON array and back. Runs in your browser, nothing is uploaded."
      inputTitle="JSONL Input"
      outputTitle="Result"
      inputIsJson={false}
      inputPlaceholder={'Paste JSON Lines, one JSON value per line, or drop a .jsonl file. For example:\n{"id": 1, "name": "Emily"}\n{"id": 2, "name": "James"}'}
      inputAccept=".jsonl,.ndjson,.json,.txt,application/json,text/plain"
      sample={SAMPLE}
      outputType="plain"
      download={{ fileName: 'data.jsonl', mimeType: 'application/jsonl' }}
      actions={[
        { label: 'Validate JSONL', run: validateJsonl },
        { label: 'JSONL to JSON Array', run: (text) => ({ ...jsonlToArray(text), type: 'json' }) },
        { label: 'JSON Array to JSONL', run: arrayToJsonl },
      ]}
    >
      <section className="seo-content">
        <QuickAnswer slug="jsonl-validator" label="In short" />
        <h2>What Is a JSONL Validator?</h2>
        <p>
          A JSON Lines file holds one complete JSON value on each line. A normal JSON validator reads the whole
          file as one document, so it stops at the second line and calls the file invalid. This validator parses
          every line on its own, the way tools that read JSONL do, and lists every line that fails, not just the
          first one.
        </p>

        <h2>How to Validate a JSONL File</h2>
        <ol>
          <li>Paste your JSON Lines, drop a .jsonl or .ndjson file on the box, or click Sample.</li>
          <li>Click Validate JSONL, or press Ctrl + Enter.</li>
          <li>If a line is broken, the message lists it with the line number, column and reason, and the first one is marked in red.</li>
          <li>If every line is valid, you get the records back with each line minified, plus a summary of which fields appear in every record.</li>
        </ol>

        <h2>Example</h2>
        <p>Click Sample to load these five log records. Line 4 has a comma after the last value:</p>
        <Code label="JSONL">{`{"id": 1, "event": "login", "user": "emily", "ok": true}
{"id": 2, "event": "search", "user": "james", "query": "json lines"}
{"id": 3, "event": "logout", "user": "emily", "ok": true}
{"id": 4, "event": "login", "user": "olivia", "ok": false,}
{"id": 5, "event": "login", "user": "olivia", "ok": true}`}</Code>
        <Code label="Result">{`1 of 5 lines is not valid JSON.
Line 4, column 59: Expected double-quoted property name.`}</Code>
        <p>
          Remove that comma and validate again: all 5 lines are valid, and the summary says that{' '}
          <code>id</code>, <code>event</code> and <code>user</code> are in every record, while <code>ok</code> is
          in 4 of 5 and <code>query</code> in 1 of 5. That is a quick way to spot records with missing fields
          before you load the file somewhere.
        </p>

        <h2>Common JSONL Errors</h2>
        <table>
          <thead>
            <tr><th>Problem</th><th>What the validator says</th><th>Fix</th></tr>
          </thead>
          <tbody>
            <tr><td>Commas between records, like in an array</td><td>The line ends with a comma. In JSON Lines, records are separated by line breaks only</td><td>Delete the comma at the end of each line.</td></tr>
            <tr><td>A pretty-printed JSON array</td><td>This is a regular JSON array spread over several lines, not JSON Lines</td><td>Click JSON Array to JSONL to put one item on each line.</td></tr>
            <tr><td>One record split over several lines</td><td>Errors on the lines of that record, such as &quot;Expected double-quoted property name&quot; or &quot;Unexpected non-whitespace character after JSON&quot;</td><td>Each record must be on one line. Minify it with the <a href="/json-minifier">JSON Minifier</a>.</td></tr>
            <tr><td>Trailing comma inside a record</td><td>Expected double-quoted property name</td><td>Delete the comma before <code>{'}'}</code>.</td></tr>
            <tr><td>Python <code>True</code>, <code>None</code> or single quotes</td><td>Unexpected token &apos;T&apos; (or &apos;N&apos;, or a property name error)</td><td>Write the file with <code>json.dumps</code>, not <code>str()</code>.</td></tr>
          </tbody>
        </table>
        <p>
          Empty lines are skipped and do not count as errors, and Windows line endings (<code>\r\n</code>) are
          fine. The exact wording of the messages depends on your browser.
        </p>

        <h2>Convert JSONL to JSON and Back</h2>
        <ul>
          <li><strong>JSONL to JSON Array</strong> wraps all records in one array, formatted with 2-space indentation, for tools that need a single JSON document.</li>
          <li><strong>JSON Array to JSONL</strong> writes each item of an array on its own line, ready for log pipelines, BigQuery or a fine-tuning dataset.</li>
          <li>Very large integers, like 19-digit IDs, are kept exactly as written in both directions.</li>
        </ul>

        <h2>JSONL vs NDJSON vs JSON</h2>
        <p>
          JSONL (JSON Lines) and NDJSON (newline-delimited JSON) describe the same format: one JSON value per line,
          separated by <code>\n</code>. Common file extensions are <code>.jsonl</code> and <code>.ndjson</code>.
          A regular <code>.json</code> file holds one document, usually an object or an array. JSON Lines is easier
          to stream, append to and split, which is why logs, data exports and machine-learning datasets use it.
          Read more in <a href="/json-lines">JSON Lines Explained</a>.
        </p>

        <FaqSection faqs={FAQS['jsonl-validator']} />

        <RelatedTools
          links={[
            ['/json-lines', 'JSON Lines Explained'],
            ['/json-validator', 'JSON Validator'],
            ['/json-minifier', 'JSON Minifier'],
            ['/json-to-csv', 'JSON to CSV'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default JsonlValidator
