const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const testDir = __dirname;
const binPath = path.join(__dirname, '..', 'bin', 'abap.js');

class TestRunner {
    constructor() {
        this.passed = 0;
        this.failed = 0;
        this.tests = [];
    }

    addTest(name, inputFile, expectedOutput, options = {}) {
        this.tests.push({
            name,
            inputFile,
            expectedOutput,
            options
        });
    }

    addJSXTest(name, inputFile, expectedJS) {
        this.tests.push({
            name,
            inputFile,
            expectedJS,
            options: { jsx: true, showJs: true, noRun: true }
        });
    }

    async runTest(test) {
        try {
            const inputPath = path.join(testDir, 'cases', test.inputFile);
            let cmd = `node "${binPath}"`;
            
            if (test.options.quiet) cmd += ' -q';
            if (test.options.noRun) cmd += ' --no-run';
            if (test.options.showJs) cmd += ' --show-js';
            if (test.options.jsx) cmd += ' --jsx';
            
            cmd += ` "${inputPath}"`;

            const output = execSync(cmd, { 
                encoding: 'utf8',
                cwd: testDir
            });

            if (test.expectedJS) {
                // JSX test - check generated JavaScript
                const lines = output.split('\n');
                const jsStartMarker = lines.findIndex(line => line.includes('////////////////////////////////////////////////////////////////////////////////'));
                const jsEndMarker = lines.findIndex((line, idx) => idx > jsStartMarker + 1 && line.includes('////////////////////////////////////////////////////////////////////////////////'));
                
                if (jsStartMarker !== -1 && jsEndMarker !== -1) {
                    const generatedJS = lines.slice(jsStartMarker + 1, jsEndMarker).join('\n').trim();
                    if (generatedJS.includes(test.expectedJS)) {
                        this.passed++;
                        console.log(`✓ ${test.name}`);
                    } else {
                        this.failed++;
                        console.log(`✗ ${test.name}`);
                        console.log(`  Expected JS to contain: ${test.expectedJS}`);
                        console.log(`  Got: ${generatedJS}`);
                    }
                } else {
                    this.failed++;
                    console.log(`✗ ${test.name} - No JS output found`);
                }
                return;
            }

            if (test.options.noRun) {
                // For no-run tests, just check if it doesn't error
                this.passed++;
                console.log(`✓ ${test.name}`);
                return;
            }

            const normalizedOutput = output.trim().replace(/\r\n/g, '\n');
            const normalizedExpected = test.expectedOutput.trim().replace(/\r\n/g, '\n');

            if (normalizedOutput === normalizedExpected) {
                this.passed++;
                console.log(`✓ ${test.name}`);
            } else {
                this.failed++;
                console.log(`✗ ${test.name}`);
                console.log(`  Expected: ${JSON.stringify(normalizedExpected)}`);
                console.log(`  Got:      ${JSON.stringify(normalizedOutput)}`);
            }
        } catch (error) {
            this.failed++;
            console.log(`✗ ${test.name}`);
            console.log(`  Error: ${error.message}`);
        }
    }

    async runAll() {
        console.log('Running ABAP Transpiler Tests...\n');

        for (const test of this.tests) {
            await this.runTest(test);
        }

        console.log(`\nResults: ${this.passed} passed, ${this.failed} failed`);
        
        if (this.failed > 0) {
            process.exit(1);
        }
    }
}

// Test cases
const runner = new TestRunner();

runner.addTest(
    'Basic variables and assignment',
    'basic-vars.as',
    'Hello World\n5'
);

runner.addTest(
    'Array operations',
    'arrays.as',
    '1\n2\n3\n3'
);

runner.addTest(
    'IF statements',
    'conditionals.as',
    'Positive\nZero or negative'
);

runner.addTest(
    'CASE statements',
    'case.as',
    'Two\nOther'
);

runner.addTest(
    'Loops',
    'loops.as',
    '2\n4\n6\n8\n10\n1\n2\n3'
);

runner.addTest(
    'Functions',
    'functions.as',
    '15'
);

runner.addTest(
    'String operations',
    'strings.as',
    'hello world\nHELLO WORLD\nHELLO universe\n2'
);

// JSX Tests
runner.addJSXTest(
    'Basic JSX elements',
    'jsx-basic.as',
    'React.createElement(\'div\', null)'
);

runner.addJSXTest(
    'JSX with props',
    'jsx-props.as',
    'React.createElement(\'button\', { className: className, type: \'button\' }, \'Click Me\')'
);

runner.addJSXTest(
    'JSX components',
    'jsx-components.as',
    'React.createElement(Button, { text: \'Hello World\', onClick: \'handler\' })'
);

// Run tests
if (require.main === module) {
    runner.runAll().catch(error => {
        console.error('Test runner error:', error);
        process.exit(1);
    });
}

module.exports = TestRunner;