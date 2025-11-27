// 交易页面测试脚本
// Trade page comprehensive test

// 测试1: URL参数解析测试
function testUrlParams() {
  console.log('🔗 测试URL参数解析...')
  
  // 测试不同的URL参数
  const testUrls = [
    'trade.html?pair=BTCUSDT&type=spot',
    'trade.html?pair=ETHUSDT&type=contract',
    'trade.html?pair=ADAUSDT', // 缺少type，应该默认为spot
    'trade.html' // 缺少所有参数，应该默认为ETHUSDT和spot
  ]
  
  testUrls.forEach((url, index) => {
    // 模拟URL
    const urlObj = new URL(url, window.location.origin)
    const params = new URLSearchParams(urlObj.search)
    
    const pair = params.get('pair') || 'ETHUSDT'
    const type = params.get('type') || 'spot'
    
    console.log(`✅ 测试${index + 1}: pair=${pair}, type=${type}`)
  })
}

// 测试2: Tab切换测试
function testTabSwitching() {
  console.log('🔄 测试Tab切换功能...')
  
  const spotTab = document.getElementById('tab-spot')
  const contractTab = document.getElementById('tab-contract')
  
  if (spotTab && contractTab) {
    console.log('✅ Tab元素存在')
    
    // 测试初始状态
    const currentType = new URLSearchParams(window.location.search).get('type') || 'spot'
    console.log(`✅ 当前类型: ${currentType}`)
    
    // 测试合约元素显示/隐藏
    const contractElements = document.querySelectorAll('#contract-only-1, #contract-only-2')
    contractElements.forEach((el, index) => {
      const isHidden = el.classList.contains('hidden')
      console.log(`✅ 合约元素${index + 1} 隐藏状态: ${isHidden}`)
    })
    
  } else {
    console.log('❌ Tab元素缺失')
  }
}

// 测试3: 杠杆滑块测试
function testLeverageSlider() {
  console.log('📊 测试杠杆滑块...')
  
  const leverageSlider = document.getElementById('contract-leverage')
  const leverageDisplay = document.getElementById('leverage-display')
  
  if (leverageSlider && leverageDisplay) {
    console.log('✅ 杠杆滑块元素存在')
    
    // 测试滑块范围
    const min = leverageSlider.min
    const max = leverageSlider.max
    const step = leverageSlider.step
    const current = leverageSlider.value
    
    console.log(`✅ 滑块范围: ${min}x - ${max}x, 步长: ${step}, 当前: ${current}x`)
    
    // 测试显示更新
    const testValue = Math.floor(Math.random() * (max - min) + min)
    leverageSlider.value = testValue
    leverageSlider.dispatchEvent(new Event('input'))
    
    setTimeout(() => {
      console.log(`✅ 显示值: ${leverageDisplay.textContent}`)
    }, 100)
    
  } else {
    console.log('❌ 杠杆滑块元素缺失')
  }
}

// 测试4: 资金费率测试
function testFundingFee() {
  console.log('💰 测试资金费率...')
  
  const fundingFeeEl = document.getElementById('funding-fee-value')
  
  if (fundingFeeEl) {
    console.log('✅ 资金费率元素存在')
    console.log(`✅ 初始值: ${fundingFeeEl.textContent}`)
    
    // 验证格式
    const value = fundingFeeEl.textContent
    const hasPercent = value.includes('%')
    const hasSign = value.includes('+') || value.includes('-')
    
    console.log(`✅ 包含百分号: ${hasPercent}`)
    console.log(`✅ 包含符号: ${hasSign}`)
    
  } else {
    console.log('❌ 资金费率元素缺失')
  }
}

// 测试5: 订单总价计算测试
function testOrderTotalCalculation() {
  console.log('🧮 测试订单总价计算...')
  
  const qtyInput = document.getElementById('trade-qty')
  const priceInput = document.getElementById('trade-price')
  const totalSpan = document.getElementById('order-total')
  const typeSelect = document.getElementById('trade-type')
  
  if (qtyInput && priceInput && totalSpan && typeSelect) {
    console.log('✅ 订单元素存在')
    
    // 测试市价单
    typeSelect.value = 'market'
    qtyInput.value = '1.5'
    qtyInput.dispatchEvent(new Event('input'))
    
    setTimeout(() => {
      const marketTotal = totalSpan.textContent
      console.log(`✅ 市价单总价: ${marketTotal}`)
      
      // 测试限价单
      typeSelect.value = 'limit'
      priceInput.value = '2500'
      priceInput.disabled = false
      priceInput.dispatchEvent(new Event('input'))
      
      setTimeout(() => {
        const limitTotal = totalSpan.textContent
        console.log(`✅ 限价单总价: ${limitTotal}`)
      }, 100)
      
    }, 100)
    
  } else {
    console.log('❌ 订单元素缺失')
  }
}

