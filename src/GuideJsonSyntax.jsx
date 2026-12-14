import { ArticlePage, Code } from './ArticlePage.jsx'

function GuideJsonSyntax() {
  return (
    <ArticlePage
      h1="JSON Syntax Rules: Data Types and Format"
      intro="The complete JSON syntax on one page: the six data types, the rules for keys, strings and numbers, and the mistakes that make JSON invalid."
      updated="December 11, 2026"
      faqKey="json-syntax-rules"
      related={[
        ['/json-validator', 'JSON Validator'],
        ['/common-json-errors', 'Common JSON Errors'],
        ['/what-is-json', 'What Is JSON?'],
        ['/', 'JSON Formatter'],
      ]}
    >
      <h2>The Six JSON Data Types</h2>
      <table>
        <thead>
          <tr><th>Type</th><th>Example</th><th>Notes</th></tr>
        </thead>
        <tbody>
          <tr><td>string</td><td><code>&quot;Hello&quot;</code></td><td>Always double quotes</td></tr>
          <tr><td>number</td><td><code>42</code>, <code>-3.14</code>, <code>1.5e3</code></td><td>No leading zeros, no NaN</td></tr>
          <tr><td>boolean</td><td><code>true</code>, <code>false</code></td><td>Lowercase only</td></tr>
          <tr><td>null</td><td><code>null</code></td><td>Lowercase only</td></tr>
          <tr><td>object</td><td><code>{'{"name": "Emily"}'}</code></td><td>Keys are strings</td></tr>
          <tr><td>array</td><td><code>[1, 2, 3]</code></td><td>Values can be mixed types</td></tr>
        </tbody>
      </table>

      <h2>A Valid JSON Example</h2>
      <Code label="Valid JSON">{`{
  "id": 1024,
  "name": "Emily Clark",
  "email": "emily.clark@example.com",
  "balance": 2500.75,
  "active": true,
  "manager": null,
  "skills": ["JSON", "React"],
  "address": { "city": "London", "country": "United Kingdom" }
}`}</Code>

      <h2>Rules for Objects and Arrays</h2>
      <ul>
        <li>Objects use curly braces <code>{'{ }'}</code>; arrays use square brackets <code>[ ]</code>.</li>
        <li>Each key and value is separated by a colon: <code>&quot;key&quot;: value</code>.</li>
        <li>Items are separated by commas, and there is <strong>no comma after the last item</strong>.</li>
        <li>Keys must be strings in double quotes. Keys should be unique in an object.</li>
        <li>The top level can be any value, but is usually an object or an array.</li>
      </ul>

      <h2>Rules for Strings</h2>
      <ul>
        <li>Use double quotes: <code>&quot;text&quot;</code>, never <code>&apos;text&apos;</code>.</li>
        <li>Real line breaks and tabs are not allowed inside a string; write <code>\n</code> and <code>\t</code>.</li>
        <li>Escape double quotes and backslashes: <code>\&quot;</code> and <code>\\</code>.</li>
        <li>Any character can be written as <code>\u</code> followed by four hex digits.</li>
      </ul>

      <h2>Rules for Numbers</h2>
      <ul>
        <li>Allowed: <code>0</code>, <code>-12</code>, <code>3.14</code>, <code>6.02e23</code>.</li>
        <li>Not allowed: leading zeros (<code>007</code>), a plus sign (<code>+1</code>), hex (<code>0xFF</code>), <code>.5</code>, <code>5.</code>, <code>NaN</code> or <code>Infinity</code>.</li>
        <li>Very large integers may lose precision in JavaScript; send them as strings if exact values matter.</li>
      </ul>

      <h2>Things JSON Does Not Allow</h2>
      <Code label="Invalid JSON (every line has a mistake)">{`{
  name: "Emily",            // key without quotes + a comment
  'city': 'London',         // single quotes
  "active": True,           // must be lowercase true
  "score": 007,             // leading zeros
  "tags": ["a", "b",],      // trailing comma
}`}</Code>
      <p>
        Paste that example into our <a href="/json-repair">JSON Repair</a> tool and
        it will fix every one of these problems automatically. To find the exact
        line of an error in your own data, use the <a href="/json-validator">JSON Validator</a>.
      </p>

      <h2>Valid or Invalid? 14 Mistakes and Their Error Messages</h2>
      <p>
        I ran each of these through <code>JSON.parse</code> in Node.js 24, which
        uses the same engine as Chrome. Other browsers word the messages
        differently, but every one of these is rejected.
      </p>
      <table>
        <thead>
          <tr><th>JSON</th><th>Rule broken</th><th>Error message (Chrome / Node)</th></tr>
        </thead>
        <tbody>
          <tr><td><code>{'{"a": 1,}'}</code></td><td>Trailing comma in object</td><td>Expected double-quoted property name</td></tr>
          <tr><td><code>[1, 2,]</code></td><td>Trailing comma in array</td><td>Unexpected token &apos;]&apos;</td></tr>
          <tr><td><code>{"{'a': 1}"}</code></td><td>Single quotes</td><td>Expected property name or &apos;{'}'}&apos;</td></tr>
          <tr><td><code>{'{a: 1}'}</code></td><td>Key without quotes</td><td>Expected property name or &apos;{'}'}&apos;</td></tr>
          <tr><td><code>{'{"n": 007}'}</code></td><td>Leading zeros</td><td>Unexpected number</td></tr>
          <tr><td><code>{'{"n": .5}'}</code></td><td>No digit before the point</td><td>Unexpected token &apos;.&apos;</td></tr>
          <tr><td><code>{'{"n": +1}'}</code></td><td>Plus sign</td><td>Unexpected token &apos;+&apos;</td></tr>
          <tr><td><code>{'{"t": True}'}</code></td><td>Capital T</td><td>Unexpected token &apos;T&apos;</td></tr>
          <tr><td><code>{'{"n": NaN}'}</code></td><td>NaN is not a JSON value</td><td>Unexpected token &apos;N&apos;</td></tr>
          <tr><td><code>{'{"a": undefined}'}</code></td><td>undefined is not a JSON value</td><td>Unexpected token &apos;u&apos;</td></tr>
          <tr><td><code>{'{"a": 1 // note }'}</code></td><td>Comments</td><td>Expected &apos;,&apos; or &apos;{'}'}&apos; after property value</td></tr>
          <tr><td>a string with a real line break</td><td>Control character in string</td><td>Bad control character in string literal</td></tr>
          <tr><td><code>{'"it\\\'s"'}</code></td><td><code>{"\\'"}</code> is not a JSON escape</td><td>Bad escaped character</td></tr>
          <tr><td><code>{'{"a": 1}{"b": 2}'}</code></td><td>Two values at the top level</td><td>Unexpected non-whitespace character after JSON</td></tr>
        </tbody>
      </table>
      <p>
        The message usually points just after the real mistake. For a trailing
        comma, for example, the parser complains about the <code>{'}'}</code> that
        follows it.
      </p>

      <h2>Surprising Things That Are Valid JSON</h2>
      <ul>
        <li><strong>A single value at the top level.</strong> <code>&quot;hello&quot;</code>, <code>42</code> and <code>null</code> on their own are complete JSON documents.</li>
        <li><strong>An empty key.</strong> <code>{'{"": 1}'}</code> is valid.</li>
        <li><strong>Duplicate keys.</strong> <code>{'{"a": 1, "a": 2}'}</code> parses without an error. Both JavaScript and Python keep the last value, so you get <code>{'{"a": 2}'}</code>. Avoid duplicates anyway, because other tools may behave differently.</li>
        <li><strong>An escaped slash.</strong> <code>&quot;a\/b&quot;</code> is the same as <code>&quot;a/b&quot;</code>.</li>
        <li><strong>Emoji as escapes.</strong> Characters outside the basic range are written as two <code>\u</code> escapes: <code>&quot;\uD83D\uDE00&quot;</code> is 😀.</li>
        <li><strong>Huge numbers.</strong> <code>1e400</code> is valid JSON, but JavaScript and Python both read it as Infinity.</li>
      </ul>

      <h2>All JSON Escape Sequences</h2>
      <table>
        <thead>
          <tr><th>Escape</th><th>Meaning</th></tr>
        </thead>
        <tbody>
          <tr><td><code>\&quot;</code></td><td>Double quote</td></tr>
          <tr><td><code>\\</code></td><td>Backslash</td></tr>
          <tr><td><code>\/</code></td><td>Forward slash (optional)</td></tr>
          <tr><td><code>\b</code></td><td>Backspace</td></tr>
          <tr><td><code>\f</code></td><td>Form feed</td></tr>
          <tr><td><code>\n</code></td><td>New line</td></tr>
          <tr><td><code>\r</code></td><td>Carriage return</td></tr>
          <tr><td><code>\t</code></td><td>Tab</td></tr>
          <tr><td><code>\uXXXX</code></td><td>Any character by its four-digit hex code, e.g. <code>\u00e9</code> is é</td></tr>
        </tbody>
      </table>
      <p>
        That is the complete list. Anything else after a backslash, such as{' '}
        <code>{"\\'"}</code> or <code>\x41</code>, makes the JSON invalid. A single
        quote needs no escape inside a JSON string.
      </p>

      <h2>Big Integers Lose Precision in JavaScript</h2>
      <p>
        JSON itself has no size limit for numbers, but JavaScript stores them as
        64-bit floating point. Integers above 9,007,199,254,740,991 can change
        when parsed:
      </p>
      <Code label="JavaScript">{`JSON.parse('{"id": 9007199254740993}').id
// 9007199254740992  (the last digit changed)`}</Code>
      <p>
        Python&apos;s <code>json.loads</code> keeps the exact integer. If a
        JavaScript app must read the value, send large IDs as strings, like{' '}
        <code>&quot;id&quot;: &quot;9007199254740993&quot;</code>.
      </p>

      <h2>Where Real Parsers Bend the Rules</h2>
      <h3>Python accepts and writes NaN</h3>
      <p>
        Python&apos;s <code>json</code> module is more relaxed than the standard.{' '}
        <code>json.loads(&apos;{'{"n": NaN}'}&apos;)</code> works, and{' '}
        <code>json.dumps(float(&quot;nan&quot;))</code> writes <code>NaN</code>, which
        JavaScript and most other parsers then reject. Pass{' '}
        <code>allow_nan=False</code> to get an error instead:
      </p>
      <Code label="Python">{`json.dumps({"a": float("nan")})                   # '{"a": NaN}'  (not valid JSON)
json.dumps({"a": float("nan")}, allow_nan=False)  # ValueError`}</Code>
      <h3>JavaScript changes values silently</h3>
      <p>
        <code>JSON.stringify</code> never produces invalid JSON, but it changes
        what cannot be represented:
      </p>
      <Code label="JavaScript">{`JSON.stringify({ a: NaN, b: Infinity, c: undefined, d: () => 1, e: new Date(0) })
// '{"a":null,"b":null,"e":"1970-01-01T00:00:00.000Z"}'`}</Code>
      <p>
        NaN and Infinity become <code>null</code>, <code>undefined</code> and
        functions disappear, and dates become ISO strings.
      </p>

      <h3>Need comments or trailing commas?</h3>
      <p>
        Standard JSON has neither. Some config files use JSONC (JSON with
        comments, as in VS Code settings) or JSON5, which also allows single
        quotes and trailing commas. Our <a href="/json5-formatter">JSON5 and JSONC Formatter</a>{' '}
        formats these files with their comments kept, and can turn them into
        standard JSON.
      </p>

      <h2>Whitespace and Encoding</h2>
      <p>
        Spaces, tabs and line breaks between values are ignored, so the same JSON
        can be minified or pretty printed. JSON text should be encoded as UTF-8,
        and the official media type is <code>application/json</code>. Some editors save files as
        UTF-16 or add a BOM by default, which breaks many parsers. The guide to{' '}
        <a href="/how-to-create-json-file">creating a JSON file</a> shows which save settings work.
      </p>

      <h2>Check Your JSON Against These Rules</h2>
      <p>
        Paste your JSON into the <a href="/json-validator">JSON Validator</a> to find
        the exact line and column of any rule that is broken. If a parser shows
        a message like &quot;Unexpected token&quot;, the guide to
        <a href="/unexpected-token-in-json"> Unexpected Token in JSON</a> explains
        which rule it points to, and <a href="/json-repair">JSON Repair</a> fixes the
        most common ones automatically.
      </p>
      <p>
        Want the rules, escape sequences and the code for eight languages on one page? See the{' '}
        <a href="/json-cheat-sheet">JSON Cheat Sheet</a>.
      </p>
    </ArticlePage>
  )
}

export default GuideJsonSyntax
