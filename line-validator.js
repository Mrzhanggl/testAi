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

// Show the exact line that's causing the issue
const errorLine = 33; // The validator says error is at line 33
console.log(`\nLine ${errorLine}:`);
console.log(`"${lines[errorLine - 1]}"`);

// Show a few lines before and after
console.log('\nContext:');
for (let i = Math.max(0, errorLine - 5); i < Math.min(lines.length, errorLine + 5); i++) {
    const marker = i === errorLine - 1 ? '>>> ' : '    ';
    console.log(`${marker}${i + 1}: "${lines[i]}"`);
}

// Test just this specific line
const testLine = lines[errorLine - 1];
try {
    new Function(testLine);
    console.log(`\n✓ Line ${errorLine} is valid by itself`);
} catch (e) {
    console.log(`\n✗ Line ${errorLine} has error: ${e.message}`);
}

// Test all lines up to this point
const testCode = lines.slice(0, errorLine).join('\n');
try {
    new Function(testCode);
    console.log(`✓ Lines 1-${errorLine} are valid together`);
} catch (e) {
    console.log(`✗ Lines 1-${errorLine} have error: ${e.message}`);
}