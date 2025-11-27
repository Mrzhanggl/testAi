// 市场页面测试脚本
// Market page comprehensive test

// 测试1: 页面加载测试
console.log('🚀 开始市场页面测试...')

// 测试2: 数据加载测试
function testDataLoading() {
  console.log('📊 测试数据加载...')
  
  // 检查spot数据
  if (window.marketData && window.marketData.spotData) {
    console.log('✅ Spot数据加载成功:', window.marketData.spotData.length, '个交易对')
  } else {
    console.log('❌ Spot数据加载失败')
  }
  
  // 检查contract数据
  if (window.marketData && window.marketData.contractData) {
    console.log('✅ Contract数据加载成功:', window.marketData.contractData.length, '个合约')
  } else {
    console.log('❌ Contract数据加载失败')
  }
}

// 测试3: Tab切换测试
function testTabSwitching() {
  console.log('🔄 测试Tab切换...')
  
  const spotTab = document.getElementById('tab-spot')
  const contractTab = document.getElementById('tab-contract')
  const favoritesTab = document.getElementById('tab-favorites')
  
  if (spotTab && contractTab && favoritesTab) {
    console.log('✅ Tab元素存在')
    
    // 模拟点击
    spotTab.click()
    setTimeout(() => {
      if (spotTab.classList.contains('active')) {
        console.log('✅ Spot Tab激活成功')
      }
      
      contractTab.click()
      setTimeout(() => {
        if (contractTab.classList.contains('active')) {
          console.log('✅ Contract Tab激活成功')
        }
      }, 100)
    }, 100)
  } else {
    console.log('❌ Tab元素缺失')
  }
}

// 测试4: 跳转逻辑测试
function testJumpLogic() {
  console.log('🎯 测试跳转逻辑...')
  
  if (window.marketJump) {
    console.log('✅ MarketJump模块存在')
    
    // 测试URL生成
    const spotUrl = window.marketJump.buildJumpUrl('BTC/USDT', 'spot')
    const contractUrl = window.marketJump.buildJumpUrl('BTC/USDT', 'contract')
    
    console.log('✅ Spot跳转URL:', spotUrl)
    console.log('✅ Contract跳转URL:', contractUrl)
    
    // 验证URL格式
    if (spotUrl.includes('type=spot') && contractUrl.includes('type=contract')) {
      console.log('✅ URL参数正确')
    } else {
      console.log('❌ URL参数错误')
    }
  } else {
    console.log('❌ MarketJump模块缺失')
  }
}

// 测试5: 搜索功能测试
function testSearchFunction() {
  console.log('🔍 测试搜索功能...')
  
  const searchInput = document.getElementById('search-input')
  if (searchInput) {
    console.log('✅ 搜索输入框存在')
    
    // 模拟输入
    searchInput.value = 'BTC'
    searchInput.dispatchEvent(new Event('input'))
    
    setTimeout(() => {
      const visibleRows = document.querySelectorAll('.market-table tbody tr:not(.hidden)')
      console.log('✅ 搜索结果:', visibleRows.length, '个可见行')
    }, 300)
  } else {
    console.log('❌ 搜索输入框缺失')
  }
}

// 测试6: 收藏功能测试
function testFavoritesFunction() {
  console.log('⭐ 测试收藏功能...')
  
  const favoriteBtns = document.querySelectorAll('.favorite-btn')
  if (favoriteBtns.length > 0) {
    console.log('✅ 收藏按钮存在:', favoriteBtns.length, '个')
    
    // 测试第一个收藏按钮
    const firstBtn = favoriteBtns[0]
    const initialText = firstBtn.textContent
    firstBtn.click()
    
    setTimeout(() => {
      if (firstBtn.textContent !== initialText) {
        console.log('✅ 收藏状态切换成功')
      } else {
        console.log('❌ 收藏状态切换失败')
      }
    }, 100)
  } else {
    console.log('❌ 收藏按钮缺失')
  }
}

// 测试7: 风险警告测试
function testRiskWarning() {
  console.log('⚠️ 测试风险警告...')
  
  const contractRows = document.querySelectorAll('[data-type="contract"]')
  if (contractRows.length > 0) {
    console.log('✅ 合约交易对存在:', contractRows.length, '个')
    
    // 模拟点击合约交易对
    const firstContractRow = contractRows[0]
    const tradeBtn = firstContractRow.querySelector('.trade-btn')
    
    if (tradeBtn) {
      console.log('✅ 合约交易按钮存在')
      
      // 检查是否有风险警告处理
      if (window.marketJump && window.marketJump.handleContractTrade) {
        console.log('✅ 风险警告处理函数存在')
      } else {
        console.log('⚠️ 风险警告处理函数缺失')
      }
    }
  } else {
    console.log('⚠️ 合约交易对缺失')
  }
}

// 测试8: 响应式设计测试
function testResponsiveDesign() {
  console.log('📱 测试响应式设计...')
  
  // 模拟不同屏幕尺寸
  const widths = [320, 768, 1024, 1440]
  
  widths.forEach(width => {
    // 设置视口宽度
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: width,
    })
    
    // 触发resize事件
    window.dispatchEvent(new Event('resize'))
    
    console.log(`✅ 屏幕宽度 ${width}px 测试完成`)
  })
}

// 运行所有测试
function runAllTests() {
  console.log('🧪 开始全面测试...')
  
  // 等待页面加载完成
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(() => {
        testDataLoading()
        testTabSwitching()
        testJumpLogic()
        testSearchFunction()
        testFavoritesFunction()
        testRiskWarning()
        testResponsiveDesign()
        
        console.log('🎉 所有测试完成！')
      }, 1000)
    })
  } else {
    setTimeout(() => {
      testDataLoading()
      testTabSwitching()
      testJumpLogic()
      testSearchFunction()
      testFavoritesFunction()
      testRiskWarning()
      testResponsiveDesign()
      
      console.log('🎉 所有测试完成！')
    }, 1000)
  }
}

// 导出测试函数
window.MarketTests = {
  runAllTests,
  testDataLoading,
  testTabSwitching,
  testJumpLogic,
  testSearchFunction,
  testFavoritesFunction,
  testRiskWarning,
  testResponsiveDesign
}

// 自动运行测试（可选）
// runAllTests()

console.log('✅ 市场页面测试脚本已加载')
console.log('💡 使用方法: window.MarketTests.runAllTests()')