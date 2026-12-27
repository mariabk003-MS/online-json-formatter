import { ArticlePage, Code } from './ArticlePage.jsx'

function GuideJsonSchema() {
  return (
    <ArticlePage
      h1="What Is JSON Schema? A Beginner's Guide with Examples"
      intro="JSON Schema describes what valid JSON looks like: which fields are required, what type each value has, and which values are allowed. Here is how it works, with a complete example you can test."
      updated="December 27, 2026"
      faqKey="what-is-json-schema"
      related={[
        ['/json-schema-validator', 'JSON Schema Validator'],
        ['/json-schema-generator', 'JSON Schema Generator'],
        ['/json-syntax-rules', 'JSON Syntax Rules'],
        ['/json-to-typescript', 'JSON to TypeScript'],
      ]}
    >
      <h2>JSON Schema in One Sentence</h2>
      <p>
        A JSON Schema is itself a JSON document that sets the rules for other
        JSON. Think of it as a form with required fields: the data either fits
        the rules and is valid, or it breaks a rule and you get a clear error
        that says where and why.
      </p>

      <h2>A Complete Example</h2>
      <Code label="Schema">{`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "User",
  "type": "object",
  "properties": {
    "id":    { "type": "integer", "minimum": 1 },
    "name":  { "type": "string", "minLength": 2 },
    "email": { "type": "string", "format": "email" },
    "role":  { "enum": ["admin", "editor", "viewer"] },
    "tags":  { "type": "array", "items": { "type": "string" }, "uniqueItems": true }
  },
  "required": ["id", "name", "email"],
  "additionalProperties": false
}`}</Code>
      <p>This data passes every rule:</p>
      <Code label="Valid">{`{ "id": 1, "name": "Emily Clark", "email": "emily@example.com", "role": "admin", "tags": ["json"] }`}</Code>
      <p>This data breaks five rules:</p>
      <Code label="Invalid">{`{ "id": 0, "name": "E", "email": "not-an-email", "role": "owner", "nickname": "Em" }`}</Code>
      <Code label="Errors">{`(root)  has an extra field "nickname" that is not allowed
/id     must be >= 1
/name   must NOT have fewer than 2 characters
/email  must match format "email"
/role   must be one of: "admin", "editor", "viewer"`}</Code>
      <p>
        Paste both into the <a href="/json-schema-validator">JSON Schema Validator</a> to
        see these errors yourself.
      </p>

      <h2>The Keywords You Will Use Most</h2>
      <table>
        <thead>
          <tr><th>Keyword</th><th>What it checks</th></tr>
        </thead>
        <tbody>
          <tr><td><code>type</code></td><td>string, number, integer, boolean, object, array or null</td></tr>
          <tr><td><code>properties</code></td><td>The rules for each field of an object</td></tr>
          <tr><td><code>required</code></td><td>Fields that must be present</td></tr>
          <tr><td><code>additionalProperties</code></td><td>Whether fields not listed are allowed</td></tr>
          <tr><td><code>minimum</code> / <code>maximum</code></td><td>Limits for numbers</td></tr>
          <tr><td><code>minLength</code> / <code>maxLength</code></td><td>Limits for text length</td></tr>
          <tr><td><code>pattern</code></td><td>A regular expression the text must match</td></tr>
          <tr><td><code>format</code></td><td>email, date, date-time, uri, uuid, ipv4 and more</td></tr>
          <tr><td><code>enum</code></td><td>A fixed list of allowed values</td></tr>
          <tr><td><code>items</code> / <code>minItems</code> / <code>uniqueItems</code></td><td>Rules for arrays</td></tr>
        </tbody>
      </table>

      <h2>Optional and Nullable Fields</h2>
      <p>
        A field that is <strong>not</strong> in <code>required</code> may be left
        out. A field that may be present but empty should allow
        <code> null</code> as a type:
      </p>
      <Code label="Schema">{`"manager": { "type": ["string", "null"] }`}</Code>

      <h2>Reusing Rules with $defs and $ref</h2>
      <p>
        When the same shape appears in several places, define it once and
        point to it:
      </p>
      <Code label="Schema">{`{
  "$defs": {
    "address": {
      "type": "object",
      "properties": { "city": { "type": "string" }, "zip": { "type": "string" } },
      "required": ["city"]
    }
  },
  "type": "object",
  "properties": {
    "home": { "$ref": "#/$defs/address" },
    "work": { "$ref": "#/$defs/address" }
  }
}`}</Code>

      <h2>Rules That Depend on Another Field: if / then</h2>
      <p>
        Sometimes a rule only applies in one case. Here, a US address must have a 5-digit ZIP code, while other
        countries may leave it out:
      </p>
      <Code label="Schema">{`{
  "type": "object",
  "properties": {
    "country": { "type": "string" },
    "zip": { "type": "string" }
  },
  "required": ["country"],
  "if": { "properties": { "country": { "const": "US" } } },
  "then": {
    "required": ["zip"],
    "properties": { "zip": { "pattern": "^[0-9]{5}$" } }
  }
}`}</Code>
      <table>
        <thead>
          <tr><th>Data</th><th>Result</th></tr>
        </thead>
        <tbody>
          <tr><td><code>{'{ "country": "US" }'}</code></td><td>Invalid: must have required property &apos;zip&apos;</td></tr>
          <tr><td><code>{'{ "country": "US", "zip": "1234" }'}</code></td><td>Invalid: /zip must match the pattern</td></tr>
          <tr><td><code>{'{ "country": "US", "zip": "02134" }'}</code></td><td>Valid</td></tr>
          <tr><td><code>{'{ "country": "PK" }'}</code></td><td>Valid: the rule only applies to the US</td></tr>
        </tbody>
      </table>

      <h2 id="examples">JSON Schema Examples You Can Copy</h2>
      <p>
        Six small schemas for the cases people ask about most. Each one comes with data that breaks
        it and the exact errors from Ajv 8.21 (JavaScript) and jsonschema 4.26 (Python), both set to
        draft 2020-12 with format checking on. The valid data for every example passed in both.
      </p>
      <h3>1. An Array of Objects</h3>
      <Code label="Schema">{`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "array",
  "minItems": 1,
  "items": {
    "type": "object",
    "properties": {
      "id": {
        "type": "integer"
      },
      "name": {
        "type": "string"
      }
    },
    "required": [
      "id",
      "name"
    ]
  }
}`}</Code>
      <Code label="Invalid data">{`[
  {
    "id": 1,
    "name": "Ayesha"
  },
  {
    "id": "2"
  }
]`}</Code>
      <ul>
        <li>Ajv: <code>{"/1 must have required property 'name'"}</code></li>
        <li>Ajv: <code>{"/1/id must be integer"}</code></li>
        <li>Python: <code>{"$[1] 'name' is a required property"}</code></li>
        <li>Python: <code>{"$[1].id '2' is not of type 'integer'"}</code></li>
      </ul>
      <p>The path <code>/1</code> (or <code>$[1]</code>) means the second item, because counting starts at 0.</p>

      <h3>2. Allowed Values with enum</h3>
      <Code label="Schema">{`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "status": {
      "enum": [
        "draft",
        "published",
        "archived"
      ]
    }
  },
  "required": [
    "status"
  ]
}`}</Code>
      <Code label="Invalid data">{`{
  "status": "Published"
}`}</Code>
      <ul>
        <li>Ajv: <code>{"/status must be equal to one of the allowed values"}</code></li>
        <li>Python: <code>{"$.status 'Published' is not one of ['draft', 'published', 'archived']"}</code></li>
      </ul>
      <p>Enum values are case-sensitive, so <code>Published</code> fails. Python&apos;s message names the allowed values, Ajv&apos;s does not.</p>

      <h3>3. A Nested Object</h3>
      <Code label="Schema">{`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "name": {
      "type": "string"
    },
    "address": {
      "type": "object",
      "properties": {
        "city": {
          "type": "string"
        },
        "zip": {
          "type": "string"
        }
      },
      "required": [
        "city"
      ]
    }
  },
  "required": [
    "name",
    "address"
  ]
}`}</Code>
      <Code label="Invalid data">{`{
  "name": "Ayesha",
  "address": {
    "zip": "54000"
  }
}`}</Code>
      <ul>
        <li>Ajv: <code>{"/address must have required property 'city'"}</code></li>
        <li>Python: <code>{"$.address 'city' is a required property"}</code></li>
      </ul>
      <p>Each nested object has its own <code>required</code> list. A <code>required</code> at the top does not reach inside <code>address</code>.</p>

      <h3>4. Strings: Length, Pattern and Email</h3>
      <Code label="Schema">{`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "username": {
      "type": "string",
      "minLength": 3,
      "maxLength": 20,
      "pattern": "^[a-z0-9_]+$"
    },
    "email": {
      "type": "string",
      "format": "email"
    }
  },
  "required": [
    "username",
    "email"
  ]
}`}</Code>
      <Code label="Invalid data">{`{
  "username": "Ay",
  "email": "ayesha.example.com"
}`}</Code>
      <ul>
        <li>Ajv: <code>{"/username must NOT have fewer than 3 characters"}</code></li>
        <li>Ajv: <code>{"/username must match pattern \"^[a-z0-9_]+$\""}</code></li>
        <li>Ajv: <code>{"/email must match format \"email\""}</code></li>
        <li>Python: <code>{"$.username 'Ay' is too short"}</code></li>
        <li>Python: <code>{"$.username 'Ay' does not match '^[a-z0-9_]+$'"}</code></li>
        <li>Python: <code>{"$.email 'ayesha.example.com' is not a 'email'"}</code></li>
      </ul>
      <p>The email error only appears because format checking was turned on (<code>ajv-formats</code> in JavaScript, <code>format_checker=FormatChecker()</code> in Python).</p>

      <h3>5. Numbers in a Range</h3>
      <Code label="Schema">{`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "age": {
      "type": "integer",
      "minimum": 0,
      "maximum": 120
    },
    "price": {
      "type": "number",
      "exclusiveMinimum": 0
    }
  },
  "required": [
    "age",
    "price"
  ]
}`}</Code>
      <Code label="Invalid data">{`{
  "age": 130,
  "price": 0
}`}</Code>
      <ul>
        <li>Ajv: <code>{"/age must be <= 120"}</code></li>
        <li>Ajv: <code>{"/price must be > 0"}</code></li>
        <li>Python: <code>{"$.age 130 is greater than the maximum of 120"}</code></li>
        <li>Python: <code>{"$.price 0 is less than or equal to the minimum of 0"}</code></li>
      </ul>
      <p><code>exclusiveMinimum: 0</code> means &quot;more than 0&quot;, so 0 itself fails. Use <code>minimum</code> when 0 is allowed.</p>

      <h3>6. One of Several Shapes with oneOf</h3>
      <Code label="Schema">{`{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "properties": {
    "payment": {
      "oneOf": [
        {
          "type": "object",
          "properties": {
            "method": {
              "const": "card"
            },
            "cardNumber": {
              "type": "string"
            }
          },
          "required": [
            "method",
            "cardNumber"
          ]
        },
        {
          "type": "object",
          "properties": {
            "method": {
              "const": "paypal"
            },
            "email": {
              "type": "string"
            }
          },
          "required": [
            "method",
            "email"
          ]
        }
      ]
    }
  },
  "required": [
    "payment"
  ]
}`}</Code>
      <Code label="Invalid data">{`{
  "payment": {
    "method": "paypal"
  }
}`}</Code>
      <ul>
        <li>Ajv: <code>{"/payment must have required property 'cardNumber'"}</code></li>
        <li>Ajv: <code>{"/payment/method must be equal to constant"}</code></li>
        <li>Ajv: <code>{"/payment must have required property 'email'"}</code></li>
        <li>Ajv: <code>{"/payment must match exactly one schema in oneOf"}</code></li>
        <li>Python: <code>{"$.payment {'method': 'paypal'} is not valid under any of the given schemas"}</code></li>
      </ul>
      <p>With <code>oneOf</code>, Ajv lists why every option failed, including the card option you did not mean. Python gives one short line. Read the errors for the option you intended, here the <code>email</code> line.</p>

      <h2 id="multipleof">The multipleOf: 0.01 Trap for Prices</h2>
      <p>
        A common way to say &quot;at most two decimals&quot; is <code>{'"multipleOf": 0.01'}</code>. It looks
        right, but it rejects normal prices. We checked six prices in both validators:
      </p>
      <table>
        <thead>
          <tr><th>Price</th><th>Ajv (default)</th><th>Python jsonschema</th><th>Ajv with multipleOfPrecision: 9</th></tr>
        </thead>
        <tbody>
          <tr><td>19.99</td><td>rejected</td><td>rejected</td><td>valid</td></tr>
          <tr><td>0.07</td><td>rejected</td><td>rejected</td><td>valid</td></tr>
          <tr><td>4.35</td><td>rejected</td><td>rejected</td><td>valid</td></tr>
          <tr><td>0.29</td><td>rejected</td><td>rejected</td><td>valid</td></tr>
          <tr><td>1.1</td><td>valid</td><td>valid</td><td>valid</td></tr>
          <tr><td>10.5</td><td>valid</td><td>valid</td><td>valid</td></tr>
        </tbody>
      </table>
      <p>
        The reason is floating-point math: <code>19.99 / 0.01</code> is{' '}
        <code>1998.9999999999998</code> in JavaScript, not 1999. Three fixes that worked:
      </p>
      <ul>
        <li><strong>Ajv:</strong> <code>new Ajv2020({'{'} multipleOfPrecision: 9 {'}'})</code> rounds before checking, and all six prices passed.</li>
        <li><strong>Python:</strong> parse with <code>json.loads(text, parse_float=Decimal)</code> and write <code>{`"multipleOf": Decimal('0.01')`}</code>. Then 19.99 passed.</li>
        <li><strong>Anywhere:</strong> store money in cents as an integer (<code>1999</code>) with <code>{'"type": "integer"'}</code>. No decimals, no rounding problems.</li>
      </ul>

      <h2>Which Version Should I Use?</h2>
      <p>
        The <code>$schema</code> line says which version of JSON Schema you
        follow. Use <strong>draft 2020-12</strong> for new work; it is the
        current version and is used by OpenAPI 3.1. Many existing projects still
        use <strong>draft-07</strong>, which is also widely supported. Older
        schemas use <code>definitions</code> where newer ones use <code>$defs</code>.
      </p>
      <p>
        The version also decides how you load Ajv. A 2020-12 schema needs{' '}
        <code>import Ajv2020 from &apos;ajv/dist/2020&apos;</code>. With the plain{' '}
        <code>import Ajv from &apos;ajv&apos;</code>, which is draft-07, compiling it failed with:
      </p>
      <Code label="Error">{`no schema with key or ref "https://json-schema.org/draft/2020-12/schema"`}</Code>

      <h2>Where JSON Schema Is Used</h2>
      <ul>
        <li><strong>APIs:</strong> check request bodies before your code runs, and describe them in OpenAPI docs.</li>
        <li><strong>Config files:</strong> editors like VS Code use schemas to autocomplete and check files such as package.json and tsconfig.json.</li>
        <li><strong>Forms:</strong> libraries can build forms and their validation from a schema.</li>
        <li><strong>Data pipelines:</strong> reject bad records before they reach a database.</li>
      </ul>

      <h2>Validate JSON in Code</h2>
      <Code label="JavaScript (Ajv)">{`import Ajv from 'ajv/dist/2020'
import addFormats from 'ajv-formats'

const ajv = new Ajv({ allErrors: true })
addFormats(ajv)
const validate = ajv.compile(schema)

if (!validate(data)) console.log(validate.errors)`}</Code>
      <Code label="Python (jsonschema)">{`from jsonschema import Draft202012Validator

validator = Draft202012Validator(schema)
for error in validator.iter_errors(data):
    print(error.json_path, error.message)`}</Code>

      <h2>Common Mistakes</h2>
      <p>We tested each of these with Ajv 8 and draft 2020-12, and the last two also with Python&apos;s jsonschema:</p>
      <table>
        <thead>
          <tr><th>Mistake</th><th>What happens</th><th>Fix</th></tr>
        </thead>
        <tbody>
          <tr>
            <td>Listing fields in <code>properties</code> but not in <code>required</code></td>
            <td>Every field is optional, so even an empty object <code>{'{}'}</code> is valid</td>
            <td>Add the field names to <code>required</code></td>
          </tr>
          <tr>
            <td>Expecting <code>format</code> to be checked automatically</td>
            <td>Ajv refuses to compile <code>&quot;format&quot;: &quot;email&quot;</code> until you add <code>ajv-formats</code>; Python&apos;s jsonschema only checks formats when you pass a <code>format_checker</code></td>
            <td>Add the format plugin or checker, or use <code>pattern</code></td>
          </tr>
          <tr>
            <td><code>additionalProperties: false</code> together with <code>allOf</code> or <code>$ref</code></td>
            <td>Fields that come from the referenced schema count as &quot;additional&quot;, so valid data is rejected</td>
            <td>Use <code>unevaluatedProperties: false</code> (draft 2019-09 and newer)</td>
          </tr>
          <tr>
            <td>Writing <code>nullable: true</code></td>
            <td>That keyword comes from OpenAPI 3.0, not JSON Schema. Ajv happens to support it, but validators that follow the standard ignore it, so <code>null</code> is rejected there</td>
            <td>Use <code>{'"type": ["string", "null"]'}</code></td>
          </tr>
          <tr>
            <td>Using <code>&quot;integer&quot;</code> and sending <code>1.0</code></td>
            <td>Valid: JSON Schema treats 1.0 as an integer; only values like 1.5 fail</td>
            <td>Nothing to fix, but do not rely on the decimal point</td>
          </tr>
          <tr>
            <td>A typo in a keyword, like <code>minlength</code> instead of <code>minLength</code></td>
            <td>Ajv refuses to compile: <code>strict mode: unknown keyword: &quot;minlength&quot;</code>. Python&apos;s jsonschema ignores unknown keywords, so the rule is silently skipped and a 1-letter string passes</td>
            <td>Keep Ajv&apos;s strict mode on, and copy keyword names exactly (they are case-sensitive)</td>
          </tr>
          <tr>
            <td><code>{'"multipleOf": 0.01'}</code> for prices</td>
            <td>Valid prices like 19.99 are rejected because of floating-point math</td>
            <td>See <a href="#multipleof">the multipleOf trap</a> above</td>
          </tr>
        </tbody>
      </table>

      <h2>JSON Schema, TypeScript Types or Zod?</h2>
      <table>
        <thead>
          <tr><th></th><th>JSON Schema</th><th>TypeScript types</th><th>Zod</th></tr>
        </thead>
        <tbody>
          <tr><td>Checks data while the program runs</td><td>Yes</td><td>No, types disappear after compiling</td><td>Yes</td></tr>
          <tr><td>Works in any language</td><td>Yes (JavaScript, Python, Java, Go and more)</td><td>TypeScript only</td><td>TypeScript and JavaScript</td></tr>
          <tr><td>Used for API docs (OpenAPI)</td><td>Yes</td><td>No</td><td>Through extra tools</td></tr>
          <tr><td>Generate it from example JSON</td><td><a href="/json-schema-generator">JSON Schema Generator</a></td><td><a href="/json-to-typescript">JSON to TypeScript</a></td><td><a href="/json-to-zod">JSON to Zod</a></td></tr>
        </tbody>
      </table>
      <p>
        A common setup: JSON Schema to describe and validate an API for every client, and TypeScript or Zod
        inside a TypeScript codebase. More on typing parsed data in{' '}
        <a href="/json-in-typescript">JSON in TypeScript</a>.
      </p>

      <h2>Get Started in a Minute</h2>
      <p>
        You do not have to write a schema by hand. Paste a sample of your data
        into the <a href="/json-schema-generator">JSON Schema Generator</a>, add the
        extra rules you need, then test real data with the
        <a href="/json-schema-validator"> JSON Schema Validator</a>.
      </p>
    </ArticlePage>
  )
}

export default GuideJsonSchema
