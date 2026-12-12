// JSON Lines (JSONL / NDJSON): one JSON value per line.
// Each line is checked on its own, so one broken line never hides the others.
import { getErrorLocation } from './toolUtils.js'
import { parseExact, restoreBigNumbers } from './exactNumbers.js'

// The invisible byte-order mark some editors put at the start of a file.
const BOM = new RegExp('^' + String.fromCharCode(0xfeff))

// Text → lines without the line breaks ("\r\n" files from Windows too) and without a BOM.
// A line break at the very end of the file is normal and does not count as an empty line.
function splitLines(text) {
  const lines = text.replace(BOM, '').split(/\r?\n/)
  if (lines.length > 1 && lines[lines.length - 1] === '') lines.pop()
  return lines
}

// "Expected ',' or '}' after property value in JSON at position 14 (line 1 column 15)"
// → "Expected ',' or '}' after property value". Works for Chrome, Firefox and Safari wording.
function shortMessage(message) {
  return message
    .replace(/^JSON\.parse: /, '')
    .replace(/,? ?"[\s\S]*" is not valid JSON$/, '')
    .replace(/ in JSON at position \d+.*$/, '')
    .replace(/ at position \d+.*$/, '')
    .replace(/ at line \d+ column \d+ of the JSON data$/, '')
    .trim()
}

// Checks every line → { records, blank, errors: [{ line, column, message }], bigNumbers }.
// records holds { line, value } for each valid line (big numbers kept exact).
export function checkJsonl(text) {
  const records = []
  const errors = []
  let blank = 0
  let bigNumbers = 0
  splitLines(text).forEach((raw, index) => {
    const line = index + 1
    if (!raw.trim()) {
      blank++
      return
    }
    try {
      const { value, count } = parseExact(raw)
      bigNumbers += count
      records.push({ line, value })
    } catch (err) {
      const column = getErrorLocation(raw, err)?.column || null
      let message = shortMessage(err.message)
      // A very common mistake: lines separated by commas, like items of an array.
      if (/,\s*$/.test(raw)) {
        try {
          JSON.parse(raw.replace(/,\s*$/, ''))
          message = 'The line ends with a comma. In JSON Lines, records are separated by line breaks only'
        } catch {
          // keep the parser's message
        }
      }
      errors.push({ line, column, message })
    }
  })
  return { records, blank, errors, bigNumbers }
}

// 'array' or 'other' when the whole text is one ordinary (multi-line) JSON document, else null.
function wholeJsonDocument(text) {
  if (!text.trim().includes('\n')) return null
  try {
    return Array.isArray(JSON.parse(text)) ? 'array' : 'other'
  } catch {
    return null
  }
}

// Builds the Error thrown when some lines are broken; location marks the first one in red.
function linesError(text, result) {
  const whole = wholeJsonDocument(text)
  if (whole) {
    const err = new Error(whole === 'array'
      ? 'This is a regular JSON array spread over several lines, not JSON Lines. To put each item on its own line, click JSON Array to JSONL.'
      : 'This is one JSON value spread over several lines. In JSON Lines every record must fit on one line, so minify it first.')
    err.location = { line: 1, column: 1 }
    return err
  }
  const { errors, records } = result
  const total = errors.length + records.length
  const shown = errors.slice(0, 5).map((e) => `Line ${e.line}${e.column ? `, column ${e.column}` : ''}: ${e.message}.`)
  const more = errors.length > 5 ? ` …and ${errors.length - 5} more.` : ''
  const err = new Error(`${errors.length} of ${total} line${total === 1 ? '' : 's'} ${errors.length === 1 ? 'is' : 'are'} not valid JSON. ${shown.join(' ')}${more}`)
  err.location = { line: errors[0].line, column: errors[0].column || 1 }
  return err
}

// Which keys appear in every object record, and which only in some.
function describeFields(records) {
  const objects = records.filter((r) => r.value && typeof r.value === 'object' && !Array.isArray(r.value))
  if (!objects.length) return ''
  const counts = new Map()
  for (const { value } of objects) for (const key of Object.keys(value)) counts.set(key, (counts.get(key) || 0) + 1)
  const always = [...counts].filter(([, n]) => n === objects.length).map(([k]) => k)
  const sometimes = [...counts].filter(([, n]) => n < objects.length)
  const list = (keys) => (keys.length > 8 ? `${keys.slice(0, 8).join(', ')} and ${keys.length - 8} more` : keys.join(', '))
  let text = always.length ? ` Fields in every record: ${list(always)}.` : ''
  if (sometimes.length) {
    text += ` Only in some records: ${list(sometimes.map(([k, n]) => `${k} (${n} of ${objects.length})`))}.`
  }
  if (objects.length < records.length) text += ` ${records.length - objects.length} record${records.length - objects.length === 1 ? ' is' : 's are'} not an object.`
  return text
}

const plural = (n, word) => `${n.toLocaleString('en-US')} ${word}${n === 1 ? '' : 's'}`

// Validate: every line must be valid JSON. Output = the same records, one compact line each.
export function validateJsonl(text) {
  const result = checkJsonl(text)
  if (result.errors.length) throw linesError(text, result)
  if (!result.records.length) throw new Error('There are no records, only empty lines.')
  const output = result.records.map((r) => restoreBigNumbers(JSON.stringify(r.value))).join('\n')
  const blankNote = result.blank ? ` ${plural(result.blank, 'empty line')} skipped.` : ''
  const bigNote = result.bigNumbers ? ` ${plural(result.bigNumbers, 'large number')} kept exactly as written.` : ''
  return {
    output,
    message: `Valid JSON Lines: ${result.records.length === 1 ? 'the line is' : `all ${plural(result.records.length, 'line')} are`} valid JSON.${blankNote}${describeFields(result.records)}${bigNote}`,
  }
}

// JSONL → one pretty JSON array.
export function jsonlToArray(text) {
  const result = checkJsonl(text)
  if (result.errors.length) throw linesError(text, result)
  if (!result.records.length) throw new Error('There are no records, only empty lines.')
  const output = restoreBigNumbers(JSON.stringify(result.records.map((r) => r.value), null, 2))
  return { output, message: `Converted ${plural(result.records.length, 'line')} into a JSON array with ${plural(result.records.length, 'item')}.` }
}

// JSON array → JSONL, one compact item per line.
export function arrayToJsonl(text) {
  let parsed
  try {
    parsed = parseExact(text.replace(BOM, ''))
  } catch (err) {
    const e = new Error(`To convert to JSONL, paste one JSON array. This is not valid JSON: ${shortMessage(err.message)}.`)
    e.location = getErrorLocation(text, err)
    throw e
  }
  const { value } = parsed
  if (!Array.isArray(value)) throw new Error('Please paste a JSON array, like [{"id": 1}, {"id": 2}]. Each item becomes one line.')
  if (!value.length) throw new Error('The array is empty, so there are no lines to write.')
  const output = value.map((item) => restoreBigNumbers(JSON.stringify(item))).join('\n')
  return { output, message: `Converted ${plural(value.length, 'item')} into ${plural(value.length, 'line')} of JSON Lines.` }
}
