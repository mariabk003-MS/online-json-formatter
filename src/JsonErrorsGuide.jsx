import './App.css'
import NavBar from './NavBar.jsx'
import QuickAnswer from './QuickAnswer.jsx'

// node, firefox, safari and python: the exact messages that Node.js 24 (the
// same V8 engine as Chrome and Edge), Firefox 162, Safari's engine (WebKit
// 27.2) and Python 3.14 give for the wrong example, tested.
function ErrorExample({ wrong, right, node, firefox, safari, python }) {
  return (
    <>
      <p><strong>Wrong:</strong></p>
      <pre className="result-output">{wrong}</pre>
      {node && (
        <ul>
          <li>Chrome / Edge / Node.js: <code>{node}</code></li>
          {firefox && <li>Firefox: <code>{firefox}</code></li>}
          {safari && <li>Safari: <code>{safari}</code></li>}
          {python && <li>Python: <code>{python}</code></li>}
        </ul>
      )}
      <p><strong>Correct:</strong></p>
      <pre className="result-output">{right}</pre>
    </>
  )
}

function JsonErrorsGuide() {
  return (
    <div className="app">
      <NavBar />
      <h1>Common JSON Errors and How to Fix Them</h1>
      <p>Clear examples of the mistakes that break JSON, and the quick fix for each one.</p>

      <section className="seo-content">
        <p className="article-meta">Last updated: December 22, 2026</p>
        <QuickAnswer slug="common-json-errors" />
        <p>
          JSON looks simple, but one small mistake makes the whole file
          invalid. Most errors come from the same few problems. This guide
          shows each one with a wrong and a correct example. If you want to
          find the exact line of an error in your own data, paste it into
          our <a href="/json-validator">JSON Validator</a>.
        </p>

        <h2>1. Missing Comma</h2>
        <p>
          Every property in an object, and every item in an array, must be
          separated by a comma. Browsers usually report this error on the
          line after the missing comma, so check the end of the line above.
        </p>
        <ErrorExample
          wrong={`{
  "name": "Ayesha"
  "city": "Lahore"
}`}
          right={`{
  "name": "Ayesha",
  "city": "Lahore"
}`}
          node="Expected ',' or '}' after property value in JSON at position 23 (line 3 column 3)"
          firefox="JSON.parse: expected ',' or '}' after property value in object at line 3 column 3 of the JSON data"
          safari="JSON Parse error: Expected '}'"
          python="Expecting ',' delimiter: line 3 column 3 (char 23)"
        />

        <h2>2. Trailing Comma</h2>
        <p>
          JavaScript allows a comma after the last item, but JSON does not.
          Remove the comma before a closing bracket or brace.
        </p>
        <ErrorExample
          wrong={`{
  "skills": ["JSON", "CSV",],
}`}
          right={`{
  "skills": ["JSON", "CSV"]
}`}
          node={`Unexpected token ']', ..."N", "CSV",],
}" is not valid JSON`}
          firefox="JSON.parse: unexpected character at line 2 column 28 of the JSON data"
          safari="JSON Parse error: Unexpected comma at the end of array expression"
          python="Illegal trailing comma before end of array: line 2 column 27 (char 28)"
        />
        <p>
          Tip: our <a href="/">JSON Formatter</a> removes trailing commas
          automatically when you click Fix &amp; Format JSON.
        </p>

        <h2>3. Single Quotes Instead of Double Quotes</h2>
        <p>
          JSON only accepts double quotes for keys and text values. Single
          quotes are a common habit from JavaScript or Python.
        </p>
        <ErrorExample
          wrong={`{
  'name': 'Ayesha'
}`}
          right={`{
  "name": "Ayesha"
}`}
          node="Expected property name or '}' in JSON at position 4 (line 2 column 3)"
          firefox="JSON.parse: expected property name or '}' at line 2 column 3 of the JSON data"
          safari="JSON Parse error: Single quotes (') are not allowed in JSON"
          python="Expecting property name enclosed in double quotes: line 2 column 3 (char 4)"
        />

        <h2>4. Keys Without Quotes</h2>
        <p>
          In JavaScript objects, keys can be written without quotes. In JSON,
          every key must be a string in double quotes.
        </p>
        <ErrorExample
          wrong={`{
  name: "Ayesha",
  age: 25
}`}
          right={`{
  "name": "Ayesha",
  "age": 25
}`}
          node="Expected property name or '}' in JSON at position 4 (line 2 column 3)"
          firefox="JSON.parse: expected property name or '}' at line 2 column 3 of the JSON data"
          safari="JSON Parse error: Expected '}'"
          python="Expecting property name enclosed in double quotes: line 2 column 3 (char 4)"
        />
        <h2>5. Comments in JSON</h2>
        <p>
          Standard JSON does not support comments of any kind. Remove them,
          or store the note as a normal property if you need to keep it.
        </p>
        <ErrorExample
          wrong={`{
  // user details
  "name": "Ayesha"
}`}
          right={`{
  "note": "user details",
  "name": "Ayesha"
}`}
          node="Expected property name or '}' in JSON at position 4 (line 2 column 3)"
          firefox="JSON.parse: expected property name or '}' at line 2 column 3 of the JSON data"
          safari="JSON Parse error: Unrecognized token '/'"
          python="Expecting property name enclosed in double quotes: line 2 column 3 (char 4)"
        />
        <p>
          Mistakes 3, 4 and 5 all give the same message, because in each case the
          parser expected a double quote at the start of a key. Look at the first
          character of the line it points to. Safari is the exception here: it
          names single quotes directly, but for keys without quotes it only
          says <code>{"Expected '}'"}</code>.
        </p>

        <h2 id="missing-brackets">6. Missing or Mismatched Brackets</h2>
        <p>
          Every opening brace must have a closing brace, and every opening
          square bracket must have a closing square bracket. This often
          happens when copying only part of a file.
        </p>
        <ErrorExample
          wrong={`{
  "skills": ["JSON", "CSV"
}`}
          right={`{
  "skills": ["JSON", "CSV"]
}`}
          node="Expected ',' or ']' after array element in JSON at position 29 (line 3 column 1)"
          firefox="JSON.parse: expected ',' or ']' after array element at line 3 column 1 of the JSON data"
          safari="JSON Parse error: Expected ']'"
          python="Expecting ',' delimiter: line 3 column 1 (char 29)"
        />
        <p>
          A bracket missing at the very end gives the same kind of message,
          pointing at the last character. <code>Unexpected end of JSON input</code>{' '}
          only appears when the text is empty or stops right where a value
          should start, for example after a colon or an opening{' '}
          <code>[</code>.
        </p>

        <h2>7. Invalid Values</h2>
        <p>
          JSON only allows strings, numbers, true, false, null, objects, and
          arrays. Values like undefined or NaN are not allowed, and true,
          false, and null must be written in lowercase.
        </p>
        <ErrorExample
          wrong={`{
  "active": True,
  "score": NaN,
  "phone": undefined
}`}
          right={`{
  "active": true,
  "score": null,
  "phone": null
}`}
          node={`Unexpected token 'T', ...""active": True,
  "s"... is not valid JSON`}
          firefox="JSON.parse: unexpected character at line 2 column 13 of the JSON data"
          safari={"JSON Parse error: Unexpected identifier \"True\""}
          python="Expecting value: line 2 column 13 (char 14)"
        />
        <p>
          One surprise: Python&apos;s <code>json.loads</code> accepts <code>NaN</code> and
          returns <code>nan</code>, while Chrome and Node.js reject it with{' '}
          <code>{`Unexpected token 'N'`}</code>. So a file can load in Python and still
          fail in JavaScript. Use <code>null</code> for a missing number.
        </p>

        <h2>8. Unescaped Quotes and Backslashes</h2>
        <p>
          A double quote inside a text value must be written with a backslash
          before it, and a backslash itself must be written twice. Windows
          file paths are a very common cause of this error.
        </p>
        <ErrorExample
          wrong={`{
  "quote": "She said "hello"",
  "path": "C:\\new\\data.json"
}`}
          right={`{
  "quote": "She said \\"hello\\"",
  "path": "C:\\\\new\\\\data.json"
}`}
          node="Expected ',' or '}' after property value in JSON at position 24 (line 2 column 23)"
          firefox="JSON.parse: expected ',' or '}' after property value in object at line 2 column 23 of the JSON data"
          safari="JSON Parse error: Expected '}'"
          python="Expecting ',' delimiter: line 2 column 23 (char 24)"
        />
        <p>
          The inner quote ends the string early, so the parser complains about a
          missing comma. A lone backslash gives its own message instead: a path
          like <code>{'"C:\\data\\new.json"'}</code> fails with{' '}
          <code>Bad escaped character in JSON</code> in Chrome and Node.js, and{' '}
          <code>Invalid \escape</code> in Python.
        </p>

        <h2>9. Numbers With Leading Zeros</h2>
        <p>
          Numbers in JSON cannot start with a zero, unless the number is
          exactly 0 or a decimal like 0.5. Store values such as ZIP codes or
          phone numbers as text instead.
        </p>
        <ErrorExample
          wrong={`{
  "code": 007
}`}
          right={`{
  "code": "007"
}`}
          node="Unexpected number in JSON at position 13 (line 2 column 12)"
          firefox="JSON.parse: expected ',' or '}' after property value in object at line 2 column 12 of the JSON data"
          safari="JSON Parse error: Expected '}'"
          python="Expecting ',' delimiter: line 2 column 12 (char 13)"
        />
        <h2 id="browsers">The Same Error in Chrome, Firefox and Safari</h2>
        <p>
          Each browser has its own parser, so the same broken text gives three
          different messages. I ran these inputs through{' '}
          <code>JSON.parse</code> in Node.js 24 (the V8 engine of Chrome and
          Edge), Firefox 162 and WebKit 27.2 (the engine of Safari) and copied
          every message as it appeared:
        </p>
        <table>
          <thead>
            <tr><th>What went wrong</th><th>Chrome / Edge / Node.js</th><th>Firefox</th><th>Safari</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Empty response (<code>{"''"}</code>)</td>
              <td><code>Unexpected end of JSON input</code></td>
              <td><code>JSON.parse: unexpected end of data at line 1 column 1 of the JSON data</code></td>
              <td><code>JSON Parse error: Unexpected EOF</code></td>
            </tr>
            <tr>
              <td>An HTML page instead of JSON</td>
              <td><code>{`Unexpected token '<', "<!DOCTYPE "... is not valid JSON`}</code></td>
              <td><code>JSON.parse: unexpected character at line 1 column 1 of the JSON data</code></td>
              <td><code>{"JSON Parse error: Unrecognized token '<'"}</code></td>
            </tr>
            <tr>
              <td>Text cut off after a colon (<code>{'{"a":'}</code>)</td>
              <td><code>Unexpected end of JSON input</code></td>
              <td><code>JSON.parse: unexpected end of data at line 1 column 6 of the JSON data</code></td>
              <td><code>JSON Parse error: Unexpected EOF</code></td>
            </tr>
            <tr>
              <td>A real line break inside a string</td>
              <td><code>Bad control character in string literal in JSON at position 18 (line 1 column 19)</code></td>
              <td><code>JSON.parse: bad control character in string literal at line 1 column 19 of the JSON data</code></td>
              <td><code>JSON Parse error: Unterminated string</code></td>
            </tr>
            <tr>
              <td>Two JSON values in a row (JSON Lines)</td>
              <td><code>Unexpected non-whitespace character after JSON at position 8 (line 2 column 1)</code></td>
              <td><code>JSON.parse: unexpected non-whitespace character after JSON data at line 2 column 1 of the JSON data</code></td>
              <td><code>JSON Parse error: Unable to parse JSON string</code></td>
            </tr>
            <tr>
              <td>The text <code>undefined</code></td>
              <td><code>{'"undefined" is not valid JSON'}</code></td>
              <td><code>JSON.parse: unexpected character at line 1 column 1 of the JSON data</code></td>
              <td><code>{'JSON Parse error: Unexpected identifier "undefined"'}</code></td>
            </tr>
            <tr>
              <td>An object, not text (<code>[object Object]</code>)</td>
              <td><code>{'"[object Object]" is not valid JSON'}</code></td>
              <td><code>JSON.parse: unexpected character at line 1 column 2 of the JSON data</code></td>
              <td><code>{'JSON Parse error: Unexpected identifier "object"'}</code></td>
            </tr>
          </tbody>
        </table>
        <p>Three things this table shows:</p>
        <ul>
          <li>
            <strong>Firefox&apos;s &quot;unexpected character at line 1 column 1&quot;</strong>{' '}
            means the very first character is not JSON. It is usually an HTML
            page (a wrong URL, a 404 or a login page) or the text{' '}
            <code>undefined</code>. Log the raw text before you parse it.
          </li>
          <li>
            <strong>Safari gives no line or column.</strong> For several
            different mistakes (a missing comma, a key without quotes, a quote
            inside a string, a leading zero) it only says{' '}
            <code>{"Expected '}'"}</code>. Paste the same text into the{' '}
            <a href="/json-validator">JSON Validator</a> to see the exact line.
          </li>
          <li>
            <strong><code>[object Object]</code> is not valid JSON</strong>{' '}
            means you passed an object that was already parsed, for example the
            result of <code>response.json()</code> or a value from axios. Use
            it directly. Only call <code>JSON.parse</code> on text.
          </li>
        </ul>

        <h2>Common JSON Error Messages and What They Mean</h2>
        <p>
          Browsers and programming languages describe the same mistakes with
          different messages. Here is what the most common ones mean and how
          to fix them.
        </p>

        <h3>{`Unexpected token '<', "<!DOCTYPE "... is not valid JSON`}</h3>
        <p>
          Older browsers wrote this as{' '}
          <code>{'Unexpected token < in JSON at position 0'}</code>.
          Your code expected JSON but received an HTML page instead. The{' '}
          <code>{'<'}</code> is the start of a tag like{' '}
          <code>{'<!DOCTYPE html>'}</code>. This usually means the API URL is
          wrong, the server returned an error page, or you are not logged in.
          Open the URL in your browser to see what it really returns.
        </p>

        <h3>Unexpected end of JSON input</h3>
        <p>
          The text is empty, or it stops where a value should start, for
          example <code>{'{"a":'}</code> or <code>[</code>. The most common cause is an
          empty API response, such as a 204 or an error with no body, so
          check that the response is not an empty string first. Text that was
          cut off in other places gives messages like{' '}
          <code>{`Expected ',' or ']' after array element`}</code> instead. See{' '}
          <a href="#missing-brackets">missing or mismatched brackets</a> above.
        </p>

        <h3>{"Unexpected token ' in JSON"} or Expected property name</h3>
        <p>
          The parser found a key that is not wrapped in double quotes. This
          is caused by single quotes or keys without quotes. Firefox shows
          this as <code>{"JSON.parse: expected property name or '}'"}</code>.
        </p>

        <h3>{"Expected ',' or '}' after property value"}</h3>
        <p>
          A comma is missing between two properties, or there is extra text
          after a value. Look at the end of the line before the position in
          the message.
        </p>

        <h3>Bad control character in string literal</h3>
        <p>
          A text value contains a real line break or tab. Inside JSON
          strings, write a new line as <code>{'\\n'}</code> and a tab as{' '}
          <code>{'\\t'}</code>.
         More on this and on Windows paths: <a href="/bad-escaped-character-in-json">Bad Escaped Character in JSON</a>.</p>

        <h3>{"Python: Expecting value: line 1 column 1 (char 0)"}</h3>
        <p>
          Python&apos;s <code>json</code> module received an empty string or
          something that is not JSON, often an HTML error page. Print the raw
          text before parsing it to see what you actually received.
        </p>

        <h3>{"Python: Expecting property name enclosed in double quotes"}</h3>
        <p>
          A key uses single quotes or has no quotes, or there is a trailing
          comma before a closing brace. Python&apos;s dictionaries allow single
          quotes, but JSON does not.
        </p>

        <h3>{"Python: Expecting ',' delimiter"}</h3>
        <p>
          A comma is missing between two items or properties. Check the line
          and column shown in the message, and the end of the line before it.
        </p>

        <h2>How to Find JSON Errors Quickly</h2>
        <ol>
          <li>Paste your data into the <a href="/json-validator">JSON Validator</a>.</li>
          <li>Read the line and column number of the error.</li>
          <li>Check the end of the line above as well, especially for missing commas.</li>
          <li>Fix the problem and validate again until the JSON is valid.</li>
          <li>Use the <a href="/">JSON Formatter</a> to make the result easy to read.</li>
        </ol>

        <h2>Python Error Messages</h2>
        <p>
          Python&apos;s <code>json</code> module words the same mistakes differently.
          Here is what each <code>JSONDecodeError</code> usually means:
        </p>
        <ul>
          <li><strong>Expecting property name enclosed in double quotes</strong>: a key has no quotes or single quotes, like <code>{'{name: 1}'}</code> or <code>{"{'a': 1}"}</code>. Older Python versions also show this for a trailing comma.</li>
          <li><strong>Illegal trailing comma before end of object</strong>: a comma after the last item (Python 3.13 and newer).</li>
          <li><strong>Expecting &apos;,&apos; delimiter</strong>: a comma is missing between two items.</li>
          <li><strong>Expecting value: line 1 column 1 (char 0)</strong>: the text is empty, or it is not JSON at all, for example an HTML error page.</li>
          <li><strong>Extra data</strong>: there is more than one JSON value, often a <a href="/json-lines">JSON Lines</a> file. Read it line by line instead, and check it with the <a href="/jsonl-validator">JSONL Validator</a>.</li>
        </ul>
        <p>
          For JavaScript messages like &quot;Unexpected token &lt; in JSON at position 0&quot;,
          see the full guide to <a href="/unexpected-token-in-json">Unexpected Token in JSON</a>; empty or
          cut-off text is covered in <a href="/unexpected-end-of-json-input">Unexpected End of JSON Input</a>.
          Errors while <em>writing</em> JSON have their own guides:
          <a href="/converting-circular-structure-to-json"> Converting Circular Structure to JSON</a> (JavaScript) and
          <a href="/object-is-not-json-serializable"> Object Is Not JSON Serializable</a> (Python).
          To fix most of these mistakes in one click, paste your JSON into
          <a href="/json-repair"> JSON Repair</a>.
        </p>

        <h2 id="cannot-coerce">Supabase: Cannot coerce the result to a single JSON object</h2>
        <p>
          This one is not a syntax error in your JSON. It comes from Supabase (and
          PostgREST, the API layer under it) when you ask for exactly one row
          with <code>.single()</code> but the query finds zero rows or more than
          one. The response has HTTP status 406 and looks like this:
        </p>
        <pre className="result-output">{`{
  "code": "PGRST116",
  "message": "Cannot coerce the result to a single JSON object",
  "details": "The result contains 0 rows",
  "hint": null
}`}</pre>
        <p>
          The <code>details</code> line tells you which case you hit: 0 rows
          means nothing matched your filter, and a bigger number means several
          rows matched. Here is what each method returns, tested with
          supabase-js (postgrest-js 2.120):
        </p>
        <table>
          <thead>
            <tr><th>Rows found</th><th><code>.single()</code></th><th><code>.maybeSingle()</code></th></tr>
          </thead>
          <tbody>
            <tr><td>1</td><td>the row as an object</td><td>the row as an object</td></tr>
            <tr><td>0</td><td>error PGRST116, status 406</td><td><code>data</code> is <code>null</code>, no error</td></tr>
            <tr><td>2 or more</td><td>error PGRST116, status 406</td><td>error PGRST116: &quot;JSON object requested, multiple (or no) rows returned&quot;</td></tr>
          </tbody>
        </table>
        <p><strong>How to fix it:</strong></p>
        <ul>
          <li><strong>The row may not exist</strong> (a profile that is not created yet, a wrong ID): use <code>.maybeSingle()</code> and check for <code>null</code>. Do this for reads only. On <code>update()</code> or <code>delete()</code>, <code>.maybeSingle()</code> counts the rows in your app after the database has already made the change, so it cannot stop a write that hit too many rows. Filter by the primary key instead.</li>
          <li><strong>Several rows match</strong>: make the filter unique, for example by the primary key, or add <code>.limit(1)</code> before <code>.single()</code> if any one of them is fine.</li>
          <li><strong>You expected a row but got 0</strong>: check the filter value, and check your Row Level Security policies, because rows you are not allowed to see are not returned.</li>
        </ul>
        <pre className="result-output">{`const { data, error } = await supabase
  .from('profiles')
  .select()
  .eq('id', userId)
  .maybeSingle()

if (error) throw error
if (data === null) {
  // no profile yet: show a "create profile" screen
}`}</pre>

        <h2>Frequently Asked Questions</h2>

        <h3>Why does the error point to the wrong line?</h3>
        <p>
          The parser only notices a problem when it reads something it does
          not expect. For a missing comma, that is usually the start of the
          next line, so the real mistake is often on the line before.
        </p>

        <h3>Is JSON the same as a JavaScript object?</h3>
        <p>
          No. JSON is stricter. It needs double quotes, does not allow
          comments or trailing commas, and only supports a few value types.
        </p>

        <h3>Can I convert fixed JSON to a spreadsheet?</h3>
        <p>
          Yes. Once your JSON is valid, use the{' '}
          <a href="/json-to-csv">JSON to CSV Converter</a> to open it in Excel
          or Google Sheets.
        </p>

        <h3>{"Why does Safari only say \"Expected '}'\"?"}</h3>
        <p>
          Safari&apos;s JSON parser does not report a line or column, and it uses
          this one message for a missing comma, a key without quotes, a quote
          inside a string and a number with a leading zero. Check the same text
          in a JSON validator, or in Chrome or Firefox, to find the exact spot.
        </p>

        <h3>What does &quot;JSON.parse: unexpected character at line 1 column 1&quot; mean?</h3>
        <p>
          This is Firefox&apos;s message when the first character is not valid
          JSON. Most often the server sent an HTML page instead of JSON, or the
          value was the text <code>undefined</code>. Print the raw response to
          see what arrived.
        </p>

        <h3>What does PGRST116 mean in Supabase?</h3>
        <p>
          You used <code>.single()</code>, but the query found zero rows or more
          than one. Use <code>.maybeSingle()</code> when the row may not exist, or
          make the filter match exactly one row.
        </p>
      </section>

      <footer className="site-footer">
        <a href="/convert-json-to-excel">JSON to Excel</a>{' | '}
        <a href="/json-vs-xml">JSON vs XML</a>{' | '}
        <a href="/how-to-open-json-file">How to Open JSON</a>{' | '}
        <a href="/what-is-json">What Is JSON?</a>{' | '}
        <a href="/json-viewer">JSON Viewer</a>{' | '}
        <a href="/">JSON Formatter</a>
        {' | '}
        <a href="/json-validator">JSON Validator</a>
        {' | '}
        <a href="/json-to-csv">JSON to CSV Converter</a>
        {' | '}
        <a href="/csv-to-json">CSV to JSON Converter</a>
        {' | '}
        <a href="/json-to-xml">JSON to XML Converter</a>
        {' | '}
        <a href="/about">About</a>
        {' | '}
        <a href="/privacy-policy">Privacy Policy</a>
        {' | '}
        <a href="/terms">Terms</a>
        {' | '}
        <a href="/disclaimer">Disclaimer</a>
        {' | '}
        <a href="/contact">Contact</a>
      </footer>
    </div>
  )
}

export default JsonErrorsGuide