const parser = require('../src/parser.js');
const fs = require('fs');

// Read the SQL example file
const inputFile = '../examples/sql-example.as';
const input = fs.readFileSync(inputFile, 'utf8');

console.log('Input ABAP code:');
console.log(input);
console.log('\n---\n');

try {
    // Parse and transpile the code
    const result = parser.parse(input);

    console.log('Transpiled JavaScript code:');
    console.log(result);
} catch (error) {
    console.error('Error transpiling:', error.message);
    console.error('Error details:', error);
}