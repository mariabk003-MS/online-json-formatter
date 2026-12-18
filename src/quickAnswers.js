// A short, direct answer shown at the top of each guide. Search engines and AI
// assistants often quote exactly this kind of summary (answer engine optimization).
export const QUICK_ANSWERS = {
  'file-extensions-json':
    'The MIME type for JSON is application/json (defined in RFC 8259). Send it in the header Content-Type: application/json when a server returns JSON or a client posts it. JSON files use the .json extension. text/json is not a registered type, and no charset parameter is needed because JSON on the web is UTF-8.',
  'http-status-codes-json':
    'HTTP status codes are three-digit numbers a server returns with every response: 1xx informational, 2xx success, 3xx redirection, 4xx client error and 5xx server error. This page has all 61 in JSON, each with code, name, category and meaning. The ones JSON APIs use most are 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found, 415 Unsupported Media Type, 422 Unprocessable Content and 500 Internal Server Error.',
  'language-codes-json':
    'ISO 639-1 language codes are two-letter codes for languages, such as en for English, ur for Urdu and de for German. This page has all 183 of them in JSON. Each item has the two-letter code, the three-letter ISO 639-2 code, the English name and the native name, for example {"code": "ur", "iso639_2": "urd", "name": "Urdu", "nativeName": "اردو"}.',
  'what-is-json':
    'JSON (JavaScript Object Notation) is a lightweight text format for storing and sending data as key-value pairs and lists. It is easy for people to read and for programs to parse, and it is the standard format for web APIs.',
  'json-syntax-rules':
    'JSON data is made of objects in { } and arrays in [ ], with keys in double quotes. A value can be a string in double quotes, a number, true, false, null, an object or an array. Trailing commas, comments, single quotes and undefined are not allowed.',
  'common-json-errors':
    'The most common JSON errors are trailing commas, missing commas, single quotes, keys without quotes, comments, and Python values like True or None. Paste the JSON into a validator to see the exact line, or let a repair tool fix these mistakes automatically.',
  'unexpected-token-in-json':
    "The parser found a character that is not allowed at that spot. The usual causes are an HTML page or a plain-text error sent instead of JSON (Unexpected token '<' or a word), single quotes, a trailing comma, or passing undefined to JSON.parse.",
  'pretty-print-json':
    'Pretty printing adds line breaks and indentation without changing the data. In Python use json.dumps(data, indent=2), in JavaScript JSON.stringify(data, null, 2), on the command line jq . file.json, and in VS Code press Shift + Alt + F.',
  'json-comments':
    'No. Standard JSON does not allow // or /* */ comments, and strict parsers reject them. Use a field like "_comment", keep notes in a README, or use JSONC, JSON5 or YAML for config files that need comments.',
  'json-in-python':
    'Use the built-in json module: json.loads(text) turns a JSON string into Python objects, json.load(f) reads a file, and json.dumps(obj, indent=2) or json.dump(obj, f) writes JSON. Open files with encoding="utf-8".',
  'javascript-json-parse':
    'Use JSON.parse(text) to turn a JSON string into a JavaScript value, and JSON.stringify(value, null, 2) to turn a value into formatted JSON text. Wrap JSON.parse in try...catch, because it throws a SyntaxError for invalid JSON.',
  'json-in-typescript':
    "JSON.parse returns any, so a cast like as User checks nothing. Parse into unknown and validate it, with a type guard or a Zod schema (schema.parse(data)), which also gives you the type through z.infer. Dates come back as strings.",
  'json-lines':
    'JSON Lines (JSONL) is a text format with one complete JSON value per line, usually one object per record. It is used for logs, data exports and streaming, because each line can be read and written on its own.',
  'how-to-open-json-file':
    'A JSON file is plain text, so any text editor can open it: Notepad on Windows, TextEdit on Mac, or VS Code. To read it comfortably, paste it into a JSON viewer or formatter, which adds indentation and shows the data as a tree.',
  'json-vs-xml':
    'JSON is shorter, easier to read and parsed natively by JavaScript, so it is the default for web APIs. XML supports attributes, namespaces and schemas, so it is still used for documents, RSS, SOAP and many enterprise and government formats.',
  'json-vs-yaml':
    'JSON and YAML can hold the same data. JSON uses braces and quotes and is strict, which suits APIs and data exchange. YAML uses indentation and allows comments, which suits hand-edited config files such as Docker Compose, Kubernetes and CI pipelines.',
  'json-vs-csv':
    'CSV is a flat table where every value is text, best for spreadsheets and simple exports. JSON is a tree with real types and nested data, best for APIs and apps. Choose CSV for tables people open in Excel, and JSON for anything nested or sent between programs.',
  'what-is-json-schema':
    "JSON Schema is a JSON document that describes what valid JSON must look like: required fields, value types and allowed values. Validators such as Ajv or Python's jsonschema use it to check data and report exactly which rule failed.",
  'json-to-csv-python':
    'With pandas: pd.read_json("data.json").to_csv("data.csv", index=False). Without pandas, load the file with json.load and write it with csv.DictWriter. For nested JSON, flatten it first with pd.json_normalize.',
  'import-json-into-database':
    'For a one-off import, turn the JSON into INSERT statements and run them. For repeated imports, let the database read the JSON (json_populate_recordset in PostgreSQL, JSON_TABLE in MySQL 8, json_each in SQLite) or load it with a short script.',
  'curl-post-json':
    "Add the header -H \"Content-Type: application/json\" and pass the JSON with -d: curl -H \"Content-Type: application/json\" -d '{\"name\":\"Emily\"}' URL. curl 7.82+ can use --json instead. On Windows, escape the inner quotes as \\\" or send a file with --data-binary @file.json.",
  'read-json-file-nodejs':
    "Read the file as text and parse it: JSON.parse(fs.readFileSync('data.json', 'utf8')), or use readFile from node:fs/promises in async code. To save, use fs.writeFileSync('data.json', JSON.stringify(data, null, 2)). require() and import also load JSON but cache it.",
  'jsondecodeerror-expecting-value':
    "It means json.loads() failed on the first character: the text is empty or is not JSON, usually an empty API response or an HTML error page. Print the status code and the first 200 characters of the response, fix the request, and only then parse it.",
  'unexpected-end-of-json-input':
    "The JSON text ended before it was complete, usually because it was empty: a 204 response, an API that sent no body, or JSON.parse(''). Read the response with response.text(), parse only when the text is not empty, and make the server send JSON on every path.",
  'object-is-not-json-serializable':
    "json.dumps() only handles dicts, lists, strings, numbers, booleans and None. Convert the value first: datetime.isoformat(), str() for Decimal and UUID, list or sorted() for a set, dataclasses.asdict() for a dataclass, or pass json.dumps(data, default=your_function).",
  'powershell-json':
    "Use ConvertFrom-Json to read JSON (Get-Content file.json -Raw -Encoding UTF8 | ConvertFrom-Json) and ConvertTo-Json -Depth 10 to write it. Always set -Depth, because the default of 2 silently replaces deeper data with type names, and save files as UTF-8 without a BOM.",
  'converting-circular-structure-to-json':
    "The object points back to itself or a parent, so JSON.stringify would loop forever and throws instead. Read the error to find the property that closes the circle, then stringify only the data you need, drop that key with a replacer, or replace real loops with \"[Circular]\".",
  'bad-escaped-character-in-json':
    "A backslash in a JSON string is followed by an invalid escape (often a Windows path like C:\\Users), or a real line break or tab sits inside the quotes. Double the backslashes or use forward slashes, write line breaks as \\n, and generate JSON with JSON.stringify or json.dumps.",
  'json-cheat-sheet':
    "JSON values are objects { }, arrays [ ], strings in double quotes, numbers, true, false and null; no comments or trailing commas. Parse with JSON.parse (JavaScript), json.loads (Python) or json_decode (PHP), and write with JSON.stringify(data, null, 2) or json.dumps(data, indent=2).",
  'how-to-create-json-file':
    "Write valid JSON in a plain text editor and save it with a .json extension and UTF-8 encoding. In Notepad choose Save as type: All files and name it data.json; in code use json.dump (Python) or fs.writeFileSync with JSON.stringify (Node.js). Avoid smart quotes and a UTF-8 BOM.",
  // Tool pages (shown as "In short")
  'json-to-java':
    "Paste a JSON example and get Java classes with getters and setters, or Java records (Java 16+), with nested classes, List fields and optional Jackson @JsonProperty annotations. To read JSON in Java, use Jackson's ObjectMapper.readValue(text, User.class), or readTree(text) when you have no class. Runs in your browser.",
  'json-to-python':
    "Paste a JSON example and get Python dataclasses, Pydantic v2 models or TypedDicts, with nested classes, list types and Optional fields for values that can be missing or null. Load the JSON with json.loads and pass it to the generated class. Runs in your browser.",
  'json-to-zod':
    "Paste a JSON example and get a Zod schema (Zod 4 or Zod 3) with one schema per object, z.infer TypeScript types, and optional and nullable fields marked for you. Validate API data at runtime with schema.parse(data). Runs in your browser.",
  'json-to-rust':
    "Paste a JSON example and get Rust structs with serde Serialize and Deserialize derives, Vec<T> for arrays, Option<T> for values that can be missing, and #[serde(rename)] where a key is not a valid Rust name. Parse with serde_json::from_str. Runs in your browser.",
  'json-flatten':
    "Flatten turns nested JSON into one level of keys such as user.address.city, with arrays as roles.0 or roles[0]; Unflatten builds the nested JSON back. You can pick the separator (dot, underscore, slash and more). Useful for CSV exports, config files and search indexes. Runs in your browser.",
  'json-to-dart':
    "Paste a JSON example and get Dart model classes for Flutter with fromJson and toJson methods, nested classes, List types and nullable fields for values that can be missing. Decode with jsonDecode, then call Model.fromJson. Runs in your browser.",
  'json-repair':
    "Paste broken JSON and it is fixed automatically: trailing commas, missing commas, single quotes, comments, unquoted keys, Python True, False and None, and missing closing brackets. Every fix is listed, and large numbers keep all their digits. Runs in your browser.",
  'json-to-php':
    "Convert JSON into a PHP array, with short [ ] or long array( ) syntax, or into PHP 8 classes with typed properties. In PHP code itself, json_decode($text, true) gives an associative array. Runs in your browser.",
  'json-to-excel':
    "Paste a JSON array and download a real Excel .xlsx file: one row per object, one column per key, nested objects as columns like contact.email, a bold frozen header, and real numbers you can sum. IDs longer than 15 digits are kept as text so Excel does not round them. Runs in your browser.",
  'json-editor':
    "Edit JSON as a tree instead of raw text: change values and keys, add, move, duplicate and delete items, and change types, with undo and redo. The JSON text updates as you edit and always stays valid. Runs in your browser.",
  'json-formatter':
    "Paste JSON and click Fix & Format: it is indented with 2, 3 or 4 spaces or a tab, checked, and common mistakes such as trailing commas, single quotes and comments are fixed and listed. See the result as code, a tree or a graph, minify it or sort the keys; large numbers stay exact. Runs in your browser.",
  'json-viewer':
    "Paste JSON or open a .json file to explore it as a collapsible tree or as a graph, so large and deeply nested data is easy to read. Runs in your browser, so nothing is uploaded.",
  'json-validator':
    "Paste JSON to check it against the JSON standard. An error shows the exact line and column, with the line marked red; valid JSON gets a report with its type, size and depth, plus a formatted copy and a tree view. Runs in your browser.",
  'json-to-csv':
    "Turn a JSON array into CSV: one row per object, one column per key, and nested objects as columns like address.city. Choose a comma, semicolon or tab, check the table preview, and download the .csv file. Runs in your browser.",
  'json-to-typescript':
    "Paste a JSON example and get TypeScript interfaces with nested types, arrays and optional fields. Types are not checked at runtime, so validate data you do not control as well, for example with a Zod schema. Runs in your browser.",
  'json-compare':
    "Put two JSON documents side by side to see exactly what was added, removed or changed. Each side can be pasted, uploaded or loaded from a URL. Runs in your browser.",
  'json-to-yaml':
    "Convert JSON into clean YAML with 2 or 4 spaces, for Docker Compose, Kubernetes, GitHub Actions and other config files. YAML holds the same data as JSON and also allows comments. Runs in your browser.",
  'json-to-go':
    "Paste JSON and get Go structs with json tags, nested types, slices and Go-style names such as UserID, with optional omitempty on fields that can be missing. Decode it with json.Unmarshal. Runs in your browser.",
  'json-to-csharp':
    "Paste JSON and get C# classes or records (C# 9+) with JsonPropertyName attributes for System.Text.Json, JsonProperty for Newtonsoft.Json, or none, plus nested classes and List<T> properties. Runs in your browser.",
  'json-schema-generator':
    "Paste example JSON and get a JSON Schema (draft 2020-12) with types, required fields and nested objects, ready to validate data in code or in the JSON Schema Validator. Runs in your browser.",
  'convert-json-to-excel':
    'The fastest way is an online converter that downloads a real .xlsx file. In Excel itself, use Data → Get Data → From File → From JSON (Power Query). For many files, use Python with pandas: pd.json_normalize(data).to_excel("data.xlsx").',
  'json-to-swift':
    "Paste JSON and get Swift Codable structs: the right types, optionals for values that can be missing and CodingKeys where a JSON key is not a valid Swift name. Choose let or var properties and decode it with JSONDecoder. Runs in your browser.",
  'json-to-xml':
    "Turn JSON into well-formatted XML: keys become tags, array items repeat the tag, special characters are escaped and invalid key names are fixed. Change the root tag and indentation, then copy or download the XML. Runs in your browser.",
  'csv-to-json':
    "Turn CSV rows into a JSON array: the first row becomes the keys, the separator is detected for you, quoted values with commas are handled and numbers and true/false become real JSON types. Check the table, then copy or download. Runs in your browser.",
  'excel-to-json':
    "Drop an .xlsx file and get JSON with one object per row. Pick a sheet or all sheets. Numbers stay numbers, TRUE/FALSE become booleans, Excel dates become YYYY-MM-DD and formulas give their result. The file never leaves your browser.",
  'json-minifier':
    "Remove every space and line break JSON does not need and get one compact line with the same data. See the size before and after, fix trailing commas and single quotes automatically, and click Beautify to make it readable again. Runs in your browser.",
  'json-parser':
    "Parse JSON and see exactly what your code will receive: a report with the path, type and value of every item, plus warnings JSON.parse never gives, such as duplicate keys and large numbers that get rounded. Also unwraps stringified and escaped JSON.",
  'json-sorter':
    "Put the keys of every object in A to Z or Z to A order, at every level and inside arrays. Natural order puts item2 before item10, array order is kept, and small JSON mistakes are fixed first. Great before a Git diff. Runs in your browser.",
  'json-to-sql':
    "Turn a JSON array into a CREATE TABLE statement and INSERT rows for MySQL, PostgreSQL, SQLite or SQL Server. Column types come from your data, quotes are escaped and missing values become NULL. Copy or download the .sql file. Runs in your browser.",
  'json-to-kotlin':
    "Paste JSON and get Kotlin data classes for kotlinx.serialization, Gson or Moshi: a class for every nested object, List for arrays, nullable types for missing values and camelCase names that keep the original key. Runs in your browser.",
  'xml-to-json':
    "Turn XML into JSON: elements become keys, attributes become @keys, repeated elements become arrays and numbers and true/false become real JSON types (you can turn this off). Copy or download the result. Runs in your browser.",
  'json-path':
    "Test JSONPath expressions on your JSON and see every match, with an optional path for each one. Supports $, .name, [*], ..name (search at every level), ranges and filters like [?(@.price < 10)], with a built-in cheat sheet and examples. Runs in your browser.",
  'json-schema-validator':
    "Check JSON data against a JSON Schema (draft-07, 2019-09 or 2020-12) and see every problem at once, in plain English, with its location like /tags/1. Checks formats such as email, date and uuid. Powered by Ajv and runs in your browser.",
  'json-to-toml':
    "Turn JSON into TOML 1.0, the config format of Cargo, pyproject.toml and Hugo: simple values first, nested objects as [sections]. Common JSON mistakes are fixed first. Copy or download the .toml file. Runs in your browser.",
  'toml-to-json':
    "Turn a TOML file such as Cargo.toml or pyproject.toml into JSON. Pick the indentation or minified output, see clear error messages for broken TOML, and copy or download the result. Comments are dropped because JSON has none. Runs in your browser.",
  'yaml-to-json':
    "Turn YAML config into JSON: nested maps, lists, multi-line text and anchors are supported, and several --- documents become a JSON array. Errors are marked with the line and column. Choose 2 spaces, 4 spaces or minified. Runs in your browser.",
  'json-to-ruby':
    "Paste JSON and get Ruby classes: one class per object, snake_case attributes, a from_hash method that builds nested classes, and to_h / to_json to turn them back into JSON. Choose a class or Data.define style. Tested in Ruby 3.4. Runs in your browser.",
  'jsonl-validator':
    'Paste JSON Lines (JSONL or NDJSON) and every line is checked on its own: each broken line is listed with its line number, column and reason, and the summary shows which fields are in every record. Convert JSONL to a JSON array and back. Runs in your browser.',
  'json-to-tsv':
    "Turn a JSON array into TSV (tab-separated values): one row per object, nested keys joined with a dot, and commas that need no quotes. Copy it straight into Excel or Google Sheets, or download a .tsv file. Runs in your browser.",
  'json-escape':
    "Escape JSON into one safe string (quotes become \\\", line breaks \\n) to put it inside another JSON value, code or an environment variable, or unescape a string back into formatted JSON. Runs in your browser.",
  'jwt-decoder':
    "Paste a JWT and read its header and payload as JSON, with expiry and issue times shown as plain dates. Decoding does not verify the signature, so never trust a token just because it decodes. The token never leaves your browser.",
  'json-to-html-table':
    "Turn JSON into HTML <table> code: a header row from the keys and one row per item, with a live preview. Choose how nested objects appear and whether to add CSS. Every value is HTML-escaped, so it is safe to paste. Runs in your browser.",
  'base64-encode-decode':
    "Encode text or JSON to Base64, or decode Base64 back to text, with full UTF-8 support (emoji and all languages), a URL-safe option and JSON results formatted for you. Remember: Base64 is not encryption, anyone can decode it. Runs in your browser.",
  'json5-formatter':
    "Format JSONC and JSON5 files, such as VS Code settings or tsconfig.json, without losing your comments. Errors show the exact line and column. Keep JSON5 syntax, write standard JSONC, or remove the comments for plain JSON. Runs in your browser.",
  'json-generator':
    "Write the shape of one record as a JSON template, put placeholders where random values should go, and generate up to 10,000 records of fake data for mock APIs, tests and demos. Nested objects and lists work. Runs in your browser.",
  'json-size-calculator':
    "See how many bytes your JSON takes: original, minified and gzipped size, plus the fields that make it big. Includes the size limits of popular services such as AWS Lambda, DynamoDB and MongoDB. Runs in your browser.",
  'json-to-markdown-table':
    "Turn JSON into a GitHub Flavored Markdown table for a README, pull request, wiki or AI prompt: a header row from the keys and one row per item. Choose the alignment, line up the columns and preview the result. Runs in your browser.",
  'json-to-toon':
    "Turn JSON into TOON, a compact format for LLM prompts that writes the keys of a list only once, like a table header. Lists of similar records get much smaller, the tool shows how much, and the data stays exactly the same. Runs in your browser.",
  'markdown-table-to-json':
    "Turn Markdown tables from README files, wikis or ChatGPT and Claude answers into JSON: the header row gives the keys and each row becomes an object. Paste a whole document and every table is found. Runs in your browser.",
  'sql-to-json':
    "Turn SQL INSERT statements, for example from a mysqldump or pg_dump file, into JSON: one object per row, with NULL, TRUE/FALSE and numbers as real JSON values. It reads INSERTs only and never runs SQL. Runs in your browser.",
  'text-compare':
    "Paste two versions of a text and see what changed: added lines in green, removed lines in red, the changed words highlighted inside each line, and old and new line numbers. Ignore case or extra spaces, or show only the changes. Works for code, logs and config files. Runs in your browser.",
  'toon-to-json':
    "Turn TOON, the compact format used in LLM prompts, back into normal JSON your code can read. Comma, tab and pipe TOON all work without a setting, and errors such as a wrong row count are explained. Runs in your browser.",
  'url-encode-decode':
    "Percent-encode text for a URL (a space becomes %20) or decode it back. Encode one value, or a full URL while keeping its : / ? & = intact. Each line is handled on its own, so you can do a list at once. Runs in your browser.",
  'xml-formatter':
    "Format XML with 2 spaces, 4 spaces or tabs so every element sits on its own line, or minify it to one line. It checks that the XML is well-formed and keeps attributes, comments and CDATA. Runs in your browser.",
  'yaml-formatter':
    "Check YAML for mistakes and see the exact line and column of an error, then rewrite it with clean 2 or 4 space indentation. Validate keeps your file and comments unchanged; Format removes comments. Runs in your browser.",
}
