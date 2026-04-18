#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// ANSI color codes for terminal output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    cyan: '\x1b[36m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    red: '\x1b[91m',
    blue: '\x1b[34m'
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

function showHelp() {
    log('\n🚀 Create ABAP Script App', 'bright');
    log('Usage: npx create-abap-app <project-name> [options]\n', 'cyan');
    log('Options:', 'bright');
    log('  --template <name>    Choose a template (basic, asx, full-stack)', 'cyan');
    log('  --help              Show this help message\n', 'cyan');
    log('Templates:', 'bright');
    log('  basic               Simple ABAP script with basic functionality', 'yellow');
    log('  asx                 ABAP script with React support and examples', 'yellow');
    log('  full-stack          Complete setup with web server and interface', 'yellow');
    log('\nExamples:', 'bright');
    log('  npx create-abap-app my-project', 'green');
    log('  npx create-abap-app my-asx-app --template asx', 'green');
    log('  npx create-abap-app my-full-app --template full-stack', 'green');
}

function createPackageJson(projectName, template) {
    const basePackage = {
        name: projectName,
        version: '0.1.0',
        description: `ABAP Script project created with create-abap-app`,
        main: 'src/index.asx',
        scripts: {
            build: 'abap-script build src/index.asx',
            dev: 'abap-script dev src/index.asx',
            test: 'abap-script test'
        },
        keywords: ['abap', 'abap-script', 'transpiler'],
        author: '',
        license: 'MIT',
        dependencies: {}
    };

    if (template === 'asx') {
        basePackage.dependencies = {
            'react': '^18.0.0',
            'react-dom': '^18.0.0',
            '@types/react': '^18.0.0',
            '@types/react-dom': '^18.0.0'
        };
        basePackage.scripts = {
            start: 'asx-dev-server --open',
            build: 'asx-build',
            test: 'asx-test --watchAll=false',
            eject: 'asx-eject'
        };
        basePackage.browserslist = {
            production: ['>0.2%', 'not dead', 'not op_mini all'],
            development: ['last 1 chrome version', 'last 1 firefox version', 'last 1 safari version']
        };
    } else if (template === 'full-stack') {
        basePackage.dependencies = {
            'express': '^4.18.2',
            'cors': '^2.8.5',
            'react': '^18.0.0',
            'react-dom': '^18.0.0',
            'jsdom': '^26.1.0'
        };
        basePackage.scripts = {
            build: 'abap-script build',
            dev: 'abap-script dev && npm run server',
            server: 'node server/server.js',
            test: 'abap-script test'
        };
    }

    return JSON.stringify(basePackage, null, 2);
}

