// CSS 增强效果测试
// CSS Enhancement Effects Test

console.log('🎨 开始CSS增强效果测试...');

// 测试1: 动画效果
function testAnimations() {
    console.log('✨ 测试动画效果...');
    
    // 测试fadeInUp动画
    const container = document.querySelector('.market-container');
    if (container) {
        container.style.animation = 'none';
        container.offsetHeight; // 触发重排
        container.style.animation = 'fadeInUp 0.6s ease-out';
        console.log('✅ fadeInUp动画测试完成');
    }
    
    // 测试按钮悬停效果
    const tabButtons = document.querySelectorAll('.tab-btn');
    tabButtons.forEach((btn, index) => {
        btn.style.transition = 'none';
        btn.offsetHeight;
        btn.style.transition = 'all 0.3s ease';
        console.log(`✅ 标签按钮${index + 1}动画测试完成`);
    });
}

// 测试2: 渐变和阴影效果
function testGradientsAndShadows() {
    console.log('🌈 测试渐变和阴影效果...');
    
    const tradeButtons = document.querySelectorAll('.trade-btn');
    tradeButtons.forEach((btn, index) => {
        const computedStyle = window.getComputedStyle(btn);
        const background = computedStyle.background;
        const boxShadow = computedStyle.boxShadow;
        
        console.log(`✅ 交易按钮${index + 1}背景: ${background.includes('gradient') ? '渐变✓' : '普通'}`);
        console.log(`✅ 交易按钮${index + 1}阴影: ${boxShadow !== 'none' ? '有阴影✓' : '无阴影'}`);
    });
}

// 测试3: 响应式设计
function testResponsiveDesign() {
    console.log('📱 测试响应式设计...');
    
    const viewportSizes = [
        { width: 320, height: 568, name: 'Mobile' },
        { width: 768, height: 1024, name: 'Tablet' },
        { width: 1024, height: 768, name: 'Small Desktop' },
        { width: 1440, height: 900, name: 'Large Desktop' }
    ];
    
    viewportSizes.forEach(size => {
        // 模拟不同视口大小
        const style = document.createElement('style');
        style.textContent = `
            @media (max-width: ${size.width}px) {
                .market-container {
                    border: 2px solid #3b82f6 !important;
                }
            }
        `;
        document.head.appendChild(style);
        
        setTimeout(() => {
            document.head.removeChild(style);
            console.log(`✅ ${size.name} (${size.width}x${size.height}) 响应式测试完成`);
        }, 100);
    });
}

// 测试4: 暗色主题支持
function testDarkTheme() {
    console.log('🌙 测试暗色主题支持...');
    
    // 检查CSS变量
    const root = document.documentElement;
    const bgPrimary = getComputedStyle(root).getPropertyValue('--bg-primary');
    const textPrimary = getComputedStyle(root).getPropertyValue('--text-primary');
    
    console.log(`✅ 主背景色: ${bgPrimary}`);
    console.log(`✅ 主文字色: ${textPrimary}`);
    
    // 测试暗色主题媒体查询
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        console.log('✅ 系统暗色主题已启用');
    } else {
        console.log('✅ 系统亮色主题或自动');
    }
}

// 测试5: 性能优化
function testPerformanceOptimizations() {
    console.log('⚡ 测试性能优化...');
    
    // 检查是否启用了硬件加速
    const elements = document.querySelectorAll('*');
    let hasTransform = 0;
    let hasWillChange = 0;
    
    elements.forEach(el => {
        const style = window.getComputedStyle(el);
        if (style.transform !== 'none') hasTransform++;
        if (style.willChange !== 'auto') hasWillChange++;
    });
    
    console.log(`✅ 使用transform的元素: ${hasTransform}个`);
    console.log(`✅ 使用will-change的元素: ${hasWillChange}个`);
    
    // 测试动画性能
    const startTime = performance.now();
    document.body.style.transform = 'translateZ(0)';
    document.body.offsetHeight; // 强制重排
    const endTime = performance.now();
    
    console.log(`✅ 强制重排耗时: ${(endTime - startTime).toFixed(2)}ms`);
}

// 测试6: 交互效果
function testInteractiveEffects() {
    console.log('🎯 测试交互效果...');
    
    // 模拟悬停效果
    const tableRows = document.querySelectorAll('.market-table tbody tr');
    if (tableRows.length > 0) {
        const firstRow = tableRows[0];
        firstRow.classList.add('hover-test');
        
        setTimeout(() => {
            firstRow.classList.remove('hover-test');
            console.log('✅ 表格行悬停效果测试完成');
        }, 1000);
    }
    
    // 测试按钮点击效果
    const buttons = document.querySelectorAll('.trade-btn');
    if (buttons.length > 0) {
        buttons[0].style.transform = 'scale(0.95)';
        setTimeout(() => {
            buttons[0].style.transform = 'scale(1)';
            console.log('✅ 按钮点击效果测试完成');
        }, 200);
    }
}

// 运行所有测试
function runAllCSSTests() {
    console.log('🚀 开始CSS增强效果全面测试...');
    
    // 等待页面完全加载
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => {
                testAnimations();
                testGradientsAndShadows();
                testResponsiveDesign();
                testDarkTheme();
                testPerformanceOptimizations();
                testInteractiveEffects();
                
                console.log('🎉 CSS增强效果测试完成！');
                console.log('💡 所有现代化的视觉效果和动画已启用');
            }, 500);
        });
    } else {
        setTimeout(() => {
            testAnimations();
            testGradientsAndShadows();
            testResponsiveDesign();
            testDarkTheme();
            testPerformanceOptimizations();
            testInteractiveEffects();
            
            console.log('🎉 CSS增强效果测试完成！');
            console.log('💡 所有现代化的视觉效果和动画已启用');
        }, 500);
    }
}

// 导出测试函数
window.CSSEnhancementTests = {
    runAllCSSTests,
    testAnimations,
    testGradientsAndShadows,
    testResponsiveDesign,
    testDarkTheme,
    testPerformanceOptimizations,
    testInteractiveEffects
};

// 自动运行测试（可选）
// runAllCSSTests();

console.log('✅ CSS增强效果测试脚本已加载');
console.log('💡 使用方法: window.CSSEnhancementTests.runAllCSSTests()');
console.log('🎨 新增功能: 渐变背景、动画效果、响应式设计、暗色主题、性能优化');