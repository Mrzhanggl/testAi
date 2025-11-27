import fs from 'fs';

// Read the HTML file fresh
const htmlContent = fs.readFileSync('pro-trading.html', 'utf8');

// Find the script section
const scriptStart = htmlContent.indexOf('<script>');
const scriptEnd = htmlContent.indexOf('</script>', scriptStart);

if (scriptStart === -1 || scriptEnd === -1) {
    console.error('Script tags not found');
    process.exit(1);
}

// Extract JavaScript code
const jsCode = htmlContent.substring(scriptStart + 8, scriptEnd);

console.log('Script section found:');
console.log(`Start position: ${scriptStart}`);
console.log(`End position: ${scriptEnd}`);
console.log(`Length: ${jsCode.length}`);

// Show first few lines
const lines = jsCode.split('\n');
console.log('\nFirst 10 lines:');
for (let i = 0; i < Math.min(10, lines.length); i++) {
    console.log(`${i + 1}: ${lines[i]}`);
}

// Test the syntax
try {
    new Function(jsCode);
    console.log('\n✓ JavaScript syntax is valid!');
} catch (error) {
    console.log('\n✗ Syntax error found:');
    console.log(`Error: ${error.message}`);
    
    // Find the error location
    let testCode = '';
    for (let i = 0; i < lines.length; i++) {
        testCode += lines[i] + '\n';
        try {
            new Function(testCode);
        } catch (e) {
            console.log(`Error first appears at line ${i + 1}:`);
            console.log(`${i + 1}: ${lines[i]}`);
            break;
        }
    }
}