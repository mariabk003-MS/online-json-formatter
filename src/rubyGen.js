// JSON → Ruby classes with from_hash / to_h, as plain classes (any Ruby) or
// Data.define value objects (Ruby 3.2+). YARD-style type comments.
import { inferModel, splitNullable, toPascalCase, toSnakeCase } from './typeModel.js'

const RUBY_KEYWORDS = new Set([
  '__encoding__', '__file__', '__line__', 'alias', 'and', 'begin', 'break', 'case', 'class', 'def', 'defined',
  'do', 'else', 'elsif', 'end', 'ensure', 'false', 'for', 'if', 'in', 'module', 'next', 'nil', 'not', 'or',
  'redo', 'rescue', 'retry', 'return', 'self', 'super', 'then', 'true', 'undef', 'unless', 'until', 'when',
  'while', 'yield',
])
// Class names that would replace Ruby's own classes.
const RESERVED_CLASSES = new Set([
  'Array', 'Class', 'Comparable', 'Data', 'Date', 'Dir', 'Enumerable', 'Exception', 'File', 'Float', 'Hash',
  'Integer', 'IO', 'JSON', 'Kernel', 'Method', 'Module', 'Numeric', 'Object', 'Proc', 'Range', 'Set',
  'String', 'Struct', 'Symbol', 'Time',
])
// Methods every object already has; a field with this name would hide it.
const RESERVED_METHODS = new Set(['class', 'hash', 'method', 'methods', 'object_id', 'send', 'to_h', 'to_s', 'inspect', 'freeze', 'dup', 'clone', 'display', 'with', 'members'])

const rubyString = (text) => `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/#/g, '\\#')}"`

export function jsonToRuby(data, rootName = 'Root', style = 'class') {
  const model = inferModel(data, toPascalCase(rootName || 'Root'))

  const names = new Map()
  const taken = new Set(model.classes.keys())
  for (const name of model.classes.keys()) {
    let fixed = /^[A-Z]/.test(name) ? name : `Model${name}`
    if (RESERVED_CLASSES.has(fixed) || fixed !== name) {
      const base = RESERVED_CLASSES.has(fixed) ? `${fixed}Model` : fixed
      fixed = base
      let n = 2
      while (taken.has(fixed)) fixed = `${base}${n++}`
    }
    taken.add(fixed)
    names.set(name, fixed)
  }

  // YARD type, e.g. "Array<Release>, nil"
  function yardType(type) {
    const { base, nullable } = splitNullable(type)
    let name
    switch (base.kind) {
      case 'string': name = 'String'; break
      case 'integer': name = 'Integer'; break
      case 'number': name = 'Float'; break
      case 'boolean': name = 'Boolean'; break
      case 'object': name = names.get(base.name); break
      case 'array': name = `Array<${yardType(base.items)}>`; break
      case 'union': name = base.types.map(yardType).join(', '); break
      default: name = 'Object'
    }
    return nullable ? `${name}, nil` : name
  }

  // Ruby expression that turns the parsed JSON value `expr` into the typed value.
  function fromExpr(expr, type, depth = 0) {
    const { base } = splitNullable(type)
    const v = depth ? `item${depth + 1}` : 'item'
    if (base.kind === 'object') return `${expr}&.then { |h| ${names.get(base.name)}.from_hash(h) }`
    if (base.kind === 'array') {
      const inner = fromExpr(v, base.items, depth + 1)
      return inner === v ? expr : `${expr}&.map { |${v}| ${inner} }`
    }
    return expr
  }

  // Ruby expression that turns the typed value back into plain JSON data.
  function toExpr(expr, type, depth = 0) {
    const { base } = splitNullable(type)
    const v = depth ? `item${depth + 1}` : 'item'
    if (base.kind === 'object') return `${expr}&.to_h`
    if (base.kind === 'array') {
      const inner = toExpr(v, base.items, depth + 1)
      return inner === v ? expr : `${expr}&.map { |${v}| ${inner} }`
    }
    return expr
  }

  const blocks = []
  for (const [name, fields] of model.classes) {
    const cls = names.get(name)
    const used = new Set()
    const props = fields.map((field) => {
      let prop = toSnakeCase(field.key).replace(/[^a-z0-9_]/g, '_')
      if (!prop || /^\d/.test(prop)) prop = `field_${prop}`
      if (RUBY_KEYWORDS.has(prop) || RESERVED_METHODS.has(prop)) prop = `${prop}_value`
      const base = prop
      let n = 2
      while (used.has(prop)) prop = `${base}_${n++}`
      used.add(prop)
      return { ...field, prop, yard: yardType(field.type) + (field.optional && !splitNullable(field.type).nullable ? ', nil' : '') }
    })
    const width = Math.max(0, ...props.map((p) => p.prop.length))
    const fromLines = props.map((p) => `      ${p.prop}: ${fromExpr(`hash[${rubyString(p.key)}]`, p.type)},`)
    const toLines = props.map((p) => `      ${rubyString(p.key)} => ${toExpr(p.prop, p.type)},`)
    const fromHash = ['  def self.from_hash(hash)', '    new(', ...fromLines, '    )', '  end']
    const toH = ['  def to_h', '    {', ...toLines, '    }', '  end']
    const toJson = ['  def to_json(*args)', '    to_h.to_json(*args)', '  end']

    if (style === 'data') {
      const docs = props.map((p) => `#   ${p.prop.padEnd(width)}  [${p.yard}]`)
      const head = props.length ? `${cls} = Data.define(${props.map((p) => `:${p.prop}`).join(', ')}) do` : `${cls} = Data.define do`
      blocks.push([...(docs.length ? [`# ${cls}`, ...docs] : []), head, ...fromHash, '', ...toH, '', ...toJson, 'end'].join('\n'))
    } else {
      const attrs = props.map((p) => `  attr_accessor :${p.prop.padEnd(width)}  # ${p.yard}`)
      const init = props.length
        ? [`  def initialize(${props.map((p) => `${p.prop}: nil`).join(', ')})`, ...props.map((p) => `    @${p.prop} = ${p.prop}`), '  end']
        : ['  def initialize; end']
      const toLinesIvar = props.map((p) => `      ${rubyString(p.key)} => ${toExpr(`@${p.prop}`, p.type)},`)
      const toHIvar = ['  def to_h', '    {', ...toLinesIvar, '    }', '  end']
      blocks.push([`class ${cls}`, ...attrs, ...(attrs.length ? [''] : []), ...init, '', ...fromHash, '', ...toHIvar, '', ...toJson, 'end'].join('\n'))
    }
  }

  const rootType = model.root
  let usage
  if (rootType.kind === 'object') {
    const cls = names.get(rootType.name)
    const varName = toSnakeCase(cls)
    usage = `# Usage:\n#   ${varName} = ${cls}.from_hash(JSON.parse(text))\n#   ${varName}.to_json`
  } else if (rootType.kind === 'array') {
    usage = `# The JSON is an array. Usage:\n#   items = ${fromExpr('JSON.parse(text)', rootType)}\n#   JSON.generate(items.map(&:to_h))`
  } else {
    usage = `# The JSON is a single ${rootType.kind} value, so there is no class to generate.`
  }
  return ['require "json"', '', usage, '', blocks.join('\n\n')].join('\n').trimEnd() + '\n'
}
