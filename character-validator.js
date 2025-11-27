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

// Check the exact character at the problematic line
const errorLine = 33;
const line = lines[errorLine - 1];

console.log(`\nLine ${errorLine} raw content:`);
console.log(`"${line}"`);
console.log(`Length: ${line.length}`);

// Show each character with its code
console.log('\nCharacter codes:');
for (let i = 0; i < line.length; i++) {
    const char = line[i];
    const code = line.charCodeAt(i);
    console.log(`Position ${i}: "${char}" (code: ${code})`);
}

// Check if there are any hidden characters
if (line.includes(')')) {
    console.log('\nFound closing parenthesis in this line!');
    const index = line.indexOf(')');
    console.log(`At position ${index}`);
}

// Show the line before and after
console.log('\nPrevious line:');
console.log(`"${lines[errorLine - 2]}"`);

console.log('\nNext line:');
console.log(`"${lines[errorLine]}"`);