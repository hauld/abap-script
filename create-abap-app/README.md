# Create ABAP App

Create ABAP Script applications with zero configuration, just like `create-react-app` but for ABAP!

## Quick Start

```bash
npx create-abap-app my-abap-project
cd my-abap-project
npm install
npm run build
```

## Templates

### Basic Template
```bash
npx create-abap-app my-project
```
Creates a simple ABAP Script project with:
- Basic ABAP syntax examples
- Standard project structure
- Build scripts

### JSX Template
```bash
npx create-abap-app my-jsx-project --template jsx
```
Creates an ABAP Script project with JSX support:
- Native JSX syntax in ABAP
- React component examples
- JSX transpilation setup

### Full-Stack Template
```bash
npx create-abap-app my-full-project --template full-stack
```
Creates a complete full-stack ABAP application:
- Express.js server
- Real-time ABAP transpilation API
- Web-based playground interface
- JSX rendering support

## Project Structure

### Basic Template
```
my-project/
├── src/
│   └── index.as          # Main ABAP script
├── examples/
│   └── hello.as          # Example scripts
├── package.json
└── README.md
```

### JSX Template
```
my-jsx-project/
├── src/
│   └── index.as          # Main ABAP JSX file
├── components/
│   └── Welcome.as        # JSX component
├── examples/
│   └── jsx-demo.as       # JSX examples
├── package.json
└── README.md
```

### Full-Stack Template
```
my-full-project/
├── src/
│   └── index.as          # Main ABAP script
├── server/
│   └── server.js         # Express server
├── public/
│   └── index.html        # Web interface
├── examples/
│   └── *.as              # ABAP examples
├── package.json
└── README.md
```

## Features

✅ **Zero Configuration** - Get started immediately  
✅ **Multiple Templates** - Choose the right starting point  
✅ **Modern Tooling** - Integrated build scripts  
✅ **JSX Support** - Write React components in ABAP  
✅ **Live Development** - Real-time transpilation  
✅ **Full-Stack Ready** - Complete web application setup  

## Commands

- `npm run build` - Transpile ABAP to JavaScript
- `npm run dev` - Development mode with watch
- `npm run server` - Start web server (full-stack template)
- `npm test` - Run tests

## ABAP Syntax Examples

### Basic ABAP
```abap
DATA message TYPE STRING.
DATA count TYPE INT.

message = 'Hello ABAP Script!'.
count = 5.

WRITE message.
LOOP count FROM 1 TO 5
  WRITE 'Iteration: ' + count.
ENDLOOP
```

### ABAP with JSX
```abap
DATA title TYPE STRING.
DATA app TYPE STRING.

title = 'My ABAP App'.

app = <div {className='container'}>
  <h1>{title}</h1>
  <p>'Built with ABAP Script and JSX'</p>
</div>.

WRITE app.
```

## Requirements

- Node.js 14 or higher
- npm 6 or higher

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## License

MIT

## Related Projects

- [ABAP Script](https://github.com/your-username/abap-script) - Core transpiler
- [ABAP Script Examples](https://github.com/your-username/abap-script-examples) - Example projects