// 测试6: 交易按钮文本测试
function testTradeButtonText() {
  console.log('🎯 测试交易按钮文本...')
  
  const buyBtn = document.getElementById('trade-buy')
  const sellBtn = document.getElementById('trade-sell')
  
  if (buyBtn && sellBtn) {
    console.log('✅ 交易按钮存在')
    
    const currentType = new URLSearchParams(window.location.search).get('type') || 'spot'
    
    if (currentType === 'spot') {
      console.log(`✅ 现货模式 - 买入按钮: ${buyBtn.textContent}`)
      console.log(`✅ 现货模式 - 卖出按钮: ${sellBtn.textContent}`)
    } else {
      console.log(`✅ 合约模式 - 开多按钮: ${buyBtn.textContent}`)
      console.log(`✅ 合约模式 - 开空按钮: ${sellBtn.textContent}`)
    }
    
  } else {
    console.log('❌ 交易按钮缺失')
  }
}

// 测试7: 交易确认测试
function testTradeConfirmation() {
  console.log('✅ 测试交易确认功能...')
  
  // 填充表单数据
  const qtyInput = document.getElementById('trade-qty')
  const typeSelect = document.getElementById('trade-type')
  const slInput = document.getElementById('trade-sl')
  const tpInput = document.getElementById('trade-tp')
  
  if (qtyInput && typeSelect && slInput && tpInput) {
    qtyInput.value = '0.5'
    typeSelect.value = 'market'
    slInput.value = '2'
    tpInput.value = '5'
    
    console.log('✅ 表单数据已填充')
    console.log('💡 请手动点击交易按钮测试确认弹窗')
    
  } else {
    console.log('❌ 表单元素缺失')
  }
}

// 测试8: 持仓数据显示测试
function testPositionsDisplay() {
  console.log('📋 测试持仓数据显示...')
  
  const positionsTable = document.getElementById('positions-table')
  const positionsSummary = document.getElementById('positions-summary')
  
  if (positionsTable && positionsSummary) {
    console.log('✅ 持仓元素存在')
    
    const currentType = new URLSearchParams(window.location.search).get('type') || 'spot'
    
    if (currentType === 'spot') {
      console.log('✅ 现货持仓模式')
    } else {
      console.log('✅ 合约持仓模式')
    }
    
    console.log(`✅ 持仓摘要: ${positionsSummary.textContent}`)
    
  } else {
    console.log('❌ 持仓元素缺失')
  }
}

// 运行所有测试
function runAllTests() {
  console.log('🧪 开始交易页面全面测试...')
  
  testUrlParams()
  testTabSwitching()
  testLeverageSlider()
  testFundingFee()
  testOrderTotalCalculation()
  testTradeButtonText()
  testTradeConfirmation()
  testPositionsDisplay()
  
  console.log('🎉 交易页面测试完成！')
}

// 导出测试函数
window.TradeTests = {
  runAllTests,
  testUrlParams,
  testTabSwitching,
  testLeverageSlider,
  testFundingFee,
  testOrderTotalCalculation,
  testTradeButtonText,
  testTradeConfirmation,
  testPositionsDisplay
}

// 自动运行测试（可选）
// runAllTests()

console.log('✅ 交易页面测试脚本已加载')
console.log('💡 使用方法: window.TradeTests.runAllTests()')

// 添加快速测试按钮
function addTestButton() {
  const testBtn = document.createElement('button')
  testBtn.textContent = '运行测试'
  testBtn.style.position = 'fixed'
  testBtn.style.top = '10px'
  testBtn.style.right = '10px'
  testBtn.style.zIndex = '9999'
  testBtn.style.padding = '8px 16px'
  testBtn.style.background = '#3b82f6'
  testBtn.style.color = 'white'
  testBtn.style.border = 'none'
  testBtn.style.borderRadius = '4px'
  testBtn.style.cursor = 'pointer'
  
  testBtn.addEventListener('click', runAllTests)
  
  document.body.appendChild(testBtn)
  console.log('✅ 测试按钮已添加')
}

// 添加测试按钮
setTimeout(addTestButton, 1000)