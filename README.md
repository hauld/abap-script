# ABAP to JavaScript Transpiler

A comprehensive transpiler that converts ABAP (Advanced Business Application Programming) code to JavaScript, making it possible to run ABAP-like programs in JavaScript environments.

## Features

### Language Support
- **Data Types**: INT, STRING, CHAR, TABLE OF
- **Variables**: Declaration, initialization, and assignment
- **Expressions**: Arithmetic, logical, and comparison operations
- **Control Flow**: IF/ELSEIF/ELSE/ENDIF, CASE/WHEN/OTHERS/ENDCASE
- **Loops**: LOOP AT...INTO, LOOP FROM...TO
- **Functions**: FORM/ENDFORM definitions and PERFORM calls
- **Built-in Functions**: LEN(), STRLEN(), LINES()

### String Operations
- `CONDENSE`: Remove extra whitespace
- `TRANSLATE TO UPPER CASE` / `TRANSLATE TO LOWER CASE`: Case conversion
- `REPLACE`: String replacement (with ALL option)
- `CONCATENATE`: String concatenation (with SEPARATED BY)
- `SPLIT AT INTO TABLE`: String splitting

### Table Operations
- `APPEND TO`: Add elements to tables
- `INSERT INTO TABLE`: Insert elements
- `DELETE TABLE INDEX`: Remove by index
- `CLEAR`: Empty tables/variables

### Arithmetic Operations
- `ADD TO`: Addition assignment
- `SUBTRACT FROM`: Subtraction assignment  
- `MULTIPLY BY`: Multiplication assignment
- `DIVIDE BY`: Division assignment

### JSX & React Support
- **Native JSX Syntax**: `<div>content</div>`, `<Component {prop=value}/>`
- **Self-closing Tags**: `<img/>`, `<br/>`
- **Nested Elements**: `<div><h1>Title</h1></div>`
- **Expression Interpolation**: `<h1>{variable}</h1>`
- **Attributes**: `<div {className='test', onClick=handler}/>`
- **Automatic React Imports**: React.createElement generation
- **Native JSX syntax**: `variable = <div>content</div>`

## Installation

```bash
npm install
npm run build
```

## Usage

### Command Line Interface

```bash
# Transpile and run
abap script.as  # or script.asx for JSX files

# Show help
abap --help

# Show version
abap --version

# Output to file
abap -o output.js script.as  # or script.asx for JSX files

# Show generated JavaScript
abap --show-js script.as  # or script.asx for JSX files

# Transpile without running
abap --no-run script.as  # or script.asx for JSX files

# Quiet mode (suppress verbose output)
abap -q script.as  # or script.asx for JSX files
```

### Programmatic Usage

```javascript
const parser = require('./src/parser');

const abapCode = `
DATA message TYPE STRING.
message = 'Hello World'.
WRITE message.
`;

try {
    const jsCode = parser.parse(abapCode);
    console.log(jsCode);
    eval(jsCode); // Execute the generated JavaScript
} catch (error) {
    console.error('Parse error:', error.message);
}
```

## Examples

### Basic Variables
```abap
DATA count TYPE INT.
DATA message TYPE STRING.

count = 42.
message = 'Hello World'.

WRITE message.
WRITE count.
```

### Control Flow
```abap
DATA number TYPE INT.
number = 5.

IF number > 0.
  WRITE 'Positive'.
ELSEIF number EQ 0.
  WRITE 'Zero'.
ELSE.
  WRITE 'Negative'.
ENDIF.

CASE number.
  WHEN 1.
    WRITE 'One'.
  WHEN 5.
    WRITE 'Five'.
  OTHERS.
    WRITE 'Other number'.
ENDCASE.
```

### Loops and Arrays
```abap
DATA numbers TYPE TABLE OF INT.
DATA item TYPE INT.

numbers = [1, 2, 3, 4, 5].

LOOP AT numbers INTO item
  item = item * 2.
  WRITE item.
ENDLOOP

LOOP item FROM 1 TO 3
  WRITE item.
ENDLOOP
```

### Functions
```abap
FORM calculate_sum USING a, b.
  DATA result TYPE INT.
  result = 0.
  ADD a TO result.
  ADD b TO result.
  WRITE result.
ENDFORM.

PERFORM calculate_sum USING 10, 20.
```

### String Processing
```abap
DATA text TYPE STRING.
DATA words TYPE TABLE OF STRING.

text = '  hello   world  '.

CONDENSE text.
TRANSLATE text TO UPPER CASE.
REPLACE 'WORLD' WITH 'universe' IN text.

SPLIT text AT ' ' INTO TABLE words.

LOOP AT words INTO text
  WRITE text.
ENDLOOP
```

### Built-in Functions
```abap
DATA message TYPE STRING.
DATA count TYPE INT.

message = 'Hello World'.
count = LEN(message).

WRITE count. " Outputs: 11
```

