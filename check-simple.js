import fs from 'fs';

// 读取HTML文件
const htmlContent = fs.readFileSync('pro-trading.html', 'utf8');

// 找到所有的script标签
const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/gi;
let match;
let scriptIndex = 0;

console.log('开始检查JavaScript语法...\n');

while ((match = scriptRegex.exec(htmlContent)) !== null) {
    scriptIndex++;
    const jsCode = match[1].trim();
    
    if (jsCode) {
        console.log(`检查脚本 ${scriptIndex}:`);
        console.log(`代码长度: ${jsCode.length} 字符`);
        
        try {
            // 尝试创建函数来检查语法
            new Function(jsCode);
            console.log('✓ 语法正确\n');
        } catch (error) {
            console.error('✗ 语法错误:', error.message);
            
            // 显示错误附近的代码
            const lines = jsCode.split('\n');
            const errorLine = Math.floor(lines.length / 2); // 粗略估计
            const startLine = Math.max(0, errorLine - 5);
            const endLine = Math.min(lines.length, errorLine + 5);
            
            console.error('错误附近的代码:');
            for (let i = startLine; i < endLine; i++) {
                console.error(`${i + 1}: ${lines[i]}`);
            }
            console.error('');
        }
    }
}

console.log('检查完成');