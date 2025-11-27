import fs from 'fs';

// Read the HTML file fresh
const htmlContent = fs.readFileSync('pro-trading.html', 'utf8');

// Extract JavaScript code from script tags
const scriptMatch = htmlContent.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) {
    console.error('No script tag found');
    process.exit(1);
}

const jsCode = scriptMatch[1];
const lines = jsCode.split('\n');

console.log(`Total lines: ${lines.length}`);

// Show lines around the error (line 33)
const errorLine = 33;
const startLine = Math.max(0, errorLine - 3);
const endLine = Math.min(lines.length, errorLine + 3);

console.log(`\nLines around line ${errorLine}:`);
for (let i = startLine; i < endLine; i++) {
    const marker = i === errorLine - 1 ? '>>> ' : '    ';
    console.log(`${marker}${i + 1}: ${lines[i]}`);
}

// Test just the lines before the error
const testCode = lines.slice(0, errorLine).join('\n');
try {
    new Function(testCode);
    console.log('\n✓ Lines 1-' + errorLine + ' are valid');
} catch (e) {
    console.log('\n✗ Error in lines 1-' + errorLine + ':');
    console.log('Error: ' + e.message);
}