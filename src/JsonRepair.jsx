import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools, ToolPanel } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { parseJsonLenientExact, describeFixes } from './toolUtils.js'
import { restoreBigNumbers } from './exactNumbers.js'
import QuickAnswer from './QuickAnswer.jsx'
import { safeFix } from './safeFix.js'
import { diffLines } from './textDiff.js'
import DiffRows from './DiffRows.jsx'

const bigNote = (n) => (n ? ` ${n === 1 ? '1 large number' : `${n} large numbers`} kept exactly as written.` : '')

// A broken record with many typical mistakes, to show what the tool can fix.
const SAMPLE = [
  '{',
  '  // Customer record copied from JavaScript',
  '  id: 1024,',
  "  'name': 'Emily Clark',",
  '  "email": "emily.clark@example.com"',
  '  "isActive": True,',
  '  "manager": None,',
  '  "skills": ["JSON" "React", "API",],',
  '  "address": {"city": "London", "country": "United Kingdom",},',
  '}',
].join('\n')

// At most this many changed lines are listed under the result.
const MAX_CHANGE_ROWS = 400

// The fixes made, line by line: each original line (red) right above its fixed
// version (green), with the exact characters that changed highlighted.
// safeFix keeps the line layout, so line numbers match the input box.
function RepairChanges({ text }) {
  const trimmed = text.trim()
  const firstLine = text.slice(0, text.indexOf(trimmed)).split('\n').length - 1
  let rows
  try {
    rows = diffLines(trimmed, safeFix(trimmed, {}), false, false, { interleave: true })
  } catch {
    return null
  }
  const changed = rows
    .filter((row) => row.type !== 'same')
    .map((row) => (row.oldLine ? { ...row, oldLine: row.oldLine + firstLine } : row))
  if (changed.length === 0) return null
  const lineCount = new Set(changed.map((row) => row.oldLine).filter(Boolean)).size
  return (
    <ToolPanel
      title="What changed"
      statusLeft={`${lineCount} ${lineCount === 1 ? 'line' : 'lines'} changed · red: your text, green: fixed · numbers are lines in your input`}
    >
      <div className="text-diff">
        <DiffRows rows={changed.slice(0, MAX_CHANGE_ROWS)} showNewLine={false} />
        {changed.length > MAX_CHANGE_ROWS && (
          <div className="text-diff-more">…and {changed.length - MAX_CHANGE_ROWS} more changed lines.</div>
        )}
      </div>
    </ToolPanel>
  )
}

function JsonRepair() {
  return (
    <ConverterPage
      h1="JSON Repair – Fix Broken JSON Online"
      intro="Paste broken JSON and repair it in one click. Missing commas, quotes, comments, brackets and more are fixed automatically."
      inputTitle="Broken JSON"
      outputTitle="Repaired JSON"
      inputPlaceholder="Paste your broken JSON here, or drop a file..."
      sample={SAMPLE}
      outputType="json"
      download={{ fileName: 'repaired.json', mimeType: 'application/json' }}
      actions={[
        {
          label: 'Repair JSON',
          run: (text) => {
            const { data, report, bigNumbers } = parseJsonLenientExact(text, 'JSON')
            return {
              output: restoreBigNumbers(JSON.stringify(data, null, 2)),
              message: (report ? describeFixes(report) : 'Your JSON was already valid. It has been formatted.') + bigNote(bigNumbers),
              extra: report ? <RepairChanges text={text} /> : null,
            }
          },
        },
      ]}
    >
      <section className="seo-content">
        <QuickAnswer slug="json-repair" label="In short" />
        <h2>What Is a JSON Repair Tool?</h2>
        <p>
          A JSON repair tool takes JSON that will not parse and fixes the
          mistakes for you. Broken JSON often comes from copying JavaScript
          objects, Python output, log files or AI answers. Instead of hunting
          for one missing comma, paste it here and get valid JSON back.
        </p>

        <h2>How to Repair JSON</h2>
        <ol>
          <li>Paste your broken JSON into the box, or click Sample to see an example.</li>
          <li>Click Repair JSON, or press Ctrl + Enter.</li>
          <li>Read the list of fixes, and check the What changed box under the result to see each fixed line.</li>
          <li>Click Copy or Download.</li>
        </ol>

        <h2>What It Fixes</h2>
        <ul>
          <li>Missing commas between values, and trailing commas before {'}'} or ].</li>
          <li>Missing colons, and = or , used instead of a colon.</li>
          <li>Single quotes and curly quotes, and keys without quotes.</li>
          <li>// and /* */ comments.</li>
          <li>Real line breaks and tabs inside strings.</li>
          <li>Python True, False and None.</li>
          <li>Missing closing quotes and missing {'}'} or ] at the end.</li>
        </ul>
        <p>
          Text inside your strings is never changed. If something cannot be
          fixed safely, the broken line is marked in red so you can fix it by hand.
        </p>

        <h2>Example</h2>
        <Code label="Broken">{`{
  name: 'Emily Clark',
  "active": True,
  "tags": ["json" "api",],
}`}</Code>
        <Code label="Repaired">{`{
  "name": "Emily Clark",
  "active": true,
  "tags": [
    "json",
    "api"
  ]
}`}</Code>
        <p>
          The tool reports exactly what it changed: <em>Fixed 6 problems: quotes
          added around a key, single quote changed to double quote,
          True/False/None changed to true/false/null, missing comma added,
          trailing comma removed (×2).</em>
        </p>
        <p>
          Under the result, the <strong>What changed</strong> box lists every line
          that was fixed: your original line in red with its line number, and the
          fixed line in green right below it. The characters that were added or
          removed are highlighted, so a single added comma or quote is easy to
          see. Lines that needed no fix are not shown. To compare any two texts
          yourself, use <a href="/text-compare">Text Compare</a>.
        </p>

        <h2>Where Broken JSON Comes From</h2>
        <ul>
          <li><strong>JavaScript objects</strong> copied from code or the browser console have unquoted keys, single quotes and trailing commas.</li>
          <li><strong>Python output</strong> from <code>print(dict)</code> uses single quotes and <code>True</code>, <code>False</code>, <code>None</code>. Use <code>json.dumps()</code> instead of <code>print()</code> to get real JSON.</li>
          <li><strong>AI chat answers</strong> often add comments, explanations or a missing bracket at the end.</li>
          <li><strong>Log files and cut-off responses</strong> lose their last characters, so closing brackets are missing.</li>
          <li><strong>Word processors and chat apps</strong> replace straight quotes with curly quotes (“ ”), which JSON does not accept.</li>
        </ul>

        <h2>Repair, Then Check</h2>
        <p>
          After repairing, read the list of fixes to make sure the result is
          what you meant, especially when a bracket was added at the end. Then
          explore the data in the <a href="/json-viewer">JSON Viewer</a> or check it
          against a schema with the <a href="/json-schema-validator">JSON Schema Validator</a>.
          To understand a specific error message, see
          <a href="/unexpected-token-in-json"> Unexpected Token in JSON</a>.
        </p>

        <FaqSection faqs={FAQS['json-repair']} />

        <RelatedTools
          links={[
            ['/', 'JSON Formatter'],
            ['/json-validator', 'JSON Validator'],
            ['/common-json-errors', 'Common JSON Errors'],
            ['/json-minifier', 'JSON Minifier'],
            ['/unexpected-token-in-json', 'Unexpected Token in JSON'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default JsonRepair
