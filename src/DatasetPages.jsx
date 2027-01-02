// The six Datasets pages. Each shows free JSON data with Copy / Download.
import { DatasetPage, Code } from './ArticlePage.jsx'
import {
  HTTP_STATUS_CODES,
  PROGRAMMING_LANGUAGES,
  FILE_EXTENSIONS,
  PACKAGE_JSON_TEMPLATE,
  TSCONFIG_TEMPLATE,
} from './datasets.js'
import { LANGUAGES } from './datasets2.js'

export function LanguageCodesPage() {
  const differentB = { sq: 'alb', hy: 'arm', eu: 'baq', my: 'bur', zh: 'chi', cs: 'cze', nl: 'dut', fr: 'fre', ka: 'geo', de: 'ger', el: 'gre', is: 'ice', mk: 'mac', mi: 'mao', ms: 'may', fa: 'per', ro: 'rum', sk: 'slo', bo: 'tib', cy: 'wel' }
  return (
    <DatasetPage
      h1="ISO 639-1 Language Codes List in JSON"
      intro={`All ${LANGUAGES.length} two-letter ISO 639-1 language codes with their three-letter ISO 639-2 codes, English names and native names, as free JSON to copy or download.`}
      data={LANGUAGES}
      fileName="language-codes.json"
      license
      faqKey="language-codes-json"
      related={[
        ['/datasets', 'Countries, currencies and more datasets'],
        ['/json-to-csv', 'Turn this list into CSV'],
        ['/json-to-typescript', 'Generate TypeScript types'],
        ['/programming-languages-json', 'Programming languages JSON'],
      ]}
    >
      <h2>About This Dataset</h2>
      <p>
        Each item has four fields: <code>code</code> (ISO 639-1, two letters),{' '}
        <code>iso639_2</code> (ISO 639-2/T, three letters), <code>name</code> (the
        English name) and <code>nativeName</code> (the name in the language
        itself).
      </p>
      <ul>
        <li>The list of codes comes from the ISO 639-2 registration authority at the Library of Congress, which lists all {LANGUAGES.length} two-letter codes.</li>
        <li>English and native names come from Unicode CLDR, the same data browsers use. Where CLDR has no native name, <code>nativeName</code> is <code>null</code> instead of a guess.</li>
        <li>For three codes the official name is kept because CLDR uses a different one: <code>tl</code> is Tagalog (CLDR says Filipino), <code>tw</code> is Twi (CLDR says Akan) and <code>bn</code> is Bengali (CLDR says Bangla).</li>
      </ul>

      <h2>How to Use It</h2>
      <p>Look up a language by its code in JavaScript:</p>
      <Code label="JavaScript (Node.js or a bundler)">{`import languages from './language-codes.json' with { type: 'json' }

const byCode = Object.fromEntries(languages.map((l) => [l.code, l]))
byCode.ur.name        // "Urdu"
byCode.ur.nativeName  // "اردو"
byCode.de.iso639_2    // "deu"`}</Code>
      <p>And in Python:</p>
      <Code label="Python">{`import json

with open("language-codes.json", encoding="utf-8") as f:
    languages = json.load(f)

by_code = {l["code"]: l for l in languages}
print(by_code["fr"]["nativeName"])  # français`}</Code>
      <p>
        If you only need the English name of one code in a browser, you do not
        need a file at all. <code>Intl.DisplayNames</code> is built in:
      </p>
      <Code label="JavaScript">{`new Intl.DisplayNames(['en'], { type: 'language' }).of('ur')       // "Urdu"
new Intl.DisplayNames(['en'], { type: 'language' }).of('en-US')    // "American English"
new Intl.DisplayNames(['en'], { type: 'language' }).of('zh-Hant')  // "Traditional Chinese"`}</Code>
      <p>
        A JSON file is still handy when you need the full list, for example to
        fill a language dropdown, or the same names on the server and in every
        browser.
      </p>

      <h2>ISO 639-1, ISO 639-2 and Tags Like en-US</h2>
      <ul>
        <li><strong>ISO 639-1</strong> codes have two letters (<code>en</code>, <code>ur</code>). There are {LANGUAGES.length} of them, for widely used languages.</li>
        <li><strong>ISO 639-2</strong> codes have three letters and cover many more languages. For {Object.keys(differentB).length} languages there are two versions: a terminology code (T) and an older bibliographic code (B), for example German <code>deu</code> (T) and <code>ger</code> (B). This list uses the T code.</li>
        <li><strong>Language tags</strong> such as <code>en-US</code> or <code>zh-Hant</code> are used in the HTML <code>lang</code> attribute and the <code>Accept-Language</code> header. They start with a code from this list and add a region or script.</li>
      </ul>

      <h2>All Language Codes</h2>
      <table>
        <thead>
          <tr><th>Code</th><th>ISO 639-2</th><th>Language</th><th>Native name</th></tr>
        </thead>
        <tbody>
          {LANGUAGES.map((l) => (
            <tr key={l.code}>
              <td><code>{l.code}</code></td>
              <td>{l.iso639_2}{differentB[l.code] ? ` / ${differentB[l.code]}` : ''}</td>
              <td>{l.name}</td>
              <td>{l.nativeName || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DatasetPage>
  )
}

export function HttpStatusCodesPage() {
  const groups = ['Informational', 'Success', 'Redirection', 'Client Error', 'Server Error']
  return (
    <DatasetPage
      h1="HTTP Status Codes List in JSON"
      intro={`All ${HTTP_STATUS_CODES.length} standard HTTP status codes with their names, categories and plain-English meanings, as free JSON to copy or download.`}
      data={HTTP_STATUS_CODES}
      fileName="http-status-codes.json"
      updated="January 2, 2027"
      license
      faqKey="http-status-codes-json"
      related={[
        ['/json-to-csv', 'Turn this list into CSV'],
        ['/json-to-typescript', 'Generate TypeScript types'],
        ['/json-path', 'Query it with JSONPath'],
        ['/programming-languages-json', 'Programming languages JSON'],
      ]}
    >
      <h2>What the Status Code Groups Mean</h2>
      <ul>
        <li><strong>1xx Informational</strong>: the request was received and is still being processed.</li>
        <li><strong>2xx Success</strong>: the request worked.</li>
        <li><strong>3xx Redirection</strong>: the client must go to another URL.</li>
        <li><strong>4xx Client Error</strong>: something is wrong with the request.</li>
        <li><strong>5xx Server Error</strong>: the server failed to handle a valid request.</li>
      </ul>

      <h2 id="fetch-tested">What fetch Does With Each Status (Tested)</h2>
      <p>
        We pointed <code>fetch</code> at a small test server in Chromium 161, Firefox 162 and WebKit 27.2 (the
        engine of Safari). All three behaved the same, except for the error messages:
      </p>
      <table>
        <thead>
          <tr><th>Response</th><th>What fetch did</th></tr>
        </thead>
        <tbody>
          <tr><td>404 or 500 with a JSON body</td><td>Did not throw. <code>response.ok</code> was <code>false</code>, and <code>response.json()</code> read the body fine.</td></tr>
          <tr><td>204 No Content</td><td><code>response.ok</code> was <code>true</code>, but <code>response.json()</code> threw, because the body is empty.</td></tr>
          <tr><td>500 with an HTML error page</td><td><code>response.json()</code> threw, because the body is HTML.</td></tr>
          <tr><td>POST, then 301, 302 or 303</td><td>Followed the redirect as a <strong>GET</strong> and dropped the body.</td></tr>
          <tr><td>POST, then 307 or 308</td><td>Followed the redirect as a <strong>POST</strong> and sent the body again.</td></tr>
        </tbody>
      </table>
      <p>The errors from <code>response.json()</code> differ by browser:</p>
      <table>
        <thead>
          <tr><th>Browser</th><th>204 (empty body)</th><th>500 (HTML body)</th></tr>
        </thead>
        <tbody>
          <tr><td>Chrome</td><td><code>Unexpected end of JSON input</code></td><td><code>Unexpected token &apos;&lt;&apos;, &quot;&lt;!DOCTYPE &quot;... is not valid JSON</code></td></tr>
          <tr><td>Firefox</td><td><code>JSON.parse: unexpected end of data at line 1 column 1 of the JSON data</code></td><td><code>JSON.parse: unexpected character at line 1 column 1 of the JSON data</code></td></tr>
          <tr><td>Safari</td><td colSpan={2}><code>The string did not match the expected pattern.</code> (the same message for both)</td></tr>
        </tbody>
      </table>
      <p>
        On the server side, Express removes the body for you: <code>res.status(204).json({'{'} deleted: true {'}'})</code>{' '}
        sent an empty body with no Content-Type in our test (Express 5.3). So a client that always calls{' '}
        <code>response.json()</code> breaks on every 204. A safe helper:
      </p>
      <pre className="result-output">{`async function getJson(url, options) {
  const response = await fetch(url, options)
  if (!response.ok) {
    throw new Error(\`HTTP \${response.status}\`)
  }
  if (response.status === 204) return null
  return response.json()
}`}</pre>
      <p>
        If you moved an API and clients send POST requests to the old address, redirect with 307 or 308, not
        301 or 302, or the POST becomes a GET without its body. More on the JSON errors in{' '}
        <a href="/unexpected-end-of-json-input">Unexpected end of JSON input</a> and{' '}
        <a href="/unexpected-token-in-json">Unexpected token in JSON</a>.
      </p>

      {groups.map((group) => (
        <div key={group}>
          <h3>{group}</h3>
          <table>
            <thead>
              <tr><th>Code</th><th>Name</th><th>Meaning</th></tr>
            </thead>
            <tbody>
              {HTTP_STATUS_CODES.filter((s) => s.category === group).map((s) => (
                <tr key={s.code}><td>{s.code}</td><td>{s.name}</td><td>{s.description}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </DatasetPage>
  )
}

export function ProgrammingLanguagesPage() {
  return (
    <DatasetPage
      h1="Programming Languages List in JSON"
      intro={`${PROGRAMMING_LANGUAGES.length} popular programming languages with the year they first appeared, their creators, typing and file extensions, as free JSON.`}
      data={PROGRAMMING_LANGUAGES}
      fileName="programming-languages.json"
      license
      faqKey="programming-languages-json"
      related={[
        ['/file-extensions-json', 'File extensions & MIME types JSON'],
        ['/json-to-excel', 'Download as Excel'],
        ['/json-sorter', 'Sort the JSON'],
        ['/http-status-codes-json', 'HTTP status codes JSON'],
      ]}
    >
      <h2>About This Dataset</h2>
      <p>
        Use this list for dropdown menus, test data, quizzes, charts or demos.
        Each item has <code>name</code>, <code>firstAppeared</code> (year),
        <code> createdBy</code>, <code>typing</code> (static or dynamic) and
        <code> extensions</code>.
      </p>
      <table>
        <thead>
          <tr><th>Language</th><th>First appeared</th><th>Created by</th><th>Typing</th></tr>
        </thead>
        <tbody>
          {[...PROGRAMMING_LANGUAGES]
            .sort((a, b) => a.firstAppeared - b.firstAppeared)
            .map((lang) => (
              <tr key={lang.name}>
                <td>{lang.name}</td>
                <td>{lang.firstAppeared}</td>
                <td>{lang.createdBy}</td>
                <td>{lang.typing}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </DatasetPage>
  )
}

export function FileExtensionsPage() {
  return (
    <DatasetPage
      h1="File Extensions and MIME Types List (JSON)"
      intro={`${FILE_EXTENSIONS.length} common file extensions with their MIME types (content types) and categories, as free JSON for servers, uploads and downloads.`}
      data={FILE_EXTENSIONS}
      fileName="file-extensions-mime-types.json"
      updated="December 23, 2026"
      license
      faqKey="file-extensions-json"
      related={[
        ['/programming-languages-json', 'Programming languages JSON'],
        ['/json-to-csv', 'Convert to CSV'],
        ['/json-path', 'Query with JSONPath'],
        ['/how-to-open-json-file', 'How to open a JSON file'],
      ]}
    >
      <h2>What Is the MIME Type for JSON?</h2>
      <p>
        The MIME type (media type) for JSON is <strong><code>application/json</code></strong>, defined in RFC 8259.
        A server sends it in the response header <code>Content-Type: application/json</code>, and a client sends
        the same header when it posts JSON. JSON is always UTF-8 on the web, so no <code>charset</code> parameter is
        needed. <code>text/json</code> is not a registered type.
      </p>
      <table>
        <thead>
          <tr><th>Format</th><th>MIME type</th></tr>
        </thead>
        <tbody>
          <tr><td>JSON</td><td><code>application/json</code></td></tr>
          <tr><td>JSON-LD (linked data)</td><td><code>application/ld+json</code></td></tr>
          <tr><td>JSON Patch</td><td><code>application/json-patch+json</code></td></tr>
          <tr><td>API error details (RFC 9457)</td><td><code>application/problem+json</code></td></tr>
          <tr><td>JSON Lines / NDJSON</td><td><code>application/x-ndjson</code> (common, not registered)</td></tr>
        </tbody>
      </table>
      <p>
        Any type ending in <code>+json</code> is JSON underneath, so JSON tools can read it. More about the format in
        the <a href="/json-cheat-sheet">JSON Cheat Sheet</a> and <a href="/json-lines">JSON Lines</a>.
      </p>

      <h2>How to Set the JSON Content-Type in Code</h2>
      <p>Sending JSON from the browser with <code>fetch</code>:</p>
      <pre className="result-output">{`fetch('/api/users', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'Ali' }),
})`}</pre>
      <p>Answering with JSON from a Node.js server:</p>
      <pre className="result-output">{`res.setHeader('Content-Type', 'application/json')
res.end(JSON.stringify({ ok: true }))`}</pre>
      <p>
        In Python, <code>requests.post(url, json=data)</code> turns the data into JSON and sets{' '}
        <code>Content-Type: application/json</code> for you. If an API answers with{' '}
        <code>415 Unsupported Media Type</code>, check that this header is set.
      </p>

      <h2 id="wrong-content-type">What Happens When the Content-Type Is Wrong (Tested)</h2>
      <p>
        I sent the same body, <code>{'{"name":"Ali"}'}</code>, to an Express 5.3 server
        using <code>express.json()</code> and to a Flask 3.1 server using{' '}
        <code>request.get_json()</code>, changing only the <code>Content-Type</code> header:
      </p>
      <table>
        <thead>
          <tr><th>Content-Type sent</th><th>Express (Node.js)</th><th>Flask (Python)</th></tr>
        </thead>
        <tbody>
          <tr><td><code>application/json</code></td><td>parsed</td><td>parsed</td></tr>
          <tr><td><code>application/json; charset=utf-8</code></td><td>parsed</td><td>parsed</td></tr>
          <tr><td><code>Application/JSON</code></td><td>parsed</td><td>parsed</td></tr>
          <tr><td><code>text/plain;charset=UTF-8</code> (fetch without the header)</td><td><code>req.body</code> is <code>undefined</code>, status 200</td><td>415 Unsupported Media Type</td></tr>
          <tr><td>no Content-Type at all</td><td><code>req.body</code> is <code>undefined</code>, status 200</td><td>415 Unsupported Media Type</td></tr>
          <tr><td><code>application/x-www-form-urlencoded</code></td><td><code>req.body</code> is <code>undefined</code>, status 200</td><td>415 Unsupported Media Type</td></tr>
          <tr><td><code>application/vnd.api+json</code></td><td><code>req.body</code> is <code>undefined</code></td><td>parsed</td></tr>
          <tr><td><code>application/problem+json</code></td><td><code>req.body</code> is <code>undefined</code></td><td>parsed</td></tr>
          <tr><td><code>application/json</code> with broken JSON</td><td>400 Bad Request</td><td>400 Bad Request</td></tr>
        </tbody>
      </table>
      <p>What this means in practice:</p>
      <ul>
        <li>
          <strong>Forgetting the header is a silent bug in Express.</strong> If you pass a string
          body to <code>fetch</code> without headers, fetch sends{' '}
          <code>text/plain;charset=UTF-8</code>. Express does not complain. It answers 200, and{' '}
          <code>req.body</code> is simply <code>undefined</code>. Flask is louder and returns 415.
        </li>
        <li>
          <strong>The charset and letter case do not matter.</strong> Both servers accepted{' '}
          <code>; charset=utf-8</code> and <code>Application/JSON</code>.
        </li>
        <li>
          <strong>Types ending in <code>+json</code></strong> work in Flask out of the box. Express only
          reads <code>application/json</code> by default, so add the other types yourself:
        </li>
      </ul>
      <pre className="result-output">{`app.use(express.json({ type: ['application/json', 'application/*+json'] }))`}</pre>
      <p>
        In Flask, <code>request.get_json(force=True)</code> parses the body whatever the header says.
        Use it only when you cannot fix the client. Responses are more forgiving:{' '}
        <code>response.json()</code> in fetch parsed a JSON body that the server labelled{' '}
        <code>text/plain</code> without any error, because it does not check the header.
      </p>

      <h2>How to Use This List</h2>
      <p>
        Servers send a MIME type in the <code>Content-Type</code> header so the
        browser knows how to handle a file. Use this list to set the right type
        for downloads, check uploads or build a file picker.
      </p>
      <table>
        <thead>
          <tr><th>Extension</th><th>MIME type</th><th>Description</th></tr>
        </thead>
        <tbody>
          {FILE_EXTENSIONS.map((item) => (
            <tr key={item.extension}>
              <td>{item.extension}</td>
              <td><code>{item.mimeType}</code></td>
              <td>{item.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DatasetPage>
  )
}

const PACKAGE_FIELDS = [
  ['name', 'The package name. Lowercase, no spaces; must be unique if you publish to npm.'],
  ['version', 'The version, using semantic versioning: MAJOR.MINOR.PATCH.'],
  ['description, keywords', 'Help people find the package on npm.'],
  ['homepage, bugs, repository', 'Links to the project website, issue tracker and source code.'],
  ['license', 'The license, for example MIT or Apache-2.0.'],
  ['type', '"module" lets you use import/export in .js files; leave it out for CommonJS (require).'],
  ['main, types, exports', 'Which files other projects load when they import your package.'],
  ['files', 'Which files are included when you publish to npm.'],
  ['engines', 'Which Node.js versions the project supports.'],
  ['scripts', 'Commands you run with npm run, like npm run build or npm test.'],
  ['dependencies', 'Packages needed to run the project.'],
  ['devDependencies', 'Packages only needed while developing, such as linters and test tools.'],
]

export function PackageJsonPage() {
  return (
    <DatasetPage
      h1="package.json Template and Example"
      intro="A clean, modern package.json template for Node.js and JavaScript projects, with every field explained in plain English. Copy it or download it."
      data={PACKAGE_JSON_TEMPLATE}
      fileName="package.json"
      updated="November 8, 2026"
      faqKey="package-json-template"
      related={[
        ['/tsconfig-json-template', 'tsconfig.json template'],
        ['/json-validator', 'Validate your package.json'],
        ['/json-comments', 'Can JSON have comments?'],
        ['/', 'JSON Formatter'],
      ]}
    >
      <h2>What Each Field Means</h2>
      <table>
        <thead>
          <tr><th>Field</th><th>What it is for</th></tr>
        </thead>
        <tbody>
          {PACKAGE_FIELDS.map(([field, text]) => (
            <tr key={field}><td><code>{field}</code></td><td>{text}</td></tr>
          ))}
        </tbody>
      </table>
      <h2>Tips</h2>
      <ul>
        <li>Run <code>npm init -y</code> to create a basic package.json, then copy the fields you need from this template.</li>
        <li>Add packages with <code>npm install name</code> or <code>npm install -D name</code> instead of editing versions by hand.</li>
        <li>package.json must be valid JSON: no comments and no trailing commas. Check it with our <a href="/json-validator">JSON Validator</a>.</li>
      </ul>
    </DatasetPage>
  )
}

const TSCONFIG_OPTIONS = [
  ['target', 'The JavaScript version to output. ES2022 works in Node.js 18+ and modern browsers.'],
  ['module, moduleResolution', 'NodeNext follows how Node.js loads ES modules and CommonJS. For a Vite or webpack app, use "ESNext" and "Bundler".'],
  ['lib', 'Which built-in type definitions are available. Add "DOM" for browser code.'],
  ['outDir, rootDir', 'Where the compiled files go, and where your source files are.'],
  ['strict', 'Turns on all strict type checks. Strongly recommended.'],
  ['esModuleInterop', 'Makes importing CommonJS packages with import work smoothly.'],
  ['skipLibCheck', 'Skips type checking of .d.ts files in node_modules, for faster builds.'],
  ['forceConsistentCasingInFileNames', 'Catches imports that differ only in upper/lower case.'],
  ['resolveJsonModule', 'Lets you import .json files.'],
  ['declaration, sourceMap', 'Writes .d.ts type files and source maps for debugging.'],
  ['noUncheckedIndexedAccess', 'Treats array and object lookups as possibly undefined, which prevents many bugs.'],
  ['include, exclude', 'Which folders TypeScript checks and which it ignores.'],
]

export function TsconfigPage() {
  return (
    <DatasetPage
      h1="tsconfig.json Template and Recommended Settings"
      intro="A recommended tsconfig.json for modern TypeScript projects on Node.js, with every option explained. Copy it or download it."
      data={TSCONFIG_TEMPLATE}
      fileName="tsconfig.json"
      updated="November 8, 2026"
      faqKey="tsconfig-json-template"
      related={[
        ['/package-json-template', 'package.json template'],
        ['/json-to-typescript', 'JSON to TypeScript'],
        ['/json-comments', 'JSON comments and JSONC'],
        ['/', 'JSON Formatter'],
      ]}
    >
      <h2>What Each Option Does</h2>
      <table>
        <thead>
          <tr><th>Option</th><th>What it does</th></tr>
        </thead>
        <tbody>
          {TSCONFIG_OPTIONS.map(([option, text]) => (
            <tr key={option}><td><code>{option}</code></td><td>{text}</td></tr>
          ))}
        </tbody>
      </table>
      <h2>Tips</h2>
      <ul>
        <li>Run <code>npx tsc --init</code> to create a tsconfig.json with every option listed as a comment.</li>
        <li>Check the compiled settings with <code>npx tsc --showConfig</code>.</li>
        <li>
          tsconfig.json may contain comments (it is read as JSONC), but plain JSON
          like this template works with every tool. Read more in our{' '}
          <a href="/json-comments">JSON comments guide</a>, and format a tsconfig.json
          that has comments with the <a href="/json5-formatter">JSON5 and JSONC Formatter</a>.
        </li>
        <li>
          Importing <code>.json</code> files in TypeScript needs <code>resolveJsonModule</code>.
          See <a href="/json-in-typescript">JSON in TypeScript</a> for that and for typing
          parsed JSON, and use the <a href="/package-json-template">package.json template</a>{' '}
          next to this file.
        </li>
      </ul>
    </DatasetPage>
  )
}
