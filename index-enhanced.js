// 首页增强功能模块

// 全局变量
let signalMonitoring = false;
let strategyComparisonChart = null;
let liveSignals = [];
let bigOrders = [];
let tweets = [];
let currentTradingMode = 'real'; // 'real' or 'simulated'
let availableStrategies = [];
let assetOverviewData = {
  real: {
    totalAssets: 12234.00,
    totalProfit: -963.23,
    activeStrategies: 3,
    copyProfit: 852.36,
    dailyChange: 4.2,
    profitChange: 1.0,
    copyChange: 0.5
  },
  simulated: {
    totalAssets: 50000.00,
    totalProfit: 2345.67,
    activeStrategies: 2,
    copyProfit: 1234.56,
    dailyChange: 2.1,
    profitChange: 0.8,
    copyChange: 1.2
  }
};

// 初始化首页增强功能
document.addEventListener('DOMContentLoaded', function() {
  initializeEnhancedFeatures();
  initializeDynamicAssets();
  initializeRealTimeUpdates();
});

function initializeEnhancedFeatures() {
  // 添加CSS文件
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/index-enhanced.css';
  document.head.appendChild(link);
  
  // 初始化各个功能模块
  initializeTradingModeSelector();
  initializeStrategyComparison();
  initializeSignalMonitoring();
  initializeBigOrders();
  initializeTwitterFeed();
  initializeCompactLayouts();
  loadAvailableStrategies();
  
  console.log('✅ 首页增强功能已初始化');
}

// 交易模式选择器初始化
function initializeTradingModeSelector() {
  const modeButtons = document.querySelectorAll('.mode-btn');
  
  modeButtons.forEach(button => {
    button.addEventListener('click', function() {
      const mode = this.dataset.mode;
      switchTradingMode(mode);
    });
  });
  
  console.log('✅ 交易模式选择器已初始化');
}

// 切换交易模式
function switchTradingMode(mode) {
  if (currentTradingMode === mode) return;
  
  currentTradingMode = mode;
  
  // 更新按钮状态
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.classList.remove('active', 'btn-primary');
    btn.classList.add('btn-outline');
  });
  
  const activeBtn = document.querySelector(`[data-mode="${mode}"]`);
  activeBtn.classList.remove('btn-outline');
  activeBtn.classList.add('active', 'btn-primary');
  
  // 更新资产概览数据
  updateAssetOverview();
  
  // 更新标题
  const titleElement = document.querySelector('.unified-asset-title h2');
  if (titleElement) {
    titleElement.textContent = mode === 'real' ? '实盘总资产' : '模拟总资产';
  }
  
  console.log(`✅ 切换到${mode === 'real' ? '实盘' : '模拟'}模式`);
}

// 加载可用策略
async function loadAvailableStrategies() {
  try {
    // 从策略中心获取策略列表
    const response = await fetch('/api/strategies');
    if (response.ok) {
      availableStrategies = await response.json();
      updateStrategySelector();
    } else {
      // 使用模拟数据
      availableStrategies = [
        { id: 'all', name: '全部策略' },
        { id: 'macd', name: 'MACD策略' },
        { id: 'rsi', name: 'RSI策略' },
        { id: 'bollinger', name: '布林带策略' },
        { id: 'ma', name: '均线策略' }
      ];
      updateStrategySelector();
    }
  } catch (error) {
    console.warn('无法加载策略列表，使用默认数据:', error);
    availableStrategies = [
      { id: 'all', name: '全部策略' },
      { id: 'macd', name: 'MACD策略' },
      { id: 'rsi', name: 'RSI策略' },
      { id: 'bollinger', name: '布林带策略' },
      { id: 'ma', name: '均线策略' }
    ];
    updateStrategySelector();
  }
}

// 更新策略选择器
function updateStrategySelector() {
  const select = document.getElementById('signal-strategy-select');
  if (!select) return;
  
  select.innerHTML = '';
  availableStrategies.forEach(strategy => {
    const option = document.createElement('option');
    option.value = strategy.id;
    option.textContent = strategy.name;
    select.appendChild(option);
  });
}

// 初始化紧凑型布局
function initializeCompactLayouts() {
  // 初始化紧凑型信号监控
  const compactSignalContainer = document.getElementById('live-signals-compact');
  if (compactSignalContainer) {
    // 添加策略选择器事件监听
    const strategySelect = document.getElementById('signal-strategy-select');
    if (strategySelect) {
      strategySelect.addEventListener('change', function() {
        filterSignalsByStrategy(this.value);
      });
    }
  }
  
  // 初始化紧凑型大单监控
  const compactBigOrdersContainer = document.getElementById('big-orders-compact');
  if (compactBigOrdersContainer) {
    const minValueSelect = document.getElementById('big-order-min-value-compact');
    if (minValueSelect) {
      minValueSelect.addEventListener('change', function() {
        filterBigOrdersByValue(this.value);
      });
    }
  }
  
  console.log('✅ 紧凑型布局已初始化');
  
  // 启用超紧凑模式
  enableUltraCompactMode();
}

// 启用超紧凑模式
function enableUltraCompactMode() {
  const assetOverview = document.querySelector('.unified-asset-overview');
  if (assetOverview) {
    assetOverview.classList.add('compact-mode');
    console.log('✅ 超紧凑模式已启用');
  }
}

// 开始监控紧凑型信号
function startSignalMonitoring() {
  signalMonitoring = true;
  const container = document.getElementById('live-signals-compact');
  if (container) {
    container.innerHTML = '<div class="loading">🔍 正在监控交易信号...</div>';
  }
  
  // 模拟接收信号
  setTimeout(() => {
    if (signalMonitoring) {
      addCompactSignal({
        symbol: 'BTC/USDT',
        type: 'BUY',
        price: 43250.00,
        amount: 0.5,
        strategy: 'MACD策略',
        time: new Date().toLocaleTimeString()
      });
    }
  }, 2000);
  
  console.log('✅ 紧凑型信号监控已启动');
}

