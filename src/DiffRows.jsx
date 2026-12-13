// Shows rows from diffLines (textDiff.js): line numbers, + / − mark,
// and the changed words highlighted inside a changed line.
// Used by Text Compare and by JSON Repair's "What changed" box.
function DiffRows({ rows, showNewLine = true }) {
  return rows.map((row, index) => (
    <div key={index} className={`text-diff-row text-diff-${row.type}${showNewLine ? '' : ' text-diff-one-num'}`}>
      <span className="text-diff-num">{row.oldLine || ''}</span>
      {showNewLine && <span className="text-diff-num">{row.newLine || ''}</span>}
      <span className="text-diff-mark">{row.type === 'added' ? '+' : row.type === 'removed' ? '−' : ''}</span>
      <span className="text-diff-text">
        {row.parts
          ? row.parts.map((part, k) => (part.changed ? <mark key={k}>{part.text}</mark> : part.text))
          : row.text || ' '}
      </span>
    </div>
  ))
}

export default DiffRows
