import fs from 'fs';

// 读取HTML文件
const htmlContent = fs.readFileSync('pro-trading.html', 'utf8');

// 找到script标签
const scriptMatch = htmlContent.match(/<script[^>]*>([\s\S]*?)<\/script>/i);

if (scriptMatch) {
    const jsCode = scriptMatch[1];
    console.log('JavaScript代码长度:', jsCode.length, '字符');
    
    // 分段检查，每次检查100行
    const lines = jsCode.split('\n');
    console.log('总行数:', lines.length);
    
    let currentCode = '';
    let braceCount = 0;
    let parenCount = 0;
    let bracketCount = 0;
    let lastGoodLine = 0;
    
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        currentCode += line + '\n';
        
        // 计算括号
        for (let char of line) {
            switch (char) {
                case '{': braceCount++; break;
                case '}': braceCount--; break;
                case '(': parenCount++; break;
                case ')': parenCount--; break;
                case '[': bracketCount++; break;
                case ']': bracketCount--; break;
            }
        }
        
        // 每50行检查一次
        if ((i + 1) % 50 === 0 || i === lines.length - 1) {
            try {
                new Function(currentCode);
                lastGoodLine = i + 1;
                console.log(`第 ${i + 1} 行: ✓ 括号平衡 - 大括号: ${braceCount}, 小括号: ${parenCount}, 中括号: ${bracketCount}`);
            } catch (error) {
                console.error(`第 ${i + 1} 行: ✗ 语法错误 - ${error.message}`);
                console.error('错误附近的代码:');
                const startLine = Math.max(0, i - 10);
                const endLine = Math.min(lines.length, i + 10);
                for (let j = startLine; j < endLine; j++) {
                    const marker = j === i ? '>>>' : '   ';
                    console.error(`${marker} ${j + 1}: ${lines[j]}`);
                }
                break;
            }
        }
    }
    
    console.log('\n最终括号计数:');
    console.log(`大括号: ${braceCount}`);
    console.log(`小括号: ${parenCount}`);
    console.log(`中括号: ${bracketCount}`);
    
    if (braceCount !== 0 || parenCount !== 0 || bracketCount !== 0) {
        console.error('✗ 括号不平衡！');
    } else {
        console.log('✓ 括号平衡！');
    }
    
    console.log(`最后成功的检查点: 第 ${lastGoodLine} 行`);
} else {
    console.log('未找到script标签');
}