import { useState } from 'react'
import ConverterPage from './ConverterPage.jsx'
import { FaqSection, RelatedTools } from './ToolLayout.jsx'
import { FAQS } from './pageFaqs.js'
import { Code } from './ArticlePage.jsx'
import { parseJsonLenient } from './toolUtils.js'
import { inferModel, splitNullable, toCamelCase, toPascalCase } from './typeModel.js'
import QuickAnswer from './QuickAnswer.jsx'

const BOXED = { int: 'Integer', long: 'Long', double: 'Double', boolean: 'Boolean' }

// Java type for a JSON type. "boxed" is needed inside List<...> and for optional fields.
function javaType(type, boxed) {
  const { base, nullable } = splitNullable(type)
  const box = boxed || nullable
  let t
  switch (base.kind) {
    case 'string':
      t = 'String'
      break
    case 'integer':
      t = 'long'
      break
    case 'number':
      t = 'double'
      break
    case 'boolean':
      t = 'boolean'
      break
    case 'object':
      t = base.name
      break
    case 'array':
      t = `List<${javaType(base.items, true)}>`
      break
    default:
      t = 'Object'
  }
  return box && BOXED[t] ? BOXED[t] : t
}

function jsonToJava(data, style, rootName, jackson) {
  const model = inferModel(data, rootName || 'Root')
  const usesList = JSON.stringify([...model.classes.values()]).includes('"array"')
  const imports = []
  if (usesList) imports.push('import java.util.List;')
  if (jackson) imports.push('import com.fasterxml.jackson.annotation.JsonProperty;')

  const blocks = [...model.classes].map(([name, fields], index) => {
    const modifier = index === 0 ? 'public ' : ''
    const props = fields.map((field) => {
      const camel = toCamelCase(field.key)
      const safe = /^(class|default|package|public|private|static|final|int|long|double|boolean|new|return|switch|case|import|interface|enum|this|super|void)$/.test(camel) ? `${camel}Value` : camel
      return { ...field, java: javaType(field.type, field.optional), name: safe, renamed: safe !== field.key }
    })
    const annotation = (p) => (jackson && p.renamed ? `@JsonProperty("${p.key}") ` : '')

    if (style === 'record') {
      const params = props.map((p) => `    ${annotation(p)}${p.java} ${p.name}`).join(',\n')
      return `${modifier}record ${name}(\n${params}\n) {}`
    }
    const body = []
    for (const p of props) body.push(`    ${annotation(p)}private ${p.java} ${p.name};`)
    for (const p of props) {
      const cap = toPascalCase(p.name)
      const getter = p.java === 'boolean' ? `is${cap}` : `get${cap}`
      body.push('', `    public ${p.java} ${getter}() {\n        return ${p.name};\n    }`)
      body.push('', `    public void set${cap}(${p.java} ${p.name}) {\n        this.${p.name} = ${p.name};\n    }`)
    }
    return `${modifier}class ${name} {\n${body.join('\n')}\n}`
  })

  const note =
    blocks.length > 1
      ? '// Put each class in its own .java file, or make the extra classes "static" inside the first one.\n\n'
      : ''
  return (imports.length ? imports.join('\n') + '\n\n' : '') + note + blocks.join('\n\n') + '\n'
}

const SAMPLE = JSON.stringify(
  {
    id: 1024,
    first_name: 'Emily',
    last_name: 'Clark',
    email: 'emily.clark@example.com',
    active: true,
    balance: 2500.75,
    address: { city: 'London', postcode: 'SW1A 1AA' },
    orders: [
      { order_id: 'A-100', total: 49.99 },
      { order_id: 'A-101', total: 19.5, coupon: 'SAVE10' },
    ],
  },
  null,
  2
)

