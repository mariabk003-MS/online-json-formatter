import './App.css'
import NavBar from './NavBar.jsx'
import QuickAnswer from './QuickAnswer.jsx'

function WhatIsJson() {
  return (
    <div className="app">
      <NavBar />
      <h1>What Is JSON? A Beginner's Guide with Examples</h1>
      <p>
        Learn what JSON means, how it is written, and where it is used,
        explained in simple words.
      </p>

      <section className="seo-content">
        <p>Last updated: December 9, 2026</p>
        <QuickAnswer slug="what-is-json" />

        <h2>What Is JSON?</h2>
        <p>
          JSON is a simple text format for storing and sharing data. It is easy
          for people to read and easy for computers to process. Today, most
          websites, mobile apps, and APIs use JSON to send data from one place
          to another.
        </p>

        <h2>What Does JSON Stand For?</h2>
        <p>
          JSON stands for JavaScript Object Notation. The name comes from
          JavaScript because the format looks like the way JavaScript writes
          objects. But JSON is not only for JavaScript. Almost every
          programming language, including Python, Java, PHP, and C#, can read
          and write JSON.
        </p>

        <h2>A Simple JSON Example</h2>
        <p>Here is a small JSON object that describes a person:</p>
        <pre className="result-output">{`{
  "name": "Ayesha",
  "age": 25,
  "city": "Lahore",
  "isStudent": false,
  "skills": ["HTML", "CSS", "JSON"]
}`}</pre>
        <p>
          Each line has a key (like "name") and a value (like "Ayesha"). The
          key and value are separated by a colon, and each pair is separated by
          a comma. Paste this example into our{' '}
          <a href="/json-viewer">JSON Viewer</a> to see it as a tree.
        </p>

        <h2>JSON Syntax Rules</h2>
        <ul>
          <li>Data is written as key/value pairs, for example "city": "Lahore".</li>
          <li>Keys must always be in double quotes.</li>
          <li>Text values must use double quotes, not single quotes.</li>
          <li>Pairs are separated by commas, with no comma after the last item.</li>
          <li>Curly braces {'{ }'} hold objects.</li>
          <li>Square brackets [ ] hold arrays (lists).</li>
          <li>Comments are not allowed.</li>
        </ul>

        <h2>JSON Data Types</h2>
        <p>A JSON value can be one of six types:</p>
        <ul>
          <li><strong>String:</strong> text in double quotes, such as "Hello".</li>
          <li><strong>Number:</strong> whole or decimal numbers, such as 42 or 3.14, without quotes.</li>
          <li><strong>Boolean:</strong> true or false, written without quotes.</li>
          <li><strong>Null:</strong> an empty value, written as null.</li>
          <li><strong>Object:</strong> a group of key/value pairs inside {'{ }'}.</li>
          <li><strong>Array:</strong> an ordered list of values inside [ ].</li>
        </ul>

        <h2>Who Created JSON?</h2>
        <p>
          JSON was described by Douglas Crockford in the early 2000s, as a
          simpler way for web pages and servers to exchange data than XML. It
          is now an official standard twice over: <strong>ECMA-404</strong> and{' '}
          <strong>RFC 8259</strong>. RFC 8259 also says that JSON sent between
          systems should use UTF-8 text. The official media type is{' '}
          <code>application/json</code>, and files use the <code>.json</code>{' '}
          extension (see <a href="/file-extensions-json">JSON file extensions and MIME type</a>).
        </p>

        <h2>Objects and Arrays Together (Nested JSON)</h2>
        <p>
          Real JSON data often puts objects inside arrays, and arrays inside
          objects. This is called nested JSON. Here is an order from an online
          shop:
        </p>
        <pre className="result-output">{`{
  "orderId": 1052,
  "customer": {
    "name": "Ali",
    "email": "ali@example.com"
  },
  "items": [
    { "product": "Keyboard", "price": 2500, "quantity": 1 },
    { "product": "Mouse", "price": 1200, "quantity": 2 }
  ],
  "paid": true
}`}</pre>
        <p>
          Here, "customer" is an object inside the order, and "items" is an
          array of objects. Our <a href="/">JSON Formatter</a> can make messy
          nested JSON like this easy to read.
        </p>

        <h2>Where Is JSON Used?</h2>
        <ul>
          <li>
            <strong>APIs:</strong> when an app asks a server for data, such as
            weather or prices, the answer usually comes back as JSON.
          </li>
          <li>
            <strong>Configuration files:</strong> many tools store settings in
            JSON files, such as package.json in JavaScript projects.
          </li>
          <li>
            <strong>Saving data:</strong> apps and some databases store records
            in JSON or a JSON-like format.
          </li>
          <li>
            <strong>Sharing data between systems:</strong> programs written in
            different languages can exchange data easily.
          </li>
        </ul>

        <h2>Reading and Writing JSON in Code</h2>
        <p>
          Every popular language has a built-in way to turn JSON text into data
          and back. In JavaScript you use <code>JSON.parse</code> and{' '}
          <code>JSON.stringify</code>:
        </p>
        <pre className="result-output">{`const text = '{"name": "Ayesha", "age": 25, "skills": ["HTML", "CSS"]}'

const person = JSON.parse(text)       // text -> object
console.log(person.name)              // Ayesha
console.log(person.skills.length)     // 2

console.log(JSON.stringify(person))   // object -> text
// {"name":"Ayesha","age":25,"skills":["HTML","CSS"]}`}</pre>
        <p>In Python the same job is done by the built-in <code>json</code> module:</p>
        <pre className="result-output">{`import json

person = json.loads('{"name": "Ayesha", "age": 25, "skills": ["HTML", "CSS"]}')
print(person["name"])        # Ayesha
print(json.dumps(person))    # {"name": "Ayesha", "age": 25, "skills": ["HTML", "CSS"]}`}</pre>
        <p>
          We ran both examples and the comments show the real output. More
          detail: <a href="/javascript-json-parse">JSON.parse in JavaScript</a> and{' '}
          <a href="/json-in-python">JSON in Python</a>.
        </p>

        <h2>JSON vs a JavaScript Object</h2>
        <p>
          JSON looks like a JavaScript object, but it is stricter. Code that
          works in JavaScript can be invalid JSON:
        </p>
        <table>
          <thead>
            <tr><th>Feature</th><th>JavaScript object</th><th>JSON</th></tr>
          </thead>
          <tbody>
            <tr><td>Keys</td><td>Quotes optional: <code>{'{ name: "Ali" }'}</code></td><td>Double quotes required: <code>{'{ "name": "Ali" }'}</code></td></tr>
            <tr><td>Strings</td><td>Single or double quotes</td><td>Double quotes only</td></tr>
            <tr><td>Comma after last item</td><td>Allowed</td><td>Not allowed</td></tr>
            <tr><td>Comments</td><td>Allowed</td><td>Not allowed</td></tr>
            <tr><td>Functions, <code>undefined</code></td><td>Allowed</td><td>Not possible. <code>JSON.stringify</code> leaves them out</td></tr>
            <tr><td><code>NaN</code>, <code>Infinity</code></td><td>Allowed</td><td>Not possible. <code>JSON.stringify</code> writes <code>null</code></td></tr>
          </tbody>
        </table>
        <p>You can see the last two rows in action:</p>
        <pre className="result-output">{`JSON.stringify({ name: "Ali", greet() {}, nickname: undefined, score: NaN })
// {"name":"Ali","score":null}`}</pre>
        <p>
          Single quotes, a trailing comma or a comment each make{' '}
          <code>JSON.parse</code> throw a <code>SyntaxError</code>. Our{' '}
          <a href="/json-repair">JSON Repair</a> tool fixes these automatically.
        </p>

        <h2>What JSON Cannot Do</h2>
        <ul>
          <li>
            <strong>No date type.</strong> A date becomes a string. After{' '}
            <code>JSON.stringify</code> and <code>JSON.parse</code>, a JavaScript{' '}
            <code>Date</code> comes back as the text{' '}
            <code>"2026-12-09T10:30:00.000Z"</code>, not as a date. You have to
            convert it yourself.
          </li>
          <li>
            <strong>Very large numbers can change.</strong> JSON itself has no
            size limit, but JavaScript stores numbers as 64-bit floats. In our
            test, <code>JSON.parse('{'{"id": 9007199254740993}'}')</code>{' '}
            returned <code>9007199254740992</code> in JavaScript, while Python
            kept <code>9007199254740993</code> exactly. Send long IDs as strings.
            Our tools keep big numbers exact.
          </li>
          <li>
            <strong>No comments.</strong> If you need notes in a config file,
            see <a href="/json-comments">JSON comments</a> for the options.
          </li>
          <li>
            <strong>No binary data.</strong> Images and files must be stored as
            a link or as Base64 text (try the{' '}
            <a href="/base64-encode-decode">Base64 encoder</a>).
          </li>
        </ul>

        <h2>JSON vs XML</h2>
        <p>
          XML is an older format that also stores data, but it uses opening and
          closing tags, so the same data takes more space:
        </p>
        <pre className="result-output">{`JSON:  { "name": "Ali", "age": 30 }

XML:   <person><name>Ali</name><age>30</age></person>`}</pre>
        <p>
          JSON is shorter and easier to read, which is why most modern APIs
          prefer it. XML is still used in some older systems and documents. If
          you need XML, use our{' '}
          <a href="/json-to-xml">JSON to XML Converter</a>.
        </p>

        <h2>How to Open and Read a JSON File</h2>
        <p>
          A JSON file ends with .json. You can open it in any text editor, such
          as Notepad or VS Code. Large files are hard to read as plain text, so
          these tools can help:
        </p>
        <ol>
          <li>
            Paste the content into our <a href="/">JSON Formatter</a> to add
            clean indentation.
          </li>
          <li>
            Use the <a href="/json-viewer">JSON Viewer</a> to open and close
            sections like folders.
          </li>
          <li>
            Use the <a href="/json-to-csv">JSON to CSV Converter</a> to open the
            data in Excel or Google Sheets.
          </li>
        </ol>

        <h2>Common JSON Mistakes</h2>
        <p>
          Small mistakes make JSON invalid, such as a missing comma, single
          quotes, or a comma after the last item. If your JSON shows an error,
          paste it into our <a href="/json-validator">JSON Validator</a> to find
          the exact line, or read our{' '}
          <a href="/common-json-errors">Common JSON Errors guide</a> for
          examples and fixes.
        </p>

        <h2>Where to Go Next</h2>
        <ul>
          <li>Learn every rule in <a href="/json-syntax-rules">JSON Syntax Rules</a>, or keep the <a href="/json-cheat-sheet">JSON Cheat Sheet</a> open.</li>
          <li>Make your first file: <a href="/how-to-create-json-file">How to Create a JSON File</a>.</li>
          <li>Use JSON in code: <a href="/javascript-json-parse">JSON.parse in JavaScript</a> or <a href="/json-in-python">JSON in Python</a>.</li>
          <li>Make messy JSON readable: <a href="/pretty-print-json">How to Pretty Print JSON</a>.</li>
          <li>Compare formats: <a href="/json-vs-yaml">JSON vs YAML</a>, <a href="/json-vs-xml">JSON vs XML</a> and <a href="/json-vs-csv">JSON vs CSV</a>.</li>
          <li>Opening a .json file on your computer? See <a href="/how-to-open-json-file">How to Open a JSON File</a>.</li>
          <li>Got an error? Read <a href="/unexpected-token-in-json">Unexpected Token in JSON</a>.</li>
          <li>Practice with real data from the <a href="/datasets">free JSON datasets</a>.</li>
        </ul>

        <h2>Frequently Asked Questions</h2>

        <h3>Is JSON a programming language?</h3>
        <p>
          No. JSON is a data format, not a programming language. It only stores
          data. It cannot run code or do calculations.
        </p>

        <h3>Is JSON hard to learn?</h3>
        <p>
          No. Once you understand keys, values, objects, and arrays, you can
          read most JSON in a few minutes.
        </p>

        <h3>What is the difference between a JSON object and a JSON array?</h3>
        <p>
          An object stores named values inside {'{ }'}, like "name": "Ali". An
          array stores a list of values in order inside [ ], like ["red",
          "green"].
        </p>

        <h3>Can JSON store images?</h3>
        <p>
          Not directly. JSON stores text, numbers, true/false, and null. Images
          are usually stored as a link (URL) or as encoded text.
        </p>

        <h3>What is the file extension for JSON?</h3>
        <p>JSON files use the .json extension.</p>
      </section>

      <footer className="site-footer">
        <a href="/convert-json-to-excel">JSON to Excel</a>{' | '}
        <a href="/json-vs-xml">JSON vs XML</a>{' | '}
        <a href="/how-to-open-json-file">How to Open JSON</a>{' | '}
        <a href="/">JSON Formatter</a>
        {' | '}
        <a href="/json-viewer">JSON Viewer</a>
        {' | '}
        <a href="/json-validator">JSON Validator</a>
        {' | '}
        <a href="/json-to-xml">JSON to XML</a>
        {' | '}
        <a href="/json-to-csv">JSON to CSV Converter</a>
        {' | '}
        <a href="/csv-to-json">CSV to JSON Converter</a>
        {' | '}
        <a href="/common-json-errors">JSON Errors Guide</a>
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

export default WhatIsJson