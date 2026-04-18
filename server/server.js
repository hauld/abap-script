const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const parser = require('../src/parser');

const { JSDOM } = require('jsdom');
const React = require('react');
const ReactDOM = require('react-dom/server');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Serve examples directory
app.use('/examples', express.static(path.join(__dirname, '../examples')));

// ABAP to JavaScript transpilation endpoint
app.post('/api/transpile', (req, res) => {
    try {
        const { code, options = {} } = req.body;
        
        if (!code) {
            return res.status(400).json({ error: 'No ABAP code provided' });
        }

        // Transpile ABAP to JavaScript
        const jsCode = parser.parse(code);
        
        // Check if React imports are needed and not already present
        const hasReactCode = jsCode.includes('React.createElement') || jsCode.includes('ReactDOM.render');
        const hasReactImports = jsCode.includes('const React = require') || jsCode.includes('const ReactDOM = require');
        const needsImports = hasReactCode && !hasReactImports;
        
        const imports = needsImports ? 'const React = require(\'react\');\nconst ReactDOM = require(\'react-dom\');\n\n' : '';
        const finalCode = imports + jsCode;

        // Execute if requested
        let output = null;
        let error = null;
        
        if (options.execute !== false) {
            try {
                // Capture console.log output
                const originalLog = console.log;
                const logs = [];
                console.log = (...args) => {
                    logs.push(args.map(arg => 
                        typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
                    ).join(' '));
                };

                // Execute the code
                eval(finalCode);
                
                // Restore console.log
                console.log = originalLog;
                output = logs.join('\n');
                
            } catch (execError) {
                error = execError.message;
            }
        }

        res.json({
            success: true,
            javascript: finalCode,
            output: output,
            error: error,
            hasJSX: hasReactCode
        });

    } catch (parseError) {
        res.status(400).json({
            success: false,
            error: parseError.message,
            javascript: null,
            output: null
        });
    }
});

// Get example files
app.get('/api/examples', (req, res) => {
    try {
        const examplesDir = path.join(__dirname, '../examples');
        const files = fs.readdirSync(examplesDir)
            .filter(file => file.endsWith('.as') || file.endsWith('.asx'))
            .map(file => ({
                name: file,
                path: `/examples/${file}`,
                title: file.replace(/\.(as|asx)$/, '').replace(/[-_]/g, ' ')
            }));
        
        res.json({ files });
    } catch (error) {
        res.status(500).json({ error: 'Failed to load examples' });
    }
});

// Get specific example content
app.get('/api/examples/:filename', (req, res) => {
    try {
        const filename = req.params.filename;
        const filePath = path.join(__dirname, '../examples', filename);
        
        if (!fs.existsSync(filePath) || (!filename.endsWith('.as') && !filename.endsWith('.asx'))) {
            return res.status(404).json({ error: 'Example not found' });
        }
        
        const content = fs.readFileSync(filePath, 'utf8');
        res.json({ 
            filename,
            content,
            title: filename.replace(/\.(as|asx)$/, '').replace(/[-_]/g, ' ')
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to load example' });
    }
});

// JSX rendering endpoint
app.post('/api/render-jsx', (req, res) => {
    try {
        const { code, options = {} } = req.body;
        
        if (!code) {
            return res.status(400).json({ error: 'No ABAP code provided' });
        }

        // Transpile ABAP to JavaScript
        const jsCode = parser.parse(code);
        
        // Check if it contains React code
        const hasReactCode = jsCode.includes('React.createElement');
        
        if (!hasReactCode) {
            return res.status(400).json({ 
                error: 'No JSX/React code found in the provided ABAP script' 
            });
        }

        // Handle React imports for server-side rendering
        const hasReactImports = jsCode.includes('const React = require') || jsCode.includes('const ReactDOM = require');
        
        // Remove existing React imports if present (we need server-side versions)
        let cleanCode = jsCode;
        if (hasReactImports) {
            cleanCode = jsCode
                .replace(/const React = require\('react'\);\s*\n?/g, '')
                .replace(/const ReactDOM = require\('react-dom'\);\s*\n?/g, '');
        }

        try {
            // Mock DOM for server-side rendering
            if (typeof global.window === 'undefined') {
                const dom = new JSDOM('<!DOCTYPE html><html><body><div id="root"></div></body></html>');
                global.window = dom.window;
                global.document = dom.window.document;
            }

            // Create execution context with React available
            const context = {
                React,
                ReactDOM,
                console: {
                    log: () => {} // Suppress console.log during rendering
                }
            };

            // Execute the cleaned code and capture ALL variables
            const executeCode = new Function('React', 'ReactDOM', 'console', cleanCode + `

// Capture all variables that might contain React elements
const allVars = {};
if (typeof result !== "undefined") allVars.result = result;
if (typeof element !== "undefined") allVars.element = element;
if (typeof component !== "undefined") allVars.component = component;
if (typeof myDiv !== "undefined") allVars.myDiv = myDiv;
if (typeof myHeader !== "undefined") allVars.myHeader = myHeader;
if (typeof myButton !== "undefined") allVars.myButton = myButton;
if (typeof card !== "undefined") allVars.card = card;
if (typeof button !== "undefined") allVars.button = button;
if (typeof list !== "undefined") allVars.list = list;

return allVars;`);
            
            const executionResult = executeCode(React, ReactDOM, context.console);

            // Try to find any React element in the captured variables
            let html = '<div>No React element found to render</div>';
            let foundElement = null;
            
            // Look for React elements in all captured variables
            for (const [varName, value] of Object.entries(executionResult)) {
                if (value && 
                    value.$$typeof && 
                    value.$$typeof.toString().includes('react.element')) {
                    foundElement = value;
                    console.log(`Found React element in variable: ${varName}`);
                    break;
                }
            }
            
            if (foundElement) {
                html = ReactDOM.renderToString(foundElement);
            }
            
            res.json({
                success: true,
                html: html,
                javascript: cleanCode
            });
            
        } catch (execError) {
            res.status(400).json({
                success: false,
                error: `Execution error: ${execError.message}`,
                javascript: cleanCode
            });
        }

    } catch (parseError) {
        res.status(400).json({
            success: false,
            error: `Parse error: ${parseError.message}`,
            javascript: null
        });
    }
});

// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve main application
app.get('/', (_req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 ABAP Script Server running on http://localhost:${PORT}`);
    console.log('📝 Web interface available at the root URL');
    console.log('🔄 API endpoints:');
    console.log('   POST /api/transpile - Transpile ABAP to JavaScript');
    console.log('   POST /api/render-jsx - Server-side render JSX');
    console.log('   GET /api/examples - List example files');
    console.log('   GET /api/examples/:filename - Get example content');
});