function createBasicTemplate(projectPath) {
    // Create directory structure
    fs.mkdirSync(path.join(projectPath, 'src'), { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'examples'), { recursive: true });
    
    // Create main ABAP file
    const mainAbap = `DATA message TYPE STRING.
DATA count TYPE INT.

message = 'Hello ABAP Script World!'.
count = 0.

WRITE message.

LOOP count FROM 1 TO 5
  WRITE 'Loop iteration: ' + count.
ENDLOOP

WRITE 'ABAP Script project initialized successfully!'.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'index.asx'), mainAbap);
    
    // Create example
    const example = `DATA greeting TYPE STRING.
DATA name TYPE STRING.

name = 'Developer'.
greeting = 'Welcome, ' + name + '!'.

WRITE greeting.`;
    
    fs.writeFileSync(path.join(projectPath, 'examples', 'hello.as'), example);
}

function createAsxTemplate(projectPath) {
    // Create React-like directory structure
    fs.mkdirSync(path.join(projectPath, 'src'), { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'src', 'components'), { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'src', 'hooks'), { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'src', 'utils'), { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'public'), { recursive: true });

    // Create simple main entry point that works with current grammar
    const mainIndex = `DATA title TYPE STRING.
DATA subtitle TYPE STRING.
DATA appElement TYPE STRING.
DATA rootElement TYPE STRING.

title = 'My ABAP React App'.
subtitle = 'Built with ABAP Script + React'.

appElement = <div {className='app'}>
  <header {className='app-header'}>
    <h1>{title}</h1>
    <p>{subtitle}</p>
  </header>
  <main {className='app-main'}>
    <div {className='content'}>
      <p>'Welcome to ABAP React development!'</p>
      <div {className='features'}>
        <span {className='feature'}>'Type Safe'</span>
        <span {className='feature'}>'React JS'</span>
        <span {className='feature'}>'Hot Reload'</span>
      </div>
    </div>
  </main>
</div>.

RENDER appElement TO 'root'.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'index.asx'), mainIndex);
    
    // Create simple App component
    const appComponent = `DATA welcomeMessage TYPE STRING.
DATA statusMessage TYPE STRING.
DATA mainContent TYPE STRING.
DATA rootElement TYPE STRING.

welcomeMessage = 'Hello ABAP React!'.
statusMessage = 'Your development server is running'.

mainContent = <div {className='app-container'}>
  <div {className='welcome-section'}>
    <h2>{welcomeMessage}</h2>
    <p>{statusMessage}</p>
    <div {className='status-indicator'}>
      <span {className='status-dot'}></span>
      <span>'Connected'</span>
    </div>
  </div>
  
  <div {className='info-section'}>
    <h3>'Getting Started'</h3>
    <ul {className='instructions'}>
      <li>'Edit .asx files and save to see changes'</li>
      <li>'Use ABAP syntax with React elements'</li>
      <li>'Check the console for output'</li>
    </ul>
  </div>
</div>.

RENDER mainContent TO 'root'.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'App.asx'), appComponent);
    
    // Create simple Header component
    const headerComponent = `DATA appTitle TYPE STRING.
DATA headerElement TYPE STRING.

appTitle = 'ABAP React Application'.

headerElement = <header {className='main-header'}>
  <div {className='header-content'}>
    <h1 {className='app-title'}>{appTitle}</h1>
    <nav {className='header-nav'}>
      <a {href='#home', className='nav-link'}>'Home'</a>
      <a {href='#about', className='nav-link'}>'About'</a>
      <a {href='#docs', className='nav-link'}>'Docs'</a>
    </nav>
  </div>
</header>.

RENDER headerElement TO 'header-container'.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'components', 'Header.asx'), headerComponent);
    
    // Create simple Counter component
    const counterComponent = `DATA count TYPE INT.
DATA counterElement TYPE STRING.

count = 0.

counterElement = <div {className='counter'}>
  <h3>'Counter Example'</h3>
  <div {className='counter-display'}>
    <span {className='count-value'}>{count}</span>
  </div>
  <div {className='counter-controls'}>
    <button {className='btn btn-primary'}>'Increment'</button>
    <button {className='btn btn-secondary'}>'Decrement'</button>
    <button {className='btn btn-warning'}>'Reset'</button>
  </div>
</div>.

RENDER counterElement TO 'counter-container'.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'components', 'Counter.asx'), counterComponent);
    
    // Create simple TodoList component
    const todoComponent = `DATA todoTitle TYPE STRING.
DATA todoList TYPE STRING.

todoTitle = 'Todo List'.

todoList = <div {className='todo-list'}>
  <h3>{todoTitle}</h3>
  <div {className='todo-input'}>
    <input {type='text', placeholder='Add a new task...', className='todo-input-field'}/>
    <button {className='btn btn-success'}>'Add'</button>
  </div>
  <ul {className='todo-items'}>
    <li {className='todo-item'}>
      <span>'Learn ABAP Script'</span>
      <button {className='btn btn-danger btn-sm'}>'Delete'</button>
    </li>
    <li {className='todo-item'}>
      <span>'Master ASX syntax'</span>
      <button {className='btn btn-danger btn-sm'}>'Delete'</button>
    </li>
    <li {className='todo-item'}>
      <span>'Build awesome apps'</span>
      <button {className='btn btn-danger btn-sm'}>'Delete'</button>
    </li>
  </ul>
</div>.