function JsonToJava() {
  const [style, setStyle] = useState('class')
  const [rootName, setRootName] = useState('Customer')
  const [jackson, setJackson] = useState(true)

  return (
    <ConverterPage
      h1="JSON to Java Class Generator – POJO & Records"
      intro="Paste JSON and get Java classes (POJOs with getters and setters) or Java records, with nested classes, lists and Jackson annotations."
      inputTitle="JSON Input"
      outputTitle="Java"
      inputPlaceholder="Paste a sample of your JSON here, for example an API response..."
      sample={SAMPLE}
      outputType="plain"
      download={{ fileName: `${rootName || 'Root'}.java`, mimeType: 'text/x-java-source' }}
      actions={[
        {
          label: 'Generate Java',
          run: (text) => {
            const { data } = parseJsonLenient(text, 'JSON')
            const output = jsonToJava(data, style, rootName, jackson)
            const count = (output.match(/^(public )?(class|record) /gm) || []).length
            return { output, message: `Generated ${count} Java ${style === 'record' ? 'record' : 'class'}${count === 1 ? '' : 'es'}.` }
          },
        },
      ]}
      options={
        <>
          <label className="option">
            Style
            <select value={style} onChange={(event) => setStyle(event.target.value)}>
              <option value="class">Class (getters / setters)</option>
              <option value="record">Record (Java 16+)</option>
            </select>
          </label>
          <label className="option">
            Class name
            <input type="text" value={rootName} onChange={(event) => setRootName(event.target.value)} />
          </label>
          <label className="option">
            <input type="checkbox" checked={jackson} onChange={(event) => setJackson(event.target.checked)} />
            Jackson @JsonProperty
          </label>
        </>
      }
    >
      <section className="seo-content">
        <QuickAnswer slug="json-to-java" label="In short" />
        <h2>What Is a JSON to Java Converter?</h2>
        <p>
          A JSON to Java converter reads example JSON and writes matching Java
          classes, so you can map API responses to objects with Jackson, Gson
          or Spring without typing every field by hand.
        </p>

        <h2>How to Generate Java Classes from JSON</h2>
        <ol>
          <li>Paste a sample of your JSON, or drop a .json file on the box.</li>
          <li>Choose classes with getters and setters, or Java records.</li>
          <li>Click Generate Java, or press Ctrl + Enter.</li>
          <li>Copy the code or download the .java file.</li>
        </ol>

        <h2>Features</h2>
        <ul>
          <li>Nested objects become their own classes, arrays become List&lt;...&gt;.</li>
          <li>snake_case keys become camelCase fields, with @JsonProperty to keep the JSON name.</li>
          <li>Optional and null values use boxed types like Long and Boolean.</li>
          <li>Java records for modern, immutable data classes.</li>
          <li>Runs in your browser. Your JSON is never uploaded.</li>
        </ul>

        <h2>Example</h2>
        <Code label="JSON">{`{
  "user_id": 42,
  "firstName": "Emily",
  "email": "emily@example.com",
  "tags": ["admin"],
  "address": { "city": "London" },
  "manager": null
}`}</Code>
        <Code label="Java (record, with Jackson)">{`public record User(
    @JsonProperty("user_id") long userId,
    String firstName,
    String email,
    List<String> tags,
    Address address,
    Object manager
) {}

record Address(
    String city
) {}`}</Code>
        <p>
          <code>user_id</code> becomes the Java-style <code>userId</code>, and
          <code> @JsonProperty</code> tells Jackson which JSON key to read. Numbers
          without decimals become <code>long</code> so large IDs never overflow, and
          <code> manager</code> is <code>Object</code> because the sample only contains
          <code> null</code>. Change it to the real type if you know it.
        </p>

        <h2>Reading JSON with Jackson</h2>
        <Code label="Java">{`ObjectMapper mapper = new ObjectMapper();
User user = mapper.readValue(jsonText, User.class);
System.out.println(user.firstName());`}</Code>
        <p>
          Jackson supports records from version 2.12. In Jackson 2, a JSON field that is not in the class
          throws an error by default. If your JSON may contain extra fields, add
          <code> @JsonIgnoreProperties(ignoreUnknown = true)</code> to the class, or
          configure the mapper with
          <code> FAIL_ON_UNKNOWN_PROPERTIES</code> turned off. Jackson 3 ignores extra fields by default.
          The generated code works with both: we tested the example above with Jackson 2.23 and Jackson 3.3.
        </p>

        <h2>How to Convert a String to JSON in Java</h2>
        <p>
          Java has no built-in JSON parser, so you use a library. These are the three most common ways to turn a
          JSON string into something you can read. The examples use a text block (Java 15+) so the quotes need no
          escaping.
        </p>
        <Code label="Java: the JSON string">{`String text = """
    {"name": "Emily", "age": 30, "tags": ["admin"]}
    """;`}</Code>
        <Code label="Jackson (com.fasterxml.jackson.core:jackson-databind)">{`ObjectMapper mapper = new ObjectMapper();
JsonNode node = mapper.readTree(text);          // no class needed
String name = node.get("name").asText();        // "Emily"
int age = node.get("age").asInt();              // 30

User user = mapper.readValue(text, User.class); // into a class or record`}</Code>
        <Code label="Gson (com.google.code.gson:gson)">{`JsonObject obj = JsonParser.parseString(text).getAsJsonObject();
String name = obj.get("name").getAsString();

User user = new Gson().fromJson(text, User.class);`}</Code>
        <Code label="org.json (org.json:json)">{`JSONObject obj = new JSONObject(text);
String name = obj.getString("name");
int age = obj.getInt("age");`}</Code>
        <table>
          <thead>
            <tr><th>Library</th><th>Good for</th><th>Object back to a JSON string</th></tr>
          </thead>
          <tbody>
            <tr><td>Jackson</td><td>Spring Boot (included by default), large apps, records</td><td><code>mapper.writeValueAsString(user)</code></td></tr>
            <tr><td>Gson</td><td>Android and small projects</td><td><code>new Gson().toJson(user)</code></td></tr>
            <tr><td>org.json</td><td>Quick scripts where you only read a few values</td><td><code>obj.toString()</code></td></tr>
          </tbody>
        </table>
        <p>
          In Jackson 2, <code>readTree</code> and <code>readValue</code> throw a checked{' '}
          <code>JsonProcessingException</code> when the text is not valid JSON, so wrap them in{' '}
          <code>try...catch</code> or declare it. If the string comes from a log or a database and fails to parse,
          check it first in the <a href="/json-validator">JSON Validator</a> or fix it with{' '}
          <a href="/json-repair">JSON Repair</a>. For mapping into classes, generate them above instead of writing
          them by hand.
        </p>

        <h3>Jackson 3: What Changed</h3>
        <p>
          Jackson 3 uses new package names, so it is not a drop-in upgrade. The same string conversion looks like this:
        </p>
        <Code label="Jackson 3 (tools.jackson.core:jackson-databind)">{`import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

JsonNode node = new ObjectMapper().readTree(text);  // no try...catch needed
String name = node.get("name").asString();          // "Emily"`}</Code>
        <ul>
          <li>Maven group <code>tools.jackson.core</code> and packages <code>tools.jackson.*</code> instead of <code>com.fasterxml.jackson.*</code>.</li>
          <li>Errors are unchecked: invalid JSON throws <code>StreamReadException</code>, a <code>RuntimeException</code>.</li>
          <li><code>asText()</code> is deprecated. Use <code>asString()</code>.</li>
          <li>Extra JSON fields are ignored when mapping into a class (Jackson 2 throws <code>UnrecognizedPropertyException</code>).</li>
          <li>It needs Java 17 or newer. Jackson 2 still runs on Java 8.</li>
          <li>Annotations such as <code>@JsonProperty</code> still come from <code>com.fasterxml.jackson.annotation</code>.</li>
        </ul>

        <h3>Differences to Watch For</h3>
        <p>We ran the same inputs through Jackson 2.23, Jackson 3.3, Gson 2.15 and org.json 20261213:</p>
        <table>
          <thead>
            <tr><th>Input</th><th>Jackson</th><th>Gson</th><th>org.json</th></tr>
          </thead>
          <tbody>
            <tr><td><code>{'{'}&apos;name&apos;: &apos;Emily&apos;{'}'}</code> (single quotes)</td><td>error</td><td>accepted</td><td>accepted</td></tr>
            <tr><td><code>{'{'}&quot;name&quot;: &quot;Emily&quot;,{'}'}</code> (trailing comma)</td><td>error</td><td>error</td><td>accepted</td></tr>
            <tr><td>Empty string</td><td><code>MissingNode</code>, no error</td><td><code>null</code>, no error</td><td><code>JSONException</code></td></tr>
            <tr><td><code>9007199254740993</code> parsed into a <code>Map</code></td><td><code>9007199254740993</code> (Long)</td><td><code>9.007199254740992E15</code> (Double, wrong last digit)</td><td><code>9007199254740993</code> (Long)</td></tr>
            <tr><td>Missing field</td><td><code>get()</code> returns null, <code>path()</code> returns a missing node</td><td><code>get()</code> returns null</td><td><code>getString()</code> throws, <code>optString()</code> returns &quot;&quot;</td></tr>
          </tbody>
        </table>
        <p>
          To make Gson keep whole numbers as <code>Long</code>, build it with{' '}
          <code>new GsonBuilder().setObjectToNumberStrategy(ToNumberPolicy.LONG_OR_DOUBLE).create()</code>. To make it
          reject invalid JSON, add <code>.setStrictness(Strictness.STRICT)</code>. Because an empty string does not
          throw in Jackson or Gson, check <code>text.isBlank()</code> before parsing a response body.
        </p>

        <h2>Records or Classes?</h2>
        <ul>
          <li><strong>Records</strong> (Java 16+) are short and immutable: perfect for API responses you only read.</li>
          <li><strong>Classes</strong> with getters and setters work on older Java versions and with frameworks that need to change fields after creating the object.</li>
        </ul>
        <p>
          Building an Android or Flutter app? <a href="/json-to-kotlin">JSON to Kotlin</a> writes Kotlin
          data classes, <a href="/json-to-dart">JSON to Dart</a> writes Flutter models, and{' '}
          <a href="/json-to-swift">JSON to Swift</a> writes Codable structs for an iOS app.
        </p>

        <FaqSection faqs={FAQS['json-to-java']} />

        <RelatedTools
          links={[
            ['/json-to-python', 'JSON to Python'],
            ['/json-to-typescript', 'JSON to TypeScript'],
            ['/json-schema-generator', 'JSON Schema Generator'],
            ['/', 'JSON Formatter'],
            ['/json-to-go', 'JSON to Go'],
            ['/json-to-csharp', 'JSON to C#'],
          ]}
        />
      </section>
    </ConverterPage>
  )
}

export default JsonToJava
