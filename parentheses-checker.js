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

// Check for unmatched parentheses in the lines before the error
console.log('\nChecking for unmatched parentheses before line 33:');
let openParens = 0;
let closeParens = 0;

for (let i = 0; i < 33; i++) {
    const line = lines[i];
    for (let char of line) {
        if (char === '(') openParens++;
        if (char === ')') closeParens++;
    }
}

console.log(`Open parentheses: ${openParens}`);
console.log(`Close parentheses: ${closeParens}`);
console.log(`Net: ${openParens - closeParens}`);

// Show lines with parentheses
console.log('\nLines with parentheses before line 33:');
for (let i = 0; i < 33; i++) {
    const line = lines[i];
    if (line.includes('(') || line.includes(')')) {
        console.log(`${i + 1}: ${line}`);
    }
}