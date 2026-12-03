import { ArticlePage, Code } from './ArticlePage.jsx'

function GuideJsonCheatSheet() {
  return (
    <ArticlePage
      h1="JSON Cheat Sheet: Syntax, Escapes, and Code for Every Language"
      intro="Everything you look up about JSON on one page: the syntax at a glance, escape sequences, how to parse and write JSON in JavaScript, Python, PHP, Java, C#, Go, Ruby and PowerShell, jq and JSONPath basics, JSON in SQL, and quick fixes for common errors. The JavaScript, Python and PowerShell examples were run with Node.js 24, Python 3.13 and Windows PowerShell 5.1."
      updated="December 3, 2026"
      faqKey="json-cheat-sheet"
      related={[
        ['/json-syntax-rules', 'JSON Syntax Rules'],
        ['/common-json-errors', 'Common JSON Errors'],
        ['/', 'JSON Formatter'],
        ['/json-path', 'JSONPath Tester'],
      ]}
    >
      <h2>Syntax at a Glance</h2>
      <table>
        <thead>
          <tr><th>Type</th><th>Example</th><th>Remember</th></tr>
        </thead>
        <tbody>
          <tr><td>Object</td><td><code>{'{"name": "Emily", "age": 30}'}</code></td><td>Keys must be strings in double quotes</td></tr>
          <tr><td>Array</td><td><code>[1, &quot;two&quot;, true]</code></td><td>Items can have different types</td></tr>
          <tr><td>String</td><td><code>&quot;hello&quot;</code></td><td>Double quotes only, never single</td></tr>
          <tr><td>Number</td><td><code>42</code>, <code>-3.14</code>, <code>1.5e10</code></td><td>No leading zeros, no <code>NaN</code> or <code>Infinity</code></td></tr>
          <tr><td>Boolean</td><td><code>true</code>, <code>false</code></td><td>Lowercase only</td></tr>
          <tr><td>Null</td><td><code>null</code></td><td>Lowercase; there is no <code>undefined</code></td></tr>
        </tbody>
      </table>
      <p>
        Not allowed: trailing commas, comments, single quotes, unquoted keys, and values like <code>undefined</code>,{' '}
        <code>NaN</code> or functions. The full rules with examples are in{' '}
        <a href="/json-syntax-rules">JSON Syntax Rules</a>.
      </p>

      <h2>Escape Sequences in Strings</h2>
      <table>
        <thead>
          <tr><th>Write</th><th>Means</th></tr>
        </thead>
        <tbody>
          <tr><td><code>\&quot;</code></td><td>Double quote</td></tr>
          <tr><td><code>\\</code></td><td>Backslash (Windows paths: <code>&quot;C:\\Users\\Emily&quot;</code>)</td></tr>
          <tr><td><code>\n</code>, <code>\r</code>, <code>\t</code></td><td>New line, carriage return, tab</td></tr>
          <tr><td><code>\b</code>, <code>\f</code></td><td>Backspace, form feed</td></tr>
          <tr><td><code>\/</code></td><td>Slash (optional, <code>/</code> works too)</td></tr>
          <tr><td><code>\u00e9</code></td><td>Any Unicode character by its hex code (here é)</td></tr>
        </tbody>
      </table>
      <p>
        Any other backslash, like <code>\d</code> or a single <code>\</code> in a path, is an error: see{' '}
        <a href="/bad-escaped-character-in-json">Bad Escaped Character in JSON</a>. To escape a whole text, use{' '}
        <a href="/json-escape">JSON Escape</a>.
      </p>

      <h2>Parse and Write JSON in Every Language</h2>
      <p>&quot;Parse&quot; turns JSON text into data; &quot;stringify&quot; or &quot;dump&quot; turns data into JSON text.</p>

      <h3>JavaScript</h3>
      <Code label="JavaScript">{`const data = JSON.parse('{"name": "Emily", "age": 30}')
data.name                          // "Emily"
JSON.stringify(data)               // '{"name":"Emily","age":30}'
JSON.stringify(data, null, 2)      // pretty, 2 spaces

// fetch
const res = await fetch(url)
const json = await res.json()`}</Code>
      <p>
        <code>JSON.stringify</code> drops <code>undefined</code> and functions, writes <code>NaN</code> as{' '}
        <code>null</code> and dates as ISO strings. More in <a href="/javascript-json-parse">JSON.parse in JavaScript</a> and{' '}
        <a href="/json-in-typescript">JSON in TypeScript</a>.
      </p>

      <h3>Python</h3>
      <Code label="Python">{`import json

data = json.loads('{"name": "Emily", "age": 30}')   # str → dict
text = json.dumps(data, indent=2)                    # dict → str
text = json.dumps(data, ensure_ascii=False)          # keep ü, é, 日本 as they are

with open("data.json", encoding="utf-8") as f:       # file → dict
    data = json.load(f)
with open("out.json", "w", encoding="utf-8") as f:   # dict → file
    json.dump(data, f, indent=2)`}</Code>
      <p>
        Full guide: <a href="/json-in-python">JSON in Python</a>. Errors: <a href="/jsondecodeerror-expecting-value">JSONDecodeError</a>{' '}
        and <a href="/object-is-not-json-serializable">Object is not JSON serializable</a>.
      </p>

      <h3>PHP</h3>
      <Code label="PHP">{`$data = json_decode($text, true);              // true → associative array
$text = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
$data = json_decode($text, true, 512, JSON_THROW_ON_ERROR);   // throw instead of returning null`}</Code>

      <h3>Java (Jackson)</h3>
      <Code label="Java">{`ObjectMapper mapper = new ObjectMapper();
User user = mapper.readValue(text, User.class);
String json = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(user);
JsonNode node = mapper.readTree(text);          // no class needed
String name = node.get("name").asText();`}</Code>

      <h3>C# (System.Text.Json)</h3>
      <Code label="C#">{`using System.Text.Json;

var user = JsonSerializer.Deserialize<User>(text);
var json = JsonSerializer.Serialize(user, new JsonSerializerOptions { WriteIndented = true });
using var doc = JsonDocument.Parse(text);       // no class needed
var name = doc.RootElement.GetProperty("name").GetString();`}</Code>

      <h3>Go</h3>
      <Code label="Go">{`type User struct {
    Name string \`json:"name"\`
    Age  int    \`json:"age"\`
}

var u User
err := json.Unmarshal([]byte(text), &u)
out, err := json.MarshalIndent(u, "", "  ")`}</Code>

      <h3>Ruby</h3>
      <Code label="Ruby">{`require "json"

data = JSON.parse(text)                          # string keys
data = JSON.parse(text, symbolize_names: true)   # symbol keys
text = JSON.pretty_generate(data)`}</Code>

      <h3>PowerShell</h3>
      <Code label="PowerShell">{`$data = '{"name": "Emily", "age": 30}' | ConvertFrom-Json
$data.name                                  # Emily
$data | ConvertTo-Json -Depth 10            # always set -Depth for nested data
Get-Content data.json -Raw | ConvertFrom-Json`}</Code>
      <p>
        <code>ConvertTo-Json</code> only goes 2 levels deep by default. More in{' '}
        <a href="/powershell-json">JSON in PowerShell</a>.
      </p>
      <p>
        Want classes instead of maps? Generate them from an example with <a href="/json-to-java">JSON to Java</a>,{' '}
        <a href="/json-to-csharp">C#</a>, <a href="/json-to-go">Go</a>, <a href="/json-to-python">Python</a>, <a href="/json-to-ruby">Ruby</a> or{' '}
        <a href="/json-to-typescript">TypeScript</a>.
      </p>

      <h2>Command Line</h2>
      <Code label="Shell">{`jq . data.json                      # pretty print
jq -c . data.json                   # minify to one line
jq '.users[0].name' data.json       # get a value
jq -r '.users[].email' data.json    # every email, without quotes
jq '.users | length' data.json      # count items
jq '.users[] | select(.age > 30)' data.json   # filter

python -m json.tool data.json       # pretty print without installing jq

curl -X POST https://api.example.com/users \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Emily"}'`}</Code>
      <p>
        Sending JSON from the terminal, including Windows quoting: <a href="/curl-post-json">Send JSON with curl</a>.
      </p>

      <h2>JSONPath Quick Reference</h2>
      <table>
        <thead>
          <tr><th>Path</th><th>Selects</th></tr>
        </thead>
        <tbody>
          <tr><td><code>$</code></td><td>The whole document</td></tr>
          <tr><td><code>$.store.name</code></td><td>A key inside a key</td></tr>
          <tr><td><code>$.users[0]</code></td><td>The first item of an array</td></tr>
          <tr><td><code>$.users[-1]</code></td><td>The last item</td></tr>
          <tr><td><code>$.users[*].email</code></td><td>The email of every user</td></tr>
          <tr><td><code>$..price</code></td><td>Every <code>price</code> at any depth</td></tr>
          <tr><td><code>$.users[?(@.age &gt; 30)]</code></td><td>Users older than 30</td></tr>
          <tr><td><code>$[&quot;first name&quot;]</code></td><td>A key with spaces or symbols</td></tr>
        </tbody>
      </table>
      <p>Try any path on your own JSON in the <a href="/json-path">JSONPath Tester</a>.</p>

      <h2>JSON in SQL</h2>
      <Code label="PostgreSQL (jsonb)">{`SELECT data->'user'->>'name' FROM events;          -- -> keeps JSON, ->> gives text
SELECT * FROM events WHERE data @> '{"type": "click"}';
SELECT jsonb_pretty(data) FROM events;`}</Code>
      <Code label="MySQL 8">{`SELECT data->>'$.user.name' FROM events;           -- same as JSON_UNQUOTE(JSON_EXTRACT(...))
SELECT * FROM events WHERE JSON_EXTRACT(data, '$.type') = 'click';`}</Code>
      <p>
        Loading a JSON file into a table: <a href="/import-json-into-database">Import JSON into a Database</a>, or generate
        statements with <a href="/json-to-sql">JSON to SQL</a>.
      </p>

      <h2>Common Errors and Quick Fixes</h2>
      <table>
        <thead>
          <tr><th>Error</th><th>Usual cause</th><th>Fix</th></tr>
        </thead>
        <tbody>
          <tr><td><a href="/unexpected-token-in-json">Unexpected token &lt;</a></td><td>The server sent an HTML page, not JSON</td><td>Check the URL and the response status</td></tr>
          <tr><td><a href="/unexpected-end-of-json-input">Unexpected end of JSON input</a></td><td>Empty or cut-off response</td><td>Check for an empty body before parsing</td></tr>
          <tr><td>Expected double-quoted property name</td><td>Trailing comma or single quotes</td><td>Remove the last comma, use <code>&quot;</code></td></tr>
          <tr><td><a href="/jsondecodeerror-expecting-value">Expecting value: line 1 column 1</a></td><td>Python got empty text or HTML</td><td>Print the text before <code>json.loads</code></td></tr>
          <tr><td><a href="/converting-circular-structure-to-json">Converting circular structure to JSON</a></td><td>An object refers to itself</td><td>Remove the loop or use a replacer</td></tr>
          <tr><td><a href="/object-is-not-json-serializable">Object of type datetime is not JSON serializable</a></td><td>Python value JSON does not know</td><td><code>json.dumps(data, default=str)</code></td></tr>
        </tbody>
      </table>
      <p>
        Paste broken JSON into the <a href="/json-repair">JSON Repair</a> tool to fix trailing commas, single quotes and
        comments automatically, or into the <a href="/json-validator">JSON Validator</a> to see the exact line of each
        error.
      </p>

      <h2>Related Formats</h2>
      <ul>
        <li><strong>JSONC / JSON5:</strong> JSON with comments and trailing commas, used for config files. See <a href="/json-comments">JSON Comments</a>.</li>
        <li><strong>JSON Lines (JSONL):</strong> one JSON object per line, for logs and large datasets. See <a href="/json-lines">JSON Lines</a>.</li>
        <li><strong>JSON Schema:</strong> describes what valid JSON looks like. See <a href="/what-is-json-schema">What Is JSON Schema?</a></li>
        <li><strong>YAML, XML, CSV:</strong> compared in <a href="/json-vs-yaml">JSON vs YAML</a>, <a href="/json-vs-xml">JSON vs XML</a> and <a href="/json-vs-csv">JSON vs CSV</a>.</li>
      </ul>
    </ArticlePage>
  )
}

export default GuideJsonCheatSheet
