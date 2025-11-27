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

// Try to validate the syntax by testing smaller chunks
function testChunk(startLine, endLine) {
    const chunk = lines.slice(startLine, endLine).join('\n');
    try {
        // Test if the chunk is valid JavaScript
        new Function(chunk);
        return true;
    } catch (error) {
        console.log(`Syntax error in lines ${startLine + 1}-${endLine}:`);
        console.log(`Error: ${error.message}`);
        // Show the problematic lines
        for (let i = startLine; i < Math.min(endLine, startLine + 5); i++) {
            console.log(`${i + 1}: ${lines[i]}`);
        }
        return false;
    }
}

// Test the code in chunks of 100 lines
const chunkSize = 100;
let lastValidLine = 0;

for (let i = 0; i < lines.length; i += chunkSize) {
    const endLine = Math.min(i + chunkSize, lines.length);
    if (!testChunk(i, endLine)) {
        // If a chunk fails, test smaller chunks
        console.log(`Testing smaller chunks around line ${i + 1}...`);
        for (let j = Math.max(0, i - 50); j < Math.min(lines.length, i + 50); j += 10) {
            const endJ = Math.min(j + 10, lines.length);
            if (!testChunk(j, endJ)) {
                console.log(`Found error around line ${j + 1}`);
                break;
            }
        }
        break;
    }
    lastValidLine = endLine;
}

console.log(`Last valid line: ${lastValidLine}`);