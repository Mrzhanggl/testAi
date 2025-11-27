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

// Test the code line by line to find where the error first appears
for (let i = 1; i <= lines.length; i++) {
    const testCode = lines.slice(0, i).join('\n');
    try {
        new Function(testCode);
    } catch (e) {
        console.log(`\n✗ First error appears at line ${i}:`);
        console.log(`Error: ${e.message}`);
        console.log(`Line ${i}: "${lines[i-1]}"`);
        
        // Show context
        console.log('\nContext:');
        const start = Math.max(0, i - 3);
        const end = Math.min(lines.length, i + 2);
        for (let j = start; j < end; j++) {
            const marker = j === i - 1 ? '>>> ' : '    ';
            console.log(`${marker}${j + 1}: "${lines[j]}"`);
        }
        break;
    }
    
    if (i % 100 === 0) {
        console.log(`✓ Tested ${i} lines...`);
    }
}