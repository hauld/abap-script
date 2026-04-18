#!/usr/bin/env node

/**
 * ASX Development Server
 * Hot-reloading development server for ABAP Script JSX applications
 * Similar to webpack-dev-server or vite dev server
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const parser = require('../src/parser');

// WebSocket for hot reloading (simple implementation)
const WebSocket = require('ws');

// ANSI colors for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m'
};

class ASXDevServer {
    constructor(options = {}) {
        this.options = {
            port: options.port || 3000,
            srcDir: options.srcDir || 'src',
            publicDir: options.publicDir || 'public',
            host: options.host || 'localhost',
            open: options.open !== false,
            verbose: options.verbose || false,
            ...options
        };
        
        this.app = express();
        this.clients = new Set();
        this.watchers = new Map();
        this.buildCache = new Map();
        
        this.setupMiddleware();
        this.setupWebSocket();
        this.setupFileWatching();
    }

    log(message, color = 'reset') {
        const timestamp = new Date().toLocaleTimeString();
        console.log(colors[color] + `[${timestamp}] ${message}` + colors.reset);
    }

    error(message) {
        this.log(`❌ ${message}`, 'red');
    }

    success(message) {
        this.log(`✅ ${message}`, 'green');
    }

    warn(message) {
        this.log(`⚠️  ${message}`, 'yellow');
    }

    info(message) {
        this.log(`📋 ${message}`, 'cyan');
    }

    setupMiddleware() {
        // Enable CORS
        this.app.use(cors());
        this.app.use(express.json());

        // Check if this is an app project (has src directory and package.json)
        const srcDir = path.resolve(this.options.srcDir);
        const packageJsonPath = path.resolve('package.json');
        const isAppProject = fs.existsSync(srcDir) && fs.existsSync(packageJsonPath);
        
        if (isAppProject) {
            this.setupAppDevMode();
        } else {
            this.setupPlaygroundMode();
        }
    }
    
    setupAppDevMode() {
        this.log('🚀 App development mode', 'cyan');
        
        // Auto-build the app initially
        this.buildApp();
        
        // Serve built files
        const buildDir = path.resolve('build');
        this.app.use(express.static(buildDir));
        
        // Hot reload client script
        this.app.get('/__asx_dev_client.js', (req, res) => {
            res.setHeader('Content-Type', 'application/javascript');
            res.send(this.getAppHotReloadClient());
        });
        
        // Watch for changes in src directory
        this.watchAppFiles();
        
        // Serve index.html for all routes (SPA support)
        this.app.get('*', (req, res) => {
            const indexPath = path.join(buildDir, 'index.html');
            if (fs.existsSync(indexPath)) {
                res.sendFile(path.resolve(indexPath));
            } else {
                res.status(404).send('App not built. Please run build first.');
            }
        });
    }
    
    setupPlaygroundMode() {
        this.log('🎮 Playground mode', 'yellow');
        
        // Serve static files from public directory
        const publicPath = path.resolve(this.options.publicDir);
        if (fs.existsSync(publicPath)) {
            this.app.use(express.static(publicPath));
        }

        // Hot reload client script
        this.app.get('/__asx_dev_client.js', (req, res) => {
            res.setHeader('Content-Type', 'application/javascript');
            res.send(this.getHotReloadClient());
        });

        // API endpoints
        this.app.post('/api/transpile', this.handleTranspile.bind(this));
        this.app.post('/api/render-jsx', this.handleRenderJSX.bind(this));
        this.app.get('/api/files', this.handleListFiles.bind(this));
        this.app.get('/api/files/*', this.handleGetFile.bind(this));
        this.app.get('/api/health', (req, res) => {
            res.json({ status: 'ok', server: 'asx-dev-server', timestamp: new Date().toISOString() });
        });

        // Development HTML with hot reload
        this.app.get('/', (req, res) => {
            res.setHeader('Content-Type', 'text/html');
            res.send(this.getDevHTML());
        });

        // Catch-all for SPA routing
        this.app.get('*', (req, res) => {
            const filePath = path.join(this.options.publicDir, req.path);
            if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
                res.sendFile(path.resolve(filePath));
            } else {
                res.setHeader('Content-Type', 'text/html');
                res.send(this.getDevHTML());
            }
        });
    }

    setupWebSocket() {
        this.wsServer = new WebSocket.Server({ port: this.options.port + 1 });
        
        this.wsServer.on('connection', (ws) => {
            this.clients.add(ws);
            this.log(`🔌 Client connected (${this.clients.size} total)`, 'cyan');
            
            ws.on('close', () => {
                this.clients.delete(ws);
                this.log(`🔌 Client disconnected (${this.clients.size} total)`, 'cyan');
            });

            ws.on('error', (error) => {
                this.clients.delete(ws);
                if (this.options.verbose) {
                    this.error(`WebSocket error: ${error.message}`);
                }
            });
        });
    }

    setupFileWatching() {
        const srcPath = path.resolve(this.options.srcDir);
        
        if (!fs.existsSync(srcPath)) {
            this.warn(`Source directory not found: ${srcPath}`);
            return;
        }

        this.watchDirectory(srcPath);
        this.log(`👀 Watching ${srcPath} for changes`, 'yellow');
    }

    watchDirectory(dirPath) {
        try {
            const watcher = fs.watch(dirPath, { recursive: true }, (eventType, filename) => {
                if (!filename) return;
                
                const fullPath = path.join(dirPath, filename);
                const isASXFile = filename.endsWith('.as') || filename.endsWith('.asx');
                
                if (isASXFile && (eventType === 'change' || eventType === 'rename')) {
                    this.handleFileChange(fullPath, filename);
                }
            });
            
            this.watchers.set(dirPath, watcher);
        } catch (error) {
            this.error(`Failed to watch directory ${dirPath}: ${error.message}`);
        }
    }

    handleFileChange(filePath, filename) {
        this.log(`📝 File changed: ${filename}`, 'yellow');
        
        // Clear cache for changed file
        this.buildCache.delete(filePath);
        
        // Notify all connected clients
        const message = JSON.stringify({
            type: 'file-changed',
            file: filename,
            timestamp: Date.now()
        });
        
        this.broadcastToClients(message);
    }

    broadcastToClients(message) {
        this.clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(message);
            }
        });
    }

    async handleTranspile(req, res) {
        try {
            const { code, file = 'unknown.as' } = req.body;
            
            if (!code) {
                return res.status(400).json({ error: 'No ABAP code provided' });
            }

            // Preprocess ABAP code
            const processedCode = this.preprocessABAPCode(code);
            
            // Transpile to JavaScript
            const jsCode = parser.parse(processedCode);
            
            // Add React imports for JSX files
            const isJSXFile = file.endsWith('.asx');
            let finalCode = jsCode;
            
            if (isJSXFile) {
                const hasReactCode = jsCode.includes('React.createElement');
                
                if (hasReactCode) {
                    // Add React imports
                    finalCode = 'const React = require(\'react\');\nconst ReactDOM = require(\'react-dom\');\n\n' + jsCode;
                    
                    // Convert console.log calls of React elements to ReactDOM.render calls
                    finalCode = this.convertConsoleLogToRender(finalCode);
                }
            }

            // Execute code and capture output
            let output = null;
            let error = null;
            
            try {
                const originalLog = console.log;
                const logs = [];
                console.log = (...args) => logs.push(args.join(' '));
                
                // Create safe execution context
                const executeCode = new Function('React', 'ReactDOM', 'console', finalCode);
                const result = executeCode(
                    require('react'),
                    require('react-dom'),
                    { log: (...args) => logs.push(args.join(' ')) }
                );
                
                console.log = originalLog;
                output = logs.join('\n');
                
            } catch (execError) {
                error = execError.message;
            }

            res.json({
                javascript: finalCode,
                output: output,
                error: error,
                file: file,
                timestamp: new Date().toISOString()
            });
            
        } catch (parseError) {
            res.status(500).json({
                error: `Transpilation failed: ${parseError.message}`,
                file: req.body.file || 'unknown.as'
            });
        }
    }

    async handleRenderJSX(req, res) {
        try {
            const { code, file = 'unknown.asx' } = req.body;
            
            if (!code) {
                return res.status(400).json({ error: 'No ABAP code provided' });
            }

            // Similar to transpile but focus on JSX rendering
            const processedCode = this.preprocessABAPCode(code);
            const jsCode = parser.parse(processedCode);
            
            // Execute and capture React elements
            const React = require('react');
            const ReactDOM = require('react-dom/server');
            
            let renderedHTML = '';
            let error = null;
            
            try {
                const executeCode = new Function('React', 'ReactDOM', 'console', jsCode + '\n\nreturn { React, ReactDOM };');
                const context = executeCode(React, ReactDOM, console);
                
                // Look for React elements in the execution result
                const jsResult = eval(`(function() { ${jsCode}; return typeof element !== 'undefined' ? element : null; })()`);
                
                if (jsResult && jsResult.$$typeof) {
                    renderedHTML = ReactDOM.renderToString(jsResult);
                }
                
            } catch (execError) {
                error = execError.message;
            }

            res.json({
                html: renderedHTML,
                error: error,
                file: file
            });
            
        } catch (parseError) {
            res.status(500).json({
                error: `JSX rendering failed: ${parseError.message}`,
                file: req.body.file || 'unknown.asx'
            });
        }
    }

    async handleListFiles(req, res) {
        try {
            const srcPath = path.resolve(this.options.srcDir);
            const files = this.getAllSourceFiles(srcPath);
            
            res.json({
                files: files.map(file => ({
                    path: path.relative(srcPath, file),
                    name: path.basename(file),
                    type: file.endsWith('.asx') ? 'jsx' : 'abap',
                    size: fs.statSync(file).size,
                    modified: fs.statSync(file).mtime
                }))
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async handleGetFile(req, res) {
        try {
            const filePath = path.join(this.options.srcDir, req.params[0]);
            const fullPath = path.resolve(filePath);
            
            if (!fs.existsSync(fullPath)) {
                return res.status(404).json({ error: 'File not found' });
            }
            
            const content = fs.readFileSync(fullPath, 'utf8');
            const stats = fs.statSync(fullPath);
            
            res.json({
                content: content,
                path: req.params[0],
                name: path.basename(fullPath),
                type: fullPath.endsWith('.asx') ? 'jsx' : 'abap',
                size: stats.size,
                modified: stats.mtime
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    getAllSourceFiles(dir) {
        let files = [];
        
        const items = fs.readdirSync(dir);
        
        for (const item of items) {
            const fullPath = path.join(dir, item);
            const stat = fs.statSync(fullPath);
            
            if (stat.isDirectory()) {
                files = files.concat(this.getAllSourceFiles(fullPath));
            } else if (item.endsWith('.as') || item.endsWith('.asx')) {
                files.push(fullPath);
            }
        }
        
        return files;
    }

    preprocessABAPCode(sourceCode) {
        return sourceCode
            .split('\n')
            .filter(line => !line.trim().startsWith('*'))
            .join('\n')
            .trim();
    }

    convertConsoleLogToRender(jsCode) {
        // Convert ABAP RENDER statements to ReactDOM.render calls
        // Pattern: RENDER variable TO 'elementId'
        let convertedCode = jsCode.replace(
            /console\.log\s*\(\s*"RENDER\s+(\w+)\s+TO\s+'([^']+)'"\s*\)\s*;?/g,
            (match, varName, elementId) => {
                return `ReactDOM.render(${varName}, document.getElementById('${elementId}'));`;
            }
        );

        // Convert console.log calls containing React elements to ReactDOM.render calls
        // Pattern: console.log(React.createElement(...))
        convertedCode = convertedCode.replace(
            /console\.log\s*\(\s*(React\.createElement\([^)]*(?:\([^)]*\))*[^)]*\))\s*\);?/g,
            (match, reactElement) => {
                return `ReactDOM.render(${reactElement}, document.getElementById('root'));`;
            }
        );

        // Also handle variable assignments followed by console.log
        // Pattern: var x = React.createElement(...); console.log(x);
        convertedCode = convertedCode.replace(
            /((?:var|let|const)\s+(\w+)\s*=\s*React\.createElement\([^)]*(?:\([^)]*\))*[^)]*\)\s*;)\s*console\.log\s*\(\s*\2\s*\)\s*;?/g,
            (match, assignment, varName) => {
                return `${assignment}\nReactDOM.render(${varName}, document.getElementById('root'));`;
            }
        );

        return convertedCode;
    }
    
    buildApp() {
        this.log('🔨 Building app...', 'yellow');
        try {
            const { spawn } = require('child_process');
            const buildProcess = spawn('npm', ['run', 'build'], { 
                stdio: 'inherit',
                shell: true 
            });
            
            buildProcess.on('close', (code) => {
                if (code === 0) {
                    this.log('✅ App built successfully', 'green');
                } else {
                    this.error('❌ Build failed');
                }
            });
            
        } catch (error) {
            this.error('Build error: ' + error.message);
        }
    }
    
    watchAppFiles() {
        const srcDir = path.resolve(this.options.srcDir);
        const publicDir = path.resolve(this.options.publicDir);
        
        // Watch source files
        if (fs.existsSync(srcDir)) {
            fs.watch(srcDir, { recursive: true }, (eventType, filename) => {
                if (filename && (filename.endsWith('.asx') || filename.endsWith('.as'))) {
                    this.log(`🔄 ${filename} changed, rebuilding...`, 'cyan');
                    this.buildApp();
                    this.broadcastToClients(JSON.stringify({
                        type: 'reload',
                        file: filename,
                        timestamp: Date.now()
                    }));
                }
            });
        }
        
        // Watch public files
        if (fs.existsSync(publicDir)) {
            fs.watch(publicDir, { recursive: true }, (eventType, filename) => {
                if (filename) {
                    this.log(`🔄 ${filename} changed, reloading...`, 'cyan');
                    this.broadcastToClients(JSON.stringify({
                        type: 'reload',
                        file: filename,
                        timestamp: Date.now()
                    }));
                }
            });
        }
    }
    
    getAppHotReloadClient() {
        return `
// ASX App Hot Reload Client
(function() {
    const ws = new WebSocket('ws://localhost:${this.options.port + 1}');
    
    ws.onopen = function() {
        console.log('🔌 Connected to ASX dev server');
    };
    
    ws.onmessage = function(event) {
        const data = JSON.parse(event.data);
        
        if (data.type === 'reload') {
            console.log('🔄 File changed: ' + data.file + ', reloading...');
            window.location.reload();
        }
    };
    
    ws.onclose = function() {
        console.log('📡 Disconnected from dev server');
        // Try to reconnect after 2 seconds
        setTimeout(() => {
            window.location.reload();
        }, 2000);
    };
    
    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
    };
})();
`;
    }

    getHotReloadClient() {
        return `
// ASX Dev Server Hot Reload Client
(function() {
    const ws = new WebSocket('ws://localhost:${this.options.port + 1}');
    
    ws.onopen = function() {
        console.log('🔌 Connected to ASX dev server');
    };
    
    ws.onmessage = function(event) {
        const data = JSON.parse(event.data);
        
        if (data.type === 'file-changed') {
            console.log('🔄 File changed:', data.file);
            
            // Reload the page for now (could be more sophisticated)
            setTimeout(() => {
                window.location.reload();
            }, 100);
        }
    };
    
    ws.onclose = function() {
        console.log('🔌 Disconnected from ASX dev server');
        // Try to reconnect after 2 seconds
        setTimeout(() => {
            window.location.reload();
        }, 2000);
    };
    
    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
    };
})();
        `.trim();
    }

    getDevHTML() {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ASX Development Server</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #1a1a1a; 
            color: #fff; 
            line-height: 1.6;
        }
        .container { max-width: 1200px; margin: 0 auto; padding: 2rem; }
        .header { text-align: center; margin-bottom: 3rem; }
        .header h1 { font-size: 2.5rem; margin-bottom: 0.5rem; }
        .header p { color: #888; font-size: 1.1rem; }
        .editor-container { 
            display: grid; 
            grid-template-columns: 1fr 1fr; 
            gap: 2rem; 
            margin-bottom: 2rem; 
        }
        .editor-section { 
            background: #2a2a2a; 
            border-radius: 8px; 
            padding: 1rem; 
        }
        .editor-section h3 { 
            margin-bottom: 1rem; 
            color: #4CAF50; 
            border-bottom: 1px solid #333; 
            padding-bottom: 0.5rem; 
        }
        textarea { 
            width: 100%; 
            height: 300px; 
            background: #1a1a1a; 
            color: #fff; 
            border: 1px solid #333; 
            border-radius: 4px; 
            padding: 1rem; 
            font-family: 'Consolas', 'Monaco', monospace; 
            font-size: 14px;
            resize: vertical;
        }
        .output { 
            background: #1a1a1a; 
            border: 1px solid #333; 
            border-radius: 4px; 
            padding: 1rem; 
            min-height: 100px; 
            font-family: 'Consolas', 'Monaco', monospace; 
            font-size: 14px;
            white-space: pre-wrap;
        }
        .controls { 
            margin: 1rem 0; 
            display: flex; 
            gap: 1rem; 
            align-items: center;
        }
        button { 
            background: #4CAF50; 
            color: white; 
            border: none; 
            padding: 0.5rem 1rem; 
            border-radius: 4px; 
            cursor: pointer; 
            font-size: 14px;
        }
        button:hover { background: #45a049; }
        button:disabled { background: #666; cursor: not-allowed; }
        select {
            background: #2a2a2a;
            color: #fff;
            border: 1px solid #333;
            border-radius: 4px;
            padding: 0.5rem;
        }
        .status { 
            padding: 0.5rem 1rem; 
            border-radius: 4px; 
            margin: 0.5rem 0; 
            font-size: 14px;
        }
        .status.success { background: #4CAF50; }
        .status.error { background: #f44336; }
        .status.info { background: #2196F3; }
        .tabs {
            display: flex;
            margin-bottom: 1rem;
            border-bottom: 1px solid #333;
        }
        .tab {
            background: none;
            border: none;
            padding: 0.5rem 1rem;
            color: #888;
            cursor: pointer;
            border-bottom: 2px solid transparent;
        }
        .tab.active {
            color: #4CAF50;
            border-bottom-color: #4CAF50;
        }
        .tab:hover {
            color: #fff;
        }
        .footer {
            text-align: center;
            margin-top: 3rem;
            padding-top: 2rem;
            border-top: 1px solid #333;
            color: #666;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🚀 ASX Development Server</h1>
            <p>Live ABAP Script & JSX Development Environment</p>
            <div class="status info" id="connection-status">🔌 Connecting to dev server...</div>
        </div>

        <div class="editor-container">
            <div class="editor-section">
                <h3>📝 ABAP Script Code</h3>
                <div class="controls">
                    <select id="file-select">
                        <option value="">Select a file...</option>
                    </select>
                    <button onclick="loadFile()">Load File</button>
                    <button onclick="runCode()">Run Code (Ctrl+Enter)</button>
                </div>
                <textarea id="code-editor" placeholder="Enter your ABAP Script code here...
                
Example:
DATA message TYPE STRING.
message = 'Hello ASX Dev Server!'.
WRITE message.

Or JSX:
DATA element TYPE STRING.
element = <div>
  <h1>'Hello World'</h1>
  <p>'Built with ABAP + JSX'</p>
</div>.
WRITE element."></textarea>
            </div>

            <div class="editor-section">
                <h3>📋 Output</h3>
                <div class="tabs">
                    <button class="tab active" onclick="switchTab('console')">Console</button>
                    <button class="tab" onclick="switchTab('javascript')">JavaScript</button>
                    <button class="tab" onclick="switchTab('jsx')">JSX Preview</button>
                </div>
                
                <div id="console-output" class="output"></div>
                <div id="javascript-output" class="output" style="display:none;"></div>
                <div id="jsx-output" class="output" style="display:none;"></div>
            </div>
        </div>

        <div class="footer">
            <p>ASX Development Server v1.0.0 | Press Ctrl+Enter to run code</p>
        </div>
    </div>

    <script src="/__asx_dev_client.js"></script>
    <script>
        let activeTab = 'console';
        
        // Load file list on page load
        window.onload = function() {
            loadFileList();
        };
        
        async function loadFileList() {
            try {
                const response = await fetch('/api/files');
                const data = await response.json();
                
                const select = document.getElementById('file-select');
                select.innerHTML = '<option value="">Select a file...</option>';
                
                data.files.forEach(file => {
                    const option = document.createElement('option');
                    option.value = file.path;
                    option.textContent = file.path + (file.type === 'jsx' ? ' (JSX)' : '');
                    select.appendChild(option);
                });
            } catch (error) {
                console.error('Failed to load file list:', error);
            }
        }
        
        async function loadFile() {
            const select = document.getElementById('file-select');
            const filePath = select.value;
            
            if (!filePath) return;
            
            try {
                const response = await fetch('/api/files/' + filePath);
                const data = await response.json();
                
                document.getElementById('code-editor').value = data.content;
                showStatus('File loaded: ' + data.name, 'success');
            } catch (error) {
                showStatus('Failed to load file: ' + error.message, 'error');
            }
        }
        
        async function runCode() {
            const code = document.getElementById('code-editor').value;
            const fileName = document.getElementById('file-select').value || 'temp.as';
            
            if (!code.trim()) {
                showStatus('Please enter some ABAP code', 'error');
                return;
            }
            
            showStatus('Transpiling and executing...', 'info');
            
            try {
                // Transpile code
                const transpileResponse = await fetch('/api/transpile', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code, file: fileName })
                });
                
                const result = await transpileResponse.json();
                
                if (result.error) {
                    showStatus('Error: ' + result.error, 'error');
                    document.getElementById('console-output').textContent = result.error;
                } else {
                    showStatus('Code executed successfully', 'success');
                    document.getElementById('console-output').textContent = result.output || '(no output)';
                }
                
                document.getElementById('javascript-output').textContent = result.javascript || '';
                
                // If JSX file, try to render
                if (fileName.endsWith('.asx')) {
                    try {
                        const jsxResponse = await fetch('/api/render-jsx', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ code, file: fileName })
                        });
                        
                        const jsxResult = await jsxResponse.json();
                        
                        if (jsxResult.html) {
                            document.getElementById('jsx-output').innerHTML = jsxResult.html;
                        } else if (jsxResult.error) {
                            document.getElementById('jsx-output').textContent = 'JSX Error: ' + jsxResult.error;
                        }
                    } catch (jsxError) {
                        document.getElementById('jsx-output').textContent = 'JSX rendering failed: ' + jsxError.message;
                    }
                }
                
            } catch (error) {
                showStatus('Request failed: ' + error.message, 'error');
                document.getElementById('console-output').textContent = 'Request failed: ' + error.message;
            }
        }
        
        function switchTab(tab) {
            activeTab = tab;
            
            // Update tab buttons
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelector(\`button[onclick="switchTab('\${tab}')"]\`).classList.add('active');
            
            // Show/hide outputs
            document.getElementById('console-output').style.display = tab === 'console' ? 'block' : 'none';
            document.getElementById('javascript-output').style.display = tab === 'javascript' ? 'block' : 'none';
            document.getElementById('jsx-output').style.display = tab === 'jsx' ? 'block' : 'none';
        }
        
        function showStatus(message, type) {
            const status = document.getElementById('connection-status');
            status.textContent = message;
            status.className = 'status ' + type;
        }
        
        // Keyboard shortcuts
        document.getElementById('code-editor').addEventListener('keydown', function(e) {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                runCode();
            }
        });
        
        // Initial status
        showStatus('🔌 Ready for development', 'success');
    </script>
</body>
</html>
        `.trim();
    }

    async start() {
        return new Promise((resolve, reject) => {
            this.server = this.app.listen(this.options.port, this.options.host, () => {
                console.log(colors.bright + '\n🚀 ASX Development Server' + colors.reset);
                console.log(colors.cyan + `📡 Server running at http://${this.options.host}:${this.options.port}` + colors.reset);
                console.log(colors.yellow + `👀 Watching ${this.options.srcDir} for changes` + colors.reset);
                console.log(colors.green + `🔄 Hot reload enabled on ws://localhost:${this.options.port + 1}` + colors.reset);
                
                if (this.options.open) {
                    this.openBrowser();
                }
                
                resolve();
            });
            
            this.server.on('error', reject);
        });
    }

    openBrowser() {
        const url = `http://${this.options.host}:${this.options.port}`;
        const start = process.platform === 'darwin' ? 'open' : 
                     process.platform === 'win32' ? 'start' : 'xdg-open';
        
        spawn(start, [url], { detached: true, stdio: 'ignore' }).unref();
        this.log(`🌐 Opening ${url} in browser`, 'cyan');
    }

    async stop() {
        // Close watchers
        for (const watcher of this.watchers.values()) {
            watcher.close();
        }
        
        // Close WebSocket server
        if (this.wsServer) {
            this.wsServer.close();
        }
        
        // Close HTTP server
        if (this.server) {
            this.server.close();
        }
        
        this.log('🛑 Server stopped', 'yellow');
    }
}

// Install ws dependency check
try {
    require('ws');
} catch (error) {
    console.error(colors.red + '❌ Missing dependency: ws' + colors.reset);
    console.log(colors.yellow + 'Please install with: npm install ws' + colors.reset);
    process.exit(1);
}

// CLI Interface
function parseArgs() {
    const args = process.argv.slice(2);
    const options = {};
    
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        
        switch (arg) {
            case '--port':
            case '-p':
                options.port = parseInt(args[++i]);
                break;
            case '--host':
                options.host = args[++i];
                break;
            case '--src':
                options.srcDir = args[++i];
                break;
            case '--public':
                options.publicDir = args[++i];
                break;
            case '--no-open':
                options.open = false;
                break;
            case '--verbose':
            case '-v':
                options.verbose = true;
                break;
            case '--help':
            case '-h':
                showHelp();
                process.exit(0);
                break;
            case '--version':
                console.log('asx-dev-server v1.0.0');
                process.exit(0);
                break;
        }
    }
    
    return options;
}

function showHelp() {
    console.log(`
${colors.bright}ASX Development Server${colors.reset}
Hot-reloading development server for ABAP Script JSX applications

${colors.bright}Usage:${colors.reset}
  asx-dev-server [options]

${colors.bright}Options:${colors.reset}
  --port <number>     Port number (default: 3000)
  --host <string>     Host address (default: localhost)  
  --src <dir>         Source directory (default: src)
  --public <dir>      Public directory (default: public)
  --no-open           Don't open browser automatically
  --verbose, -v       Verbose output
  --help, -h          Show this help
  --version           Show version

${colors.bright}Examples:${colors.reset}
  asx-dev-server                     # Start with defaults
  asx-dev-server --port 8080         # Custom port
  asx-dev-server --src app --verbose # Custom source dir with logging
`);
}

// Main execution
if (require.main === module) {
    const options = parseArgs();
    const server = new ASXDevServer(options);
    
    // Graceful shutdown
    process.on('SIGINT', async () => {
        console.log(colors.yellow + '\n🛑 Shutting down...' + colors.reset);
        await server.stop();
        process.exit(0);
    });
    
    server.start().catch(error => {
        console.error(colors.red + '💥 Failed to start server:', error.message + colors.reset);
        process.exit(1);
    });
}

module.exports = ASXDevServer;