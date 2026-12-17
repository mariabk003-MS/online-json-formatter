// JSON Parser: parses JSON like JSON.parse and reports what a plain parse
// hides: escaped / stringified JSON (unwrapped), JSON inside string values,
// duplicate keys (JSON.parse silently keeps the last one), integers too
// large for a JavaScript number (they lose digits), and numbers too large for
// a double (1e400 becomes Infinity, which JSON.stringify writes as null). Also lists every value
// with its path and type.
import { parseJsonOrThrow } from './toolUtils.js'

const looksLikeJson = (s) => /^\s*[[{]/.test(s)

function tryParse(text) {
  try {
    return { ok: true, value: JSON.parse(text) }
  } catch {
    return { ok: false }
  }
}

// $.users[0]["first name"]
export function pathKey(parent, key) {
  return /^[A-Za-z_$][\w$]*$/.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`
}

// Walks valid JSON text once to find duplicate keys, unsafe integers and
// numbers that overflow to Infinity, with paths.
function scan(text) {
  const duplicates = []
  const bigNumbers = []
  const infinite = []
  const literal = /-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y
  let i = 0
  const ws = () => {
    while (i < text.length && ' \t\n\r'.includes(text[i])) i++
  }
  const readString = () => {
    const start = i
    i++
    while (text[i] !== '"') i += text[i] === '\\' ? 2 : 1
    i++
    return JSON.parse(text.slice(start, i))
  }
  const value = (path) => {
    ws()
    const c = text[i]
    if (c === '{') {
      i++
      const seen = new Set()
      ws()
      if (text[i] === '}') return i++
      for (;;) {
        ws()
        const key = readString()
        if (seen.has(key)) duplicates.push({ path, key })
        seen.add(key)
        ws()
        i++ // :
        value(pathKey(path, key))
        ws()
        if (text[i++] === '}') return
      }
    }
    if (c === '[') {
      i++
      ws()
      if (text[i] === ']') return i++
      for (let n = 0; ; n++) {
        value(`${path}[${n}]`)
        ws()
        if (text[i++] === ']') return
      }
    }
    if (c === '"') return readString()
    literal.lastIndex = i
    const raw = literal.exec(text)[0]
    i += raw.length
    if (/^[-\d]/.test(raw) && !Number.isFinite(Number(raw))) {
      infinite.push({ path, raw, parsed: String(Number(raw)) })
    } else if (/^-?\d+$/.test(raw) && !Number.isSafeInteger(Number(raw))) {
      bigNumbers.push({ path, raw, parsed: String(Number(raw)) })
    }
  }
  value('$')
  return { duplicates, bigNumbers, infinite }
}

const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v)

// Replaces string values that hold a JSON object or array with the parsed value.
function parseNested(value, counter) {
  if (typeof value === 'string' && looksLikeJson(value)) {
    const parsed = tryParse(value)
    if (parsed.ok && parsed.value && typeof parsed.value === 'object') {
      counter.n++
      return parseNested(parsed.value, counter)
    }
    return value
  }
  if (Array.isArray(value)) return value.map((item) => parseNested(item, counter))
  if (value && typeof value === 'object') {
    const out = {}
    for (const [key, child] of Object.entries(value)) {
      Object.defineProperty(out, key, { value: parseNested(child, counter), enumerable: true, writable: true, configurable: true })
    }
    return out
  }
  return value
}

function collect(value, maxRows) {
  const stats = { object: 0, array: 0, string: 0, number: 0, boolean: 0, null: 0, keys: 0, depth: 0 }
  const rows = []
  const walk = (v, path, depth) => {
    const type = typeOf(v)
    stats[type]++
    stats.depth = Math.max(stats.depth, depth)
    if (type === 'object') {
      const entries = Object.entries(v)
      stats.keys += entries.length
      if (rows.length < maxRows) rows.push({ path, type, value: `{ ${entries.length} key${entries.length === 1 ? '' : 's'} }` })
      for (const [key, child] of entries) walk(child, pathKey(path, key), depth + 1)
    } else if (type === 'array') {
      if (rows.length < maxRows) rows.push({ path, type, value: `[ ${v.length} item${v.length === 1 ? '' : 's'} ]` })
      v.forEach((child, n) => walk(child, `${path}[${n}]`, depth + 1))
    } else if (rows.length < maxRows) {
      rows.push({ path, type, value: type === 'number' && !Number.isFinite(v) ? String(v) : JSON.stringify(v) })
    }
  }
  walk(value, '$', 0)
  return { stats, rows }
}

// text → { data, unwrapped, nested, duplicates, bigNumbers, infinite, stats, rows, totalValues }
export function parseJsonDetailed(text, { nested = false, maxRows = 500 } = {}) {
  let source = text.trim()
  let unwrapped = 0
  let first = tryParse(source)

  // {\"a\":1} copied from a log or a code string: the quotes are still escaped.
  if (!first.ok && /\\"/.test(source) && /^[[{]/.test(source)) {
    const asString = tryParse(`"${source}"`)
    if (asString.ok && looksLikeJson(asString.value) && tryParse(asString.value).ok) {
      source = asString.value.trim()
      unwrapped++
      first = tryParse(source)
    }
  }
  if (!first.ok) parseJsonOrThrow(text, 'input') // throws with line and column

  // "{\"a\":1}" (stringified JSON, maybe several times): unwrap up to 5 layers.
  while (typeof first.value === 'string' && /^\s*[[{"]/.test(first.value) && unwrapped < 5) {
    const inner = tryParse(first.value)
    if (!inner.ok) break
    source = first.value.trim()
    first = inner
    unwrapped++
  }

  const { duplicates, bigNumbers, infinite } = scan(source)
  const counter = { n: 0 }
  const data = nested ? parseNested(first.value, counter) : first.value
  const { stats, rows } = collect(data, maxRows)
  const totalValues = stats.object + stats.array + stats.string + stats.number + stats.boolean + stats.null
  return { data, unwrapped, nested: counter.n, duplicates, bigNumbers, infinite, stats, rows, totalValues }
}
