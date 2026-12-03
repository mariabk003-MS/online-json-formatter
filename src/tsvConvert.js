// JSON → TSV (tab-separated values). Unlike CSV, TSV has no quoting: a field
// may not contain a tab or a line break. So those characters are escaped as
// \t \n \r (and \ as \\), the "linear TSV" style that PostgreSQL COPY, MySQL
// and many data tools read, or replaced with a space.
import { flattenJson } from './flatten.js'

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

function cleanText(text, special, counter) {
  if (!/[\t\r\n\\]/.test(text)) return text
  if (special === 'space') {
    if (!/[\t\r\n]/.test(text)) return text
    counter.n++
    return text.replace(/[\t\r\n]+/g, ' ')
  }
  counter.n++
  return text.replace(/\\/g, '\\\\').replace(/\t/g, '\\t').replace(/\n/g, '\\n').replace(/\r/g, '\\r')
}

function cell(value, special, counter) {
  if (value === null || value === undefined) return ''
  const text = typeof value === 'object' ? JSON.stringify(value) : String(value)
  return cleanText(text, special, counter)
}

// data → { tsv, rowCount, columns, changed }
//   nested:  'flatten' → address.city columns | 'json' → the object as JSON text
//   special: 'escape'  → \t \n \r \\         | 'space' → replaced with a space
export function jsonToTsv(data, { nested = 'flatten', special = 'escape', header = true } = {}) {
  let rows = Array.isArray(data) ? data : [data]
  if (!rows.length) throw new Error('The JSON array is empty, so there are no rows to convert.')
  if (data === null || typeof data !== 'object') throw new Error('Please enter a JSON array of objects, or one object.')

  rows = rows.map((row) => {
    if (!isObject(row)) return { value: row }
    return nested === 'flatten' && Object.keys(row).length ? flattenJson(row, { arrays: 'keep' }).data : row
  })

  const columns = []
  const seen = new Set()
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key)
        columns.push(key)
      }
    }
  }

  const counter = { n: 0 }
  const lines = rows.map((row) => columns.map((key) => cell(Object.hasOwn(row, key) ? row[key] : '', special, counter)).join('\t'))
  if (header) lines.unshift(columns.map((key) => cleanText(key, special, counter)).join('\t'))
  return { tsv: lines.join('\n'), rowCount: rows.length, columns: columns.length, changed: counter.n }
}
