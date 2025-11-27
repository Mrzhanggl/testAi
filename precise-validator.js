import fs from 'fs';

// Read the HTML file
const htmlContent = fs.readFileSync('pro-trading.html', 'utf8');

// Extract JavaScript code from script tags
const scriptMatch = htmlContent.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
    console.error('No script tag found');
    process.exit(1);
}

const jsCode = scriptMatch[1];

// Split into lines for easier debugging
const lines = jsCode.split('\n');
console.log(`Total lines: ${lines.length}`);

// Test specific lines around the error
function testLines(startLine, endLine) {
    const chunk = lines.slice(startLine, endLine).join('\n');
    console.log(`\nTesting lines ${startLine + 1}-${endLine}:`);
    console.log('Code:');
    for (let i = startLine; i < endLine; i++) {
        console.log(`${i + 1}: ${lines[i]}`);
    }
    
    try {
        // Test if the chunk is valid JavaScript
        new Function(chunk);
        console.log('✓ Valid syntax');
        return true;
    } catch (error) {
        console.log(`✗ Syntax error: ${error.message}`);
        return false;
    }
}

// Test the problematic area
console.log('Testing around the error area:');
testLines(39, 52); // Lines 40-52 (1-indexed)

// Test smaller chunks
console.log('\nTesting smaller chunks:');
testLines(39, 42); // Lines 40-42
testLines(41, 45); // Lines 42-45