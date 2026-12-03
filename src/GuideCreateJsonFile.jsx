import { ArticlePage, Code } from './ArticlePage.jsx'

function GuideCreateJsonFile() {
  return (
    <ArticlePage
      h1="How to Create a JSON File (Windows, Mac, VS Code, Python, JavaScript)"
      intro="A JSON file is a plain text file with valid JSON inside and a .json extension. Here is how to make one in Notepad, TextEdit, VS Code, Python, Node.js, PowerShell or online, plus the three mistakes that create broken files: a hidden .txt extension, smart quotes, and the wrong encoding. The PowerShell and encoding results were tested with Windows PowerShell 5.1, Python 3.13 and Node.js 24."
      updated="December 3, 2026"
      faqKey="how-to-create-json-file"
      related={[
        ['/', 'JSON Formatter'],
        ['/json-validator', 'JSON Validator'],
        ['/how-to-open-json-file', 'How to Open a JSON File'],
        ['/json-syntax-rules', 'JSON Syntax Rules'],
      ]}
    >
      <h2>What Goes Inside a JSON File</h2>
      <p>
        A JSON file holds exactly one JSON value, usually an object <code>{'{ }'}</code> or an array <code>[ ]</code>.
        Keys and text use double quotes, and there are no comments or trailing commas. A minimal example to start from:
      </p>
      <Code label="data.json">{`{
  "name": "Emily Clark",
  "email": "emily@example.com",
  "age": 30,
  "active": true,
  "tags": ["admin", "editor"],
  "address": {
    "city": "London",
    "zip": "E1 6AN"
  }
}`}</Code>
      <p>
        Not sure about the rules? <a href="/json-syntax-rules">JSON Syntax Rules</a> lists them, and the{' '}
        <a href="/json-cheat-sheet">JSON Cheat Sheet</a> has them on one page.
      </p>

      <h2>Windows: Notepad</h2>
      <ol>
        <li>Open Notepad and paste or type your JSON.</li>
        <li>Choose File → Save as.</li>
        <li>Set <strong>Save as type</strong> to <strong>All files (*.*)</strong>, so Windows does not add .txt.</li>
        <li>Type a name ending in <code>.json</code>, for example <code>data.json</code>.</li>
        <li>Leave <strong>Encoding</strong> on <strong>UTF-8</strong> (the default in Windows 11), not &quot;UTF-8 with BOM&quot;, and click Save.</li>
      </ol>
      <p>
        Windows hides known file extensions, so a file that looks like <code>data.json</code> may really be{' '}
        <code>data.json.txt</code>. In File Explorer, turn on View → Show → File name extensions to check.
      </p>

      <h2>Mac: TextEdit</h2>
      <ol>
        <li>Open TextEdit and choose Format → <strong>Make Plain Text</strong> (rich text files are not JSON).</li>
        <li>Turn off Edit → Substitutions → <strong>Smart Quotes</strong>, or straight quotes <code>&quot;</code> turn into curly ones that break JSON.</li>
        <li>Paste your JSON, then File → Save, name it <code>data.json</code>, and choose UTF-8.</li>
        <li>If you see &quot;If no extension is provided, use .txt&quot;, untick it. If asked, choose <strong>Use .json</strong>.</li>
      </ol>

      <h2>VS Code (Any System)</h2>
      <ol>
        <li>File → New File, then save it as <code>data.json</code>. VS Code switches to JSON mode from the name.</li>
        <li>Type your JSON. Errors are underlined in red as you type.</li>
        <li>Press <strong>Shift + Alt + F</strong> (Mac: Shift + Option + F) to format it.</li>
      </ol>
      <p>VS Code saves as UTF-8 without a BOM by default, which every JSON parser reads.</p>

      <h2>Online, Without Installing Anything</h2>
      <ol>
        <li>Open the <a href="/">JSON Formatter</a> and paste or type your data.</li>
        <li>Click Format. Common mistakes like trailing commas and single quotes are fixed for you.</li>
        <li>Click <strong>Download</strong> to save a ready <code>.json</code> file.</li>
      </ol>
      <p>
        Need sample data instead of typing it? The <a href="/json-generator">JSON Generator</a> creates realistic test
        records, and there are ready-made <a href="/datasets">free JSON datasets</a>. Have a spreadsheet? Turn it into a
        JSON file with <a href="/csv-to-json">CSV to JSON</a> or <a href="/excel-to-json">Excel to JSON</a>.
      </p>

      <h2>Python</h2>
      <Code label="Python">{`import json

data = {"name": "Emily Clark", "age": 30, "tags": ["admin", "editor"]}

with open("data.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=2, ensure_ascii=False)`}</Code>
      <p>
        <code>encoding=&quot;utf-8&quot;</code> matters on Windows, where Python otherwise may use an older code page.{' '}
        <code>ensure_ascii=False</code> keeps characters like ü or 日本 readable instead of <code>ü</code>. More in{' '}
        <a href="/json-in-python">JSON in Python</a>.
      </p>

      <h2>JavaScript (Node.js)</h2>
      <Code label="JavaScript">{`import { writeFileSync } from 'node:fs'

const data = { name: 'Emily Clark', age: 30, tags: ['admin', 'editor'] }
writeFileSync('data.json', JSON.stringify(data, null, 2) + '\\n', 'utf8')`}</Code>
      <p>
        Reading it back is covered in <a href="/read-json-file-nodejs">Read a JSON File in Node.js</a>. In a browser,
        you can offer the same text as a download with a <code>Blob</code> of type <code>application/json</code>.
      </p>

      <h2>PowerShell: Watch the Encoding</h2>
      <p>
        This is the most common way to create a JSON file that looks fine but will not load. We tested three ways of
        writing the same JSON in Windows PowerShell 5.1:
      </p>
      <table>
        <thead>
          <tr><th>Command</th><th>File starts with</th><th>Python json.load</th><th>Node.js JSON.parse</th></tr>
        </thead>
        <tbody>
          <tr><td><code>$json &gt; data.json</code></td><td>UTF-16 (FF FE)</td><td>❌ UnicodeDecodeError</td><td>❌ Unexpected token</td></tr>
          <tr><td><code>Set-Content -Encoding UTF8</code></td><td>UTF-8 BOM (EF BB BF)</td><td>❌ Unexpected UTF-8 BOM</td><td>❌ Unexpected token</td></tr>
          <tr><td><code>[IO.File]::WriteAllText(...)</code></td><td>Plain UTF-8</td><td>✅ Works</td><td>✅ Works</td></tr>
        </tbody>
      </table>
      <Code label="PowerShell">{`$data = @{ name = 'Emily Clark'; age = 30; tags = @('admin', 'editor') }
$json = $data | ConvertTo-Json -Depth 10
[IO.File]::WriteAllText("$PWD\\data.json", $json)    # UTF-8 without BOM`}</Code>
      <p>
        PowerShell 7 writes UTF-8 without a BOM by default, so <code>Set-Content</code> is fine there. More PowerShell
        tips in <a href="/powershell-json">JSON in PowerShell</a>.
      </p>

      <h2>Check the File Before You Use It</h2>
      <p>
        Open the file in the <a href="/json-validator">JSON Validator</a> (drop it on the box). It shows the line and
        column of any error. If the first line is marked even though it looks right, the file probably has a BOM or the
        wrong encoding: save it again as plain UTF-8.
      </p>

      <h2>Common Mistakes</h2>
      <table>
        <thead>
          <tr><th>Problem</th><th>Sign</th><th>Fix</th></tr>
        </thead>
        <tbody>
          <tr><td>Hidden <code>.txt</code> extension</td><td>Programs say the file is not found, or open it as text</td><td>Show file extensions and rename to <code>.json</code></td></tr>
          <tr><td>Smart (curly) quotes</td><td><code>“name”</code> instead of <code>&quot;name&quot;</code>, &quot;Expected property name or &apos;{'}'}&apos;&quot;</td><td>Turn off smart quotes; do not write JSON in Word</td></tr>
          <tr><td>BOM or UTF-16</td><td>Error at line 1, column 1</td><td>Save as UTF-8 (without BOM)</td></tr>
          <tr><td>Trailing comma or comments</td><td>&quot;Expected double-quoted property name&quot;</td><td>Remove them, or let <a href="/json-repair">JSON Repair</a> do it</td></tr>
          <tr><td>Two objects in one file</td><td>&quot;Unexpected non-whitespace character after JSON&quot;</td><td>Wrap them in an array <code>[ ]</code>, or use <a href="/json-lines">JSON Lines</a></td></tr>
        </tbody>
      </table>
    </ArticlePage>
  )
}

export default GuideCreateJsonFile
