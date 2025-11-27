import fs from 'fs';
import path from 'path';

// 读取HTML文件
const htmlContent = fs.readFileSync('pro-trading.html', 'utf8');

// 提取JavaScript代码
const scriptMatches = htmlContent.match(/<script[^>]*>([\s\S]*?)<\/script>/gi);

console.log('找到的script标签数量:', scriptMatches ? scriptMatches.length : 0);

if (scriptMatches) {
    let totalScripts = 0;
    let errorCount = 0;
    
    scriptMatches.forEach((script, index) => {
        // 移除script标签
        const jsCode = script.replace(/<script[^>]*>/gi, '').replace(/<\/script>/gi, '');
        
        if (jsCode.trim()) {
            totalScripts++;
            
            try {
                // 尝试解析JavaScript代码
                new Function(jsCode);
                console.log(`脚本 ${index + 1}: ✓ 语法正确`);
            } catch (error) {
                errorCount++;
                console.error(`脚本 ${index + 1}: ✗ 语法错误`);
                console.error(`错误: ${error.message}`);
                
                // 显示代码片段帮助定位问题
                console.error('代码片段（前50行）:');
                const lines = jsCode.split('\n').slice(0, 50);
                lines.forEach((line, i) => {
                    console.error(`${i + 1}: ${line}`);
                });
                
                // 搜索可能的错误源
                console.error('\n搜索可能的错误源:');
                if (jsCode.includes('</div><script>')) {
                    console.error('发现: </div><script> - 应该分开为 </div>\n<script>');
                }
                if (jsCode.includes('}')) {
                    const braceMatches = jsCode.match(/}/g);
                    console.error(`发现 ${braceMatches.length} 个右大括号`);
                }
                if (jsCode.includes('function')) {
                    const functionMatches = jsCode.match(/function\s+/g);
                    console.error(`发现 ${functionMatches.length} 个函数定义`);
                }
                
                // 尝试定位错误位置
                if (error.lineNumber) {
                    console.error(`错误位置: 第 ${error.lineNumber} 行`);
                }
            }
        }
    });
    
    console.log(`\n总计: ${totalScripts} 个脚本, ${errorCount} 个错误`);
    
    if (errorCount === 0) {
        console.log('✓ 所有JavaScript代码语法正确！');
        process.exit(0);
    } else {
        console.log('✗ 发现语法错误！');
        process.exit(1);
    }
} else {
    console.log('未找到JavaScript代码');
}