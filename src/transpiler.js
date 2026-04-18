const fs = require('fs');
const parser = require('./parser.js');

function transpileWithIncludes(inputCode, basePath = '.') {
    // First pass: parse the main code
    let result = parser.parse(inputCode);

    // Second pass: process INCLUDE placeholders
    const includePlaceholderRegex = /\/\/ INCLUDE_PLACEHOLDER:(.+)/g;
    let match;

    while ((match = includePlaceholderRegex.exec(result)) !== null) {
        const filename = match[1];
        const placeholder = match[0];

        try {
            // Read and transpile the included file
            const includeContent = fs.readFileSync(filename, 'utf8');
            const transpiledInclude = transpileWithIncludes(includeContent, basePath); // Recursive includes

            // Replace the placeholder with the transpiled content
            result = result.replace(placeholder, `// Included from ${filename}\n${transpiledInclude}`);

        } catch (error) {
            // Replace with error comment if file cannot be read/parsed
            result = result.replace(placeholder, `// Error including ${filename}: ${error.message}`);
        }
    }

    return result;
}

module.exports = {
    transpileWithIncludes,
    parse: transpileWithIncludes // For backward compatibility
};