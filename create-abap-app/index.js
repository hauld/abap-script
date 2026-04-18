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
        main: 'src/index.as',
        scripts: {
            build: 'abap-script build src/index.as',
            dev: 'abap-script dev src/index.as',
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
            test: 'absx-test --watchAll=false',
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
    
    fs.writeFileSync(path.join(projectPath, 'src', 'index.as'), mainAbap);
    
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
    fs.mkdirSync(path.join(projectPath, 'build'), { recursive: true });
    
    // Create main entry point (like index.js in React)
    const mainIndex = `* Main entry point for ABAP React application
* Similar to React's index.js, this bootstraps the app

* Import the main App component
INCLUDE src/App.

DATA rootElement TYPE STRING.

* Create root element for React rendering
rootElement = 'root'.

* Render the main App component to the DOM
PERFORM render_app USING rootElement.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'index.as'), mainIndex);
    
    // Create main App component (like App.js in React)
    const appComponent = `* Main App Component - ABAP React Application
* This is equivalent to App.js in a React application

DATA appState TYPE STRING.
DATA count TYPE INT.
DATA items TYPE TABLE OF STRING.
DATA appElement TYPE STRING.

* Include child components
INCLUDE src/components/Header.
INCLUDE src/components/Counter.
INCLUDE src/components/TodoList.

* Initialize app state
count = 0.
items = ['Learn ABAP Script', 'Master ASX syntax', 'Build awesome apps'].
appState = 'initialized'.

* Main App render function
FORM render_app USING rootId TYPE STRING.
  
  DATA headerComponent TYPE STRING.
  DATA counterComponent TYPE STRING.
  DATA todoComponent TYPE STRING.
  
  * Render child components
  PERFORM render_header CHANGING headerComponent.
  PERFORM render_counter USING count CHANGING counterComponent.
  PERFORM render_todo_list USING items CHANGING todoComponent.
  
  * Main app ASX structure
  appElement = <div {className='App'}>
    <div {className='App-header'}>
      {headerComponent}
    </div>
    <main {className='App-main'}>
      {counterComponent}
      {todoComponent}
      <div {className='app-info'}>
        <p>'Edit src/App.as and save to reload.'</p>
        <p>'Built with ABAP Script + ASX'</p>
      </div>
    </main>
  </div>.
  
  * Render to DOM (simulated)
  WRITE 'Rendering App to element:' + rootId.
  WRITE appElement.
  
ENDFORM.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'App.as'), appComponent);
    
    // Create Header component
    const headerComponent = `* Header Component - Reusable ABAP ASX Component
* Similar to a functional React component

DATA title TYPE STRING.
DATA subtitle TYPE STRING.

* Component props/config
title = '🚀 ABAP Script + ASX'.
subtitle = 'The power of ABAP with modern ASX syntax'.

FORM render_header CHANGING headerElement TYPE STRING.
  
  headerElement = <header {className='header-component'}>
    <h1 {className='header-title'}>{title}</h1>
    <p {className='header-subtitle'}>{subtitle}</p>
    <div {className='header-features'}>
      <span {className='feature-badge'}>'Type Safe'</span>
      <span {className='feature-badge'}>'ASX Native'</span>
      <span {className='feature-badge'}>'ABAP Powered'</span>
    </div>
  </header>.
  
ENDFORM.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'components', 'Header.as'), headerComponent);
    
    // Create Counter component (with state-like behavior)
    const counterComponent = `* Counter Component - Stateful ABAP ASX Component
* Demonstrates state management similar to React hooks

DATA counterValue TYPE INT.
DATA counterMessage TYPE STRING.

FORM render_counter USING currentCount TYPE INT CHANGING counterElement TYPE STRING.
  
  counterValue = currentCount.
  
  IF counterValue = 0.
    counterMessage = 'Click the button to start counting!'.
  ELSE.
    counterMessage = 'You clicked ' + counterValue + ' times'.
  ENDIF.
  
  counterElement = <div {className='counter-component'}>
    <h3>'Interactive Counter'</h3>
    <div {className='counter-display'}>
      <span {className='counter-value'}>{counterValue}</span>
      <p {className='counter-message'}>{counterMessage}</p>
    </div>
    <div {className='counter-controls'}>
      <button {className='btn btn-primary', onClick='incrementCounter'}>
        '+ Increment'
      </button>
      <button {className='btn btn-secondary', onClick='decrementCounter'}>
        '- Decrement'
      </button>
      <button {className='btn btn-danger', onClick='resetCounter'}>
        '🔄 Reset'
      </button>
    </div>
  </div>.
  
