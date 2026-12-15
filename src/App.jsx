import { useEffect, useRef, useState } from 'react'
import './App.css'
import './ToolPage.css'
import NavBar from './NavBar.jsx'
import { safeFix } from './safeFix.js'
import { sortJson, removeNulls } from './jsonTransform.js'
import CodeEditor from './CodeEditor.jsx'
import JsonHighlight from './JsonHighlight.jsx'
import { JsonTreeView } from './JsonTree.jsx'
import { JsonGraph } from './JsonGraph.jsx'
import { ToolPanel, Tool, StatusBadge, Tabs, EmptyBox, Messages, MoreMenu, OpenInMenu } from './ToolLayout.jsx'
import { parseExact, restoreBigNumbers, unprotectValue } from './exactNumbers.js'
import {
  getErrorLocation,
  useLiveJsonCheck,
  describeText,
  formatSize,
  downloadText,
  readTextFile,
  describeFixes,
  makeShareCode,
  readShareCode,
  fetchText,
  printText,
  useJsonHandoff,
} from './toolUtils.js'
import QuickAnswer from './QuickAnswer.jsx'

// Links longer than this may not work in every browser or chat app.
const MAX_SHARE_LINK = 30000

function App() {
  const [json, setJson] = useState('')
  const [result, setResult] = useState('')
  const [parsed, setParsed] = useState(undefined)
  const [resultVersion, setResultVersion] = useState(0)
  const [error, setError] = useState('')
  const [errorLocation, setErrorLocation] = useState(null)
  const [success, setSuccess] = useState('')
  const [indent, setIndent] = useState('2')
  const [outputTab, setOutputTab] = useState('code')
  const [cursor, setCursor] = useState({ line: 1, column: 1 })
  const [autoFormat, setAutoFormat] = useState(true)
  const [sortKeys, setSortKeys] = useState(false)
  const [dropNulls, setDropNulls] = useState(false)
  // 'format' or 'minify': the last button used, so changing an option can redo it.
  const lastAction = useRef('format')
  const [urlBoxOpen, setUrlBoxOpen] = useState(false)
  const [urlValue, setUrlValue] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const fileInputRef = useRef(null)

  // Checks the input while the user types, so we can show ✓ / ✗ and the error line.
  const liveCheck = useLiveJsonCheck(json)

  // The input is NOT saved, for privacy. Remove any copy an older version saved.
  useEffect(() => {
    try {
      localStorage.removeItem('formatter-input')
    } catch {
      // Storage can be blocked. Nothing to remove then.
    }
  }, [])

  // JSON sent from another tool with "Open in".
  useJsonHandoff((text, message) => formatInto(text, message))

  // Opening a share link (#json=...) or a ?url=... link loads that JSON.
  useEffect(() => {
    const hash = window.location.hash.match(/^#json=(.+)$/)
    const urlParam = new URLSearchParams(window.location.search).get('url')
    if (hash) {
      readShareCode(hash[1])
        .then((text) => formatInto(text, 'Shared JSON opened.'))
        .catch(() => showError('This share link is broken or incomplete. Please ask for the link again.'))
    } else if (urlParam) {
      loadFromUrl(urlParam)
    }
    // Runs once when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function getIndent() {
    return indent === 'tab' ? '\t' : Number(indent)
  }

  function showError(message, location = null) {
    setResult('')
    setParsed(undefined)
    setSuccess('')
    setError(message)
    setErrorLocation(location)
  }

  function showSuccess(message) {
    setError('')
    setErrorLocation(null)
    setSuccess(message)
  }

  function showResult(text, data) {
    setResult(text)
    setParsed(data)
    setResultVersion((v) => v + 1)
  }

  // Applies the Sort keys / Remove nulls options to the result (never to the input),
  // shows it, and returns a short note such as "Keys sorted A to Z." ('' when off).
  function showCleaned(data, minify, options = { sortKeys, dropNulls }) {
    let value = data
    const notes = []
    if (options.dropNulls) {
      const cleaned = removeNulls(value)
      value = cleaned.value
      notes.push(cleaned.removed === 1 ? '1 null value removed.' : `${cleaned.removed} null values removed.`)
    }
    if (options.sortKeys) {
      value = sortJson(value)
      notes.push('Keys sorted A to Z.')
    }
    const text = minify ? JSON.stringify(value) : JSON.stringify(value, null, getIndent())
    // Big numbers were kept as markers while parsing; put the original digits back.
    showResult(restoreBigNumbers(text), unprotectValue(value))
    return notes.join(' ')
  }

  const withNote = (message, note) => (note ? `${message} ${note}` : message)

  // Numbers too big for JavaScript (19-digit ids, long decimals) are kept exactly as written.
  function parseWithFix(text) {
    try {
      const { value, count } = parseExact(text)
      return { parsed: value, fixedText: null, report: null, bigNumbers: count }
    } catch {
      const report = {}
      const fixed = safeFix(text.trim(), report)
      const { value, count } = parseExact(fixed)
      return { parsed: value, fixedText: fixed, report, bigNumbers: count }
    }
  }

  const bigNote = (count) =>
    count ? `${count === 1 ? '1 large number' : `${count} large numbers`} kept exactly as written.` : ''

  // Shows where the ORIGINAL input is broken (line, column and a pointer).
  function showParseError(prefix) {
    let location = null
    let message = ''
    try {
      JSON.parse(json)
    } catch (err) {
      location = getErrorLocation(json, err)
      message = err.message
    }
    // Add the line/column only if the browser's message does not already say it.
    const where =
      location && !/line \d+/.test(message)
        ? ` (line ${location.line}, column ${location.column})`
        : ''
    showError(
      `${prefix}${where}. ${message} Please correct the input near the marked spot.`,
      location
    )
  }

  function fixAndFormatJSON(options) {
    if (!json.trim()) {
      showError('Please paste your JSON first.')
      return
    }

    lastAction.current = 'format'
    try {
      const { parsed, fixedText, report, bigNumbers } = parseWithFix(json)
      const note = [showCleaned(parsed, false, options), bigNote(bigNumbers)].filter(Boolean).join(' ')

      if (fixedText) {
        setJson(fixedText)
        showSuccess(withNote(describeFixes(report), note))
      } else {
        showSuccess(withNote('Valid JSON! Formatted successfully.', note))
      }
    } catch {
      showParseError('Could not safely fix this JSON')
    }
  }

  function minifyJSON(options) {
    if (!json.trim()) {
      showError('Please paste your JSON first.')
      return
    }

    lastAction.current = 'minify'
    try {
      const { parsed, report, bigNumbers } = parseWithFix(json)
      const note = [showCleaned(parsed, true, options), bigNote(bigNumbers)].filter(Boolean).join(' ')
      showSuccess(
        withNote(report ? `JSON minified. ${describeFixes(report)}` : 'JSON minified successfully!', note)
      )
    } catch {
      showParseError('Could not minify this JSON')
    }
  }

  // Ctrl + Enter (or Cmd + Enter on Mac) runs Fix & Format.
  // Ticking an option updates a result that is already shown.
  function changeOption(change) {
    const options = { sortKeys, dropNulls, ...change }
    setSortKeys(options.sortKeys)
    setDropNulls(options.dropNulls)
    if (!result) return
    if (lastAction.current === 'minify') minifyJSON(options)
    else fixAndFormatJSON(options)
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      fixAndFormatJSON()
    }
  }

  function handleInputChange(text) {
    setJson(text)
    setShareUrl('')
    setError('')
    setErrorLocation(null)
    setSuccess('')
    setResult('')
    setParsed(undefined)
  }

  // A short, real-looking customer record with 2 small mistakes, so visitors
  // see the red error line and can fix it with one click.
  function loadSample() {
    handleInputChange(
      [
        '{',
        '  "id": 1024,',
        '  "name": "Emily Clark",',
        '  "email": "emily.clark@example.com",',
        '  "isActive": true,',
        '  "balance": 2500.75,',
        '  "manager": null,',
        '  "skills": ["JSON", "React", "API"]',
        '  "address": {',
        '    "city": "London",',
        '    "country": "United Kingdom",',
        '  }',
        '}',
      ].join('\n')
    )
    setSuccess('Sample loaded with 2 small mistakes. Click Fix & Format JSON to repair them.')
  }

  function clearAll() {
    handleInputChange('')
  }

  // Used by both the Upload button and drag & drop.
  async function readFile(file) {
    try {
      const text = await readTextFile(file)
      handleInputChange(text)
      showSuccess(`"${file.name}" loaded. Now click Fix & Format JSON or Minify.`)
    } catch (err) {
      showError(err.message)
    }
  }

  function handleFileUpload(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) readFile(file)
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(result)
      showSuccess('Result copied successfully!')
    } catch {
      setError('Could not copy. Please copy the result manually.')
      setSuccess('')
    }
  }

  function downloadJSON() {
    downloadText(result, 'formatted.json', 'application/json')
    showSuccess('JSON downloaded successfully!')
  }

  // Puts text in the input box and, when it can be read, formats it right away.
  function formatInto(text, message) {
    handleInputChange(text)
    try {
      const { parsed, fixedText, report, bigNumbers } = parseWithFix(text)
      lastAction.current = 'format'
      const note = [showCleaned(parsed, false), bigNote(bigNumbers)].filter(Boolean).join(' ')
      if (fixedText) setJson(fixedText)
      showSuccess(withNote(report ? `${message} ${describeFixes(report)}` : message, note))
    } catch {
      showSuccess(`${message} It has errors, so please check the red line.`)
    }
  }

  // Auto format: pasting JSON into an empty box formats it straight away.
  function handlePaste(event) {
    if (!autoFormat || json.trim()) return
    const text = event.clipboardData?.getData('text') || ''
    if (!text.trim()) return
    event.preventDefault()
    formatInto(text, 'Pasted and formatted automatically.')
  }

  async function shareLink() {
    if (!json.trim()) {
      showError('Please paste your JSON first, then choose Share link from the ⋯ menu.')
      return
    }
    try {
      const code = await makeShareCode(result || json)
      const link = `${window.location.origin}/#json=${code}`
      if (link.length > MAX_SHARE_LINK) {
        showError('This JSON is too large to share as a link. Please use Download and send the file instead.')
        return
      }
      setShareUrl(link)
      let copied = false
      try {
        await navigator.clipboard.writeText(link)
        copied = true
      } catch {
        // Some browsers block the clipboard. The link is still shown below to copy by hand.
      }
      showSuccess(
        `${copied ? 'Share link copied!' : 'Share link created. Copy it from the box below.'} Anyone with the link can open this JSON. The data is inside the link itself, not stored on our server.`
      )
    } catch {
      showError('Could not create the share link in this browser.')
    }
  }

  async function loadFromUrl(url = urlValue) {
    if (!url.trim()) {
      showError('Please enter the link to a JSON file.')
      return
    }
    try {
      const text = await fetchText(url.trim())
      setUrlBoxOpen(false)
      formatInto(text, 'JSON loaded from the link.')
    } catch (err) {
      showError(err.message)
    }
  }

  function printResult() {
    try {
      printText(result, 'Formatted JSON')
    } catch (err) {
      showError(err.message)
    }
  }

  // Puts the result back into the input box, e.g. to keep editing it.
  function useResultAsInput() {
    handleInputChange(result)
    showSuccess('Result moved to the input box.')
  }

  // The red line in the editor: the live check, or the last error shown.
  const errorLine = liveCheck?.location?.line || errorLocation?.line || null

  return (
    <div className="app tool-page">
      <NavBar />
      <h1>JSON Formatter &amp; Beautifier Online</h1>
      <p>
        Free JSON formatter, beautifier and validator that auto-fixes errors.
        Private: your data never leaves your browser.
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,.txt,application/json,text/plain"
        onChange={handleFileUpload}
        style={{ display: 'none' }}
      />

      <div className="editor-layout">
        <ToolPanel
          title="Input"
          badge={<StatusBadge check={liveCheck} />}
          tools={
            <>
              <Tool onClick={loadSample}>Sample</Tool>
              <Tool onClick={() => fileInputRef.current?.click()}>Upload</Tool>
              <Tool onClick={() => setUrlBoxOpen(!urlBoxOpen)} title="Load JSON from a link">URL</Tool>
              <Tool onClick={clearAll}>Clear</Tool>
            </>
          }
          statusLeft={`Ln ${cursor.line}, Col ${cursor.column}`}
          statusRight={describeText(json)}
          footer={
            // Main actions, right under the input so they are easy to find on phones too
            <>
              <div className="action-bar">
                <button type="button" className="action-primary" onClick={() => fixAndFormatJSON()} title="Shortcut: Ctrl + Enter">
                  Fix &amp; Format JSON
                </button>
                <button type="button" className="action-secondary" onClick={() => minifyJSON()}>
                  Minify
                </button>
                <label className="indent-select">
                  Indent
                  <select value={indent} onChange={(event) => setIndent(event.target.value)}>
                    <option value="2">2 spaces</option>
                    <option value="3">3 spaces</option>
                    <option value="4">4 spaces</option>
                    <option value="tab">Tab</option>
                  </select>
                </label>
              </div>
              <div className="options-row">
                <label className="option" title="When the box is empty, pasted JSON is formatted straight away">
                  <input
                    type="checkbox"
                    checked={autoFormat}
                    onChange={(event) => setAutoFormat(event.target.checked)}
                  />
                  Auto-format on paste
                </label>
                <label className="option" title="Sort the keys of every object from A to Z in the result">
                  <input type="checkbox" checked={sortKeys} onChange={(event) => changeOption({ sortKeys: event.target.checked })} />
                  Sort keys
                </label>
                <label className="option" title="Leave out every key whose value is null in the result">
                  <input type="checkbox" checked={dropNulls} onChange={(event) => changeOption({ dropNulls: event.target.checked })} />
                  Remove nulls
                </label>
              </div>
            </>
          }
        >
          {urlBoxOpen && (
            <form
              className="url-box"
              onSubmit={(event) => {
                event.preventDefault()
                loadFromUrl()
              }}
            >
              <input
                type="url"
                value={urlValue}
                onChange={(event) => setUrlValue(event.target.value)}
                placeholder="https://example.com/data.json"
                aria-label="Link to a JSON file"
                autoFocus
              />
              <button type="submit" className="tool">Load</button>
              <button type="button" className="tool" onClick={() => setUrlBoxOpen(false)}>Cancel</button>
            </form>
          )}
          <CodeEditor
            value={json}
            placeholder={'Paste your JSON here, or drop a .json file...\n\nTip: press Ctrl + Enter to fix and format.'}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            errorLine={errorLine}
            onCursor={setCursor}
            onFileDrop={readFile}
          />
        </ToolPanel>

        <ToolPanel
          title="Result"
          tabs={
            <Tabs
              value={outputTab}
              onChange={setOutputTab}
              options={[
                { value: 'code', label: 'Code' },
                { value: 'tree', label: 'Tree' },
                { value: 'graph', label: 'Graph' },
              ]}
            />
          }
          tools={
            <>
              <Tool onClick={copyResult} disabled={!result}>Copy</Tool>
              <OpenInMenu getText={() => result} disabled={!result} onError={showError} />
              <MoreMenu
                items={[
                  { label: 'Share link', onClick: shareLink, disabled: !json.trim() },
                  { label: 'Download .json', onClick: downloadJSON, disabled: !result },
                  { label: 'Use as input (edit)', onClick: useResultAsInput, disabled: !result },
                  { label: 'Print', onClick: printResult, disabled: !result },
                ]}
              />
            </>
          }
          statusLeft={result ? `${result.split('\n').length} lines` : 'No result yet'}
          statusRight={result ? formatSize(result) : ''}
        >
          {!result && <EmptyBox>Your formatted JSON will appear here.</EmptyBox>}
          {result && outputTab === 'code' && <JsonHighlight text={result} />}
          {result && outputTab === 'tree' && parsed !== undefined && (
            <JsonTreeView key={resultVersion} data={parsed} />
          )}
          {result && outputTab === 'graph' && parsed !== undefined && <JsonGraph data={parsed} />}
        </ToolPanel>
      </div>

      <Messages error={error} success={success} location={errorLocation} />
      {shareUrl && (
        <div className="share-box">
          <label htmlFor="share-link">Share link</label>
          <input id="share-link" readOnly value={shareUrl} onFocus={(event) => event.target.select()} />
          <button type="button" className="tool" onClick={() => setShareUrl('')}>Close</button>
          <p className="share-note">
            Your JSON is stored inside this link (after the #), which browsers never send to any server.
            Nothing is saved on our side. Anyone with the link can open it.
          </p>
        </div>
      )}

      <section className="seo-content">
        <QuickAnswer slug="json-formatter" label="In short" />
        <h2>What Is a JSON Formatter?</h2>
        <p>
          A JSON formatter is a free online tool that makes JSON data easier
          to read by adding consistent spacing and indentation. Use this
          Online JSON Formatter to format JSON and check whether your data
          has valid JSON syntax.
        </p>

        <h2>How to Use This JSON Formatter</h2>
        <ol>
          <li>Paste your JSON data into the Input box, or click Upload to open a .json or .txt file.</li>
          <li>Choose 2, 3 or 4 spaces, or Tab indentation.</li>
          <li>Click Fix &amp; Format JSON to format your data, or Minify to compress it into one line.</li>
          <li>Review the output in the result panel.</li>
          <li>Click Copy, or open the ⋯ menu next to Open in and choose Download .json to save your output.</li>
        </ol>

        <h2>Formatter, Validator, Repair or Viewer: Which One Do You Need?</h2>
        <table>
          <thead>
            <tr><th>Tool</th><th>Use it when you want to…</th></tr>
          </thead>
          <tbody>
            <tr><td>JSON Formatter (this page)</td><td>make JSON readable with indentation, fix small mistakes, or minify it to one line</td></tr>
            <tr><td><a href="/json-validator">JSON Validator</a></td><td>only check if JSON is valid and see the exact line and column of each error</td></tr>
            <tr><td><a href="/json-repair">JSON Repair</a></td><td>fix badly broken JSON from JavaScript, Python or AI output, and see every changed line</td></tr>
            <tr><td><a href="/json-viewer">JSON Viewer</a></td><td>explore a large file as a collapsible tree and search inside it</td></tr>
            <tr><td><a href="/json-editor">JSON Editor</a></td><td>change values in a tree without breaking commas and brackets</td></tr>
            <tr><td><a href="/json-compare">JSON Compare</a></td><td>find what changed between two JSON files, ignoring key order</td></tr>
          </tbody>
        </table>
        <p>
          Formatting valid JSON does not change your data: keys, values and
          their order stay the same, and only spaces and line breaks change.
          The result is different only when you turn on Sort keys or Remove
          nulls, or when broken JSON had to be fixed first, and the message
          under the tool tells you what was fixed.
        </p>

        <h2>Benefits of Our Online JSON Formatter</h2>
        <ul>
          <li>Format JSON into a readable structure.</li>
          <li>Choose your preferred indentation: 2, 3 or 4 spaces, or Tab.</li>
          <li>Minify JSON to remove extra spaces and reduce file size.</li>
          <li>Sort keys from A to Z and remove null values while you format, without changing your input.</li>
          <li>Large numbers stay exact: 19-digit IDs like <code>1849302746519283746</code> and long decimals are not rounded, unlike JSON.parse in JavaScript.</li>
          <li>Need to change values? Edit JSON as a tree, with undo, in the <a href="/json-editor">JSON Editor</a>.</li>
          <li>Upload JSON files directly from your computer.</li>
          <li>Check JSON syntax and see the exact line and column of any error.</li>
          <li>
            Fix common mistakes automatically: trailing or missing commas,
            missing colons, single quotes, unquoted keys, comments, line breaks
            inside strings, Python True/False/None and missing closing brackets.
          </li>
          <li>See a list of every fix that was made.</li>
          <li>Line numbers, live “Valid / Invalid” check and the error line highlighted in red.</li>
          <li>Colored result with line numbers, a Tree view you can expand and collapse, and a Graph view that draws your JSON as a diagram.</li>
          <li>Dark mode, full screen editing and drag &amp; drop file upload.</li>
          <li>Share your JSON with a private link (in the ⋯ menu), load JSON from a URL, auto-format on paste and print.</li>
          <li>Copy the formatted JSON, or download it from the ⋯ menu.</li>
          <li>Open the result in the JSON Viewer, Editor, Validator or a converter with one click, using Open in.</li>
          <li>Process JSON directly in your browser.</li>
        </ul>

        <h2>Frequently Asked Questions</h2>

        <h3>Is this JSON formatter free?</h3>
        <p>Yes. You can use this online JSON formatter for free.</p>

        <h3>Can this tool fix invalid JSON?</h3>
        <p>
          Yes, it can fix many common mistakes: trailing commas, missing commas
          or colons, single or curly quotes, keys without quotes, // and /* */
          comments, real line breaks inside strings, Python True/False/None and
          missing closing brackets. After fixing, it tells you exactly what was
          changed. If something cannot be fixed safely, it shows the line and
          column of the error so you can correct it yourself. To format a file
          and keep its comments, such as tsconfig.json, use the
          <a href="/json5-formatter"> JSON5 and JSONC Formatter</a>.
        </p>

        <h3>What does Minify JSON do?</h3>
        <p>
          Minify removes all extra spaces and line breaks, so your JSON fits
          on a single line. This makes the data smaller, which is useful for
          APIs and configuration files.
        </p>

        <h3>Is my uploaded JSON file sent to a server?</h3>
        <p>
          No. Uploaded files are read and processed inside your browser.
        </p>

        <h3>Can I sort JSON keys or remove null values?</h3>
        <p>
          Yes. Tick Sort keys to order the keys of every object from A to Z,
          or Remove nulls to leave out every key whose value is null. Both
          work with Fix &amp; Format and Minify and change only the result.
          Null items inside arrays are kept so list positions stay the same.
          For more sorting choices, use the <a href="/json-sorter">JSON Sorter</a>.
        </p>

        <h3>Can I download formatted JSON?</h3>
        <p>
          Yes. Open the ⋯ menu next to Share and choose Download .json to save
          the formatted result as a file.
        </p>

        <h3>How does the Share link work? Is it private?</h3>
        <p>
          Your JSON is compressed and placed inside the link itself, after the
          # sign. Browsers never send that part of a link to any server, so
          nothing is uploaded or stored on our side. The link keeps working for
          as long as you keep it, and anyone you give it to can open the JSON,
          so only share it with people who should see the data.
        </p>

        <h3>What happens when I load JSON from a URL?</h3>
        <p>
          Your browser downloads the file directly from the website you enter.
          It does not pass through our server. Some websites block this for
          security reasons (CORS); in that case, download the file and use
          Upload instead.
        </p>

        <h3>Can I convert JSON to CSV?</h3>
        <p>
          Yes. Use our free <a href="/json-to-csv">JSON to CSV Converter</a> to
          turn JSON data into a CSV file for Excel or Google Sheets.
        </p>
      </section>

      <footer className="site-footer">
        <a href="/convert-json-to-excel">JSON to Excel</a>{' | '}
        <a href="/json-vs-xml">JSON vs XML</a>{' | '}
        <a href="/how-to-open-json-file">How to Open JSON</a>{' | '}
        <a href="/what-is-json">What Is JSON?</a>{' | '}
        <a href="/json-viewer">JSON Viewer</a>{' | '}
        <a href="/json-to-csv">JSON to CSV Converter</a>
        {' | '}
                <a href="/csv-to-json">CSV to JSON Converter</a>
                {' | '}
                <a href="/about">About</a>
        {' | '}
        <a href="/json-validator">JSON Validator</a>
        {' | '}
        <a href="/json-compare">JSON Compare</a>
        {' | '}
        <a href="/json-repair">JSON Repair</a>
        {' | '}
        <a href="/json-to-yaml">JSON to YAML</a>
        {' | '}
        <a href="/xml-to-json">XML to JSON</a>
        {' | '}
        <a href="/tools">All Tools</a>
        {' | '}
        <a href="/common-json-errors">JSON Errors Guide</a>
        {' | '}
        <a href="/unexpected-token-in-json">Unexpected Token in JSON</a>
        {' | '}
        <a href="/pretty-print-json">How to Pretty Print JSON</a>
        {' | '}
        <a href="/json-to-xml">JSON to XML Converter</a>
        {' | '}
        <a href="/privacy-policy">Privacy Policy</a>
        {' | '}
        <a href="/terms">Terms</a>
        {' | '}
        <a href="/disclaimer">Disclaimer</a>
        {' | '}
        <a href="/contact">Contact</a>
        <div className="footer-badge">
          <a href="https://fazier.com/launches/onlinejsonhub.com" target="_blank" rel="noopener">
            <img src="/fazier-badge.svg" width="120" height="51" alt="Launched on Fazier" loading="lazy" />
          </a>
        </div>
      </footer>
    </div>
  )
}

export default App