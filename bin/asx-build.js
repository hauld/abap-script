#!/usr/bin/env node

/**
 * ASX Build Tool
 * Production build tool for ABAP Script JSX applications
 * Transpiles .as and .asx files to optimized JavaScript bundles
 */

const fs = require('fs');
const path = require('path');
const parser = require('../src/parser');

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

class ASXBuilder {
    constructor(options = {}) {
        this.options = {
            srcDir: options.srcDir || 'src',
            buildDir: options.buildDir || 'build',
            minify: options.minify !== false,
            sourceMap: options.sourceMap !== false,
            verbose: options.verbose || false,
            ...options
        };
        
        this.stats = {
            filesProcessed: 0,
            filesSkipped: 0,
            errors: 0,
            startTime: Date.now()
        };
    }

    log(message, color = 'reset') {
        if (this.options.verbose) {
            console.log(colors[color] + message + colors.reset);
        }
    }

    error(message) {
        console.error(colors.red + '❌ ' + message + colors.reset);
        this.stats.errors++;
    }

    success(message) {
        console.log(colors.green + '✅ ' + message + colors.reset);
    }

    warn(message) {
        console.log(colors.yellow + '⚠️  ' + message + colors.reset);
    }

    info(message) {
        console.log(colors.cyan + '📋 ' + message + colors.reset);
    }

    async build() {
        console.log(colors.bright + '\n🚀 ASX Build Tool' + colors.reset);
        console.log(colors.cyan + '🔧 Building ABAP Script JSX application...\n' + colors.reset);

        try {
            // Clean build directory
            await this.cleanBuildDir();
            
            // Process all source files
            await this.processSourceFiles();
            
            // Copy static assets
            await this.copyStaticAssets();
            
            // Generate manifest
            await this.generateManifest();
            
            // Show build summary
            this.showBuildSummary();
            
            if (this.stats.errors > 0) {
                process.exit(1);
            }
            
        } catch (error) {
            this.error('Build failed: ' + error.message);
            process.exit(1);
        }
    }

    async cleanBuildDir() {
        const buildPath = path.resolve(this.options.buildDir);
        
        if (fs.existsSync(buildPath)) {
            this.log(`Cleaning build directory: ${buildPath}`, 'yellow');
            fs.rmSync(buildPath, { recursive: true, force: true });
        }
        
        fs.mkdirSync(buildPath, { recursive: true });
        this.log('Created clean build directory', 'green');
    }

    async processSourceFiles() {
        const srcPath = path.resolve(this.options.srcDir);
        
        if (!fs.existsSync(srcPath)) {
            throw new Error(`Source directory not found: ${srcPath}`);
        }

        this.info('Processing source files...');
        await this.processDirectory(srcPath, '');
    }

    async processDirectory(dirPath, relativePath) {
        const items = fs.readdirSync(dirPath);
        
        for (const item of items) {
            const fullPath = path.join(dirPath, item);
            const relativeItemPath = path.join(relativePath, item);
            const stat = fs.statSync(fullPath);
            
            if (stat.isDirectory()) {
                // Recursively process subdirectories
                const buildSubDir = path.join(this.options.buildDir, relativeItemPath);
                fs.mkdirSync(buildSubDir, { recursive: true });
                await this.processDirectory(fullPath, relativeItemPath);
            } else if (this.shouldProcessFile(item)) {
                await this.processFile(fullPath, relativeItemPath);
            } else {
                this.log(`Skipping: ${relativeItemPath}`, 'yellow');
                this.stats.filesSkipped++;
            }
        }
    }

    shouldProcessFile(filename) {
        return filename.endsWith('.as') || filename.endsWith('.asx');
    }

