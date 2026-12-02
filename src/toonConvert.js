// JSON ⇄ TOON (Token-Oriented Object Notation) on top of the official
// @toon-format/toon library. TOON writes the same data as JSON with fewer
// characters, mostly by listing the keys of an array of objects only once.
import { encode, decode } from '@toon-format/toon'

// Rough token estimate: most LLM tokenizers average about 4 characters per
// token for English text and code. It is only an estimate and is labeled so.
export const estimateTokens = (text) => Math.ceil(text.length / 4)

const percentSmaller = (small, big) => (big ? Math.round((1 - small / big) * 100) : 0)

// JSON value → { toon, stats }
export function jsonToToon(data, { delimiter = ',', indentSize = 2 } = {}) {
  const toon = encode(data, { delimiter, indentSize })
  const pretty = JSON.stringify(data, null, 2)
  const minified = JSON.stringify(data)
  return {
    toon,
    stats: {
      toonChars: toon.length,
      prettyChars: pretty.length,
      minChars: minified.length,
      toonTokens: estimateTokens(toon),
      prettyTokens: estimateTokens(pretty),
      vsPretty: percentSmaller(toon.length, pretty.length),
      vsMin: percentSmaller(toon.length, minified.length),
    },
  }
}

// One line for the message under the tool.
export function describeSavings(stats) {
  const compare = (pct, what) => (pct > 0 ? `${pct}% smaller than ${what}` : pct < 0 ? `${-pct}% larger than ${what}` : `the same size as ${what}`)
  return (
    `TOON: ${stats.toonChars.toLocaleString('en-US')} characters, ${compare(stats.vsPretty, 'pretty JSON')} ` +
    `and ${compare(stats.vsMin, 'minified JSON')} (about ${stats.toonTokens.toLocaleString('en-US')} tokens vs ` +
    `${stats.prettyTokens.toLocaleString('en-US')}, estimated at 4 characters per token).`
  )
}

// Turns a ToonDecodeError ("Line 3: Expected 3 tabular rows, but got 2") into
// an error with a location, so the editor marks that line red.
function toonError(err, text) {
  const line = Number(err?.line)
  const reason = String(err?.message || err).replace(/^Line \d+:\s*/, '')
  if (!line) return new Error(`This is not valid TOON: ${reason}`)
  const lineText = (text.split('\n')[line - 1] || '').replace(/\t/g, ' ')
  const column = Math.max(1, lineText.search(/\S/) + 1)
  const error = new Error(`This is not valid TOON (line ${line}): ${reason}`)
  error.location = {
    line,
    column,
    snippet: lineText.slice(0, 80),
    pointer: ' '.repeat(column - 1) + '^',
  }
  return error
}

// TOON text → JSON text. strict: false accepts arrays whose [N] length does not match.
export function toonToJson(text, { strict = true, indent = 2, indentSize = 2 } = {}) {
  let data
  try {
    data = decode(text.replace(/\r\n?/g, '\n'), { strict, indentSize })
  } catch (err) {
    throw toonError(err, text.replace(/\r\n?/g, '\n'))
  }
  return JSON.stringify(data, null, indent)
}
