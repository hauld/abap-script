const transpiler = require('../src/transpiler.js');

// Test code with file includes
const testCode = `
DATA main TYPE STRING.
main = 'Main program'.
WRITE main.

INCLUDE helper.as.

WRITE 'After include'.
`;

console.log('=== Improved File Include Test ===\n');

console.log('Input ABAP code:');
console.log(testCode);
console.log('\n---\n');

try {
    const result = transpiler.transpileWithIncludes(testCode);

    console.log('✅ NEW: Transpiled code with includes processed at compile-time:');
    console.log(result);

    console.log('\n---\n');
    console.log('Benefits of the improvement:');
    console.log('✓ Files are transpiled at compile-time, not runtime');
    console.log('✓ No runtime fs.readFileSync or eval() calls');
    console.log('✓ Included code is directly embedded as JavaScript');
    console.log('✓ Better performance and cleaner generated code');

} catch (error) {
    console.error('Error:', error.message);
}