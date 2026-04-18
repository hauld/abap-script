const transpiler = require('../src/transpiler.js');
const fs = require('fs');

// Read the include test file
const inputFile = '../examples/include-test.asx';
const input = fs.readFileSync(inputFile, 'utf8');

console.log('Input ABAP code with includes:');
console.log(input);
console.log('\n---\n');

try {
    // Parse and transpile the code with includes
    const result = transpiler.transpileWithIncludes(input);

    console.log('Transpiled JavaScript code:');
    console.log(result);
} catch (error) {
    console.error('Error transpiling:', error.message);
    console.error('Error details:', error);
}