RENDER todoList TO 'todo-container'.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'components', 'TodoList.asx'), todoComponent);
    
    // Create simple custom hook
    const customHook = `DATA hookMessage TYPE STRING.
DATA hookValue TYPE INT.

hookMessage = 'This is a custom hook equivalent in ABAP'.
hookValue = 42.

WRITE hookMessage.
WRITE hookValue.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'hooks', 'useCounter.asx'), customHook);
    
    // Create simple utilities
    const utils = `DATA utilityMessage TYPE STRING.

utilityMessage = 'Utility functions for ABAP React app'.

WRITE utilityMessage.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'utils', 'helpers.asx'), utils);

    // Create package.json with simple scripts
    const packageJson = {
        name: path.basename(projectPath),
        version: '0.1.0',
        private: true,
        main: 'src/index.asx',
        scripts: {
            start: 'asx-dev-server --open',
            build: 'asx-build',
            test: 'asx-test --watchAll=false',
            eject: 'asx-eject'
        },
        eslintConfig: {
            extends: [
                'react-app',
                'react-app/jest'
            ]
        },
        browserslist: {
            production: [
                '>0.2%',
                'not dead',
                'not op_mini all'
            ],
            development: [
                'last 1 chrome version',
                'last 1 firefox version',
                'last 1 safari version'
            ]
        },
        dependencies: {
            'react': '^18.2.0',
            'react-dom': '^18.2.0',
            'react-scripts': '5.0.1'
        }
    };
    
    fs.writeFileSync(path.join(projectPath, 'package.json'), JSON.stringify(packageJson, null, 2));
    
    // Create simple HTML file
    const indexHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="ABAP Script React Application" />
    <title>ABAP React App</title>
    <style>
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        min-height: 100vh;
      }
      .app {
        padding: 2rem;
        max-width: 1200px;
        margin: 0 auto;
      }
      .app-header {
        text-align: center;
        margin-bottom: 3rem;
      }
      .app-header h1 {
        font-size: 2.5rem;
        margin-bottom: 0.5rem;
      }
      .app-main {
        background: rgba(255,255,255,0.1);
        border-radius: 12px;
        padding: 2rem;
        backdrop-filter: blur(10px);
      }
      .content {
        text-align: center;
      }
      .features {
        display: flex;
        gap: 1rem;
        justify-content: center;
        margin-top: 2rem;
      }
      .feature {
        background: rgba(255,255,255,0.2);
        padding: 0.5rem 1rem;
        border-radius: 20px;
        font-size: 0.9rem;
      }
    </style>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
    
    <!-- React CDN -->
    <script crossorigin src="https://unpkg.com/react@18/umd/react.development.js"></script>
    <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
    
    <!-- Load the transpiled ABAP React code -->
    <script src="index.js"></script>
  </body>
</html>`;
    
    fs.writeFileSync(path.join(projectPath, 'public', 'index.html'), indexHtml);
    
    // Create ABAP config
    const abapConfig = {
        compilerOptions: {
            target: 'es5',
            lib: ['dom', 'dom.iterable', 'es6'],
            allowJs: true,
            skipLibCheck: true,
            esModuleInterop: true,
            allowSyntheticDefaultImports: true,
            strict: true,
            forceConsistentCasingInFileNames: true,
            moduleResolution: 'node',
            resolveJsonModule: true,
            isolatedModules: true,
            noEmit: true,
            jsx: 'react-jsx'
        },
        include: [
            'src/**/*.as',
            'src/**/*.asx'
        ]
    };
    
    fs.writeFileSync(path.join(projectPath, 'abap.config.json'), JSON.stringify(abapConfig, null, 2));
    
    return;
}


function createFullStackTemplate(projectPath) {
    // Create directory structure
    fs.mkdirSync(path.join(projectPath, 'src'), { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'server'), { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'public'), { recursive: true });
    fs.mkdirSync(path.join(projectPath, 'examples'), { recursive: true });
    
    // Copy server files (simplified version)
    const serverJs = `const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// ABAP transpilation endpoint