### JSX & React Components
```abap
DATA title TYPE STRING.
DATA result TYPE STRING.
DATA component TYPE STRING.

title = 'Welcome to ABAP JSX'.

" Native JSX syntax
result = <div {className='container'}>
  <h1>{title}</h1>
  <p>'React components in ABAP!'</p>
</div>.

" Self-closing tags
component = <img {src='/logo.png', alt=title}/>.

" Nested elements
result = <div><h1>{title}</h1><span>'Nested!'</span></div>.

WRITE result.
WRITE component.
```

## Testing

Run the comprehensive test suite:

```bash
npm test
```

The test suite covers:
- Basic variable operations
- Array manipulations  
- Conditional statements
- Case statements
- Loop constructs
- Function definitions and calls
- String operations
- Built-in functions
- JSX element creation and transpilation
- JSX attributes and props syntax
- JSX component definitions

## Project Structure

```
├── bin/
│   └── abap.js          # CLI executable
├── server/
│   └── server.js        # Express.js web server
├── public/
│   └── index.html       # Web interface
├── grammar/
│   └── abap.jison       # Jison grammar definition
├── src/
│   ├── parser.js        # Generated parser (auto-generated)
│   ├── example.js       # Example usage
│   └── index.js         # Main entry point
├── test/
│   ├── test-runner.js   # Test runner
│   └── cases/           # Test cases (including JSX tests)
├── examples/            # Example ABAP programs (with JSX examples)
├── package.json         # Dependencies and scripts
└── README.md
```

## Grammar

The transpiler uses [Jison](https://zaa.ch/jison/) for parsing. The grammar is defined in `grammar/abap.jison` and supports:

- Lexical analysis of ABAP tokens
- Syntax parsing with proper precedence
- AST generation and JavaScript code emission
- Error recovery and reporting

## Supported ABAP Constructs

### Data Declaration
- `DATA variable TYPE type`
- `DATA table TYPE TABLE OF type`

### Assignments
- `variable = expression`
- Arithmetic: `+`, `-`, `*`, `/`
- Comparison: `=`, `<>`, `<`, `>`, `<=`, `>=`, `EQ`, `NE`, `LT`, `GT`, `LE`, `GE`
- Logical: `AND`, `OR`

### Control Structures
- `IF condition ... ENDIF`
- `CASE variable ... ENDCASE`
- `LOOP AT table INTO variable ... ENDLOOP`
- `LOOP variable FROM start TO end ... ENDLOOP`

### Functions
- `FORM name USING parameters ... ENDFORM`
- `PERFORM name USING arguments`

### I/O
- `WRITE expression`

## Limitations

- No support for complex ABAP features like classes, interfaces, or database operations
- Limited to basic data types (INT, STRING, CHAR, TABLE OF)
- No support for includes, modules, or advanced ABAP constructs
- Error handling is basic compared to full ABAP runtime

## Web Server & Live Playground

The ABAP transpiler now includes a full-featured web server for interactive development:

### Starting the Server

```bash
# Start development server (builds grammar + starts server)
npm run dev

# Or start server only
npm run server
```

The server runs on `http://localhost:3001` with a complete web interface.

### Web Interface Features

- **Live Code Editor**: Write ABAP code with syntax highlighting
- **Real-time Transpilation**: See JavaScript output instantly
- **JSX Support**: Native JSX syntax with live preview
- **Example Browser**: Load and explore built-in examples
- **Multiple Output Views**: Console output, generated JavaScript, and JSX preview
- **Keyboard Shortcuts**: Ctrl+Enter to run code

### API Endpoints

- `POST /api/transpile` - Transpile ABAP to JavaScript
- `POST /api/render-jsx` - Server-side render JSX to HTML  
- `GET /api/examples` - List available example files
- `GET /api/examples/:filename` - Get example content
- `GET /api/health` - Server health check

### Example API Usage

```javascript
// Transpile ABAP code
const response = await fetch('/api/transpile', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    code: `DATA message TYPE STRING.
           message = 'Hello World'.
           WRITE message.`
  })
});

const result = await response.json();
console.log(result.javascript); // Generated JS
console.log(result.output);     // Execution output
```

## Development

### Building the Grammar

```bash
npm run gram
```

### Running Examples

```bash
npm run trans
```

### Adding New Features

1. Update the grammar in `grammar/abap.jison`
2. Rebuild with `npm run gram`
3. Add test cases in `test/cases/`
4. Test in the web interface at `http://localhost:3001`
5. Update this README

## Contributing

Contributions are welcome! Please ensure:

1. All tests pass (`npm test`)
2. New features include test cases
3. Grammar changes are documented
4. Code follows existing patterns

## License

UNLICENSED - See package.json for details.

## Author

Hau Le

---

This transpiler demonstrates ABAP-to-JavaScript conversion for educational and experimentation purposes. For production ABAP development, use SAP's official development tools and runtime environments.