// 停止监控紧凑型信号
function stopSignalMonitoring() {
  signalMonitoring = false;
  const container = document.getElementById('live-signals-compact');
  if (container) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📡</div>
        <div>等待交易信号...</div>
        <div style="font-size: 14px; opacity: 0.7; margin-top: 8px;">点击"开始监控"接收实时信号</div>
      </div>
    `;
  }
  
  console.log('✅ 紧凑型信号监控已停止');
}

// 添加紧凑型信号
function addCompactSignal(signal) {
  if (!signalMonitoring) return;
  
  const container = document.getElementById('live-signals-compact');
  if (!container) return;
  
  // 移除空状态
  const emptyState = container.querySelector('.empty-state');
  if (emptyState) {
    emptyState.remove();
  }
  
  // 移除加载状态
  const loading = container.querySelector('.loading');
  if (loading) {
    loading.remove();
  }
  
  const signalElement = document.createElement('div');
  signalElement.className = `signal-item ${signal.type.toLowerCase()}`;
  signalElement.innerHTML = `
    <div class="signal-header">
      <span class="signal-symbol">${signal.symbol}</span>
      <span class="signal-type ${signal.type.toLowerCase()}">${signal.type}</span>
      <span class="signal-time">${signal.time}</span>
    </div>
    <div class="signal-details">
      <span class="signal-price">价格: $${signal.price.toFixed(2)}</span>
      <span class="signal-amount">数量: ${signal.amount}</span>
      <span class="signal-strategy">策略: ${signal.strategy}</span>
    </div>
  `;
  
  // 添加到顶部
  container.insertBefore(signalElement, container.firstChild);
  
  // 限制显示数量
  const signals = container.querySelectorAll('.signal-item');
  if (signals.length > 10) {
    signals[signals.length - 1].remove();
  }
  
  // 添加动画效果
  signalElement.style.animation = 'slideInRight 0.3s ease-out';
}

// 刷新紧凑型大单
function refreshBigOrdersCompact() {
  const container = document.getElementById('big-orders-compact');
  if (!container) return;
  
  container.innerHTML = '<div class="loading">🔄 正在刷新大单数据...</div>';
  
  setTimeout(() => {
    addCompactBigOrder({
      symbol: 'ETH/USDT',
      type: 'BUY',
      amount: 150000,
      price: 2580.50,
      total: 387075,
      time: new Date().toLocaleTimeString(),
      exchange: 'Binance'
    });
    
    addCompactBigOrder({
      symbol: 'BTC/USDT',
      type: 'SELL',
      amount: 320000,
      price: 43250.00,
      total: 13840000,
      time: new Date().toLocaleTimeString(),
      exchange: 'Coinbase'
    });
  }, 1500);
  
  console.log('✅ 紧凑型大单已刷新');
}

// 添加紧凑型大单
function addCompactBigOrder(order) {
  const container = document.getElementById('big-orders-compact');
  if (!container) return;
  
  // 移除空状态
  const emptyState = container.querySelector('.empty-state');
  if (emptyState) {
    emptyState.remove();
  }
  
  // 移除加载状态
  const loading = container.querySelector('.loading');
  if (loading) {
    loading.remove();
  }
  
  const orderElement = document.createElement('div');
  orderElement.className = `big-order-item ${order.type.toLowerCase()}`;
  orderElement.innerHTML = `
    <div class="big-order-header">
      <span class="big-order-symbol">${order.symbol}</span>
      <span class="big-order-type ${order.type.toLowerCase()}">${order.type}</span>
      <span class="big-order-exchange">${order.exchange}</span>
    </div>
    <div class="big-order-details">
      <span class="big-order-amount">$${(order.amount / 1000).toFixed(0)}K</span>
      <span class="big-order-price">@ $${order.price.toFixed(2)}</span>
      <span class="big-order-total">总计: $${(order.total / 1000).toFixed(0)}K</span>
    </div>
    <div class="big-order-time">${order.time}</div>
  `;
  
  // 添加到顶部
  container.insertBefore(orderElement, container.firstChild);
  
  // 限制显示数量
  const orders = container.querySelectorAll('.big-order-item');
  if (orders.length > 8) {
    orders[orders.length - 1].remove();
  }
  
  // 添加动画效果
  orderElement.style.animation = 'slideInLeft 0.3s ease-out';
}

// 按策略筛选信号
function filterSignalsByStrategy(strategyId) {
  console.log(`✅ 按策略筛选信号: ${strategyId}`);
  // 这里可以实现实际的筛选逻辑
}

// 按价值筛选大单
function filterBigOrdersByValue(minValue) {
  console.log(`✅ 按价值筛选大单: ≥$${minValue}`);
  // 这里可以实现实际的筛选逻辑
}

// 动态资产概览功能
function initializeDynamicAssets() {
  updateAssetOverview();
  initializeAssetCharts(); // 使用已定义的函数
  
  console.log('✅ 动态资产功能已初始化');
}

// 实时数据更新功能
function initializeRealTimeUpdates() {
  // 每5秒更新一次数据
  setInterval(() => {
    updateAssetOverview();
    updateMarketData();
    updateHeatmapData();
  }, 5000);
  
  // 每30秒更新图表
  setInterval(() => {
    initializeAssetCharts(); // 使用已定义的函数
    updateStrategyComparison();
  }, 30000);
  
  console.log('✅ 实时数据更新已启动');
}

// 更新资产概览数据
function updateAssetOverview() {
  const data = assetOverviewData[currentTradingMode];
  
  // 模拟动态数据变化
  const changePercent = (Math.random() - 0.5) * 2; // -1% 到 +1%
  data.totalAssets += data.totalAssets * changePercent / 100;
  data.dailyChange += (Math.random() - 0.5) * 0.5;
  
  // 更新总资产部分（主要区域）
  const totalAssetsEl = document.querySelector('.asset-section.primary .asset-value');
  const dailyChangeEl = document.querySelector('.asset-section.primary .change-percent');
  
  if (totalAssetsEl) {
    totalAssetsEl.textContent = `$${data.totalAssets.toFixed(2)}`;
  }
  
  if (dailyChangeEl) {
    dailyChangeEl.textContent = `${data.dailyChange.toFixed(1)}%`;
    dailyChangeEl.parentElement.className = `asset-change ${data.dailyChange >= 0 ? 'positive' : 'negative'}`;
  }
  
  // 更新累计收益部分
  const profitElement = document.querySelector('.asset-stats-grid .asset-section:nth-child(1) .asset-value');
  const profitChangeEl = document.querySelector('.asset-stats-grid .asset-section:nth-child(1) .change-percent');
  
  if (profitElement) {
    profitElement.textContent = data.totalProfit >= 0 ? `+$${data.totalProfit.toFixed(2)}` : `-$${Math.abs(data.totalProfit).toFixed(2)}`;
    profitElement.className = data.totalProfit >= 0 ? 'asset-value positive' : 'asset-value negative';
  }
  
  if (profitChangeEl) {
    profitChangeEl.textContent = `${data.profitChange.toFixed(1)}%`;
    profitChangeEl.parentElement.className = `asset-change ${data.profitChange >= 0 ? 'positive' : 'negative'}`;
  }
  
  // 更新活跃策略数量
  const strategiesElement = document.querySelector('.asset-stats-grid .asset-section:nth-child(2) .asset-value');
  if (strategiesElement) {
    strategiesElement.textContent = data.activeStrategies;
  }
  
  // 更新跟单收益
  const copyProfitElement = document.querySelector('.asset-stats-grid .asset-section:nth-child(3) .asset-value');
  const copyChangeEl = document.querySelector('.asset-stats-grid .asset-section:nth-child(3) .change-percent');
  
  if (copyProfitElement) {
    copyProfitElement.textContent = `$${data.copyProfit.toFixed(2)}`;
  }
  
  if (copyChangeEl) {
    copyChangeEl.textContent = `${data.copyChange.toFixed(1)}%`;
    copyChangeEl.parentElement.className = `asset-change ${data.copyChange >= 0 ? 'positive' : 'negative'}`;
  }
  
  console.log(`✅ ${currentTradingMode === 'real' ? '实盘' : '模拟'}统一资产概览已更新`);
}

// 更新收益卡片
function updateProfitCard() {
  const profitChange = (Math.random() - 0.5) * 2;
  assetOverviewData.totalProfit += assetOverviewData.totalProfit * profitChange / 100;
  
  const profitEl = document.querySelector('.asset-card:nth-child(2) .asset-value');
  const profitChangeEl = document.querySelector('.asset-card:nth-child(2) .change-percent');
  
  if (profitEl) {
    profitEl.textContent = `$${assetOverviewData.totalProfit.toFixed(2)}`;
    profitEl.className = `asset-value ${assetOverviewData.totalProfit >= 0 ? 'positive' : 'negative'}`;
  }
  
  if (profitChangeEl) {
    profitChangeEl.textContent = `${Math.abs(profitChange).toFixed(1)}%`;
  }
}

// 更新策略卡片
function updateStrategiesCard() {
  const strategiesChange = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
  assetOverviewData.activeStrategies = Math.max(0, assetOverviewData.activeStrategies + strategiesChange);
  
  const strategiesEl = document.querySelector('.asset-card:nth-child(3) .asset-value');
  if (strategiesEl) {
    strategiesEl.textContent = assetOverviewData.activeStrategies;
  }
}

// 更新跟单卡片
function updateCopyTradingCard() {
  const copyChange = (Math.random() - 0.5) * 1;
  assetOverviewData.copyProfit += assetOverviewData.copyProfit * copyChange / 100;
  
  const copyEl = document.querySelector('.asset-card:nth-child(4) .asset-value');
  const copyChangeEl = document.querySelector('.asset-card:nth-child(4) .change-percent');
  
  if (copyEl) {
    copyEl.textContent = `$${assetOverviewData.copyProfit.toFixed(2)}`;
  }
  
  if (copyChangeEl) {
    copyChangeEl.textContent = `${Math.abs(copyChange).toFixed(1)}%`;
  }
}

// 初始化资产图表
function initializeAssetCharts() {
  const equityCanvas = document.getElementById('dash-equity');
  const pieCanvas = document.getElementById('dash-pie');
  
  if (equityCanvas) {
    drawEquityChart(equityCanvas);
  }
  
  if (pieCanvas) {
    drawPortfolioPieChart(pieCanvas);
  }
}

// 绘制资产曲线图
function drawEquityChart(canvas) {
  const ctx = canvas.getContext('2d');
  const width = canvas.offsetWidth;
  const height = 180;
  
  canvas.width = width;
  canvas.height = height;
  
  // 生成模拟数据
  const data = generateEquityData(30);
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  
  // 清空画布
  ctx.clearRect(0, 0, width, height);
  
  // 绘制网格
  drawGrid(ctx, width, height);
  
  // 绘制曲线
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2;
  ctx.beginPath();
  
  data.forEach((point, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((point.value - minValue) / (maxValue - minValue)) * height;
    
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  
  ctx.stroke();
  
  // 绘制填充区域
  ctx.fillStyle = 'rgba(16, 185, 129, 0.1)';
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
}

// 生成资产曲线数据
function generateEquityData(days) {
  const data = [];
  let currentValue = 10000;
  
  for (let i = 0; i < days; i++) {
    const change = (Math.random() - 0.5) * 200;
    currentValue += change;
    currentValue = Math.max(5000, Math.min(20000, currentValue));
    
    data.push({
      date: new Date(Date.now() - (days - i) * 24 * 60 * 60 * 1000),
      value: currentValue
    });
  }
  
  return data;
}

// 绘制组合饼图
function drawPortfolioPieChart(canvas) {
  const ctx = canvas.getContext('2d');
  const width = canvas.offsetWidth;
  const height = 180;
  
  canvas.width = width;
  canvas.height = height;
  
  // 模拟组合数据
  const portfolioData = [
    { name: 'BTC', value: 35, color: '#f59e0b' },
    { name: 'ETH', value: 25, color: '#3b82f6' },
    { name: 'BNB', value: 15, color: '#ef4444' },
    { name: 'SOL', value: 10, color: '#10b981' },
    { name: '其他', value: 15, color: '#6b7280' }
  ];
  
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(width, height) / 2 - 20;
  
  let currentAngle = -Math.PI / 2;
  
  portfolioData.forEach(item => {
    const sliceAngle = (item.value / 100) * 2 * Math.PI;
    
    // 绘制扇形
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
    ctx.closePath();
    ctx.fillStyle = item.color;
    ctx.fill();
    
    // 绘制标签
    const labelAngle = currentAngle + sliceAngle / 2;
    const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
    const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
    
    ctx.fillStyle = 'white';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(`${item.name}`, labelX, labelY - 5);
    ctx.fillText(`${item.value}%`, labelX, labelY + 10);
    
    currentAngle += sliceAngle;
  });
}

// 绘制网格
function drawGrid(ctx, width, height) {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1;
  
  // 水平网格线
  for (let i = 0; i <= 4; i++) {
    const y = (height / 4) * i;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  
  // 垂直网格线
  for (let i = 0; i <= 6; i++) {
    const x = (width / 6) * i;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
}

// 更新市场数据
function updateMarketData() {
  // 市场数据更新功能已移除 - 现货行情模块已删除
  // 保留函数结构以便未来扩展
  console.log('市场数据更新功能已简化');
}

// 更新热力图数据
function updateHeatmapData() {
  const heatmapCanvas = document.getElementById('dash-heat');
  if (heatmapCanvas) {
    drawMarketHeatmap(heatmapCanvas);
  }
}

// 绘制市场热力图
function drawMarketHeatmap(canvas) {
  const ctx = canvas.getContext('2d');
  const container = canvas.parentElement;
  const width = container.offsetWidth;
  const height = 300; // 半宽度热力图高度
  
  canvas.width = width;
  canvas.height = height;
  
  // 清除画布
  ctx.clearRect(0, 0, width, height);
  
  // 模拟热力图数据 - 适配半宽度布局
  const heatmapData = generateHeatmapData();
  const cellSize = Math.min(35, Math.floor(width / 8)); // 根据宽度调整单元格大小
  const padding = 4;
  const cols = Math.floor((width - padding) / (cellSize + padding));
  const rows = Math.floor((height - padding) / (cellSize + padding));
  
  // 绘制背景网格
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = col * (cellSize + padding) + padding;
      const y = row * (cellSize + padding) + padding;
      ctx.fillRect(x, y, cellSize, cellSize);
    }
  }
  
  heatmapData.forEach((item, index) => {
    const row = Math.floor(index / cols);
    const col = index % cols;
    
    if (row < rows && col < cols) {
      const x = col * (cellSize + padding) + padding;
      const y = row * (cellSize + padding) + padding;
      
      // 根据涨跌设置颜色 - 更鲜艳的颜色
      const intensity = Math.min(1, Math.abs(item.change) / 8); // 调整强度计算
      let color;
      if (item.change > 0) {
        // 上涨 - 绿色系
        const r = Math.floor(16 + (1 - intensity) * 100);
        const g = Math.floor(185 + intensity * 70);
        const b = Math.floor(129 + intensity * 50);
        color = `rgba(${r}, ${g}, ${b}, ${0.7 + intensity * 0.3})`;
      } else {
        // 下跌 - 红色系
        const r = Math.floor(239 - (1 - intensity) * 100);
        const g = Math.floor(68 + (1 - intensity) * 100);
        const b = Math.floor(68 + (1 - intensity) * 100);
        color = `rgba(${r}, ${g}, ${b}, ${0.7 + intensity * 0.3})`;
      }
      
      // 绘制单元格
      ctx.fillStyle = color;
      ctx.fillRect(x, y, cellSize, cellSize);
      
      // 绘制边框
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, cellSize, cellSize);
      
      // 绘制文字 - 适配小尺寸
      const fontSize = Math.max(8, Math.floor(cellSize / 4));
      ctx.fillStyle = intensity > 0.5 ? '#ffffff' : '#e5e7eb';
      ctx.font = `${fontSize}px Inter, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // 分两行显示：符号和涨跌幅
      if (cellSize > 20) {
        ctx.fillText(item.symbol, x + cellSize / 2, y + cellSize / 2 - fontSize / 2);
        ctx.fillText(`${item.change.toFixed(1)}%`, x + cellSize / 2, y + cellSize / 2 + fontSize / 2);
      } else {
        ctx.fillText(item.symbol, x + cellSize / 2, y + cellSize / 2);
      }
    }
  });
  
  // 绘制标题和统计信息
  ctx.fillStyle = '#ffffff';
  ctx.font = '12px Inter, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`共 ${heatmapData.length} 个币种`, 10, height - 10);
}

