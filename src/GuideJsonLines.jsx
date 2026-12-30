import { ArticlePage, Code } from './ArticlePage.jsx'

function GuideJsonLines() {
  return (
    <ArticlePage
      h1="JSON Lines (JSONL) and NDJSON Explained"
      intro="What JSON Lines is, why it is used for logs and big data, and how to read and write .jsonl files in Python and JavaScript."
      updated="December 30, 2026"
      faqKey="json-lines"
      related={[
        ['/', 'JSON Formatter'],
        ['/json-validator', 'JSON Validator'],
        ['/json-to-csv', 'JSON to CSV'],
        ['/json-in-python', 'JSON in Python'],
      ]}
    >
      <h2>What Is JSON Lines?</h2>
      <p>
        JSON Lines is a text format where <strong>every line is one complete
        JSON value</strong>, usually an object. Lines are separated by a
        newline. The file extension is <code>.jsonl</code>. NDJSON
        (newline-delimited JSON, <code>.ndjson</code>) is practically the same
        format.
      </p>
      <Code label="users.jsonl">{`{"id": 1, "name": "Emily Clark", "city": "London"}
{"id": 2, "name": "James Smith", "city": "Manchester"}
{"id": 3, "name": "Olivia Brown", "city": "Bristol"}`}</Code>
      <p>The same data as a normal JSON array would look like this:</p>
      <Code label="users.json">{`[
  {"id": 1, "name": "Emily Clark", "city": "London"},
  {"id": 2, "name": "James Smith", "city": "Manchester"},
  {"id": 3, "name": "Olivia Brown", "city": "Bristol"}
]`}</Code>

      <h2>Why Use JSON Lines?</h2>
      <ul>
        <li><strong>Streaming:</strong> you can read and process one record at a time, without loading the whole file.</li>
        <li><strong>Appending:</strong> add new records by writing new lines; no need to rewrite brackets.</li>
        <li><strong>Robust:</strong> one broken line does not make the whole file unreadable.</li>
        <li><strong>Tools love it:</strong> logs, BigQuery, Elasticsearch bulk imports, data pipelines and AI training datasets often use JSONL.</li>
      </ul>

      <h2>Rules</h2>
      <ul>
        <li>Each line must be valid JSON on its own. No pretty printing across lines.</li>
        <li>Use UTF-8 and a newline (<code>\n</code>) between records.</li>
        <li>No commas between lines and no surrounding [ ].</li>
        <li>Empty lines are best avoided; many readers skip them.</li>
      </ul>

      <h2>Read and Write JSONL in Python</h2>
      <Code label="Python">{`import json

# Write
users = [{"id": 1, "name": "Emily"}, {"id": 2, "name": "James"}]
with open("users.jsonl", "w", encoding="utf-8") as f:
    for user in users:
        f.write(json.dumps(user, ensure_ascii=False) + "\\n")

# Read, one line at a time
with open("users.jsonl", encoding="utf-8") as f:
    for line in f:
        if line.strip():
            user = json.loads(line)
            print(user["name"])`}</Code>

      <h2>Find the Broken Line in a Big JSONL File</h2>
      <p>
        One bad line stops the whole loop with an error like
        <code> Expecting value: line 1 column 14</code>. Because every line is parsed
        on its own, &quot;line 1&quot; there means the first line of that record,
        not of the file. Count the lines yourself to find the real one, and keep
        going instead of crashing:
      </p>
      <Code label="Python">{`import json

with open("questions.jsonl", encoding="utf-8") as f:
    for number, line in enumerate(f, start=1):
        if not line.strip():
            continue                      # skip empty lines
        try:
            item = json.loads(line)
        except json.JSONDecodeError as error:
            print(f"Line {number} is not valid JSON: {error}")
            continue
        print(item["question"])`}</Code>
      <p>
        If the third line of the file is <code>{'{"question": broken}'}</code> (the
        text is missing its quotes), this prints the good records and
        <code> Line 3 is not valid JSON: Expecting value: line 1 column 14 (char 13)</code>.
        To check a whole file at once, paste it into the <a href="/jsonl-validator">JSONL Validator</a>:
        it lists every broken line with its real line number and the reason.
      </p>

      <h2 id="errors">Common JSONL Errors (Tested)</h2>
      <p>
        We made a small two-record file and broke it in the usual ways, then read it with Python 3.14
        (<code>json.loads</code> on each line), Node.js 24 (<code>JSON.parse</code> on each line) and pandas 3.1
        (<code>read_json(path, lines=True)</code>):
      </p>
      <table>
        <thead>
          <tr><th>Mistake</th><th>Python</th><th>Node.js</th><th>pandas, lines=True</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Whole file read as one JSON (<code>json.load(f)</code>, <code>JSON.parse(text)</code>)</td>
            <td><code>Extra data: line 2 column 1 (char 27)</code></td>
            <td><code>Unexpected non-whitespace character after JSON at position 27 (line 2 column 1)</code></td>
            <td>works</td>
          </tr>
          <tr>
            <td>Empty last line, not skipped</td>
            <td><code>Expecting value: line 2 column 1 (char 1)</code></td>
            <td><code>Unexpected end of JSON input</code></td>
            <td>works</td>
          </tr>
          <tr>
            <td>Pretty-printed record over several lines</td>
            <td><code>Expecting property name enclosed in double quotes: line 2 column 1 (char 2)</code></td>
            <td><code>Expected property name or &apos;{'}'}&apos; in JSON at position 1 (line 1 column 2)</code></td>
            <td><code>Expected object or value at position 1</code></td>
          </tr>
          <tr>
            <td>Comma at the end of each line</td>
            <td><code>Extra data: line 1 column 27 (char 26)</code></td>
            <td><code>Unexpected non-whitespace character after JSON at position 26 (line 1 column 27)</code></td>
            <td>not tested</td>
          </tr>
          <tr>
            <td>UTF-8 BOM at the start (common from Windows tools)</td>
            <td><code>Unexpected UTF-8 BOM (decode using utf-8-sig): line 1 column 1 (char 0)</code></td>
            <td><code>Unexpected token &apos;&apos;</code> with an invisible character</td>
            <td><code>Expected object or value at position 0</code></td>
          </tr>
          <tr>
            <td>Windows line endings (<code>\r\n</code>)</td>
            <td>works</td>
            <td>works</td>
            <td>works</td>
          </tr>
          <tr>
            <td>A normal JSON array saved as .jsonl</td>
            <td>no error, but you get 1 record: the whole list</td>
            <td>no error, 1 record</td>
            <td>no error, 1 row</td>
          </tr>
        </tbody>
      </table>
      <p>Two things in this table catch people out:</p>
      <ul>
        <li>
          <strong>&quot;Extra data&quot; does not mean your data is broken.</strong> It means the reader expected
          one JSON value and found more. Read line by line instead.
        </li>
        <li>
          <strong>The &quot;line 2&quot; in a per-line error is not line 2 of the file.</strong> The pretty-printed
          row says &quot;line 2&quot; because Python counts inside the one line it was given, which ended with a
          newline. Number the lines yourself, as in the script above.
        </li>
      </ul>
      <p>The fixes:</p>
      <Code label="Python">{`# BOM: open with utf-8-sig, which also reads files without a BOM
with open("data.jsonl", encoding="utf-8-sig") as f:
    rows = [json.loads(line) for line in f if line.strip()]`}</Code>
      <Code label="JavaScript">{`const rows = text
  .replace(/^\\uFEFF/, '')          // remove a BOM
  .split('\\n')
  .filter((line) => line.trim())    // skip empty lines
  .map((line) => JSON.parse(line))`}</Code>
      <p>
        A pretty-printed file is not JSON Lines. Turn each record into one line first: in Python with{' '}
        <code>json.dumps(record)</code>, or on the command line with <code>jq -c &apos;.[]&apos; data.json &gt; data.jsonl</code>{' '}
        when the file holds an array. Then check the result in the <a href="/jsonl-validator">JSONL Validator</a>.
      </p>

      <h2>Read JSONL in JavaScript</h2>
      <Code label="JavaScript">{`const text = await (await fetch('/users.jsonl')).text()

const users = text
  .split('\\n')
  .filter((line) => line.trim())
  .map((line) => JSON.parse(line))`}</Code>

      <h2>Convert JSONL to a JSON Array</h2>
      <p>
        Parse every line and collect the results in a list, as shown above, then
        save the list with <code>json.dump</code> or <code>JSON.stringify</code>.
        To check a single line, paste it into our <a href="/json-validator">JSON Validator</a>.
      </p>

      <h2>Convert JSON Lines to CSV</h2>
      <Code label="Python (pandas)">{`import pandas as pd

df = pd.read_json("events.jsonl", lines=True)
df.to_csv("events.csv", index=False)`}</Code>
      <p>
        <code>lines=True</code> tells pandas to read one JSON object per line.
        Without it, pandas reports &quot;Trailing data at position 26&quot; (pandas 3.1, our test file). More examples are in
        <a href="/json-to-csv-python"> How to Convert JSON to CSV in Python</a>.
      </p>
    </ArticlePage>
  )
}

export default GuideJsonLines
