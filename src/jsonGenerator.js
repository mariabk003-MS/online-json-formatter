// Mock JSON data from a template. The template is normal JSON; strings may hold
// placeholders like "{{firstName}}" or "{{int(1, 100)}}". A string that is only
// one placeholder takes the placeholder's type (number, boolean); otherwise the
// values are joined into text. ["{{repeat(3)}}", { ... }] repeats the template.

const FIRST = ['Emily', 'James', 'Olivia', 'Liam', 'Sophia', 'Noah', 'Ava', 'Lucas', 'Mia', 'Ethan', 'Isabella', 'Mason', 'Amelia', 'Logan', 'Harper', 'Aiden', 'Ella', 'Omar', 'Aisha', 'Hassan', 'Sara', 'Ali', 'Zara', 'Daniel', 'Grace', 'Ryan', 'Chloe', 'Arjun', 'Priya', 'Leo', 'Nora', 'Kenji', 'Yuki', 'Mateo', 'Lucia', 'Felix']
const LAST = ['Clark', 'Smith', 'Brown', 'Johnson', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Taylor', 'Anderson', 'Thomas', 'Moore', 'Martin', 'Lee', 'Walker', 'Hall', 'Young', 'King', 'Wright', 'Khan', 'Ahmed', 'Patel', 'Singh', 'Rossi', 'Muller', 'Novak', 'Tanaka', 'Silva', 'Lopez', 'Evans', 'Turner', 'Hughes']
const CITIES = ['London', 'New York', 'Toronto', 'Sydney', 'Berlin', 'Paris', 'Madrid', 'Rome', 'Dubai', 'Karachi', 'Lahore', 'Mumbai', 'Tokyo', 'Seoul', 'Singapore', 'Chicago', 'Austin', 'Seattle', 'Dublin', 'Amsterdam', 'Lisbon', 'Cape Town', 'Istanbul', 'Melbourne']
const COUNTRIES = ['United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 'France', 'Spain', 'Italy', 'Netherlands', 'Ireland', 'Pakistan', 'India', 'Japan', 'South Korea', 'Singapore', 'United Arab Emirates', 'Brazil', 'Mexico', 'South Africa', 'Turkey']
const STREETS = ['Main Street', 'Oak Avenue', 'Maple Road', 'Park Lane', 'Cedar Drive', 'Hill Street', 'River Road', 'Station Road', 'Church Street', 'Lake View', 'Elm Street', 'Sunset Boulevard']
const COMPANY_A = ['Blue', 'North', 'Bright', 'Green', 'Silver', 'Rapid', 'Clear', 'Prime', 'Urban', 'Open', 'Swift', 'Golden']
const COMPANY_B = ['Labs', 'Systems', 'Works', 'Digital', 'Solutions', 'Media', 'Networks', 'Studio', 'Analytics', 'Cloud', 'Logistics', 'Foods']
const DOMAINS = ['example.com', 'example.org', 'example.net', 'mail.example.com', 'test.example']
const WORDS = ['data', 'value', 'quick', 'simple', 'cloud', 'river', 'light', 'paper', 'green', 'smart', 'order', 'stone', 'music', 'travel', 'garden', 'market', 'silver', 'window', 'planet', 'coffee', 'yellow', 'engine', 'bridge', 'forest', 'signal', 'little', 'number', 'button', 'summer', 'rocket']
const COLORS = ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'black', 'white', 'gray', 'pink', 'teal', 'brown']

const DAY = 86400000
const DEFAULT_START = Date.UTC(2020, 0, 1)
const DEFAULT_END = Date.UTC(2026, 11, 31)
export const MAX_VALUES = 200000

// Small seeded random generator (mulberry32), so a seed gives the same data again.
export function makeRandom(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pad = (n, size = 2) => String(n).padStart(size, '0')

function number(arg, name, fallback) {
  if (arg === undefined || arg === '') return fallback
  const n = Number(arg)
  if (!Number.isFinite(n)) throw new Error(`"${arg}" is not a number in {{${name}(...)}}.`)
  return n
}

function dateArg(arg, name, fallback) {
  if (arg === undefined || arg === '') return fallback
  const t = Date.parse(arg)
  if (Number.isNaN(t)) throw new Error(`"${arg}" is not a date in {{${name}(...)}}. Use a date like 2024-01-31.`)
  return t
}

// Placeholder name → (args, ctx) → value. ctx.rand() gives 0..1, ctx.person() the
// same made-up person for the whole object, so name and email match.
const GENERATORS = {
  index: (args, ctx) => ctx.index + number(args[0], 'index', 0),
  uuid: (args, ctx) => {
    const hex = Array.from({ length: 32 }, () => Math.floor(ctx.rand() * 16).toString(16))
    hex[12] = '4'
    hex[16] = ((parseInt(hex[16], 16) & 3) | 8).toString(16)
    const s = hex.join('')
    return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`
  },
  objectId: (args, ctx) => Array.from({ length: 24 }, () => Math.floor(ctx.rand() * 16).toString(16)).join(''),
  int: (args, ctx) => {
    const min = Math.ceil(number(args[0], 'int', 0))
    const max = Math.floor(number(args[1], 'int', 100))
    if (max < min) throw new Error(`In {{int(${args.join(', ')})}} the maximum is smaller than the minimum.`)
    return min + Math.floor(ctx.rand() * (max - min + 1))
  },
  float: (args, ctx) => {
    const min = number(args[0], 'float', 0)
    const max = number(args[1], 'float', 1)
    const digits = Math.min(10, Math.max(0, Math.round(number(args[2], 'float', 2))))
    if (max < min) throw new Error(`In {{float(${args.join(', ')})}} the maximum is smaller than the minimum.`)
    return Number((min + ctx.rand() * (max - min)).toFixed(digits))
  },
  bool: (args, ctx) => ctx.rand() < 0.5,
  pick: (args, ctx) => {
    if (!args.length) throw new Error('{{pick(...)}} needs a list of choices, e.g. {{pick(admin, editor, viewer)}}.')
    const i = Math.floor(ctx.rand() * args.length)
    return args.quoted?.has(i) ? args[i] : typedArg(args[i])
  },
  firstName: (args, ctx) => ctx.person().first,
  lastName: (args, ctx) => ctx.person().last,
  fullName: (args, ctx) => `${ctx.person().first} ${ctx.person().last}`,
  username: (args, ctx) => ctx.person().username,
  email: (args, ctx) => ctx.person().email,
  phone: (args, ctx) => `+1-${200 + Math.floor(ctx.rand() * 800)}-555-${pad(Math.floor(ctx.rand() * 10000), 4)}`,
  company: (args, ctx) => `${pickFrom(COMPANY_A, ctx)} ${pickFrom(COMPANY_B, ctx)}`,
  street: (args, ctx) => `${1 + Math.floor(ctx.rand() * 999)} ${pickFrom(STREETS, ctx)}`,
  city: (args, ctx) => pickFrom(CITIES, ctx),
  country: (args, ctx) => pickFrom(COUNTRIES, ctx),
  zip: (args, ctx) => pad(Math.floor(ctx.rand() * 100000), 5),
  latitude: (args, ctx) => Number((ctx.rand() * 180 - 90).toFixed(6)),
  longitude: (args, ctx) => Number((ctx.rand() * 360 - 180).toFixed(6)),
  date: (args, ctx) => {
    const start = dateArg(args[0], 'date', DEFAULT_START)
    const end = dateArg(args[1], 'date', DEFAULT_END)
    if (end < start) throw new Error(`In {{date(${args.join(', ')})}} the end date is before the start date.`)
    const days = Math.floor((end - start) / DAY)
    return new Date(start + Math.floor(ctx.rand() * (days + 1)) * DAY).toISOString().slice(0, 10)
  },
  datetime: (args, ctx) => {
    const start = dateArg(args[0], 'datetime', DEFAULT_START)
    const end = dateArg(args[1], 'datetime', DEFAULT_END)
    if (end < start) throw new Error(`In {{datetime(${args.join(', ')})}} the end date is before the start date.`)
    return new Date(start + Math.floor((ctx.rand() * (end - start)) / 1000) * 1000).toISOString().replace('.000Z', 'Z')
  },
  word: (args, ctx) => pickFrom(WORDS, ctx),
  lorem: (args, ctx) => {
    const count = Math.min(200, Math.max(1, Math.round(number(args[0], 'lorem', 8))))
    const text = Array.from({ length: count }, () => pickFrom(WORDS, ctx)).join(' ')
    return text.charAt(0).toUpperCase() + text.slice(1) + '.'
  },
  url: (args, ctx) => `https://${pickFrom(DOMAINS, ctx)}/${pickFrom(WORDS, ctx)}/${1 + Math.floor(ctx.rand() * 999)}`,
  ip: (args, ctx) => Array.from({ length: 4 }, (_, i) => (i === 0 ? 1 : 0) + Math.floor(ctx.rand() * (i === 0 ? 223 : 256))).join('.'),
  color: (args, ctx) => pickFrom(COLORS, ctx),
  hexColor: (args, ctx) => '#' + pad(Math.floor(ctx.rand() * 0x1000000).toString(16), 6),
}
export const PLACEHOLDERS = Object.keys(GENERATORS)

function pickFrom(list, ctx) {
  return list[Math.floor(ctx.rand() * list.length)]
}

// pick(1, 2, true, "a, b") choices keep their type: numbers, booleans and null.
function typedArg(arg) {
  if (/^-?\d+(\.\d+)?$/.test(arg)) return Number(arg)
  if (arg === 'true') return true
  if (arg === 'false') return false
  if (arg === 'null') return null
  return arg
}

// "admin, 'a, b', editor" → ['admin', 'a, b', 'editor']
function splitArgs(text) {
  const args = []
  args.quoted = new Set()
  const re = /\s*(?:'([^']*)'|"([^"]*)"|([^,]*?))\s*(?:,|$)/g
  let match
  while ((match = re.exec(text)) && match[0] !== '') {
    if (match[1] !== undefined || match[2] !== undefined) args.quoted.add(args.length)
    args.push(match[1] ?? match[2] ?? match[3])
    if (re.lastIndex >= text.length) break
  }
  return args
}

const PLACEHOLDER = /\{\{\s*([A-Za-z]+)\s*(?:\(([^)]*)\))?\s*\}\}/g
const REPEAT = /^\{\{\s*repeat\s*\(\s*(\d+)\s*(?:,\s*(\d+)\s*)?\)\s*\}\}$/

function suggest(name) {
  const lower = name.toLowerCase()
  return PLACEHOLDERS.find((p) => p.toLowerCase() === lower) || PLACEHOLDERS.find((p) => p.toLowerCase().startsWith(lower.slice(0, 3)))
}

function runPlaceholder(name, rawArgs, ctx) {
  const generator = Object.hasOwn(GENERATORS, name) ? GENERATORS[name] : null
  if (!generator) {
    const close = suggest(name)
    throw new Error(`Unknown placeholder {{${name}}}.${close ? ` Did you mean {{${close}}}?` : ''} See the list of placeholders below the tool.`)
  }
  return generator(rawArgs === undefined ? [] : splitArgs(rawArgs), ctx)
}

function fillString(text, ctx) {
  const whole = text.match(/^\{\{\s*([A-Za-z]+)\s*(?:\(([^)]*)\))?\s*\}\}$/)
  if (whole) return runPlaceholder(whole[1], whole[2], ctx)
  return text.replace(PLACEHOLDER, (_, name, args) => {
    const value = runPlaceholder(name, args, ctx)
    return value === null ? 'null' : String(value)
  })
}