ENDFORM.

* Counter event handlers (similar to React event handlers)
FORM handle_increment.
  ADD 1 TO counterValue.
  WRITE 'Counter incremented to:' + counterValue.
ENDFORM.

FORM handle_decrement.
  IF counterValue > 0.
    SUBTRACT 1 FROM counterValue.
  ENDIF.
  WRITE 'Counter decremented to:' + counterValue.
ENDFORM.

FORM handle_reset.
  counterValue = 0.
  WRITE 'Counter reset to 0'.
ENDFORM.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'components', 'Counter.as'), counterComponent);
    
    // Create TodoList component
    const todoComponent = `* TodoList Component - List rendering with ABAP React
* Demonstrates dynamic list rendering like React

DATA todoItems TYPE TABLE OF STRING.
DATA todoItem TYPE STRING.
DATA todoCount TYPE INT.

FORM render_todo_list USING items TYPE TABLE OF STRING CHANGING listElement TYPE STRING.
  
  todoItems = items.
  todoCount = LINES( todoItems ).
  
  DATA listItems TYPE STRING.
  DATA listItem TYPE STRING.
  DATA itemIndex TYPE INT.
  
  listItems = ''.
  itemIndex = 0.
  
  * Build list items (similar to map() in React)
  LOOP AT todoItems INTO todoItem.
    ADD 1 TO itemIndex.
    
    listItem = <li {key={itemIndex}, className='todo-item'}>
      <span {className='todo-text'}>{todoItem}</span>
      <span {className='todo-status'}>'✓'</span>
    </li>.
    
    * Concatenate items (in real implementation, this would be handled by React)
    IF listItems = ''.
      listItems = listItem.
    ELSE.
      listItems = listItems + ', ' + listItem.
    ENDIF.
  ENDLOOP.
  
  listElement = <div {className='todo-component'}>
    <h3>'Todo List ({todoCount} items)'</h3>
    <ul {className='todo-list'}>
      {listItems}
    </ul>
    <div {className='todo-actions'}>
      <button {className='btn btn-success', onClick='addTodoItem'}>
        '+ Add Item'
      </button>
      <button {className='btn btn-warning', onClick='clearCompleted'}>
        '🗑️ Clear Completed'
      </button>
    </div>
  </div>.
  
ENDFORM.

* Todo event handlers
FORM handle_add_todo.
  DATA newItem TYPE STRING.
  newItem = 'New task ' + sy-uzeit.
  APPEND newItem TO todoItems.
  WRITE 'Added new todo item:' + newItem.
ENDFORM.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'components', 'TodoList.as'), todoComponent);
    
    // Create custom hook equivalent
    const customHook = `* Custom Hook - useCounter
* ABAP equivalent of React custom hooks for reusable logic

DATA hookCounter TYPE INT.
DATA hookInitialized TYPE STRING.

FORM use_counter USING initialValue TYPE INT 
                 CHANGING currentValue TYPE INT
                         increment TYPE STRING
                         decrement TYPE STRING
                         reset TYPE STRING.
  
  IF hookInitialized <> 'true'.
    hookCounter = initialValue.
    hookInitialized = 'true'.
  ENDIF.
  
  currentValue = hookCounter.
  increment = 'increment_hook_counter'.
  decrement = 'decrement_hook_counter'.  
  reset = 'reset_hook_counter'.
  
ENDFORM.

FORM increment_hook_counter.
  ADD 1 TO hookCounter.
ENDFORM.

FORM decrement_hook_counter.
  IF hookCounter > 0.
    SUBTRACT 1 FROM hookCounter.
  ENDIF.
ENDFORM.

FORM reset_hook_counter.
  hookCounter = 0.
