// Comparing is slow for huge texts, so the changed middle part is limited.
const MAX_CELLS = 9_000_000
// Word highlighting inside one changed line is skipped for very long lines.
const MAX_WORD_CELLS = 250_000

// Longest common subsequence of two key lists.
// Returns pairs [i, j] of matching positions, in order.
function commonPairs(ka, kb) {
  const n = ka.length
  const m = kb.length
  const width = m + 1
  const table = new Uint32Array((n + 1) * width)
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      table[i * width + j] =
        ka[i] === kb[j] ? table[(i + 1) * width + j + 1] + 1 : Math.max(table[(i + 1) * width + j], table[i * width + j + 1])
    }
  }
  const pairs = []
  let i = 0
  let j = 0
  while (i < n && j < m) {
    if (ka[i] === kb[j]) {
      pairs.push([i, j])
      i++
      j++
    } else if (table[i * width + j + 1] >= table[(i + 1) * width + j]) {
      j++
    } else {
      i++
    }
  }
  return pairs
}

function lineKey(line, ignoreCase, ignoreSpaces) {
  let k = ignoreSpaces ? line.replace(/\s+/g, ' ').trim() : line
  if (ignoreCase) k = k.toLowerCase()
  return k
}

// Numbers (49.99 or 1,000 stay whole), words, runs of spaces, and single punctuation marks.
function tokenize(line) {
  return line.match(/\p{N}+(?:[.,]\p{N}+)+(?![\p{L}_])|[\p{L}\p{N}_]+|\s+|[^\p{L}\p{N}_\s]/gu) || []
}

// Splits two changed lines into parts: { text, changed }.
// Returns null when the lines have no word in common, so the whole line stays plain.
export function wordDiff(oldLine, newLine, ignoreCase = false, ignoreSpaces = false) {
  const a = tokenize(oldLine)
  const b = tokenize(newLine)
  if (a.length * b.length > MAX_WORD_CELLS) return null
  const key = (token) => {
    if (/^\s+$/.test(token)) return ignoreSpaces ? ' ' : token
    return ignoreCase ? token.toLowerCase() : token
  }
  const pairs = commonPairs(a.map(key), b.map(key))
  if (!pairs.some(([i]) => /[\p{L}\p{N}]/u.test(a[i]))) return null

  const build = (tokens, side) => {
    const same = new Set(pairs.map((pair) => pair[side]))
    const parts = []
    tokens.forEach((token, index) => {
      // Spaces between two changed words are marked too, so the change reads as one block.
      const changed = !same.has(index)
      const last = parts[parts.length - 1]
      if (last && last.changed === changed) last.text += token
      else parts.push({ text: token, changed })
    })
    // A lone space between two changed parts joins them.
    for (let k = parts.length - 2; k > 0; k--) {
      if (!parts[k].changed && /^\s+$/.test(parts[k].text) && parts[k - 1].changed && parts[k + 1].changed) {
        parts[k - 1].text += parts[k].text + parts[k + 1].text
        parts.splice(k, 2)
      }
    }
    // Spaces at the edge of a highlight belong to the plain text next to it.
    for (let k = 0; k < parts.length; k++) {
      const part = parts[k]
      if (!part.changed) continue
      const next = parts[k + 1]
      const prev = parts[k - 1]
      const tail = next && part.text.match(/\s+$/)
      if (tail && tail[0] !== part.text) {
        part.text = part.text.slice(0, -tail[0].length)
        next.text = tail[0] + next.text
      }
      const head = prev && part.text.match(/^\s+/)
      if (head && head[0] !== part.text) {
        part.text = part.text.slice(head[0].length)
        prev.text += head[0]
      }
    }
    return parts
  }
  return { oldParts: build(a, 0), newParts: build(b, 1) }
}

// Line-by-line difference.
// Returns rows like { type: 'same' | 'added' | 'removed', text, oldLine, newLine, parts? }.
// In each changed block the removed lines come first, then the added lines,
// and a removed line and the added line in the same place get word-level parts.
// With interleave, each removed line is followed right away by the added line it pairs with.
export function diffLines(oldText, newText, ignoreCase = false, ignoreSpaces = false, { interleave = false } = {}) {
  const a = oldText.split('\n')
  const b = newText.split('\n')
  const ka = a.map((line) => lineKey(line, ignoreCase, ignoreSpaces))
  const kb = b.map((line) => lineKey(line, ignoreCase, ignoreSpaces))

  // Skip the lines that are the same at the start and the end.
  let start = 0
  while (start < a.length && start < b.length && ka[start] === kb[start]) start++
  let endA = a.length
  let endB = b.length
  while (endA > start && endB > start && ka[endA - 1] === kb[endB - 1]) {
    endA--
    endB--
  }
  if ((endA - start) * (endB - start) > MAX_CELLS) {
    throw new Error('These texts are too different and too long to compare here. Try smaller parts.')
  }

  const pairs = commonPairs(ka.slice(start, endA), kb.slice(start, endB)).map(([i, j]) => [i + start, j + start])
  pairs.push([endA, endB])

  const rows = []
  for (let i = 0; i < start; i++) rows.push({ type: 'same', text: b[i], oldLine: i + 1, newLine: i + 1 })
  let i = start
  let j = start
  for (const [pi, pj] of pairs) {
    const removed = []
    const added = []
    for (; i < pi; i++) removed.push({ type: 'removed', text: a[i], oldLine: i + 1 })
    for (; j < pj; j++) added.push({ type: 'added', text: b[j], newLine: j + 1 })
    for (let k = 0; k < Math.min(removed.length, added.length); k++) {
      const words = wordDiff(removed[k].text, added[k].text, ignoreCase, ignoreSpaces)
      if (words) {
        removed[k].parts = words.oldParts
        added[k].parts = words.newParts
      }
    }
    if (interleave) {
      for (let k = 0; k < Math.max(removed.length, added.length); k++) {
        if (k < removed.length) rows.push(removed[k])
        if (k < added.length) rows.push(added[k])
      }
    } else {
      rows.push(...removed, ...added)
    }
    if (pi < endA) {
      rows.push({ type: 'same', text: b[pj], oldLine: pi + 1, newLine: pj + 1 })
      i++
      j++
    }
  }
  for (let k = 0; endA + k < a.length; k++) {
    rows.push({ type: 'same', text: b[endB + k], oldLine: endA + k + 1, newLine: endB + k + 1 })
  }
  return rows
}
