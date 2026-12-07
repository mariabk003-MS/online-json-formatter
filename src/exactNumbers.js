// Keeps numbers that JavaScript cannot hold exactly (19-digit ids, long
// decimals) unchanged when JSON is formatted. JSON.parse would turn
// 1849302746519283746 into 1849302746519283700. Before parsing, each such
// number is swapped for a marker string; after JSON.stringify the marker is
// replaced by the original digits again.

const MARK = '\u0000N:'

// Significant digits of a number literal: "0012.3400e5" → "1234"
function digits(raw) {
  const mantissa = raw.replace(/^-/, '').split(/[eE]/)[0].replace('.', '')
  return mantissa.replace(/^0+/, '').replace(/0+$/, '') || '0'
}

function isLossy(raw) {
  const value = Number(raw)
  if (/^-?\d+$/.test(raw)) return !Number.isSafeInteger(value)
  if (!Number.isFinite(value)) return true
  return digits(raw) !== digits(String(value))
}

// Valid JSON text in → { text, count }. Numbers inside strings are never touched.
export function protectBigNumbers(text) {
  let out = ''
  let count = 0
  let i = 0
  const n = text.length
  const number = /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/y
  while (i < n) {
    const c = text[i]
    if (c === '"') {
      let j = i + 1
      while (j < n && text[j] !== '"') j += text[j] === '\\' ? 2 : 1
      out += text.slice(i, j + 1)
      i = j + 1
      continue
    }
    if (c === '-' || (c >= '0' && c <= '9')) {
      number.lastIndex = i
      const match = number.exec(text)
      if (match) {
        const raw = match[0]
        if (isLossy(raw)) {
          out += `"\\u0000N:${raw}"`
          count++
        } else {
          out += raw
        }
        i += raw.length
        continue
      }
    }
    out += c
    i++
  }
  return { text: out, count }
}

// JSON.stringify output in → the same text with the original numbers back.
export function restoreBigNumbers(json) {
  return json.replace(/"\\u0000N:(-?[0-9.eE+-]+)"/g, '$1')
}

// A protected big number → its original digits as text; anything else → undefined.
export function markerText(value) {
  return typeof value === 'string' && value.startsWith(MARK) ? value.slice(MARK.length) : undefined
}

// A protected big number → its nearest JavaScript number (for sorting); anything else → undefined.
export function markerNumber(value) {
  return typeof value === 'string' && value.startsWith(MARK) ? Number(value.slice(MARK.length)) : undefined
}

// For views that need a real value (tree, graph): the nearest JavaScript number.
export function unprotectValue(value) {
  if (typeof value === 'string' && value.startsWith(MARK)) return Number(value.slice(MARK.length))
  if (Array.isArray(value)) return value.map(unprotectValue)
  if (value && typeof value === 'object') {
    const out = {}
    for (const [key, child] of Object.entries(value)) {
      Object.defineProperty(out, key, { value: unprotectValue(child), enumerable: true, writable: true, configurable: true })
    }
    return out
  }
  return value
}

// Parses JSON while keeping big numbers exact → { value, count }.
export function parseExact(text) {
  const { text: safe, count } = protectBigNumbers(text)
  return { value: JSON.parse(safe), count }
}
