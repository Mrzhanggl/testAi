class StrategyBacktesting {
    constructor() {
        this.isRunning = false;
        this.progress = 0;
        this.startTime = null;
        this.charts = {};
        this.tradeData = [];
        this.equityData = [];
        this.monthlyReturns = [];
        this.currentConfig = {};
        
        this.initializeElements();
        this.bindEvents();
        this.loadConfiguration();
        this.initializeCharts();
        this.generateMockData();
    }

    initializeElements() {
        // Configuration elements
        this.startDateInput = document.getElementById('startDate');
        this.endDateInput = document.getElementById('endDate');
        this.initialCapitalInput = document.getElementById('initialCapital');
        this.tradingFeeInput = document.getElementById('tradingFee');
        this.slippageInput = document.getElementById('slippage');
        
        // Button elements
        this.startBacktestBtn = document.getElementById('startBacktest');
        this.stopBacktestBtn = document.getElementById('stopBacktest');
        this.resetBacktestBtn = document.getElementById('resetBacktest');
        
        // Progress elements
        this.backtestingProgress = document.getElementById('backtestingProgress');
        this.progressStatus = document.getElementById('progressStatus');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        this.processedData = document.getElementById('processedData');
        this.remainingTime = document.getElementById('remainingTime');
        this.currentPrice = document.getElementById('currentPrice');
        
        // Results elements
        this.resultsOverview = document.getElementById('resultsOverview');
        this.chartsSection = document.getElementById('chartsSection');
        this.tradeHistory = document.getElementById('tradeHistory');
        this.riskAnalysis = document.getElementById('riskAnalysis');
        
        // Filter elements
        this.tradeTypeFilter = document.getElementById('tradeTypeFilter');
        this.timeRangeFilter = document.getElementById('timeRangeFilter');
        this.tradeSearch = document.getElementById('tradeSearch');
        this.tradeTableBody = document.getElementById('tradeTableBody');
        
        // Action buttons
        this.optimizeStrategyBtn = document.getElementById('optimizeStrategy');
        this.compareStrategyBtn = document.getElementById('compareStrategy');
        this.saveReportBtn = document.getElementById('saveReport');
        this.exportTradesBtn = document.getElementById('exportTrades');
    }

    bindEvents() {
        this.startBacktestBtn.addEventListener('click', () => this.startBacktest());
        this.stopBacktestBtn.addEventListener('click', () => this.stopBacktest());
        this.resetBacktestBtn.addEventListener('click', () => this.resetBacktest());
        
        this.tradeTypeFilter.addEventListener('change', () => this.filterTrades());
        this.timeRangeFilter.addEventListener('change', () => this.filterTrades());
        this.tradeSearch.addEventListener('input', () => this.filterTrades());
        
        this.optimizeStrategyBtn.addEventListener('click', () => this.optimizeStrategy());
        this.compareStrategyBtn.addEventListener('click', () => this.compareStrategy());
        this.saveReportBtn.addEventListener('click', () => this.saveReport());
        this.exportTradesBtn.addEventListener('click', () => this.exportTrades());
        
        // Chart control buttons
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchChartView(e));
        });
    }

    loadConfiguration() {
        const savedConfig = sessionStorage.getItem('strategyConfig');
        if (savedConfig) {
            this.currentConfig = JSON.parse(savedConfig);
            console.log('Loaded strategy configuration:', this.currentConfig);
        }
        
        // Set default dates
        const today = new Date();
        const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
        
        this.startDateInput.value = oneYearAgo.toISOString().split('T')[0];
        this.endDateInput.value = today.toISOString().split('T')[0];
    }

    generateMockData() {
        // Generate mock historical price data
        const startDate = new Date(this.startDateInput.value);
        const endDate = new Date(this.endDateInput.value);
        const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
        
        let currentPrice = 45000; // Starting price
        this.historicalData = [];
        
        for (let i = 0; i < days; i++) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + i);
            
            // Generate realistic price movement
            const change = (Math.random() - 0.5) * 0.1; // ±5% daily change
            currentPrice *= (1 + change);
            
            // Add some trend
            if (i > days * 0.3 && i < days * 0.7) {
                currentPrice *= 1.001; // Bullish trend in middle period
            }
            
            this.historicalData.push({
                date: date.toISOString().split('T')[0],
                price: currentPrice,
                high: currentPrice * (1 + Math.random() * 0.02),
                low: currentPrice * (1 - Math.random() * 0.02),
                volume: Math.random() * 1000000 + 500000
            });
        }
        
        console.log(`Generated ${this.historicalData.length} days of historical data`);
    }

    async startBacktest() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.startTime = Date.now();
        this.progress = 0;
        
        // Update UI
        this.startBacktestBtn.disabled = true;
        this.stopBacktestBtn.disabled = false;
        this.backtestingProgress.style.display = 'block';
        
        // Get configuration
        const config = {
            startDate: this.startDateInput.value,
            endDate: this.endDateInput.value,
            initialCapital: parseFloat(this.initialCapitalInput.value),
            tradingFee: parseFloat(this.tradingFeeInput.value) / 100,
            slippage: parseFloat(this.slippageInput.value) / 100
        };
        
        console.log('Starting backtest with config:', config);
        
        // Simulate backtesting process
        await this.simulateBacktest(config);
    }

    async simulateBacktest(config) {
        const totalSteps = 100;
        const stepDelay = 100; // ms between steps
        
        // Initialize backtest state
        let capital = config.initialCapital;
        let position = 0;
        let trades = [];
        let equity = [capital];
        let dates = [this.historicalData[0].date];
        
        for (let step = 0; step < totalSteps; step++) {
            if (!this.isRunning) break;
            
            this.progress = step;
            const progressPercent = (step / totalSteps) * 100;
            
            // Update progress UI
            this.updateProgress(progressPercent, step, totalSteps);
            
            // Simulate trading logic
            const dataIndex = Math.floor((step / totalSteps) * this.historicalData.length);
            const currentData = this.historicalData[dataIndex];
            
            if (currentData) {
                // Simple trading strategy simulation
                const shouldBuy = Math.random() > 0.6 && position === 0;
                const shouldSell = Math.random() > 0.7 && position > 0;
                
                if (shouldBuy && capital > 0) {
                    const quantity = capital / currentData.price;
                    position = quantity;
                    capital = 0;
                    
                    trades.push({
                        id: trades.length + 1,
                        date: currentData.date,
                        type: 'buy',
                        price: currentData.price,
                        quantity: quantity,
                        capital: capital
                    });
                } else if (shouldSell && position > 0) {
                    const sellValue = position * currentData.price * (1 - config.tradingFee - config.slippage);
                    capital = sellValue;
                    
                    const buyTrade = trades.find(t => t.type === 'buy' && !t.closed);
                    if (buyTrade) {
                        buyTrade.closed = true;
                        buyTrade.sellDate = currentData.date;
                        buyTrade.sellPrice = currentData.price;
                        buyTrade.profit = sellValue - (buyTrade.price * buyTrade.quantity);
                        buyTrade.returnRate = (buyTrade.profit / (buyTrade.price * buyTrade.quantity)) * 100;
                    }
                    
                    position = 0;
                }
                
                // Calculate current equity
                const currentEquity = capital + (position * currentData.price);
                equity.push(currentEquity);
                dates.push(currentData.date);
            }
            
            await new Promise(resolve => setTimeout(resolve, stepDelay));
        }
        
        if (this.isRunning) {
            // Complete the backtest
            this.tradeData = trades;
            this.equityData = equity.map((eq, i) => ({ x: dates[i], y: eq }));
            
            // Calculate performance metrics
            const metrics = this.calculateMetrics(config, equity, trades);
            
            // Display results
            this.displayResults(metrics, trades);
            this.updateCharts();
            this.populateTradeTable(trades);
            
            this.isRunning = false;
            this.startBacktestBtn.disabled = false;
            this.stopBacktestBtn.disabled = true;
        }
    }

    updateProgress(percent, step, total) {
        this.progressFill.style.width = `${percent}%`;
        this.progressText.textContent = `${Math.round(percent)}%`;
        this.processedData.textContent = `${step}/${total}`;
        
        const elapsed = Date.now() - this.startTime;
        const remaining = (elapsed / percent) * (100 - percent);
        this.remainingTime.textContent = this.formatTime(remaining);
        
        // Update status
        const statuses = ['准备数据...', '加载历史数据...', '分析市场趋势...', '执行交易信号...', '计算收益...', '生成报告...'];
        const statusIndex = Math.floor((percent / 100) * statuses.length);
        this.progressStatus.textContent = statuses[statusIndex] || '完成...';
        
        // Update current price
        const dataIndex = Math.floor((percent / 100) * this.historicalData.length);
        if (this.historicalData[dataIndex]) {
            this.currentPrice.textContent = `$${this.historicalData[dataIndex].price.toFixed(2)}`;
        }
    }

    calculateMetrics(config, equity, trades) {
        const initialCapital = config.initialCapital;
        const finalEquity = equity[equity.length - 1];
        const totalReturn = finalEquity - initialCapital;
        const returnRate = (totalReturn / initialCapital) * 100;
        
        // Calculate max drawdown
        let maxDrawdown = 0;
        let peak = equity[0];
        
        for (let i = 1; i < equity.length; i++) {
            if (equity[i] > peak) {
                peak = equity[i];
            }
            const drawdown = ((peak - equity[i]) / peak) * 100;
            if (drawdown > maxDrawdown) {
                maxDrawdown = drawdown;
            }
        }
        
        // Calculate win rate and profit factor
        const closedTrades = trades.filter(t => t.closed);
        const winningTrades = closedTrades.filter(t => t.profit > 0);
        const losingTrades = closedTrades.filter(t => t.profit <= 0);
        
        const winRate = closedTrades.length > 0 ? (winningTrades.length / closedTrades.length) * 100 : 0;
        
        const totalProfit = winningTrades.reduce((sum, t) => sum + t.profit, 0);
        const totalLoss = Math.abs(losingTrades.reduce((sum, t) => sum + t.profit, 0));
        const profitFactor = totalLoss > 0 ? totalProfit / totalLoss : 0;
        
        // Calculate monthly returns
        this.calculateMonthlyReturns(trades);
        
        return {
            totalReturn: totalReturn,
            returnRate: returnRate,
            maxDrawdown: maxDrawdown,
            winRate: winRate,
            tradeCount: closedTrades.length,
            profitFactor: profitFactor,
            sharpeRatio: this.calculateSharpeRatio(equity),
            sortinoRatio: this.calculateSortinoRatio(equity),
            calmarRatio: this.calculateCalmarRatio(returnRate, maxDrawdown)
        };
    }

    calculateSharpeRatio(equity) {
        const returns = [];
        for (let i = 1; i < equity.length; i++) {
            returns.push((equity[i] - equity[i-1]) / equity[i-1]);
        }
        
        const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
        const variance = returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length;
        const stdDev = Math.sqrt(variance);
        
        return stdDev > 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0; // Annualized
    }

    calculateSortinoRatio(equity) {
        const returns = [];
        for (let i = 1; i < equity.length; i++) {
            returns.push((equity[i] - equity[i-1]) / equity[i-1]);
        }
        
        const avgReturn = returns.reduce((sum, r) => sum + r, 0) / returns.length;
        const downsideReturns = returns.filter(r => r < 0);
        const downsideVariance = downsideReturns.reduce((sum, r) => sum + Math.pow(r, 2), 0) / downsideReturns.length;
        const downsideDev = Math.sqrt(downsideVariance);
        
        return downsideDev > 0 ? (avgReturn / downsideDev) * Math.sqrt(252) : 0;
    }

    calculateCalmarRatio(returnRate, maxDrawdown) {
        return maxDrawdown > 0 ? (returnRate / maxDrawdown) : 0;
    }

    calculateMonthlyReturns(trades) {
        const monthlyData = {};
        
        trades.forEach(trade => {
            if (trade.closed) {
                const date = new Date(trade.sellDate);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                
                if (!monthlyData[monthKey]) {
                    monthlyData[monthKey] = { profit: 0, trades: 0 };
                }
                
                monthlyData[monthKey].profit += trade.profit;
                monthlyData[monthKey].trades += 1;
            }
        });
        
        this.monthlyReturns = Object.entries(monthlyData).map(([month, data]) => ({
            month: month,
            profit: data.profit,
            trades: data.trades,
            returnRate: (data.profit / 10000) * 100 // Assuming 10k initial capital
        }));
    }

    displayResults(metrics, trades) {
        // Update metric displays
        document.getElementById('totalReturn').textContent = `+${metrics.totalReturn.toFixed(2)}`;
        document.getElementById('returnRate').textContent = `+${metrics.returnRate.toFixed(2)}%`;
        document.getElementById('maxDrawdown').textContent = `-${metrics.maxDrawdown.toFixed(2)}%`;
        document.getElementById('winRate').textContent = `${metrics.winRate.toFixed(1)}%`;
        document.getElementById('tradeCount').textContent = metrics.tradeCount;
        document.getElementById('profitFactor').textContent = metrics.profitFactor.toFixed(2);
        
        // Show results sections
        this.resultsOverview.style.display = 'block';
        this.chartsSection.style.display = 'block';
        this.tradeHistory.style.display = 'block';
        this.riskAnalysis.style.display = 'block';
    }

    initializeCharts() {
        // Equity Chart
        const equityCtx = document.getElementById('equityChart').getContext('2d');
        this.charts.equity = new Chart(equityCtx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: '权益',
                    data: [],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        display: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y: {
                        display: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });

        // Trade Distribution Chart
        const distributionCtx = document.getElementById('tradeDistributionChart').getContext('2d');
        this.charts.distribution = new Chart(distributionCtx, {
            type: 'pie',
            data: {
                labels: ['盈利交易', '亏损交易'],
                datasets: [{
                    data: [0, 0],
                    backgroundColor: ['#10b981', '#ef4444'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            padding: 20
                        }
                    }
                }
            }
        });

        // Monthly Returns Chart
        const monthlyCtx = document.getElementById('monthlyReturnsChart').getContext('2d');
        this.charts.monthly = new Chart(monthlyCtx, {
            type: 'bar',
            data: {
                labels: [],
                datasets: [{
                    label: '月度收益',
                    data: [],
                    backgroundColor: [],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        display: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    y: {
                        display: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(1) + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    updateCharts() {
        // Update Equity Chart
        this.charts.equity.data.labels = this.equityData.map(d => d.x);
        this.charts.equity.data.datasets[0].data = this.equityData.map(d => d.y);
        this.charts.equity.update();

        // Update Trade Distribution Chart
        const winningTrades = this.tradeData.filter(t => t.profit > 0).length;
        const losingTrades = this.tradeData.filter(t => t.profit <= 0).length;
        
        this.charts.distribution.data.datasets[0].data = [winningTrades, losingTrades];
        this.charts.distribution.update();

        // Update Monthly Returns Chart
        const monthlyLabels = this.monthlyReturns.map(m => m.month);
        const monthlyData = this.monthlyReturns.map(m => m.returnRate);
        const monthlyColors = monthlyData.map(rate => rate >= 0 ? '#10b981' : '#ef4444');
        
        this.charts.monthly.data.labels = monthlyLabels;
        this.charts.monthly.data.datasets[0].data = monthlyData;
        this.charts.monthly.data.datasets[0].backgroundColor = monthlyColors;
        this.charts.monthly.update();
    }

    switchChartView(event) {
        const button = event.target;
        const chartType = button.dataset.chart;
        
        // Update active button
        button.parentElement.querySelectorAll('.chart-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        button.classList.add('active');
        
        // Switch chart view logic would go here
        console.log(`Switching to ${chartType} view`);
    }

    populateTradeTable(trades) {
        const closedTrades = trades.filter(t => t.closed).reverse();
        
        this.tradeTableBody.innerHTML = closedTrades.map(trade => {
            const isWin = trade.profit > 0;
            const holdingTime = this.calculateHoldingTime(trade.date, trade.sellDate);
            
            return `
                <tr class="${isWin ? 'win' : 'loss'}">
                    <td>${trade.sellDate}</td>
                    <td>BTC/USDT</td>
                    <td><span class="direction ${trade.quantity > 0 ? 'long' : 'short'}">做多</span></td>
                    <td>$${trade.price.toFixed(2)}</td>
                    <td>$${trade.sellPrice.toFixed(2)}</td>
                    <td>${trade.quantity.toFixed(4)}</td>
                    <td class="${isWin ? 'positive' : 'negative'}">${isWin ? '+' : ''}$${trade.profit.toFixed(2)}</td>
                    <td class="${isWin ? 'positive' : 'negative'}">${isWin ? '+' : ''}${trade.returnRate.toFixed(2)}%</td>
                    <td>${holdingTime}</td>
                </tr>
            `;
        }).join('');
    }

    calculateHoldingTime(buyDate, sellDate) {
        const start = new Date(buyDate);
        const end = new Date(sellDate);
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays < 1) return '几小时';
        if (diffDays === 1) return '1天';
        if (diffDays < 30) return `${diffDays}天`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)}个月`;
        return `${Math.floor(diffDays / 365)}年`;
    }

    filterTrades() {
        const typeFilter = this.tradeTypeFilter.value;
        const timeFilter = this.timeRangeFilter.value;
        const searchTerm = this.tradeSearch.value.toLowerCase();
        
        const rows = this.tradeTableBody.querySelectorAll('tr');
        
        rows.forEach(row => {
            let show = true;
            
            // Apply filters
            if (typeFilter !== 'all') {
                const isWin = row.classList.contains('win');
                if ((typeFilter === 'win' && !isWin) || (typeFilter === 'loss' && isWin)) {
                    show = false;
                }
            }
            
            if (searchTerm && !row.textContent.toLowerCase().includes(searchTerm)) {
                show = false;
            }
            
            row.style.display = show ? '' : 'none';
        });
    }

    stopBacktest() {
        this.isRunning = false;
        this.startBacktestBtn.disabled = false;
        this.stopBacktestBtn.disabled = true;
        this.progressStatus.textContent = '已停止';
    }

    resetBacktest() {
        this.isRunning = false;
        this.progress = 0;
        
        // Reset UI
        this.startBacktestBtn.disabled = false;
        this.stopBacktestBtn.disabled = true;
        this.backtestingProgress.style.display = 'none';
        this.resultsOverview.style.display = 'none';
        this.chartsSection.style.display = 'none';
        this.tradeHistory.style.display = 'none';
        this.riskAnalysis.style.display = 'none';
        
        // Reset progress
        this.progressFill.style.width = '0%';
        this.progressText.textContent = '0%';
        this.processedData.textContent = '0';
        this.remainingTime.textContent = '计算中...';
        this.currentPrice.textContent = '$0';
        
        // Clear data
        this.tradeData = [];
        this.equityData = [];
        this.monthlyReturns = [];
    }

    optimizeStrategy() {
        console.log('Opening parameter optimization...');
        // Would navigate to parameter optimization page
        alert('参数优化功能开发中...');
    }

    compareStrategy() {
        console.log('Opening strategy comparison...');
        // Would open strategy comparison modal
        alert('策略对比功能开发中...');
    }

    saveReport() {
        console.log('Saving backtest report...');
        
        const report = {
            timestamp: new Date().toISOString(),
            configuration: {
                startDate: this.startDateInput.value,
                endDate: this.endDateInput.value,
                initialCapital: this.initialCapitalInput.value,
                tradingFee: this.tradingFeeInput.value,
                slippage: this.slippageInput.value
            },
            metrics: this.getCurrentMetrics(),
            trades: this.tradeData,
            equity: this.equityData
        };
        
        // Save to localStorage or download
        const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backtest-report-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    exportTrades() {
        console.log('Exporting trade history...');
        
        const csvContent = this.generateTradeCSV();
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `trades-${Date.now()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    generateTradeCSV() {
        const headers = ['时间', '交易对', '方向', '开仓价', '平仓价', '数量', '收益', '收益率', '持仓时间'];
        const rows = Array.from(this.tradeTableBody.querySelectorAll('tr'))
            .filter(row => row.style.display !== 'none')
            .map(row => {
                const cells = row.querySelectorAll('td');
                return Array.from(cells).map(cell => cell.textContent.trim()).join(',');
            });
        
        return [headers.join(','), ...rows].join('\n');
    }

    getCurrentMetrics() {
        return {
            totalReturn: document.getElementById('totalReturn').textContent,
            returnRate: document.getElementById('returnRate').textContent,
            maxDrawdown: document.getElementById('maxDrawdown').textContent,
            winRate: document.getElementById('winRate').textContent,
            tradeCount: document.getElementById('tradeCount').textContent,
            profitFactor: document.getElementById('profitFactor').textContent
        };
    }

    formatTime(milliseconds) {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        
        if (hours > 0) return `${hours}小时${minutes % 60}分钟`;
        if (minutes > 0) return `${minutes}分钟${seconds % 60}秒`;
        return `${seconds}秒`;
    }
}

// Initialize the backtesting system when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new StrategyBacktesting();
});