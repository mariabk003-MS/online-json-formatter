import { useState } from 'react'
import './App.css'
import './ToolPage.css'
import NavBar from './NavBar.jsx'
import QuickAnswer from './QuickAnswer.jsx'
import SiteFooter from './SiteFooter.jsx'
import CodeEditor from './CodeEditor.jsx'
import { ToolPanel, Tool, EmptyBox, Messages, FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { describeText } from './toolUtils.js'
import { diffLines } from './textDiff.js'

const SAMPLE_OLD = `Dear Emily,

Thank you for your order #A-100.
Your keyboard will be shipped on Monday.
The total price is £49.99.

Best regards,
City Electronics`

const SAMPLE_NEW = `Dear Emily,

Thank you for your order #A-100.
Your keyboard and mouse will be shipped on Tuesday.
The total price is £69.49.
You can track your parcel online.

Best regards,
City Electronics`

function TextCompare() {
  const [left, setLeft] = useState('')
  const [right, setRight] = useState('')
  const [rows, setRows] = useState(null)
  const [onlyChanges, setOnlyChanges] = useState(false)
  const [ignoreCase, setIgnoreCase] = useState(false)
  const [ignoreSpaces, setIgnoreSpaces] = useState(false)
  const [error, setError] = useState('')

  function reset() {
    setRows(null)
    setError('')
  }

  function compare() {
    if (!left && !right) {
      setError('Please paste text into both boxes first.')
      return
    }
    try {
      setRows(diffLines(left, right, ignoreCase, ignoreSpaces))
      setError('')
    } catch (err) {
      setRows(null)
      setError(err.message)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      compare()
    }
  }

  const added = rows ? rows.filter((row) => row.type === 'added').length : 0
  const removed = rows ? rows.filter((row) => row.type === 'removed').length : 0
  const shown = rows ? rows.filter((row) => !onlyChanges || row.type !== 'same') : []

  return (
    <div className="app tool-page compare-page">
      <NavBar />
      <h1>Text Compare – Find the Difference Between Two Texts</h1>
      <p>
        Compare two texts line by line and see exactly what was added or
        removed, with the changed words highlighted inside each line. Works for
        code, config files, letters and lists.
      </p>

      <div className="editor-layout">
        <ToolPanel
          title="Original text"
          tools={<Tool onClick={() => { setLeft(''); reset() }}>Clear</Tool>}
          statusRight={describeText(left)}
        >
          <CodeEditor
            value={left}
            placeholder="Paste the original text here..."
            onChange={(text) => {
              setLeft(text)
              reset()
            }}
            onKeyDown={handleKeyDown}
            onFileDrop={async (file) => {
              setLeft(await file.text())
              reset()
            }}
          />
        </ToolPanel>
        <ToolPanel
          title="Changed text"
          tools={<Tool onClick={() => { setRight(''); reset() }}>Clear</Tool>}
          statusRight={describeText(right)}
        >
          <CodeEditor
            value={right}
            placeholder={'Paste the changed text here...\n\nTip: press Ctrl + Enter to compare.'}
            onChange={(text) => {
              setRight(text)
              reset()
            }}
            onKeyDown={handleKeyDown}
            onFileDrop={async (file) => {
              setRight(await file.text())
              reset()
            }}
          />
        </ToolPanel>
      </div>

      <div className="action-bar">
        <button type="button" className="action-primary" onClick={compare} title="Shortcut: Ctrl + Enter">
          Compare Text
        </button>
        <button
          type="button"
          className="action-secondary"
          onClick={() => {
            setLeft(right)
            setRight(left)
            reset()
          }}
        >
          ⇄ Swap
        </button>
        <Tool
          onClick={() => {
            setLeft(SAMPLE_OLD)
            setRight(SAMPLE_NEW)
            reset()
          }}
        >
          Sample
        </Tool>
        <Tool onClick={() => { setLeft(''); setRight(''); reset() }}>Clear all</Tool>
      </div>
      <div className="options-row">
        <label className="option">
          <input type="checkbox" checked={ignoreCase} onChange={(event) => { setIgnoreCase(event.target.checked); reset() }} />
          Ignore upper / lower case
        </label>
        <label className="option">
          <input type="checkbox" checked={ignoreSpaces} onChange={(event) => { setIgnoreSpaces(event.target.checked); reset() }} />
          Ignore extra spaces
        </label>
      </div>

      <Messages error={error} />

      <ToolPanel
        title="Differences"
        badge={
          rows && (
            <span className={`status-badge ${added || removed ? 'status-bad' : 'status-ok'}`}>
              {added || removed ? `${added} added · ${removed} removed` : '✓ Identical'}
            </span>
          )
        }
        tools={
          rows && (
            <label className="option">
              <input type="checkbox" checked={onlyChanges} onChange={(event) => setOnlyChanges(event.target.checked)} />
              Only show changes
            </label>
          )
        }
        statusLeft={rows ? `${rows.length} lines compared` : 'Not compared yet'}
      >
        {!rows && <EmptyBox>The differences will appear here.</EmptyBox>}
        {rows && (
          <div className="text-diff">
            {shown.map((row, index) => (
              <div key={index} className={`text-diff-row text-diff-${row.type}`}>
                <span className="text-diff-num">{row.oldLine || ''}</span>
                <span className="text-diff-num">{row.newLine || ''}</span>
                <span className="text-diff-mark">{row.type === 'added' ? '+' : row.type === 'removed' ? '−' : ''}</span>
                <span className="text-diff-text">
                  {row.parts
                    ? row.parts.map((part, k) => (part.changed ? <mark key={k}>{part.text}</mark> : part.text))
                    : row.text || ' '}
                </span>
              </div>
            ))}
            {shown.length === 0 && <EmptyBox>No differences found.</EmptyBox>}
          </div>
        )}
      </ToolPanel>

      <section className="seo-content">
        <QuickAnswer slug="text-compare" label="In short" />
        <h2>What Is a Text Compare Tool?</h2>
        <p>
          A text compare tool (also called a diff checker) shows the
          differences between two versions of a text. Lines that were added are
          green, lines that were removed are red, and unchanged lines stay
          plain, each with its old and new line number. When only part of a
          line changed, the exact words are highlighted, so you do not have to
          read both lines letter by letter.
        </p>

        <h2>How to Compare Two Texts</h2>
        <ol>
          <li>Paste the original text on the left and the changed text on the right, or drop a file on each box.</li>
          <li>Click Compare Text, or press Ctrl + Enter.</li>
          <li>Turn on Only show changes to hide the lines that are the same.</li>
          <li>Use Ignore case or Ignore extra spaces to skip small differences.</li>
        </ol>

        <h2>Features</h2>
        <ul>
          <li>Line-by-line comparison with old and new line numbers.</li>
          <li>Added and removed lines in clear colors.</li>
          <li>Changed words highlighted inside each line, so a new date or price stands out.</li>
          <li>Options to ignore case and extra spaces.</li>
          <li>Works with code, CSV, logs, config files and normal text.</li>
          <li>Runs in your browser. Your text is never uploaded.</li>
        </ul>

        <h2>How to Read the Result</h2>
        <p>
          Lines that exist only in the original text are marked as removed,
          lines that exist only in the changed text are marked as added, and
          lines that are the same in both stay plain. A changed line shows up as
          a pair: the old version marked as removed and the new version marked as
          added, right below it. Inside the pair, the words that changed get a
          stronger color (crossed out in the old line), and the words that stayed
          the same keep the normal color.
        </p>
        <p>
          For example, if <code>Shipped on Monday</code> became{' '}
          <code>Shipped on Tuesday</code>, only <code>Monday</code> and{' '}
          <code>Tuesday</code> are highlighted. Numbers stay whole, so a price
          change from 49.99 to 69.49 is shown as one change, not as a few
          changed digits. When two lines have no word in common, the whole line
          is simply marked as removed or added.
        </p>

        <h2>When to Ignore Case or Spaces</h2>
        <ul>
          <li><strong>Ignore extra spaces</strong> when comparing code or text that was re-indented, so only real changes are shown.</li>
          <li><strong>Ignore case</strong> when comparing lists of names, emails or keywords where <code>Apple</code> and <code>apple</code> mean the same thing.</li>
          <li>Leave both off when every character matters, for example passwords in a config file or exact legal text.</li>
        </ul>

        <h2>Common Uses</h2>
        <ul>
          <li>Find what changed between two versions of an article, contract or email.</li>
          <li>Compare two log files to spot a new error.</li>
          <li>Check a config file on your computer against the one on a server.</li>
          <li>Review code changes when you are not using Git.</li>
        </ul>
        <p>
          Comparing JSON? Use <a href="/json-compare">JSON Compare</a> instead: it
          ignores formatting and key order and shows the exact path of each
          change, which a line-by-line diff cannot do.
        </p>

        <FaqSection faqs={FAQS['text-compare']} />

        <RelatedTools
          links={[
            ['/json-compare', 'JSON Compare'],
            ['/json-sorter', 'JSON Sorter'],
            ['/', 'JSON Formatter'],
            ['/url-encode-decode', 'URL Encode / Decode'],
          ]}
        />
      </section>

      <SiteFooter />
    </div>
  )
}

export default TextCompare
