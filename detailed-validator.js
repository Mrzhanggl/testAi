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

console.log('Testing JavaScript syntax with detailed error info...');

try {
    new Function(jsCode);
    console.log('✓ JavaScript syntax is valid!');
} catch (error) {
    console.log('✗ Syntax error found:');
    console.log(`Error: ${error.message}`);
    console.log(`Stack: ${error.stack}`);
    
    // Try to parse with acorn or similar for better error location
    // For now, let's manually check the first few lines
    const lines = jsCode.split('\n');
    console.log('\nFirst 40 lines of JavaScript:');
    for (let i = 0; i < 40; i++) {
        console.log(`${i + 1}: ${lines[i]}`);
    }
}