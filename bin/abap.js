#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

// Dynamic require of the transpiler (with improved include support)
let transpiler;
try {
    transpiler = require('../src/transpiler.js');
} catch (e) {
    console.error('Error: Transpiler not found. Please run "npm run gram" first to generate the parser.');
    process.exit(1);
}

const VERSION = '0.1.0';

function showHelp() {
    console.log(`
ABAP to JavaScript Transpiler v${VERSION}

Usage: abap [options] <file>

Features:
  • OpenSQL syntax with sqlite3 transpilation
  • File includes (INCLUDE filename.as/filename.asx) with compile-time processing
  • JSX/React support for UI components
  • Modern JavaScript output with template literals

Options:
  -h, --help         Show this help message
  -v, --version      Show version number
  -o, --output       Output transpiled JS to file instead of running
  -q, --quiet        Suppress output (only show results)
  --no-run          Don't execute the transpiled JavaScript
  --show-js         Show the generated JavaScript code
  --jsx             Enable JSX mode with React imports

Examples:
  abap script.as                    # Transpile and run
  abap -o output.js script.as      # Transpile to file
  abap --show-js script.as         # Show generated JS
  abap --no-run script.as          # Only transpile, don't run
`);
}

function transpile(abapCode, filePath = 'unknown') {
    try {
        const transpiledCode = transpiler.transpileWithIncludes(abapCode);
        return { success: true, code: transpiledCode };
    } catch (e) {
        // Enhanced error reporting
        let errorMsg = `Parse error in ${filePath}`;
        
        if (e.hash && e.hash.loc) {
            errorMsg += ` at line ${e.hash.loc.first_line}, column ${e.hash.loc.first_column}`;
        }
        
        if (e.message) {
            errorMsg += `:\n${e.message}`;
        }
        
        if (e.hash && e.hash.token) {
            errorMsg += `\nUnexpected token: ${e.hash.token}`;
        }
        
        if (e.hash && e.hash.expected) {
            errorMsg += `\nExpected: ${e.hash.expected.join(', ')}`;
        }
        
        return { success: false, error: errorMsg };
    }
}

function runJavaScript(jsCode, quiet = false) {
    return new Promise((resolve) => {
        const tempFile = path.join(__dirname, `temp_${Date.now()}.js`);
        
        try {
            fs.writeFileSync(tempFile, jsCode);
            
            const nodeProcess = spawn('node', [tempFile], { stdio: quiet ? 'pipe' : 'inherit' });

            nodeProcess.on('close', (code) => {
                try {
                    fs.unlinkSync(tempFile);
                } catch (e) {
                    // Ignore cleanup errors
                }
                resolve(code);
            });

            nodeProcess.on('error', (error) => {
                console.error('Error executing JavaScript:', error.message);
                resolve(1);
            });
        } catch (error) {
            console.error('Error creating temp file:', error.message);
            resolve(1);
        }
    });
}

function validateFile(filePath) {
    if (!fs.existsSync(filePath)) {
        return `File not found: ${filePath}`;
    }
    
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) {
        return `Path is not a file: ${filePath}`;
    }
    
    const ext = path.extname(filePath).toLowerCase();
    if (ext !== '.as' && ext !== '.abap' && ext !== '.asx') {
        console.warn(`Warning: File extension "${ext}" is not typical for ABAP files (.as, .abap)`);
    }
    
    return null;
}

async function processFile(filePath, options = {}) {
    // Validate file
    const validationError = validateFile(filePath);
    if (validationError) {
        console.error(validationError);
        return 1;
    }

    try {
        const abapCode = fs.readFileSync(filePath, 'utf8');
        
        if (abapCode.trim().length === 0) {
            console.error('Error: Input file is empty');
            return 1;
        }
        
        const result = transpile(abapCode, filePath);
        
        if (!result.success) {
            console.error(result.error);
            return 1;
        }

        const jsCode = result.code;

        // Output to file if requested
        if (options.output) {
            try {
                fs.writeFileSync(options.output, jsCode);
                if (!options.quiet) {
                    console.log(`JavaScript code written to: ${options.output}`);
                }
                return 0;
            } catch (error) {
                console.error(`Error writing to file ${options.output}:`, error.message);
                return 1;
            }
        }

        // Show JavaScript if requested
        if (options.showJs && !options.quiet) {
            console.log('Generated JavaScript:');
            console.log('//'.repeat(40));
            console.log(jsCode);
            console.log('//'.repeat(40));
        }

        // Run the code unless explicitly disabled
        if (!options.noRun) {
            const exitCode = await runJavaScript(jsCode, options.quiet);
            return exitCode;
        }

        return 0;
    } catch (error) {
        console.error(`Error reading file ${filePath}:`, error.message);
        return 1;
    }
}

// Parse command line arguments
function parseArgs() {
    const args = process.argv.slice(2);
    const options = {};
    const files = [];

    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        
        switch (arg) {
            case '-h':
            case '--help':
                showHelp();
                process.exit(0);
                break;
            case '-v':
            case '--version':
                console.log(VERSION);
                process.exit(0);
                break;
            case '-q':
            case '--quiet':
                options.quiet = true;
                break;
            case '--show-js':
                options.showJs = true;
                break;
            case '--no-run':
                options.noRun = true;
                break;
            case '--jsx':
                options.jsx = true;
                break;
            case '-o':
            case '--output':
                i++;
                if (i >= args.length) {
                    console.error('Error: --output requires a filename');
                    process.exit(1);
                }
                options.output = args[i];
                break;
            default:
                if (arg.startsWith('-')) {
                    console.error(`Error: Unknown option ${arg}`);
                    process.exit(1);
                }
                files.push(arg);
        }
    }

    return { options, files };
}

// Main execution
async function main() {
    const { options, files } = parseArgs();

    if (files.length === 0) {
        console.error('Error: No input file specified');
        showHelp();
        process.exit(1);
    }

    if (files.length > 1) {
        console.error('Error: Multiple input files not supported yet');
        process.exit(1);
    }

    const exitCode = await processFile(files[0], options);
    process.exit(exitCode);
}

// Run if called directly
if (require.main === module) {
    main().catch(error => {
        console.error('Unexpected error:', error.message);
        process.exit(1);
    });
}