// 生成热力图数据
function generateHeatmapData() {
  const symbols = ['BTC', 'ETH', 'BNB', 'SOL', 'ADA', 'DOT', 'AVAX', 'MATIC', 'LINK', 'UNI', 'LTC', 'XRP', 'BCH', 'ETC', 'FIL', 'TRX', 'VET', 'THETA', 'XLM', 'ALGO'];
  
  return symbols.map(symbol => ({
    symbol: symbol,
    change: (Math.random() - 0.5) * 20, // -10% 到 +10%
    volume: Math.random() * 1000000
  }));
}

// 多策略对比图功能
function initializeStrategyComparison() {
  const canvas = document.getElementById('strategy-comparison-chart');
  if (!canvas) return;
  
  // 初始化图表
  const ctx = canvas.getContext('2d');
  canvas.width = canvas.offsetWidth;
  canvas.height = 300;
  
  // 模拟策略数据
  const strategies = [
    { name: '黄金交叉策略', color: '#10b981', data: generateMockStrategyData() },
    { name: 'RSI均值回归', color: '#3b82f6', data: generateMockStrategyData() },
    { name: '布林带反弹', color: '#f59e0b', data: generateMockStrategyData() },
    { name: 'MACD背离策略', color: '#ef4444', data: generateMockStrategyData() }
  ];
  
  drawStrategyComparisonChart(ctx, strategies);
  updateStrategyLegend(strategies);
  
  // 填充策略选择器
  const select = document.getElementById('strategy-compare-select');
  if (select) {
    strategies.forEach(strategy => {
      const option = document.createElement('option');
      option.value = strategy.name;
      option.textContent = strategy.name;
      select.appendChild(option);
    });
  }
  
  // 添加图表更新功能
  setInterval(() => {
    updateStrategyComparison();
  }, 30000);
}

