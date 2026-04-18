const parser = require('../src/parser.js');

const testCode = `
DATA test TYPE STRING.
test = 'Before include'.
WRITE test.

INCLUDE utils.as.

WRITE 'After include'.
`;

console.log('Testing single include:');
console.log(testCode);
console.log('\n---\n');

try {
    const result = parser.parse(testCode);
    console.log('Transpiled result:');
    console.log(result);
} catch (error) {
    console.error('Error:', error.message);
}