app.post('/api/transpile', (req, res) => {
    try {
        const { code } = req.body;
        
        if (!code) {
            return res.status(400).json({ error: 'No ABAP code provided' });
        }

        // Here you would integrate with the ABAP parser
        // For now, return a simple response
        res.json({
            success: true,
            javascript: \`console.log('Transpiled: \${code}');\`,
            output: 'ABAP code transpiled successfully!',
            hasJSX: code.includes('<')
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            error: error.message
        });
    }
});

app.get('/', (_req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
    console.log(\`🚀 ABAP Script Server running on http://localhost:\${PORT}\`);
});`;
    
    fs.writeFileSync(path.join(projectPath, 'server', 'server.js'), serverJs);
    
    // Create simple HTML interface
    const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ABAP Script Playground</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; }
        .header { text-align: center; margin-bottom: 30px; }
        .playground { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .panel { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        textarea { width: 100%; height: 300px; font-family: monospace; }
        button { background: #007acc; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; }
        button:hover { background: #005a9e; }
        .output { background: #1e1e1e; color: #d4d4d4; padding: 15px; border-radius: 4px; min-height: 200px; font-family: monospace; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 ABAP Script Playground</h1>
            <p>Write ABAP code and see it transpiled in real-time</p>
        </div>
        
        <div class="playground">
            <div class="panel">
                <h3>ABAP Code</h3>
                <textarea id="abapCode" placeholder="Write your ABAP code here...">DATA message TYPE STRING.
message = 'Hello ABAP Script!'.
WRITE message.</textarea>
                <br><br>
                <button onclick="transpile()">Transpile</button>
            </div>
            
            <div class="panel">
                <h3>Output</h3>
                <div class="output" id="output">Click "Transpile" to see the result...</div>
            </div>
        </div>
    </div>

    <script>
        async function transpile() {
            const code = document.getElementById('abapCode').value;
            const output = document.getElementById('output');
            
            try {
                const response = await fetch('/api/transpile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    output.innerHTML = \`<strong>JavaScript:</strong><br>\${result.javascript}<br><br><strong>Output:</strong><br>\${result.output}\`;
                } else {
                    output.innerHTML = \`<strong>Error:</strong><br>\${result.error}\`;
                }
            } catch (error) {
                output.innerHTML = \`<strong>Network Error:</strong><br>\${error.message}\`;
            }
        }
    </script>
</body>
</html>`;
    
    fs.writeFileSync(path.join(projectPath, 'public', 'index.html'), indexHtml);
    
    // Create main ABAP file
    const mainAbap = `DATA title TYPE STRING.
DATA description TYPE STRING.
DATA app TYPE STRING.

title = 'Full-Stack ABAP App'.
description = 'Complete ABAP Script application with web interface'.

app = <div {className='full-stack-app'}>
  <header>
    <h1>{title}</h1>
    <p>{description}</p>
  </header>
  <main>
    <p>'This app includes:'</p>
    <ul>
      <li>'Express.js server'</li>
      <li>'Real-time transpilation'</li>
      <li>'Web-based playground'</li>
      <li>'ASX support'</li>
    </ul>
  </main>
</div>.

RENDER app TO 'root'.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'index.asx'), mainAbap);
}

function createReadme(projectPath, projectName, template) {
    const readme = `# ${projectName}

ABAP Script project created with **create-abap-app**.

## Template: ${template}

${template === 'basic' ? 
    'This is a basic ABAP Script project with fundamental ABAP functionality.' :
    template === 'asx' ?
    'This project includes ASX support for building React-like components with ABAP Script.' :
    'This is a full-stack ABAP Script project with web server and live playground interface.'
}

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Installation
\`\`\`bash
npm install
\`\`\`

### Development
${template === 'full-stack' ? 
    `\`\`\`bash
# Start the development server
npm run dev

# Or run components separately:
npm run build    # Build ABAP scripts
npm run server   # Start web server
\`\`\`` :
    `\`\`\`bash
# Build your ABAP scripts
npm run build

# Development mode with watch
npm run dev
\`\`\``
}

### Project Structure
\`\`\`
${projectName}/
├── src/
│   └── index.as          # Main ABAP script
${template === 'asx' ? '├── components/\n│   └── Welcome.asx        # ASX component example' : ''}
${template === 'full-stack' ? '├── server/\n│   └── server.js         # Express server\n├── public/\n│   └── index.html        # Web interface' : ''}
├── examples/
│   └── *.as              # Example ABAP scripts
├── package.json
└── README.md
\`\`\`

## ABAP Script Features

- **Native ABAP Syntax**: Write familiar ABAP code
- **Modern JavaScript Output**: Transpiles to clean JavaScript
${template !== 'basic' ? '- **ASX Support**: Build React components with ABAP syntax' : ''}
${template === 'full-stack' ? '- **Live Playground**: Web interface for real-time development' : ''}
- **Type Safety**: Strong typing with ABAP data types

## Learn More

- [ABAP Script Documentation](https://github.com/your-repo/abap-script)
- [ASX Syntax Guide](https://github.com/your-repo/abap-script/jsx)
- [Examples Repository](https://github.com/your-repo/abap-script-examples)

## Contributing

Contributions are welcome! Please read the contributing guide first.

## License

MIT
`;
    
    fs.writeFileSync(path.join(projectPath, 'README.md'), readme);
}

function main() {
    const args = process.argv.slice(2);
    
    if (args.includes('--help') || args.length === 0) {
        showHelp();
        process.exit(0);
    }
    
    const projectName = args[0];
    let template = 'basic';
    
    const templateIndex = args.indexOf('--template');
    if (templateIndex !== -1 && args[templateIndex + 1]) {
        template = args[templateIndex + 1];
    }
    
    const validTemplates = ['basic', 'asx', 'full-stack'];
    if (!validTemplates.includes(template)) {
        log(`❌ Invalid template: ${template}`, 'red');
        log(`Valid templates: ${validTemplates.join(', ')}`, 'yellow');
        process.exit(1);
    }
    
    if (!projectName || projectName.startsWith('-')) {
        log('❌ Please provide a project name', 'red');
        log('Usage: npx create-abap-app <project-name>', 'cyan');
        process.exit(1);
    }
    
    const projectPath = path.resolve(projectName);
    
    if (fs.existsSync(projectPath)) {
        log(`❌ Directory ${projectName} already exists`, 'red');
        process.exit(1);
    }
    
    log(`\n🚀 Creating ABAP Script app: ${projectName}`, 'bright');
    log(`📋 Template: ${template}`, 'cyan');
    log(`📁 Path: ${projectPath}\n`, 'cyan');
    
    try {
        // Create project directory
        fs.mkdirSync(projectPath, { recursive: true });
        
        // Create package.json
        const packageJson = createPackageJson(projectName, template);
        fs.writeFileSync(path.join(projectPath, 'package.json'), packageJson);
        
        // Create template files
        switch (template) {
            case 'basic':
                createBasicTemplate(projectPath);
                break;
            case 'asx':
                createAsxTemplate(projectPath);
                break;
            case 'full-stack':
                createFullStackTemplate(projectPath);
                break;
        }
        
        // Create README
        createReadme(projectPath, projectName, template);
        
        // Create .gitignore
        const gitignore = `node_modules/
*.log
.env
dist/
build/
.DS_Store
*.tmp
*.temp`;
        fs.writeFileSync(path.join(projectPath, '.gitignore'), gitignore);
        
        log('✅ Project created successfully!\n', 'green');
        log('Next steps:', 'bright');
        log(`  cd ${projectName}`, 'cyan');
        log('  npm install', 'cyan');
        
        if (template === 'full-stack') {
            log('  npm run dev', 'cyan');
            log('  # Open http://localhost:3001', 'yellow');
        } else {
            log('  npm run build', 'cyan');
        }
        
        log('\nHappy coding! 🎉', 'green');
        
    } catch (error) {
        log(`❌ Error creating project: ${error.message}`, 'red');
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

module.exports = { main };