function makePerson(ctx) {
  let person
  return () => {
    if (!person) {
      const first = pickFrom(FIRST, ctx)
      const last = pickFrom(LAST, ctx)
      const num = Math.floor(ctx.rand() * 100)
      person = {
        first,
        last,
        username: `${first.toLowerCase()}${last.toLowerCase().slice(0, 1)}${num}`,
        email: `${first.toLowerCase()}.${last.toLowerCase()}${num}@${pickFrom(DOMAINS, ctx)}`,
      }
    }
    return person
  }
}

function fill(template, ctx) {
  if (++ctx.counter.n > MAX_VALUES) {
    throw new Error(`That is more than ${MAX_VALUES.toLocaleString('en-US')} values. Please use a smaller count or repeat number.`)
  }
  if (typeof template === 'string') return fillString(template, ctx)
  if (Array.isArray(template)) {
    const repeat = typeof template[0] === 'string' && template[0].match(REPEAT)
    if (repeat) {
      const min = Number(repeat[1])
      const max = repeat[2] === undefined ? min : Number(repeat[2])
      if (max < min) throw new Error(`In {{repeat(${min}, ${max})}} the maximum is smaller than the minimum.`)
      const count = min + Math.floor(ctx.rand() * (max - min + 1))
      const items = template.slice(1)
      if (!items.length) throw new Error('{{repeat(...)}} must be followed by the item to repeat, e.g. ["{{repeat(3)}}", { "id": "{{index}}" }].')
      const out = []
      for (let i = 0; i < count; i++) {
        for (const item of items) out.push(fill(item, { ...ctx, index: i + 1, person: makePerson(ctx) }))
      }
      return out
    }
    return template.map((item) => fill(item, ctx))
  }
  if (template && typeof template === 'object') {
    const inner = { ...ctx, person: makePerson(ctx) }
    const out = {}
    for (const [key, value] of Object.entries(template)) {
      Object.defineProperty(out, fillString(key, inner), { value: fill(value, inner), enumerable: true, writable: true, configurable: true })
    }
    return out
  }
  return template
}

// template (parsed JSON) → generated data. count > 0 and an object template
// gives an array of count objects; otherwise the template is filled once.
export function generateJson(template, { count = 10, seed = Date.now() } = {}) {
  const rand = makeRandom(seed)
  const base = { rand, index: 1, counter: { n: 0 } }
  if (template && typeof template === 'object' && !Array.isArray(template) && count > 0) {
    if (count > 10000) throw new Error('Please choose 10,000 records or fewer.')
    return Array.from({ length: count }, (_, i) => fill(template, { ...base, index: i + 1 }))
  }
  return fill(template, base)
}