ENDFORM.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'hooks', 'useCounter.as'), customHook);
    
    // Create utility functions
    const utils = `* Utility Functions - Helper functions for ABAP ASX apps
* Similar to React utility functions

* Format date for display
FORM format_date USING inputDate TYPE STRING CHANGING formattedDate TYPE STRING.
  * Simple date formatting logic
  formattedDate = inputDate + ' (formatted)'.
ENDFORM.

* Validate email format
FORM validate_email USING email TYPE STRING CHANGING isValid TYPE STRING.
  IF email CO 'abcdefghijklmnopqrstuvwxyz@.'.
    isValid = 'true'.
  ELSE.
    isValid = 'false'.
  ENDIF.
ENDFORM.

* Generate unique ID
FORM generate_id CHANGING uniqueId TYPE STRING.
  uniqueId = 'id_' + sy-uzeit.
ENDFORM.

* Debounce function equivalent
DATA lastCallTime TYPE STRING.

FORM debounce USING functionName TYPE STRING delay TYPE INT.
  * Simple debounce logic
  IF sy-uzeit > lastCallTime + delay.
    WRITE 'Executing debounced function:' + functionName.
    lastCallTime = sy-uzeit.
  ENDIF.
ENDFORM.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'utils', 'helpers.as'), utils);
    
    // Create index.html (like React's public/index.html)
    const indexHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <link rel="icon" href="%PUBLIC_URL%/favicon.ico" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#000000" />
    <meta name="description" content="ABAP Script ASX Application" />
    <title>ABAP ASX App</title>
    <style>
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
          'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
          sans-serif;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        min-height: 100vh;
      }
      
      code {
        font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
          monospace;
      }
      
      .App {
        text-align: center;
        color: white;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
      }
      
      .App-header {
        padding: 20px;
        background: rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(10px);
      }
      
      .App-main {
        flex: 1;
        padding: 40px 20px;
        max-width: 800px;
        margin: 0 auto;
      }
      
      .header-title {
        font-size: 3rem;
        margin: 0;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
      }
      
      .header-subtitle {
        font-size: 1.2rem;
        margin: 10px 0;
        opacity: 0.9;
      }
      
      .feature-badge {
        display: inline-block;
        background: rgba(255, 255, 255, 0.2);
        padding: 5px 15px;
        margin: 5px;
        border-radius: 20px;
        font-size: 0.8rem;
      }
      
      .counter-component, .todo-component {
        background: rgba(255, 255, 255, 0.1);
        margin: 20px 0;
        padding: 30px;
        border-radius: 15px;
        backdrop-filter: blur(10px);
      }
      
      .counter-display {
        margin: 20px 0;
      }
      
      .counter-value {
        font-size: 4rem;
        font-weight: bold;
        display: block;
      }
      
      .btn {
        background: rgba(255, 255, 255, 0.2);
        color: white;
        border: 2px solid rgba(255, 255, 255, 0.3);
        padding: 12px 24px;
        margin: 5px;
        border-radius: 8px;
        cursor: pointer;
        font-size: 1rem;
        transition: all 0.3s ease;
      }
      
      .btn:hover {
        background: rgba(255, 255, 255, 0.3);
        transform: translateY(-2px);
      }
      
      .btn-primary {
        border-color: #4CAF50;
      }
      
      .btn-secondary {
        border-color: #FF9800;
      }
      
      .btn-danger {
        border-color: #f44336;
      }
      
      .btn-success {
        border-color: #2196F3;
      }
      
      .btn-warning {
        border-color: #FFC107;
      }
      
      .todo-list {
        list-style: none;
        padding: 0;
        margin: 20px 0;
      }
      
      .todo-item {
        background: rgba(255, 255, 255, 0.1);
        margin: 5px 0;
        padding: 15px;
        border-radius: 8px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      
      .app-info {
        margin-top: 40px;
        padding: 20px;
        background: rgba(0, 0, 0, 0.1);
        border-radius: 10px;
        font-style: italic;
      }
    </style>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root">
      <!-- ABAP React App will be rendered here -->
      <div class="App">
        <div class="App-header">
          <h1 class="header-title">🚀 ABAP Script + React</h1>
          <p class="header-subtitle">Loading your ABAP React application...</p>
        </div>
      </div>
    </div>
  </body>
</html>`;
    
    fs.writeFileSync(path.join(projectPath, 'public', 'index.html'), indexHtml);
    
    // Create package.json scripts for JSX development
    const packageJsonAdditions = {
        scripts: {
            start: 'asx-dev-server --open',
            build: 'asx-build',
            test: 'asx-test --watchAll=false',
            eject: 'asx-eject'
        },
        browserslist: {
            production: ['>0.2%', 'not dead', 'not op_mini all'],
            development: ['last 1 chrome version', 'last 1 firefox version', 'last 1 safari version']
        }
    };
    
    // Create development configuration
    const abapConfig = `{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "asx": "react"
  },
  "include": [
    "src/**/*.as",
    "src/**/*.asx.as"
  ],
  "exclude": [
    "node_modules",
    "build"
  ]
}`;
    
    fs.writeFileSync(path.join(projectPath, 'abap.config.json'), abapConfig);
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
      <li>'React support'</li>
    </ul>
  </main>
</div>.

WRITE app.`;
    
    fs.writeFileSync(path.join(projectPath, 'src', 'index.as'), mainAbap);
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
${template === 'asx' ? '├── components/\n│   └── Welcome.as        # ASX component example' : ''}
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