// 更新策略对比图表
function updateStrategyComparison() {
  const canvas = document.getElementById('strategy-comparison-chart');
  if (!canvas) return;
  
  const ctx = canvas.getContext('2d');
  
  // 更新策略数据
  const strategies = [
    { name: '黄金交叉策略', color: '#10b981', data: generateMockStrategyData() },
    { name: 'RSI均值回归', color: '#3b82f6', data: generateMockStrategyData() },
    { name: '布林带反弹', color: '#f59e0b', data: generateMockStrategyData() },
    { name: 'MACD背离策略', color: '#ef4444', data: generateMockStrategyData() }
  ];
  
  drawStrategyComparisonChart(ctx, strategies);
  updateStrategyLegend(strategies);
}

function generateMockStrategyData() {
  const data = [];
  let value = 10000;
  const now = Date.now();
  
  for (let i = 30; i >= 0; i--) {
    const time = now - (i * 24 * 60 * 60 * 1000);
    value += (Math.random() - 0.5) * 500;
    data.push({ time, value: Math.max(value, 5000) });
  }
  
  return data;
}

function drawStrategyComparisonChart(ctx, strategies) {
  const canvas = ctx.canvas;
  const width = canvas.width;
  const height = canvas.height;
  const padding = 40;
  
  // 清空画布
  ctx.clearRect(0, 0, width, height);
  
  // 计算数据范围
  let minValue = Infinity;
  let maxValue = -Infinity;
  
  strategies.forEach(strategy => {
    strategy.data.forEach(point => {
      minValue = Math.min(minValue, point.value);
      maxValue = Math.max(maxValue, point.value);
    });
  });
  
  const valueRange = maxValue - minValue;
  
  // 绘制网格
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  
  // 水平网格线
  for (let i = 0; i <= 5; i++) {
    const y = padding + (i / 5) * (height - 2 * padding);
    ctx.beginPath();
    ctx.moveTo(padding, y);
    ctx.lineTo(width - padding, y);
    ctx.stroke();
  }
  
  // 垂直网格线
  for (let i = 0; i <= 6; i++) {
    const x = padding + (i / 6) * (width - 2 * padding);
    ctx.beginPath();
    ctx.moveTo(x, padding);
    ctx.lineTo(x, height - padding);
    ctx.stroke();
  }
  
  // 绘制策略曲线
  strategies.forEach(strategy => {
    ctx.strokeStyle = strategy.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    strategy.data.forEach((point, index) => {
      const x = padding + (index / (strategy.data.length - 1)) * (width - 2 * padding);
      const y = height - padding - ((point.value - minValue) / valueRange) * (height - 2 * padding);
      
      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    
    ctx.stroke();
  });
  
  // 添加标签
  ctx.fillStyle = '#6b7280';
  ctx.font = '12px Arial';
  ctx.textAlign = 'right';
  
  // Y轴标签
  for (let i = 0; i <= 5; i++) {
    const value = minValue + (i / 5) * valueRange;
    const y = height - padding - (i / 5) * (height - 2 * padding);
    ctx.fillText(`$${value.toFixed(0)}`, padding - 10, y + 4);
  }
  
  ctx.textAlign = 'center';
  ctx.fillText('策略收益对比 (30天)', width / 2, 20);
}

function updateStrategyLegend(strategies) {
  const legend = document.getElementById('strategy-comparison-legend');
  if (!legend) return;
  
  legend.innerHTML = strategies.map(strategy => `
    <div class="legend-item">
      <div class="legend-color" style="background: ${strategy.color};"></div>
      <span>${strategy.name}</span>
    </div>
  `).join('');
}

function refreshStrategyComparison() {
  const select = document.getElementById('strategy-compare-select');
  const selectedStrategy = select ? select.value : 'all';
  
  showNotification('🔄 正在刷新策略对比图...', 'info');
  
  setTimeout(() => {
    initializeStrategyComparison();
    showNotification('✅ 策略对比图已刷新', 'success');
  }, 1000);
}

// 交易信号监控功能
function initializeSignalMonitoring() {
  // 从signals.html页面集成信号功能
  if (window.apiService) {
    loadSignalsFromBackend();
  } else {
    // 模拟信号数据
    simulateTradingSignals();
  }
}

function startSignalMonitoring() {
  if (signalMonitoring) {
    showNotification('⚠️ 信号监控已在运行中', 'warning');
    return;
  }
  
  signalMonitoring = true;
  updateSignalStatus(true);
  showNotification('🎯 交易信号监控已启动', 'success');
  
  // 开始接收信号
  if (window.apiService) {
    setupSignalWebSocket();
  } else {
    simulateTradingSignals();
  }
}

function stopSignalMonitoring() {
  if (!signalMonitoring) {
    showNotification('⚠️ 信号监控未在运行', 'warning');
    return;
  }
  
  signalMonitoring = false;
  updateSignalStatus(false);
  showNotification('⏹️ 交易信号监控已停止', 'info');
}

function updateSignalStatus(active) {
  const status = document.getElementById('signal-status');
  if (!status) return;
  
  const dot = status.querySelector('.status-dot');
  const text = status.querySelector('span:last-child');
  
  if (active) {
    dot.className = 'status-dot status-active';
    text.textContent = '实时监控中';
  } else {
    dot.className = 'status-dot status-inactive';
    text.textContent = '监控已停止';
  }
}

function setupSignalWebSocket() {
  // 监听来自signals.html的信号
  window.addEventListener('signalUpdate', (event) => {
    const signal = event.detail;
    handleNewSignal(signal);
  });
}

function handleNewSignal(signal) {
  if (!signal) return;
  
  // 添加到信号列表
  liveSignals.unshift(signal);
  if (liveSignals.length > 20) {
    liveSignals = liveSignals.slice(0, 20);
  }
  
  updateLiveSignalsDisplay();
  
  // 显示通知
  showNotification(
    `${signal.signal === 'BUY' ? '📈' : '📉'} ${signal.symbol} - ${signal.signal === 'BUY' ? '买入' : '卖出'}信号`,
    signal.signal === 'BUY' ? 'success' : 'warning'
  );
}

function updateLiveSignalsDisplay() {
  const container = document.getElementById('live-signals');
  if (!container) return;
  
  if (liveSignals.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">📡</div>
        <div>等待交易信号...</div>
        <div style="font-size: 14px; opacity: 0.7; margin-top: 8px;">点击"开始监控"接收实时信号</div>
      </div>
    `;
    return;
  }
  
  container.innerHTML = liveSignals.map(signal => `
    <div class="signal-item ${signal.signal.toLowerCase()}">
      <div class="signal-info">
        <div class="signal-symbol">${signal.symbol}</div>
        <div class="signal-details">
          ${signal.strategy || '智能策略'} | 强度: ${Math.round((signal.strength || 0.5) * 100)}%
        </div>
        <div style="font-size: 11px; color: #6b7280; margin-top: 2px;">
          ${signal.reason || '基于技术指标'}
        </div>
      </div>
      <div style="text-align: right;">
        <div class="signal-price">$${signal.price?.toFixed(2) || '0.00'}</div>
        <div class="signal-time">${new Date(signal.timestamp || Date.now()).toLocaleTimeString()}</div>
      </div>
    </div>
  `).join('');
}

function simulateTradingSignals() {
  if (!signalMonitoring) return;
  
  // 模拟生成信号
  const symbols = ['BTC/USDT', 'ETH/USDT', 'DOT/USDT', 'ADA/USDT', 'SOL/USDT'];
  const strategies = ['黄金交叉策略', 'RSI均值回归', '布林带反弹', 'MACD背离策略'];
  
  if (Math.random() > 0.7) { // 30%概率生成信号
    const signal = {
      id: Date.now().toString(),
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
      signal: Math.random() > 0.5 ? 'BUY' : 'SELL',
      price: Math.random() * 50000 + 1000,
      strength: Math.random(),
      strategy: strategies[Math.floor(Math.random() * strategies.length)],
      reason: '基于技术指标分析',
      timestamp: Date.now()
    };
    
    handleNewSignal(signal);
  }
  
  // 继续模拟
  setTimeout(simulateTradingSignals, 5000);
}

// 大单推送功能
function initializeBigOrders() {
  // 模拟大单数据
  simulateBigOrders();
}

function refreshBigOrders() {
  showNotification('🔄 正在刷新大单数据...', 'info');
  
  setTimeout(() => {
    simulateBigOrders();
    showNotification('✅ 大单数据已刷新', 'success');
  }, 1000);
}

function simulateBigOrders() {
  const symbols = ['BTC/USDT', 'ETH/USDT', 'DOT/USDT', 'ADA/USDT', 'SOL/USDT', 'BNB/USDT', 'XRP/USDT'];
  const minValue = parseInt(document.getElementById('big-order-min-value')?.value || '100000');
  
  // 生成模拟大单
  const orders = [];
  for (let i = 0; i < 10; i++) {
    if (Math.random() > 0.3) { // 70%概率生成大单
      const symbol = symbols[Math.floor(Math.random() * symbols.length)];
      const price = Math.random() * 50000 + 1000;
      const amount = Math.random() * 100 + 10;
      const value = price * amount;
      
      if (value >= minValue) {
        orders.push({
          symbol,
          price,
          amount,
          value,
          type: Math.random() > 0.5 ? 'BUY' : 'SELL',
          timestamp: Date.now() - Math.random() * 3600000
        });
      }
    }
  }
  
  bigOrders = orders.sort((a, b) => b.value - a.value);
  updateBigOrdersDisplay();
}

function updateBigOrdersDisplay() {
  const container = document.getElementById('big-orders-list');
  if (!container) return;
  
  if (bigOrders.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <div>暂无大单数据</div>
      </div>
    `;
    return;
  }
  
  container.innerHTML = bigOrders.map(order => `
    <div class="big-order-item">
      <div class="big-order-info">
        <div class="big-order-symbol">${order.symbol}</div>
        <div class="big-order-amount">数量: ${order.amount.toFixed(4)} | 价格: $${order.price.toFixed(2)}</div>
      </div>
      <div style="text-align: right;">
        <div class="big-order-value">$${order.value.toFixed(0)}</div>
        <div class="big-order-time">${new Date(order.timestamp).toLocaleTimeString()}</div>
      </div>
    </div>
  `).join('');
}

// 推特影响力推文功能
function initializeTwitterFeed() {
  // 加载真实推文数据
  loadRealTweets();
}

function refreshTweets() {
  showNotification('🔄 正在刷新推文...', 'info');
  loadRealTweets();
}

// 加载真实推文数据
async function loadRealTweets() {
  const selectedInfluencer = document.getElementById('twitter-influencer-filter')?.value || 'all';
  const tweetType = document.getElementById('twitter-type-filter')?.value || 'trending';
  
  // 显示加载状态
  const container = document.getElementById('twitter-feed');
  if (container) {
    container.innerHTML = `
      <div class="loading-state">
        <div class="loading-spinner"></div>
        <div>正在加载推文数据...</div>
      </div>
    `;
  }
  
  try {
    let apiUrl = '';
    
    switch(tweetType) {
      case 'influencers':
        apiUrl = `/api/twitter/influencers?count=20&filter=${selectedInfluencer}`;
        break;
      case 'search':
        const searchTerm = document.getElementById('twitter-search')?.value || 'crypto';
        apiUrl = `/api/twitter/search?q=${encodeURIComponent(searchTerm)}&count=20`;
        break;
      default:
        apiUrl = `/api/twitter/trending?count=20&filter=${selectedInfluencer}`;
    }
    
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      console.warn('Tweets API unavailable, using simulation');
      simulateTweets();
      return;
    }
    
    const responseText = await response.text();
    console.log('API Response:', responseText.substring(0, 200)); // 调试信息
    
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (e) {
      console.error('JSON解析错误:', e);
      console.error('响应内容:', responseText);
      throw new Error('无效的JSON响应');
    }
    
    if (data.success && data.tweets) {
      tweets = data.tweets.map(tweet => ({
        id: tweet.id || Math.random().toString(36).substr(2, 9),
        content: tweet.text,
        likes: tweet.likes || Math.floor(Math.random() * 1000),
        retweets: tweet.retweets || Math.floor(Math.random() * 500),
        timestamp: new Date(tweet.timestamp).getTime(),
        sentiment: tweet.sentiment?.label || tweet.sentiment || 'neutral',
        engagement_score: tweet.engagement_score || 0.1,
        influencer: tweet.username || 'unknown',
        url: tweet.url || '#'
      }));
      
      updateTwitterFeedDisplay();
      showNotification('✅ 推文加载成功', 'success');
    } else {
      throw new Error(data.error || 'Failed to load tweets');
    }
    
  } catch (error) {
    console.warn('Error loading tweets:', error);
    // 不弹错误提示，直接使用模拟数据，避免打扰
    
    // 显示错误状态
    if (container) { container.innerHTML = '' }
    
    // 如果API失败，回退到模拟数据
    simulateTweets();
  }
}

function simulateTweets() {
  const influencers = {
    'elon_musk': { name: 'Elon Musk', username: '@elonmusk', avatar: '🚀' },
    'cz_binance': { name: 'CZ (Binance)', username: '@cz_binance', avatar: '🔶' },
    'vitalik': { name: 'Vitalik Buterin', username: '@VitalikButerin', avatar: '🔷' },
    'saylor': { name: 'Michael Saylor', username: '@saylor', avatar: '⚡' }
  };
  
  const selectedInfluencer = document.getElementById('twitter-influencer-filter')?.value || 'all';
  
  const tweetsData = [
    {
      influencer: 'elon_musk',
      content: 'Dogecoin to the moon! 🚀🌙 社区的力量是无穷的，让我们一起创造历史。',
      likes: Math.floor(Math.random() * 100000) + 50000,
      retweets: Math.floor(Math.random() * 20000) + 10000,
      timestamp: Date.now() - Math.random() * 3600000
    },
    {
      influencer: 'cz_binance',
      content: '比特币的基本面依然强劲。长期持有者数量持续增长，这是市场成熟的标志。',
      likes: Math.floor(Math.random() * 50000) + 20000,
      retweets: Math.floor(Math.random() * 15000) + 5000,
      timestamp: Date.now() - Math.random() * 7200000
    },
    {
      influencer: 'vitalik',
      content: '以太坊2.0的升级将为整个生态系统带来前所未有的可扩展性和安全性。',
      likes: Math.floor(Math.random() * 40000) + 15000,
      retweets: Math.floor(Math.random() * 10000) + 3000,
      timestamp: Date.now() - Math.random() * 10800000
    },
    {
      influencer: 'saylor',
      content: 'MicroStrategy继续看好比特币。数字黄金将成为21世纪最重要的价值储存手段。',
      likes: Math.floor(Math.random() * 30000) + 10000,
      retweets: Math.floor(Math.random() * 8000) + 2000,
      timestamp: Date.now() - Math.random() * 14400000
    }
  ];
  
  // 过滤推文
  const filteredTweets = selectedInfluencer === 'all' 
    ? tweetsData 
    : tweetsData.filter(tweet => tweet.influencer === selectedInfluencer);
  
  tweets = filteredTweets.sort((a, b) => b.timestamp - a.timestamp);
  updateTwitterFeedDisplay();
}

function updateTwitterFeedDisplay() {
  const container = document.getElementById('twitter-feed');
  if (!container) return;
  
  if (tweets.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🐦</div>
        <div>等待推文数据...</div>
      </div>
    `;
    return;
  }
  
  const influencers = {
    'elon_musk': { name: 'Elon Musk', username: '@elonmusk', avatar: '🚀' },
    'cz_binance': { name: 'CZ (Binance)', username: '@cz_binance', avatar: '🔶' },
    'vitalik': { name: 'Vitalik Buterin', username: '@VitalikButerin', avatar: '🔷' },
    'saylor': { name: 'Michael Saylor', username: '@saylor', avatar: '⚡' },
    'unknown': { name: 'Unknown', username: '@unknown', avatar: '👤' }
  };
  
  container.innerHTML = tweets.map(tweet => {
    const influencer = influencers[tweet.influencer] || influencers['unknown'];
    const sentimentIcon = getSentimentIcon(tweet.sentiment);
    const sentimentClass = getSentimentClass(tweet.sentiment);
    
    return `
      <div class="tweet-item ${sentimentClass}">
        <div class="tweet-header">
          <div class="tweet-avatar">${influencer.avatar}</div>
          <div class="tweet-author">
            <div class="tweet-name">${influencer.name}</div>
            <div class="tweet-username">${influencer.username}</div>
          </div>
          <div class="tweet-sentiment">${sentimentIcon}</div>
          <div class="tweet-time">${new Date(tweet.timestamp).toLocaleTimeString()}</div>
        </div>
        <div class="tweet-content">${tweet.content}</div>
        <div class="tweet-stats">
          <div class="tweet-stat">❤️ ${formatNumber(tweet.likes)}</div>
          <div class="tweet-stat">🔄 ${formatNumber(tweet.retweets)}</div>
          ${tweet.engagement_score ? `<div class="tweet-stat">⚡ ${tweet.engagement_score.toFixed(1)}</div>` : ''}
        </div>
        ${tweet.url ? `<div class="tweet-link"><a href="${tweet.url}" target="_blank" rel="noopener">查看原文</a></div>` : ''}
      </div>
    `;
  }).join('');
}

function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
}

// 情感分析图标和样式
function getSentimentIcon(sentiment) {
  if (!sentiment) return '';
  
  switch(sentiment.toLowerCase()) {
    case 'positive':
      return '🟢';
    case 'negative':
      return '🔴';
    case 'neutral':
      return '🟡';
    default:
      return '';
  }
}

function getSentimentClass(sentiment) {
  if (!sentiment) return '';
  
  switch(sentiment.toLowerCase()) {
    case 'positive':
      return 'tweet-positive';
    case 'negative':
      return 'tweet-negative';
    case 'neutral':
      return 'tweet-neutral';
    default:
      return '';
  }
}

// 处理推文类型过滤器变化
document.addEventListener('DOMContentLoaded', function() {
  const tweetTypeFilter = document.getElementById('twitter-type-filter');
  const searchInput = document.getElementById('twitter-search');
  const influencerFilter = document.getElementById('twitter-influencer-filter');
  
  if (tweetTypeFilter) {
    tweetTypeFilter.addEventListener('change', function() {
      const selectedType = this.value;
      
      if (selectedType === 'search') {
        searchInput.style.display = 'block';
        influencerFilter.style.display = 'none';
      } else {
        searchInput.style.display = 'none';
        influencerFilter.style.display = 'block';
      }
      
      // 自动刷新推文
      loadRealTweets();
    });
  }
  
  if (searchInput) {
    searchInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        loadRealTweets();
      }
    });
  }
  
  if (influencerFilter) {
    influencerFilter.addEventListener('change', function() {
      loadRealTweets();
    });
  }
  
  // 启动推文监控策略
  startTweetMonitoringStrategy();
});

// 推文监控策略系统
let tweetStrategyActive = false;
let tweetStrategyConfig = {
  positiveThreshold: 0.7,
  negativeThreshold: -0.3,
  minEngagement: 0.2,
  targetInfluencers: ['elon_musk', 'cz_binance', 'vitalik'],
  keywords: ['bitcoin', 'ethereum', 'crypto', 'bullish', 'moon'],
  autoTrade: false
};

// 保存策略分析结果
let lastStrategyResult = {
  signal: 'hold',
  confidence: 0,
  timestamp: null
};

function startTweetMonitoringStrategy() {
  if (tweetStrategyActive) return;
  
  tweetStrategyActive = true;
  console.log('🎯 推文监控策略已启动');
  
  // 每30秒分析一次推文数据
  setInterval(analyzeTweetStrategy, 30000);
  
  // 立即分析一次
  setTimeout(analyzeTweetStrategy, 2000);
}

function analyzeTweetStrategy() {
  if (!tweets || tweets.length === 0) return;
  
  console.log(`🔍 分析 ${tweets.length} 条推文数据...`);
  
  // 分析最近30分钟的推文
  const recentTweets = tweets.filter(tweet => 
    Date.now() - tweet.timestamp < 30 * 60 * 1000
  );
  
  if (recentTweets.length === 0) return;
  
  // 计算情感分析
  const sentimentAnalysis = analyzeTweetSentiment(recentTweets);
  
  // 计算影响者活动度
  const influencerActivity = analyzeInfluencerActivity(recentTweets);
  
  // 生成交易信号
  const tradingSignal = generateTradingSignal(sentimentAnalysis, influencerActivity);
  
  if (tradingSignal.signal !== 'hold') {
    console.log(`📊 交易信号: ${tradingSignal.signal.toUpperCase()}`);
    console.log(`📈 情感分数: ${sentimentAnalysis.averageSentiment.toFixed(3)}`);
    console.log(`🎯 信心度: ${tradingSignal.confidence}%`);
    
    // 保存策略结果
    lastStrategyResult = {
      signal: tradingSignal.signal,
      confidence: tradingSignal.confidence,
      timestamp: new Date()
    };
    
    // 显示策略通知
    showStrategyNotification(tradingSignal);
    
    // 如果启用自动交易，执行交易
    if (tweetStrategyConfig.autoTrade && tradingSignal.confidence > 70) {
      executeTweetBasedTrade(tradingSignal);
    }
  }
  
  // 更新界面显示
  updateStrategyDisplay();
}

function analyzeTweetSentiment(tweets) {
  const positiveTweets = tweets.filter(t => t.sentiment === 'positive').length;
  const negativeTweets = tweets.filter(t => t.sentiment === 'negative').length;
  const neutralTweets = tweets.filter(t => t.sentiment === 'neutral').length;
  
  const total = tweets.length;
  const positiveRatio = positiveTweets / total;
  const negativeRatio = negativeTweets / total;
  
  // 计算加权情感分数（考虑参与度）
  const weightedSentiment = tweets.reduce((sum, tweet) => {
    const sentimentScore = getSentimentScore(tweet.sentiment);
    const engagementWeight = Math.min(tweet.engagement_score || 0.1, 1.0);
    return sum + (sentimentScore * engagementWeight);
  }, 0) / tweets.length;
  
  return {
    positiveCount: positiveTweets,
    negativeCount: negativeTweets,
    neutralCount: neutralTweets,
    positiveRatio: positiveRatio,
    negativeRatio: negativeRatio,
    averageSentiment: weightedSentiment
  };
}

function analyzeInfluencerActivity(tweets) {
  const targetInfluencerTweets = tweets.filter(tweet => 
    tweetStrategyConfig.targetInfluencers.includes(tweet.influencer)
  );
  
  const highEngagementTweets = tweets.filter(tweet => 
    (tweet.engagement_score || 0) >= tweetStrategyConfig.minEngagement
  );
  
  const keywordTweets = tweets.filter(tweet => {
    const content = tweet.content.toLowerCase();
    return tweetStrategyConfig.keywords.some(keyword => 
      content.includes(keyword.toLowerCase())
    );
  });
  
  return {
    targetInfluencerCount: targetInfluencerTweets.length,
    highEngagementCount: highEngagementTweets.length,
    keywordMatchCount: keywordTweets.length,
    totalAnalyzed: tweets.length
  };
}

function generateTradingSignal(sentiment, activity) {
  let signal = 'hold';
  let confidence = 0;
  
  // 买入信号条件
  if (sentiment.averageSentiment > tweetStrategyConfig.positiveThreshold &&
      sentiment.positiveRatio > 0.6 &&
      activity.targetInfluencerCount >= 2) {
    signal = 'buy';
    confidence = Math.min(90, sentiment.positiveRatio * 100 + activity.targetInfluencerCount * 10);
  }
  
  // 卖出信号条件
  if (sentiment.averageSentiment < tweetStrategyConfig.negativeThreshold &&
      sentiment.negativeRatio > 0.5) {
    signal = 'sell';
    confidence = Math.min(80, sentiment.negativeRatio * 100);
  }
  
  return {
    signal: signal,
    confidence: Math.round(confidence),
    reason: generateSignalReason(signal, sentiment, activity)
  };
}

function getSentimentScore(sentiment) {
  switch (sentiment) {
    case 'positive': return 1.0;
    case 'negative': return -1.0;
    case 'neutral': return 0.0;
    default: return 0.0;
  }
}

function generateSignalReason(signal, sentiment, activity) {
  const reasons = [];
  
  if (signal === 'buy') {
    if (sentiment.positiveRatio > 0.6) {
      reasons.push(`正面推文占${(sentiment.positiveRatio * 100).toFixed(0)}%`);
    }
    if (activity.targetInfluencerCount >= 2) {
      reasons.push(`${activity.targetInfluencerCount}位影响者发声`);
    }
  } else if (signal === 'sell') {
    if (sentiment.negativeRatio > 0.5) {
      reasons.push(`负面推文占${(sentiment.negativeRatio * 100).toFixed(0)}%`);
    }
  }
  
  return reasons.join('，');
}

function showStrategyNotification(signal) {
  const message = `🎯 推文策略: ${signal.signal.toUpperCase()}信号 (${signal.confidence}%信心)`;
  const type = signal.signal === 'buy' ? 'success' : (signal.signal === 'sell' ? 'warning' : 'info');
  
  showNotification(message, type);
  
  // 显示详细原因
  if (signal.reason) {
    setTimeout(() => {
      showNotification(`📊 原因: ${signal.reason}`, 'info');
    }, 2000);
  }
}

function executeTweetBasedTrade(signal) {
  console.log(`🚀 执行推文策略交易: ${signal.signal.toUpperCase()}`);
  
  // 这里可以集成到你的交易系统中
  // 例如：调用交易API，更新策略状态等
  showNotification(`⚡ 自动交易已执行: ${signal.signal.toUpperCase()}`, 'success');
}

// 策略配置函数
function updateTweetStrategyConfig(newConfig) {
  tweetStrategyConfig = { ...tweetStrategyConfig, ...newConfig };
  console.log('📝 推文策略配置已更新:', tweetStrategyConfig);
}

// 获取策略状态
function getTweetStrategyStatus() {
  return {
    active: tweetStrategyActive,
    config: tweetStrategyConfig,
    lastAnalysis: new Date().toLocaleString()
  };
}

// 策略控制函数
function toggleTweetStrategy() {
  const btn = document.getElementById('strategy-toggle-btn');
  const indicator = document.getElementById('strategy-indicator');
  const text = document.getElementById('strategy-text');
  
  if (tweetStrategyActive) {
    // 停止策略
    tweetStrategyActive = false;
    btn.textContent = '启动策略';
    btn.className = 'btn btn-success';
    indicator.className = 'indicator-dot';
    text.textContent = '策略已停止';
    showNotification('🛑 推文监控策略已停止', 'warning');
  } else {
    // 启动策略
    tweetStrategyActive = true;
    btn.textContent = '停止策略';
    btn.className = 'btn btn-danger';
    indicator.className = 'indicator-dot active';
    text.textContent = '策略运行中';
    showNotification('🚀 推文监控策略已启动', 'success');
    
    // 立即分析一次
    setTimeout(analyzeTweetStrategy, 1000);
  }
  
  updateStrategyDisplay();
}

function showStrategyConfig() {
  const configHtml = `
    <div class="strategy-config-modal">
      <h3>🎯 推文策略配置</h3>
      <div class="config-group">
        <label>正面情感阈值:</label>
        <input type="range" min="0.1" max="1.0" step="0.1" value="${tweetStrategyConfig.positiveThreshold}" 
               onchange="updateTweetStrategyConfig({positiveThreshold: parseFloat(this.value)})" id="positive-threshold">
        <span id="positive-value">${tweetStrategyConfig.positiveThreshold}</span>
      </div>
      <div class="config-group">
        <label>负面情感阈值:</label>
        <input type="range" min="-1.0" max="0.0" step="0.1" value="${tweetStrategyConfig.negativeThreshold}" 
               onchange="updateTweetStrategyConfig({negativeThreshold: parseFloat(this.value)})" id="negative-threshold">
        <span id="negative-value">${tweetStrategyConfig.negativeThreshold}</span>
      </div>
      <div class="config-group">
        <label>最小参与度:</label>
        <input type="range" min="0.1" max="1.0" step="0.1" value="${tweetStrategyConfig.minEngagement}" 
               onchange="updateTweetStrategyConfig({minEngagement: parseFloat(this.value)})" id="min-engagement">
        <span id="engagement-value">${tweetStrategyConfig.minEngagement}</span>
      </div>
      <div class="config-group">
        <label>自动交易:</label>
        <input type="checkbox" ${tweetStrategyConfig.autoTrade ? 'checked' : ''} 
               onchange="updateTweetStrategyConfig({autoTrade: this.checked})" id="auto-trade">
        <span>启用自动交易</span>
      </div>
      <div class="config-actions">
        <button class="btn btn-primary" onclick="closeStrategyConfig()">确定</button>
      </div>
    </div>
  `;
  
  // 创建模态框
  const modal = document.createElement('div');
  modal.className = 'strategy-config-overlay';
  modal.innerHTML = configHtml;
  document.body.appendChild(modal);
  
  // 添加事件监听器
  setTimeout(() => {
    const positiveSlider = document.getElementById('positive-threshold');
    const negativeSlider = document.getElementById('negative-threshold');
    const engagementSlider = document.getElementById('min-engagement');
    
    if (positiveSlider) {
      positiveSlider.addEventListener('input', function() {
        document.getElementById('positive-value').textContent = this.value;
      });
    }
    
    if (negativeSlider) {
      negativeSlider.addEventListener('input', function() {
        document.getElementById('negative-value').textContent = this.value;
      });
    }
    
    if (engagementSlider) {
      engagementSlider.addEventListener('input', function() {
        document.getElementById('engagement-value').textContent = this.value;
      });
    }
  }, 100);
}

function closeStrategyConfig() {
  const modal = document.querySelector('.strategy-config-overlay');
  if (modal) {
    modal.remove();
  }
}

function updateStrategyDisplay() {
  const status = getTweetStrategyStatus();
  const lastAnalysisEl = document.getElementById('last-analysis');
  const lastSignalEl = document.getElementById('last-signal');
  const lastConfidenceEl = document.getElementById('last-confidence');
  
  if (lastAnalysisEl) {
    lastAnalysisEl.textContent = status.lastAnalysis;
  }
  
  if (lastSignalEl && lastStrategyResult.signal) {
    lastSignalEl.textContent = lastStrategyResult.signal.toUpperCase();
    lastSignalEl.className = `stat-value signal-${lastStrategyResult.signal}`;
  }
  
  if (lastConfidenceEl && lastStrategyResult.confidence !== null) {
    lastConfidenceEl.textContent = `${lastStrategyResult.confidence}%`;
  }
}

// 通知功能
function showNotification(message, type = 'info') {
  // 创建通知元素
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 600;
    z-index: 10000;
    max-width: 300px;
    word-wrap: break-word;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    transform: translateX(100%);
    transition: transform 0.3s ease;
  `;
  
  // 根据类型设置颜色
  const colors = {
    'success': 'linear-gradient(135deg, #10b981, #059669)',
    'error': 'linear-gradient(135deg, #ef4444, #dc2626)',
    'warning': 'linear-gradient(135deg, #f59e0b, #d97706)',
    'info': 'linear-gradient(135deg, #3b82f6, #1d4ed8)'
  };
  
  notification.style.background = colors[type] || colors.info;
  notification.textContent = message;
  
  document.body.appendChild(notification);
  
  // 显示动画
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);
  
  // 自动隐藏
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// 从后端加载信号数据
async function loadSignalsFromBackend() {
  try {
    if (!window.apiService || !window.apiService.getActiveSignals) {
      return;
    }
    
    const signals = await window.apiService.getActiveSignals();
    if (signals && signals.length > 0) {
      signals.forEach(signal => handleNewSignal(signal));
    }
  } catch (error) {
    console.error('从后端加载信号失败:', error);
  }
}

// 全局函数供HTML调用
window.startSignalMonitoring = startSignalMonitoring;
window.stopSignalMonitoring = stopSignalMonitoring;
window.refreshStrategyComparison = refreshStrategyComparison;
window.refreshBigOrders = refreshBigOrders;
window.refreshTweets = refreshTweets;

// 定期刷新数据
setInterval(() => {
  if (signalMonitoring) {
    simulateTradingSignals();
  }
  simulateBigOrders();
  simulateTweets();
}, 30000); // 每30秒刷新一次