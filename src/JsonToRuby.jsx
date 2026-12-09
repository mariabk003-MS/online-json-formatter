import { useState } from 'react'
import QuickAnswer from './QuickAnswer.jsx'
import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { parseJsonLenient } from './toolUtils.js'
import { jsonToRuby } from './rubyGen.js'

const SAMPLE = JSON.stringify(
  {
    id: 4821,
    title: 'Ruby Weekly digest',
    published: true,
    rating: 4.6,
    author: { name: 'Emily Clark', email: 'emily@example.com' },
    tags: ['ruby', 'rails'],
    comments: [
      { id: 1, body: 'Great list!', likes: 12 },
      { id: 2, body: 'Thanks for sharing', likes: 3, edited_at: '2026-12-01T10:15:00Z' },
    ],
  },
  null,
  2
)

function JsonToRuby() {
  const [rootName, setRootName] = useState('Post')
  const [style, setStyle] = useState('class')

  return (
    <ConverterPage
      h1="JSON to Ruby Class Generator"
      intro="Paste JSON and get Ruby classes with from_hash, to_h and to_json, nested classes for nested objects and type comments for every attribute. Choose plain classes or Data.define (Ruby 3.2+). Runs in your browser, so your data is never uploaded."
      inputTitle="JSON Input"
      outputTitle="Ruby"
      inputPlaceholder="Paste a sample of your JSON here, for example an API response..."
      sample={SAMPLE}
      outputType="plain"
      download={{ fileName: `${(rootName || 'root').replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase()}.rb`, mimeType: 'text/x-ruby' }}
      actions={[
        {
          label: 'Generate Ruby',
          run: (text) => {
            const { data } = parseJsonLenient(text, 'JSON')
            const output = jsonToRuby(data, rootName, style)
            const count = (output.match(/^(class \w+|\w+ = Data\.define)/gm) || []).length
            return { output, message: `Generated ${count} Ruby ${style === 'data' ? 'Data class' : 'class'}${count === 1 ? '' : 'es'}.` }
          },
        },
      ]}
      options={
        <>
          <label className="option">
            Class name
            <input type="text" value={rootName} onChange={(event) => setRootName(event.target.value)} />
          </label>
          <label className="option">
            Style
            <select value={style} onChange={(event) => setStyle(event.target.value)}>
              <option value="class">Class with attr_accessor</option>
              <option value="data">Data.define (Ruby 3.2+)</option>
            </select>
          </label>
        </>
      }
    >
      <section className="seo-content">
        <QuickAnswer slug="json-to-ruby" label="In short" />
        <h2>What Does This Generator Do?</h2>
        <p>
          Ruby&apos;s <code>JSON.parse</code> gives you plain hashes, so a typo like <code>post[&quot;tittle&quot;]</code>{' '}
          silently returns <code>nil</code>. This tool writes real Ruby classes from an example of your JSON: one class
          per object, an attribute for every key, a <code>from_hash</code> method that also builds the nested
          classes, and <code>to_h</code> / <code>to_json</code> to turn them back into the same JSON.
        </p>

        <h2>How to Convert JSON to Ruby</h2>
        <ol>
          <li>Paste a sample of your JSON, drop a .json file on the box, or load it from a link with URL.</li>
          <li>Pick a class name and a style.</li>
          <li>Click Generate Ruby, or press Ctrl + Enter.</li>
          <li>Copy the code, or download it as a .rb file.</li>
        </ol>

        <h2>Example</h2>
        <Code label="JSON">{`{
  "id": 7,
  "name": "Emily Clark",
  "admin": true,
  "address": { "city": "London" }
}`}</Code>
        <Code label="Ruby (excerpt)">{`class User
  attr_accessor :id       # Integer
  attr_accessor :name     # String
  attr_accessor :admin    # Boolean
  attr_accessor :address  # Address

  def self.from_hash(hash)
    new(
      id: hash["id"],
      name: hash["name"],
      admin: hash["admin"],
      address: hash["address"]&.then { |h| Address.from_hash(h) },
    )
  end

  def to_h
    {
      "id" => @id,
      "name" => @name,
      "admin" => @admin,
      "address" => @address&.to_h,
    }
  end
end`}</Code>
        <Code label="Usage">{`require "json"

user = User.from_hash(JSON.parse(text))
user.address.city   # "London"
user.to_json        # back to the same JSON`}</Code>
        <p>
          The full output also has <code>initialize</code> with keyword arguments, <code>to_json</code> and the{' '}
          <code>Address</code> class. We ran the generated code in Ruby 3.4 and checked that{' '}
          <code>from_hash</code> followed by <code>to_json</code> gives back the original data, in both styles.
        </p>

        <h2>Class or Data.define?</h2>
        <table>
          <thead>
            <tr><th></th><th>Class with attr_accessor</th><th>Data.define</th></tr>
          </thead>
          <tbody>
            <tr><td>Ruby version</td><td>Any</td><td>3.2 and newer</td></tr>
            <tr><td>Change a value</td><td><code>user.name = &quot;Ana&quot;</code></td><td>Immutable; make a copy with <code>user.with(name: &quot;Ana&quot;)</code></td></tr>
            <tr><td>Equality</td><td>Same object only</td><td>Equal when all values are equal</td></tr>
            <tr><td>Good for</td><td>Objects you update, older apps</td><td>API responses and value objects</td></tr>
          </tbody>
        </table>
        <Code label="Data.define style">{`Address = Data.define(:city, :zip) do
  def self.from_hash(hash)
    new(
      city: hash["city"],
      zip: hash["zip"],
    )
  end
end`}</Code>

        <h2>How JSON Types Become Ruby</h2>
        <table>
          <thead>
            <tr><th>JSON</th><th>Ruby</th></tr>
          </thead>
          <tbody>
            <tr><td>String</td><td><code>String</code></td></tr>
            <tr><td>Whole number / decimal</td><td><code>Integer</code> / <code>Float</code></td></tr>
            <tr><td><code>true</code> / <code>false</code></td><td><code>true</code> / <code>false</code> (commented as Boolean)</td></tr>
            <tr><td>Object</td><td>A class, built with <code>from_hash</code></td></tr>
            <tr><td>Array</td><td><code>Array&lt;Item&gt;</code>; arrays of objects are mapped to their class</td></tr>
            <tr><td><code>null</code>, or a key missing in some items</td><td><code>nil</code>, commented as <code>Type, nil</code></td></tr>
          </tbody>
        </table>
        <p>
          Keys are turned into snake_case attributes (<code>firstName</code> → <code>first_name</code>). Keys that are Ruby
          keywords or core method names get a suffix, so <code>class</code> becomes <code>class_value</code> and{' '}
          <code>hash</code> becomes <code>hash_value</code>, while <code>to_h</code> still writes the original JSON key.
        </p>

        <h2>Tips</h2>
        <ul>
          <li><strong>Use a full sample.</strong> Keys missing from your example cannot appear in the class. Include an item that has every optional field.</li>
          <li><strong>Dates stay strings.</strong> JSON has no date type. Convert in <code>from_hash</code>, for example <code>Time.iso8601(hash[&quot;edited_at&quot;])</code> after <code>require &quot;time&quot;</code>.</li>
          <li><strong>Need validation?</strong> Describe the shape with the <a href="/json-schema-generator">JSON Schema Generator</a> and check data with a JSON Schema gem.</li>
          <li><strong>Broken JSON?</strong> Trailing commas and single quotes are repaired automatically. For anything else, use <a href="/json-repair">JSON Repair</a>.</li>
          <li>Reading and writing JSON in other languages: see the <a href="/json-cheat-sheet">JSON Cheat Sheet</a>.</li>
        </ul>

        <FaqSection faqs={FAQS['json-to-ruby']} />

        <RelatedTools
          links={[
            ['/json-to-python', 'JSON to Python'],
            ['/json-to-php', 'JSON to PHP'],
            ['/json-to-typescript', 'JSON to TypeScript'],
            ['/json-schema-generator', 'JSON Schema Generator'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default JsonToRuby
