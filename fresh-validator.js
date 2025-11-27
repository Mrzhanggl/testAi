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

console.log('Testing JavaScript syntax...');

// Test the entire code
try {
    new Function(jsCode);
    console.log('✓ JavaScript syntax is valid!');
} catch (error) {
    console.log('✗ Syntax error found:');
    console.log(`Error: ${error.message}`);
    
    // Try to get more specific location
    const lines = jsCode.split('\n');
    console.log(`Total lines: ${lines.length}`);
    
    // Test line by line to find the error
    let testCode = '';
    for (let i = 0; i < lines.length; i++) {
        testCode += lines[i] + '\n';
        try {
            new Function(testCode);
        } catch (e) {
            console.log(`Error first appears at line ${i + 1}:`);
            console.log(`${i + 1}: ${lines[i]}`);
            if (i > 0) {
                console.log(`${i}: ${lines[i - 1]}`);
            }
            break;
        }
    }
}