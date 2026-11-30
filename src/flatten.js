// Flatten nested JSON into one level of "a.b.c" keys, and back again.

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value)

// Sets a key without ever touching Object.prototype ("__proto__" stays a normal key).
function setOwn(target, key, value) {
  Object.defineProperty(target, key, { value, enumerable: true, writable: true, configurable: true })
}

// arrays: 'dot'     → items.0.name
//         'bracket' → items[0].name
//         'keep'    → arrays stay as they are (only objects are flattened)
// Returns { data, keys, clashes } — clashes = keys that contain the separator,
// which unflatten cannot split back exactly.
export function flattenJson(input, { separator = '.', arrays = 'dot' } = {}) {
  if (input === null || typeof input !== 'object') {
    throw new Error('Please enter a JSON object or array. A single value is already flat.')
  }
  const out = {}
  let clashes = 0
  const join = (prefix, key, isIndex) => {
    if (isIndex && arrays === 'bracket') return `${prefix}[${key}]`
    return prefix === '' ? String(key) : `${prefix}${separator}${key}`
  }
  function walk(value, prefix) {
    if (Array.isArray(value) && arrays !== 'keep') {
      if (!value.length) return setOwn(out, prefix, [])
      value.forEach((item, index) => walk(item, join(prefix, index, true)))
      return
    }
    if (isObject(value)) {
      const keys = Object.keys(value)
      if (!keys.length) return setOwn(out, prefix, {})
      for (const key of keys) {
        if (separator && key.includes(separator)) clashes++
        walk(value[key], join(prefix, key, false))
      }
      return
    }
    setOwn(out, prefix, value)
  }
  if (Array.isArray(input) && arrays === 'bracket') {
    if (!input.length) return { data: {}, keys: 0, clashes }
    input.forEach((item, index) => walk(item, `[${index}]`))
  } else if (Array.isArray(input) && arrays === 'keep') {
    throw new Error('The JSON is an array. Choose "items.0" or "items[0]" for arrays to flatten it.')
  } else {
    walk(input, '')
  }
  return { data: out, keys: Object.keys(out).length, clashes }
}

// "a.b[0].c" → ['a', 'b', 0, 'c']  (numbers become array indexes when `numbers` is on)
function splitKey(key, separator, numbers) {
  const parts = []
  for (const piece of separator ? key.split(separator) : [key]) {
    // brackets: name[0][1]
    const match = piece.match(/^([^[\]]*)((?:\[\d+\])*)$/)
    if (match && match[2]) {
      if (match[1] !== '') parts.push(match[1])
      for (const index of match[2].match(/\d+/g)) parts.push(Number(index))
    } else {
      parts.push(numbers && /^(0|[1-9]\d*)$/.test(piece) ? Number(piece) : piece)
    }
  }
  return parts
}

// numbers: true turns "items.0" into an array; false keeps "0" as an object key.
// Returns { data, holes } — holes = missing array items filled with null.
export function unflattenJson(input, { separator = '.', numbers = true } = {}) {
  if (!isObject(input)) throw new Error('Please enter a flat JSON object, like {"user.name": "Emily"}.')
  let root
  let holes = 0
  const describe = (parts) => parts.map((p) => (typeof p === 'number' ? `[${p}]` : p)).join(separator || '')
  for (const [key, value] of Object.entries(input)) {
    const parts = splitKey(key, separator, numbers)
    if (root === undefined) root = typeof parts[0] === 'number' ? [] : {}
    let node = root
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]
      const last = i === parts.length - 1
      const wantArray = Array.isArray(node)
      if (wantArray !== (typeof part === 'number')) {
        throw new Error(`"${key}" mixes list positions and names at "${describe(parts.slice(0, i)) || 'the top level'}". Turn off "Numbers make arrays", or check the keys.`)
      }
      // Own keys only: node["__proto__"] would otherwise return Object.prototype.
      const existing = Object.hasOwn(node, part) ? node[part] : undefined
      if (last) {
        if (existing !== undefined && (typeof existing === 'object' && existing !== null) && !(typeof value === 'object' && value !== null)) {
          throw new Error(`"${key}" clashes with deeper keys under it, like "${key}${separator}…". A key cannot be a value and a group at the same time.`)
        }
        if (existing === undefined) setOwn(node, part, value)
        continue
      }
      if (existing !== undefined && (existing === null || typeof existing !== 'object')) {
        throw new Error(`"${key}" clashes with "${describe(parts.slice(0, i + 1))}", which already holds a value. A key cannot be a value and a group at the same time.`)
      }
      if (existing === undefined) setOwn(node, part, typeof parts[i + 1] === 'number' ? [] : {})
      node = node[part]
    }
  }
  if (root === undefined) return { data: {}, holes }
  // Fill array holes (e.g. only "items.2" given) with null, so the JSON is valid and visible.
  const fill = (value) => {
    if (Array.isArray(value)) {
      for (let i = 0; i < value.length; i++) {
        if (!(i in value)) {
          value[i] = null
          holes++
        } else fill(value[i])
      }
    } else if (isObject(value)) Object.values(value).forEach(fill)
  }
  fill(root)
  return { data: root, holes }
}