    async processFile(filePath, relativePath) {
        try {
            this.log(`Processing: ${relativePath}`, 'cyan');
            
            const sourceCode = fs.readFileSync(filePath, 'utf8');
            const jsCode = this.transpileCode(sourceCode, filePath);
            
            // Generate output filename (.as/.asx -> .js)
            const outputPath = path.join(
                this.options.buildDir, 
                relativePath.replace(/\.(as|asx)$/, '.js')
            );
            
            // Ensure output directory exists
            const outputDir = path.dirname(outputPath);
            fs.mkdirSync(outputDir, { recursive: true });
            
            // Write transpiled JavaScript
            fs.writeFileSync(outputPath, jsCode, 'utf8');
            
            // Generate source map if requested
            if (this.options.sourceMap) {
                await this.generateSourceMap(filePath, outputPath, sourceCode, jsCode);
            }
            
            this.stats.filesProcessed++;
            this.log(`✅ ${relativePath} -> ${path.relative(process.cwd(), outputPath)}`, 'green');
            
        } catch (error) {
            this.error(`Failed to process ${relativePath}: ${error.message}`);
        }
    }

    transpileCode(sourceCode, filePath) {
        try {
            // Preprocess ABAP code to handle comments
            let processedCode = this.preprocessABAPCode(sourceCode);
            
            let jsCode = parser.parse(processedCode);
            
            // Add React imports for JSX files
            const isJSXFile = filePath.endsWith('.asx');
            if (isJSXFile) {
                const hasReactCode = jsCode.includes('React.createElement') || jsCode.includes('ReactDOM.render');
                
                if (hasReactCode) {
                    // For browser builds, React and ReactDOM are loaded via CDN as globals
                    // No need to add require statements - they're already available
                    
                    // Remove any existing require statements that may have been added by the grammar
                    jsCode = jsCode.replace(/const React = require\('react'\);\s*/g, '');
                    jsCode = jsCode.replace(/const ReactDOM = require\('react-dom'\);\s*/g, '');
                }
            }
            
            // Add production optimizations
            jsCode = this.optimizeCode(jsCode);
            
            return jsCode;
            
        } catch (error) {
            throw new Error(`Transpilation failed: ${error.message}`);
        }
    }

