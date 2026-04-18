const parser = require('../src/parser.js');
const fs = require('fs');

// Test SQL with single quotes in values
const inputFile = '../examples/sql-quotes-test.as';
const input = fs.readFileSync(inputFile, 'utf8');

console.log('Input ABAP code with single quotes in SQL values:');
console.log(input);
console.log('\n---\n');

try {
    const result = parser.parse(input);
    console.log('Transpiled JavaScript code (note the backticks):');
    console.log(result);

    console.log('\n---\n');
    console.log('Benefits of using backticks:');
    console.log('✓ Single quotes in values work correctly');
    console.log('✓ No quote escaping conflicts');
    console.log('✓ Template literal syntax for clean SQL');
} catch (error) {
    console.error('Error transpiling:', error.message);
}