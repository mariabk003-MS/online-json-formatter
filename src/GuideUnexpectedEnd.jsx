import { ArticlePage, Code } from './ArticlePage.jsx'

function GuideUnexpectedEnd() {
  return (
    <ArticlePage
      h1="SyntaxError: Unexpected End of JSON Input (How to Fix It)"
      intro="'Unexpected end of JSON input' means JavaScript reached the end of the text before the JSON was complete. Usually the text is empty: an API returned no body. Here are the causes, tested in Node.js 24 and in the engines of Chrome, Firefox and Safari, and the fix for each."
      updated="December 27, 2026"
      faqKey="unexpected-end-of-json-input"
      related={[
        ['/unexpected-token-in-json', 'Unexpected Token in JSON'],
        ['/json-validator', 'JSON Validator'],
        ['/javascript-json-parse', 'JSON.parse in JavaScript'],
        ['/json-repair', 'JSON Repair'],
      ]}
    >
      <h2>What the Error Means</h2>
      <p>
        <code>JSON.parse</code> and <code>response.json()</code> read the text from start to end. If the
        text stops while a value is still open, or there is no text at all, they throw:
      </p>
      <Code label="Chrome, Edge, Node.js">{`SyntaxError: Unexpected end of JSON input`}</Code>
      <p>
        Other browsers use different words for the same problem. We ran the same three cases in
        Chromium 161, Firefox 162 and WebKit 27.2 (the engine of Safari):
      </p>
      <table>
        <thead>
          <tr><th>What happened</th><th>Chrome / Edge</th><th>Firefox</th><th>Safari</th></tr>
        </thead>
        <tbody>
          <tr>
            <td><code>response.json()</code> on an empty body (204, or 200 with no body)</td>
            <td><code>Unexpected end of JSON input</code></td>
            <td><code>JSON.parse: unexpected end of data at line 1 column 1 of the JSON data</code></td>
            <td><code>The string did not match the expected pattern.</code></td>
          </tr>
          <tr>
            <td><code>response.json()</code> on cut-off JSON (<code>{'{'}&quot;name&quot;: &quot;Emily&quot;, &quot;age&quot;:</code>)</td>
            <td><code>Unexpected end of JSON input</code></td>
            <td><code>JSON.parse: unexpected end of data at line 1 column 25 of the JSON data</code></td>
            <td><code>The string did not match the expected pattern.</code></td>
          </tr>
          <tr>
            <td><code>JSON.parse(&apos;&apos;)</code></td>
            <td><code>Unexpected end of JSON input</code></td>
            <td><code>JSON.parse: unexpected end of data at line 1 column 1 of the JSON data</code></td>
            <td><code>JSON Parse error: Unexpected EOF</code></td>
          </tr>
        </tbody>
      </table>
      <p>
        <strong>Safari is the tricky one.</strong> Its <code>response.json()</code> message,{' '}
        <code>The string did not match the expected pattern.</code>, does not mention JSON at all, and we
        got exactly the same words for an HTML error page. If a fetch works in Chrome but shows this
        message on an iPhone or a Mac, read the body with <code>response.text()</code> and log it: it is
        empty, cut off or not JSON.
      </p>

      <h2>Cause 1: The Response Body Is Empty</h2>
      <p>
        This is the cause most of the time. We made a test server and called <code>response.json()</code>
        on two empty responses. Both threw <code>Unexpected end of JSON input</code>:
      </p>
      <ul>
        <li><strong>204 No Content</strong>, the normal answer for many DELETE and PUT endpoints. A 204 never has a body.</li>
        <li><strong>200 with an empty body</strong>, for example an Express route that calls <code>res.end()</code> or <code>res.status(500).end()</code> without sending JSON.</li>
      </ul>
      <p>Read the body as text first, and only parse it when there is something to parse:</p>
      <Code label="JavaScript">{`const response = await fetch('/api/users/1', { method: 'DELETE' })

if (!response.ok) {
  throw new Error(\`HTTP \${response.status}\`)
}

const text = await response.text()
const data = text ? JSON.parse(text) : null   // null for 204 / empty bodies`}</Code>
      <p>
        On the server, send JSON every time the client expects it, even for errors:
        <code> res.status(500).json({'{'} error: &apos;Something went wrong&apos; {'}'})</code> instead of
        <code> res.status(500).end()</code>.
      </p>

      <h2>Cause 2: JSON.parse(&quot;&quot;) on an Empty String</h2>
      <p>
        Parsing an empty string, or a string with only spaces, gives the same error. It often comes
        from a value that was never filled in: an empty form field, an empty file, or a
        <code> localStorage</code> entry set to <code>&quot;&quot;</code>.
      </p>
      <Code label="JavaScript">{`JSON.parse('')      // SyntaxError: Unexpected end of JSON input
JSON.parse('   ')   // SyntaxError: Unexpected end of JSON input`}</Code>
      <p>
        Watch out for two look-alikes. <code>JSON.parse(null)</code> does <strong>not</strong> throw: it returns
        <code> null</code>, so a missing <code>localStorage</code> key slips through quietly and fails later.
        And <code>JSON.parse(undefined)</code> throws a different message,
        <code> &quot;undefined&quot; is not valid JSON</code>. See
        <a href="/unexpected-token-in-json"> Unexpected Token in JSON</a> for that one.
      </p>
      <Code label="Safe localStorage read">{`function readJson(key, fallback = null) {
  const text = localStorage.getItem(key)
  if (!text) return fallback
  try {
    return JSON.parse(text)
  } catch {
    return fallback
  }
}`}</Code>

      <h2>Cause 3: The JSON Was Cut Off</h2>
      <p>
        A response or file that stops halfway is also &quot;incomplete&quot;, but the message depends on
        where it stops. These are the errors Node.js 24 gave us:
      </p>
      <table>
        <thead>
          <tr><th>Cut-off text</th><th>Error</th></tr>
        </thead>
        <tbody>
          <tr><td><code>{'{'}&quot;name&quot;: &quot;Emily&quot;, &quot;age&quot;:</code></td><td><code>Unexpected end of JSON input</code></td></tr>
          <tr><td><code>[1, 2, 3</code></td><td><code>Expected &apos;,&apos; or &apos;]&apos; after array element in JSON at position 8</code></td></tr>
          <tr><td><code>{'{'}&quot;name&quot;: &quot;Emi</code></td><td><code>Unterminated string in JSON at position 13</code></td></tr>
        </tbody>
      </table>
      <p>
        So if the position in the error equals the length of the text, the JSON is truncated.
        Typical reasons: the server crashed or timed out while sending, a proxy or serverless function
        hit a size limit, a file is read while another process is still writing it, or a string was
        cut with <code>.slice()</code> or a database column that is too short.
      </p>
      <p>
        To check, compare the <code>Content-Length</code> header with what you received, look at the
        last characters of the text, or paste it into the <a href="/json-validator">JSON Validator</a> to
        see where it stops. If you only need to rescue the data,
        <a href="/json-repair"> JSON Repair</a> can close missing brackets for you.
      </p>

      <h2>Cause 4: An Empty JSON File in Node.js</h2>
      <p>
        Reading a config or data file that exists but is empty gives the same error, because{' '}
        <code>readFileSync</code> returns an empty string:
      </p>
      <Code label="JavaScript (Node.js)">{`import { readFileSync } from 'node:fs'

JSON.parse(readFileSync('config.json', 'utf8'))   // config.json is empty`}</Code>
      <Code label="Output">{`SyntaxError: Unexpected end of JSON input`}</Code>
      <p>Check for a missing or empty file first and fall back to a default:</p>
      <Code label="JavaScript (Node.js)">{`import { readFileSync, existsSync } from 'node:fs'

function readJson(path, fallback = {}) {
  if (!existsSync(path)) return fallback
  const text = readFileSync(path, 'utf8').trim()
  return text ? JSON.parse(text) : fallback
}

readJson('config.json')                          // {}
readJson('missing.json', { theme: 'light' })     // { theme: 'light' }`}</Code>
      <p>
        More ways to read and write files safely are in{' '}
        <a href="/read-json-file-nodejs">Read a JSON File in Node.js</a>.
      </p>

      <h2>Cause 5: npm &quot;Unexpected end of JSON input while parsing&quot;</h2>
      <p>
        When <code>npm install</code> stops with{' '}
        <code>npm ERR! Unexpected end of JSON input while parsing near &apos;...&apos;</code> (newer npm prints{' '}
        <code>npm error</code>), npm itself tried to parse a JSON file that is empty or cut off. That is usually a
        damaged entry in npm&apos;s download cache, or a <code>package.json</code> or{' '}
        <code>package-lock.json</code> that was only half written, for example after an interrupted install or a
        merge conflict. Try these in order:
      </p>
      <Code label="Terminal">{`npm cache verify            # checks the cache and removes broken entries
npm cache clean --force     # if that was not enough: empty the cache
npm install`}</Code>
      <p>
        If it still fails, paste your <code>package.json</code> into the{' '}
        <a href="/json-validator">JSON Validator</a> to make sure it is complete, then delete{' '}
        <code>node_modules</code> and <code>package-lock.json</code> and run <code>npm install</code> again so the
        lock file is rebuilt. A clean template is on the{' '}
        <a href="/package-json-template">package.json template</a> page.
      </p>

      <h2>Not the Same: &quot;Unexpected end of input&quot; Without JSON</h2>
      <p>
        If the message has no &quot;JSON&quot; in it, the problem is in your JavaScript code, not in your data.
        A missing closing bracket makes the code end too early. For{' '}
        <code>{'function f() { return 1'}</code> (no closing <code>{'}'}</code>) we got:
      </p>
      <table>
        <thead>
          <tr><th>Where</th><th>Error</th></tr>
        </thead>
        <tbody>
          <tr><td>Chrome, Edge, Node.js</td><td><code>SyntaxError: Unexpected end of input</code></td></tr>
          <tr><td>Firefox</td><td><code>SyntaxError: missing {'}'} after function body</code></td></tr>
          <tr><td>Safari</td><td><code>SyntaxError: Unexpected end of script</code></td></tr>
        </tbody>
      </table>
      <p>
        Look for a <code>{'{'}</code>, <code>(</code> or <code>[</code> that is never closed, often near the
        end of the file. Most editors highlight the matching bracket when you click next to one.
      </p>

      <h2>The Same Problem in Python</h2>
      <p>
        Python reports empty text differently: <code>json.loads(&quot;&quot;)</code> raises{' '}
        <code>JSONDecodeError: Expecting value: line 1 column 1 (char 0)</code>. The causes (an empty response or
        file) are the same, and it has its own guide:{' '}
        <a href="/jsondecodeerror-expecting-value">JSONDecodeError: Expecting value</a>. For every other JSON error
        message, see <a href="/common-json-errors">Common JSON Errors</a>.
      </p>

      <h2>Quick Checklist</h2>
      <ol>
        <li>Log <code>response.status</code>. Is it 204, or an error code?</li>
        <li>Log the raw text with <code>await response.text()</code> before parsing. Is it empty?</li>
        <li>Only fails in Safari with &quot;The string did not match the expected pattern&quot;? It is the same problem: check the raw text.</li>
        <li>Does the server send JSON on every path, including errors?</li>
        <li>If the text is not empty, does it end where it should, with <code>{'}'}</code> or <code>]</code>?</li>
        <li>Parsing <code>localStorage</code> or a file? Check for an empty value first.</li>
        <li>Error from <code>npm install</code>? Run <code>npm cache verify</code> and check <code>package.json</code>.</li>
      </ol>
    </ArticlePage>
  )
}

export default GuideUnexpectedEnd