    preprocessABAPCode(sourceCode) {
        // Remove ABAP comment lines (lines starting with *)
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

    optimizeCode(jsCode) {
        if (!this.options.minify) {
            return jsCode;
        }
        
        // Basic minification (remove extra whitespace, comments)
        return jsCode
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
            .replace(/\/\/.*$/gm, '') // Remove line comments
            .replace(/\s+/g, ' ') // Collapse whitespace
            .replace(/;\s*}/g, ';}') // Remove space before closing braces
            .replace(/{\s*/g, '{') // Remove space after opening braces
            .trim();
    }

    async generateSourceMap(sourcePath, outputPath, sourceCode, jsCode) {
        // Simple source map generation
        const sourceMap = {
            version: 3,
            sources: [path.relative(path.dirname(outputPath), sourcePath)],
            names: [],
            mappings: '',
            sourcesContent: [sourceCode]
        };
        
        const sourceMapPath = outputPath + '.map';
        fs.writeFileSync(sourceMapPath, JSON.stringify(sourceMap, null, 2));
        
        // Add source map comment to JS file
        const jsWithSourceMap = jsCode + `\n//# sourceMappingURL=${path.basename(sourceMapPath)}`;
        fs.writeFileSync(outputPath, jsWithSourceMap);
    }

    async copyStaticAssets() {
        const publicDir = path.resolve('public');
        
        if (fs.existsSync(publicDir)) {
            this.info('Copying static assets...');
            
            // Copy public directory contents to build/static
            this.copyDirectory(publicDir, path.join(this.options.buildDir, 'static'));
            
            // Also copy index.html to build root and update script paths
            const indexHtmlSource = path.join(publicDir, 'index.html');
            const indexHtmlDest = path.join(this.options.buildDir, 'index.html');
            
            if (fs.existsSync(indexHtmlSource)) {
                let htmlContent = fs.readFileSync(indexHtmlSource, 'utf8');
                
                // Update script path to point to the transpiled App.js in build root
                htmlContent = htmlContent.replace(
                    '<script src="/build/App.js"></script>',
                    '<script src="./App.js"></script>'
                );
                
                // Add hot reload client for development
                htmlContent = htmlContent.replace(
                    '</body>',
                    '    <script src="/__asx_dev_client.js"></script>\n  </body>'
                );
                
                fs.writeFileSync(indexHtmlDest, htmlContent, 'utf8');
                this.log(`Copied and updated: index.html`, 'green');
            }
        }
        
        // Copy package.json for dependencies info
        const packageJsonPath = path.resolve('package.json');
        if (fs.existsSync(packageJsonPath)) {
            const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
            const buildPackageJson = {
                name: packageJson.name,
                version: packageJson.version,
                main: 'index.js',
                dependencies: packageJson.dependencies || {},
                engines: packageJson.engines || {}
            };
            
            fs.writeFileSync(
                path.join(this.options.buildDir, 'package.json'),
                JSON.stringify(buildPackageJson, null, 2)
            );
        }
    }

    copyDirectory(srcDir, destDir) {
        if (!fs.existsSync(destDir)) {
            fs.mkdirSync(destDir, { recursive: true });
        }
        
        const items = fs.readdirSync(srcDir);
        
        for (const item of items) {
            const srcPath = path.join(srcDir, item);
            const destPath = path.join(destDir, item);
            const stat = fs.statSync(srcPath);
            
            if (stat.isDirectory()) {
                this.copyDirectory(srcPath, destPath);
            } else {
                fs.copyFileSync(srcPath, destPath);
                this.log(`Copied: ${path.relative(process.cwd(), destPath)}`, 'cyan');
            }
        }
    }

    async generateManifest() {
        const manifest = {
            buildTime: new Date().toISOString(),
            buildTool: 'asx-build',
            version: '1.0.0',
            stats: {
                filesProcessed: this.stats.filesProcessed,
                filesSkipped: this.stats.filesSkipped,
                buildDuration: Date.now() - this.stats.startTime
            },
            options: {
                minified: this.options.minify,
                sourceMaps: this.options.sourceMap
            }
        };
        
        const manifestPath = path.join(this.options.buildDir, 'build-manifest.json');
        fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
        this.log('Generated build manifest', 'green');
    }

    showBuildSummary() {
        const duration = Date.now() - this.stats.startTime;
        
        console.log(colors.bright + '\n📊 Build Summary' + colors.reset);
        console.log('─'.repeat(50));
        console.log(colors.green + `✅ Files processed: ${this.stats.filesProcessed}` + colors.reset);
        console.log(colors.yellow + `⏭️  Files skipped: ${this.stats.filesSkipped}` + colors.reset);
        console.log(colors.red + `❌ Errors: ${this.stats.errors}` + colors.reset);
        console.log(colors.cyan + `⏱️  Build time: ${duration}ms` + colors.reset);
        console.log(colors.cyan + `📁 Output: ${path.resolve(this.options.buildDir)}` + colors.reset);
        
        if (this.stats.errors === 0) {
            console.log(colors.green + colors.bright + '\n🎉 Build completed successfully!' + colors.reset);
        } else {
            console.log(colors.red + colors.bright + '\n💥 Build completed with errors!' + colors.reset);
        }
    }
}

// CLI Interface
function parseArgs() {
    const args = process.argv.slice(2);
    const options = {};
    
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        
        switch (arg) {
            case '--src':
                options.srcDir = args[++i];
                break;
            case '--build':
            case '--out':
                options.buildDir = args[++i];
                break;
            case '--no-minify':
                options.minify = false;
                break;
            case '--no-source-map':
                options.sourceMap = false;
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
                console.log('asx-build v1.0.0');
                process.exit(0);
                break;
        }
    }
    
    return options;
}

function showHelp() {
    console.log(`
${colors.bright}ASX Build Tool${colors.reset}
Production build tool for ABAP Script JSX applications

${colors.bright}Usage:${colors.reset}
  asx-build [options]

${colors.bright}Options:${colors.reset}
  --src <dir>         Source directory (default: src)
  --build <dir>       Build output directory (default: build)  
  --no-minify         Disable code minification
  --no-source-map     Disable source map generation
  --verbose, -v       Verbose output
  --help, -h          Show this help
  --version           Show version

${colors.bright}Examples:${colors.reset}
  asx-build                          # Build with defaults
  asx-build --src app --build dist   # Custom directories
  asx-build --no-minify --verbose    # Debug build with logging
`);
}

// Main execution
if (require.main === module) {
    const options = parseArgs();
    const builder = new ASXBuilder(options);
    builder.build().catch(error => {
        console.error(colors.red + '💥 Build failed:', error.message + colors.reset);
        process.exit(1);
    });
}

module.exports = ASXBuilder;