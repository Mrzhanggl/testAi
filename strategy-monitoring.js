class StrategyMonitoring {
    constructor() {
        this.strategies = [];
        this.alerts = [];
        this.performanceChart = null;
        this.strategyDetailChart = null;
        this.alertSettings = {
            profitThreshold: 5,
            lossThreshold: -3,
            maxDrawdown: 10,
            emailAlerts: true,
            pushAlerts: true
        };
        this.currentFilter = {
            status: 'all',
            type: 'all',
            sort: 'profit'
        };
        this.currentPeriod = '1h';
        this.init();
    }

    init() {
        this.generateMockData();
        this.setupEventListeners();
        this.renderStrategyCards();
        this.renderAlerts();
        this.initPerformanceChart();
        this.startRealTimeUpdates();
    }

    generateMockData() {
        // Generate mock strategies
        this.strategies = [
            {
                id: 1,
                name: '趋势跟踪策略',
                status: 'running',
                type: 'contract',
                leverage: 10,
                tradingPairs: ['BTC/USDT', 'ETH/USDT'],
                totalProfit: 2340,
                totalReturn: 8.5,
                todayProfit: 450,
                todayReturn: 2.1,
                winRate: 65.2,
                tradeCount: 42,
                maxDrawdown: -5.8,
                sharpeRatio: 1.42,
                volatility: 12.3,
                startTime: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
                lastUpdate: new Date(),
                health: 'good'
            },
            {
                id: 2,
                name: '均值回归策略',
                status: 'running',
                type: 'spot',
                leverage: 1,
                tradingPairs: ['BTC/USDT', 'ETH/USDT', 'BNB/USDT'],
                totalProfit: 1850,
                totalReturn: 6.2,
                todayProfit: -120,
                todayReturn: -0.8,
                winRate: 58.7,
                tradeCount: 67,
                maxDrawdown: -8.2,
                sharpeRatio: 1.18,
                volatility: 15.6,
                startTime: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
                lastUpdate: new Date(),
                health: 'warning'
            },
            {
                id: 3,
                name: '高频套利策略',
                status: 'running',
                type: 'contract',
                leverage: 20,
                tradingPairs: ['BTC/USDT'],
                totalProfit: 980,
                totalReturn: 12.3,
                todayProfit: 180,
                todayReturn: 1.5,
                winRate: 72.1,
                tradeCount: 156,
                maxDrawdown: -3.2,
                sharpeRatio: 2.15,
                volatility: 8.7,
                startTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                lastUpdate: new Date(),
                health: 'excellent'
            },
            {
                id: 4,
                name: '网格交易策略',
                status: 'stopped',
                type: 'spot',
                leverage: 1,
                tradingPairs: ['ETH/USDT', 'ADA/USDT'],
                totalProfit: -450,
                totalReturn: -2.8,
                todayProfit: 0,
                todayReturn: 0,
                winRate: 45.3,
                tradeCount: 89,
                maxDrawdown: -12.5,
                sharpeRatio: 0.85,
                volatility: 18.9,
                startTime: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
                lastUpdate: new Date(Date.now() - 2 * 60 * 60 * 1000),
                health: 'poor'
            },
            {
                id: 5,
                name: '突破策略',
                status: 'running',
                type: 'contract',
                leverage: 5,
                tradingPairs: ['BTC/USDT', 'SOL/USDT'],
                totalProfit: 3200,
                totalReturn: 15.7,
                todayProfit: 680,
                todayReturn: 3.2,
                winRate: 68.9,
                tradeCount: 34,
                maxDrawdown: -6.1,
                sharpeRatio: 1.73,
                volatility: 11.4,
                startTime: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                lastUpdate: new Date(),
                health: 'good'
            },
            {
                id: 6,
                name: 'AI预测策略',
                status: 'error',
                type: 'contract',
                leverage: 8,
                tradingPairs: ['BTC/USDT'],
                totalProfit: 0,
                totalReturn: 0,
                todayProfit: 0,
                todayReturn: 0,
                winRate: 0,
                tradeCount: 0,
                maxDrawdown: 0,
                sharpeRatio: 0,
                volatility: 0,
                startTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
                lastUpdate: new Date(),
                health: 'error'
            }
        ];

        // Generate mock alerts
        this.alerts = [
            {
                id: 1,
                type: 'warning',
                title: '均值回归策略收益告警',
                message: '今日收益 -0.8%，低于设定阈值 -0.5%',
                time: new Date(Date.now() - 15 * 60 * 1000),
                strategyId: 2,
                read: false
            },
            {
                id: 2,
                type: 'info',
                title: '高频套利策略高收益',
                message: '今日收益 +1.5%，超过设定阈值 +1%',
                time: new Date(Date.now() - 30 * 60 * 1000),
                strategyId: 3,
                read: false
            },
            {
                id: 3,
                type: 'error',
                title: 'AI预测策略异常',
                message: '策略运行异常，已自动停止',
                time: new Date(Date.now() - 45 * 60 * 1000),
                strategyId: 6,
                read: false
            }
        ];
    }

    setupEventListeners() {
        // Filter controls
        document.getElementById('statusFilter').addEventListener('change', (e) => {
            this.currentFilter.status = e.target.value;
            this.renderStrategyCards();
        });

        document.getElementById('typeFilter').addEventListener('change', (e) => {
            this.currentFilter.type = e.target.value;
            this.renderStrategyCards();
        });

        document.getElementById('sortFilter').addEventListener('change', (e) => {
            this.currentFilter.sort = e.target.value;
            this.renderStrategyCards();
        });

        // Chart period controls
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.chart-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentPeriod = e.target.dataset.period;
                this.updatePerformanceChart();
            });
        });

        // Action buttons
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.refreshData();
        });

        document.getElementById('alertSettingsBtn').addEventListener('click', () => {
            this.openAlertSettingsModal();
        });

        document.getElementById('viewAllAlerts').addEventListener('click', () => {
            this.viewAllAlerts();
        });

        // Modal controls
        document.getElementById('closeAlertSettings').addEventListener('click', () => {
            this.closeAlertSettingsModal();
        });

        document.getElementById('cancelAlertSettings').addEventListener('click', () => {
            this.closeAlertSettingsModal();
        });

        document.getElementById('saveAlertSettings').addEventListener('click', () => {
            this.saveAlertSettings();
        });

        document.getElementById('closeStrategyDetails').addEventListener('click', () => {
            this.closeStrategyDetailsModal();
        });

        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchTab(tabName);
            });
        });

        // Click outside modal to close
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    renderStrategyCards() {
        const container = document.getElementById('strategyCards');
        const filteredStrategies = this.filterStrategies();
        const sortedStrategies = this.sortStrategies(filteredStrategies);

        container.innerHTML = sortedStrategies.map(strategy => this.createStrategyCard(strategy)).join('');

        // Add event listeners to strategy cards
        container.querySelectorAll('.strategy-card').forEach(card => {
            card.addEventListener('click', () => {
                const strategyId = parseInt(card.dataset.strategyId);
                this.openStrategyDetails(strategyId);
            });
        });

        // Add control button event listeners
        container.querySelectorAll('.strategy-control').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const strategyId = parseInt(btn.closest('.strategy-card').dataset.strategyId);
                const action = btn.dataset.action;
                this.handleStrategyControl(strategyId, action);
            });
        });
    }

    createStrategyCard(strategy) {
        const statusClass = this.getStatusClass(strategy.status);
        const healthClass = this.getHealthClass(strategy.health);
        const profitClass = strategy.todayReturn >= 0 ? 'positive' : 'negative';

        return `
            <div class="strategy-card ${statusClass}" data-strategy-id="${strategy.id}">
                <div class="card-header">
                    <div class="strategy-info">
                        <h4 class="strategy-name">${strategy.name}</h4>
                        <div class="strategy-meta">
                            <span class="strategy-type ${strategy.type}">${strategy.type === 'contract' ? '合约' : '现货'}</span>
                            ${strategy.type === 'contract' ? `<span class="strategy-leverage">${strategy.leverage}x</span>` : ''}
                            <span class="strategy-status ${strategy.status}">${this.getStatusText(strategy.status)}</span>
                        </div>
                    </div>
                    <div class="strategy-health ${healthClass}">
                        <i class="fas fa-circle"></i>
                    </div>
                </div>
                
                <div class="card-content">
                    <div class="strategy-metrics">
                        <div class="metric-item">
                            <label>今日收益</label>
                            <value class="${profitClass}">${strategy.todayProfit >= 0 ? '+' : ''}¥${strategy.todayProfit}</value>
                        </div>
                        <div class="metric-item">
                            <label>今日收益率</label>
                            <value class="${profitClass}">${strategy.todayReturn >= 0 ? '+' : ''}${strategy.todayReturn}%</value>
                        </div>
                        <div class="metric-item">
                            <label>总收益</label>
                            <value class="${strategy.totalReturn >= 0 ? 'positive' : 'negative'}">${strategy.totalReturn >= 0 ? '+' : ''}¥${strategy.totalProfit}</value>
                        </div>
                        <div class="metric-item">
                            <label>总收益率</label>
                            <value class="${strategy.totalReturn >= 0 ? 'positive' : 'negative'}">${strategy.totalReturn >= 0 ? '+' : ''}${strategy.totalReturn}%</value>
                        </div>
                        <div class="metric-item">
                            <label>胜率</label>
                            <value>${strategy.winRate}%</value>
                        </div>
                        <div class="metric-item">
                            <label>交易次数</label>
                            <value>${strategy.tradeCount}</value>
                        </div>
                    </div>
                    
                    <div class="strategy-pairs">
                        ${strategy.tradingPairs.map(pair => `<span class="pair-tag">${pair}</span>`).join('')}
                    </div>
                    
                    <div class="strategy-controls">
                        <button class="strategy-control btn-icon" data-action="view" title="查看详情">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${strategy.status === 'running' ? `
                            <button class="strategy-control btn-icon" data-action="stop" title="停止策略">
                                <i class="fas fa-stop"></i>
                            </button>
                        ` : ''}
                        ${strategy.status === 'stopped' ? `
                            <button class="strategy-control btn-icon" data-action="start" title="启动策略">
                                <i class="fas fa-play"></i>
                            </button>
                        ` : ''}
                        <button class="strategy-control btn-icon" data-action="edit" title="编辑策略">
                            <i class="fas fa-edit"></i>
                        </button>
                    </div>
                </div>
                
                <div class="card-footer">
                    <div class="strategy-time">
                        <i class="fas fa-clock"></i>
                        <span>最后更新: ${this.formatTime(strategy.lastUpdate)}</span>
                    </div>
                </div>
            </div>
        `;
    }

    filterStrategies() {
        return this.strategies.filter(strategy => {
            if (this.currentFilter.status !== 'all' && strategy.status !== this.currentFilter.status) {
                return false;
            }
            if (this.currentFilter.type !== 'all' && strategy.type !== this.currentFilter.type) {
                return false;
            }
            return true;
        });
    }

    sortStrategies(strategies) {
        return strategies.sort((a, b) => {
            switch (this.currentFilter.sort) {
                case 'profit':
                    return b.totalReturn - a.totalReturn;
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'time':
                    return b.lastUpdate - a.lastUpdate;
                default:
                    return 0;
            }
        });
    }

    renderAlerts() {
        const container = document.getElementById('alertsList');
        const recentAlerts = this.alerts.slice(0, 5);

        container.innerHTML = recentAlerts.map(alert => this.createAlertItem(alert)).join('');

        // Add event listeners to alerts
        container.querySelectorAll('.alert-item').forEach(item => {
            item.addEventListener('click', () => {
                const alertId = parseInt(item.dataset.alertId);
                this.handleAlertClick(alertId);
            });
        });
    }

    createAlertItem(alert) {
        const typeClass = this.getAlertTypeClass(alert.type);
        const timeAgo = this.getTimeAgo(alert.time);

        return `
            <div class="alert-item ${typeClass}" data-alert-id="${alert.id}">
                <div class="alert-icon">
                    <i class="fas fa-${this.getAlertIcon(alert.type)}"></i>
                </div>
                <div class="alert-content">
                    <div class="alert-title">${alert.title}</div>
                    <div class="alert-message">${alert.message}</div>
                    <div class="alert-time">${timeAgo}</div>
                </div>
                ${!alert.read ? '<div class="alert-unread"></div>' : ''}
            </div>
        `;
    }

    initPerformanceChart() {
        const ctx = document.getElementById('performanceChart').getContext('2d');
        const data = this.generatePerformanceData();

        this.performanceChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: '总资产',
                    data: data.values,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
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
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        beginAtZero: false,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            callback: function(value) {
                                return '¥' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    generatePerformanceData() {
        const periods = {
            '1h': { points: 12, interval: 5 * 60 * 1000 },
            '4h': { points: 24, interval: 10 * 60 * 1000 },
            '1d': { points: 24, interval: 60 * 60 * 1000 },
            '7d': { points: 28, interval: 6 * 60 * 60 * 1000 }
        };

        const config = periods[this.currentPeriod];
        const now = Date.now();
        const labels = [];
        const values = [];
        let baseValue = 90000;

        for (let i = 0; i < config.points; i++) {
            const time = now - (config.points - i - 1) * config.interval;
            labels.push(new Date(time).toLocaleTimeString());
            
            // Generate realistic price movement
            const change = (Math.random() - 0.5) * 1000;
            baseValue += change;
            values.push(Math.max(baseValue, 80000));
        }

        return { labels, values };
    }

    updatePerformanceChart() {
        const data = this.generatePerformanceData();
        this.performanceChart.data.labels = data.labels;
        this.performanceChart.data.datasets[0].data = data.values;
        this.performanceChart.update();
    }

    openStrategyDetails(strategyId) {
        const strategy = this.strategies.find(s => s.id === strategyId);
        if (!strategy) return;

        document.getElementById('strategyDetailsTitle').textContent = strategy.name;
        this.populateStrategyDetails(strategy);
        document.getElementById('strategyDetailsModal').style.display = 'flex';
        
        // Initialize detail chart
        setTimeout(() => {
            this.initStrategyDetailChart(strategy);
        }, 100);
    }

    populateStrategyDetails(strategy) {
        document.getElementById('detailTotalProfit').textContent = `+¥${strategy.totalProfit}`;
        document.getElementById('detailTotalReturn').textContent = `+${strategy.totalReturn}%`;
        document.getElementById('detailWinRate').textContent = `${strategy.winRate}%`;
        document.getElementById('detailTradeCount').textContent = strategy.tradeCount;
        document.getElementById('sharpeRatio').textContent = strategy.sharpeRatio;
        document.getElementById('maxDrawdown').textContent = `${strategy.maxDrawdown}%`;
        document.getElementById('volatility').textContent = `${strategy.volatility}%`;
        document.getElementById('returnDrawdownRatio').textContent = (Math.abs(strategy.totalReturn / strategy.maxDrawdown)).toFixed(2);

        this.populateTradesTable(strategy);
        this.populateLogs(strategy);
    }

    initStrategyDetailChart(strategy) {
        const ctx = document.getElementById('strategyDetailChart').getContext('2d');
        const data = this.generateStrategyDetailData(strategy);

        this.strategyDetailChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: '累计收益',
                    data: data.profits,
                    borderColor: strategy.totalReturn >= 0 ? '#10b981' : '#ef4444',
                    backgroundColor: strategy.totalReturn >= 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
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
                        grid: {
                            display: false
                        }
                    },
                    y: {
                        beginAtZero: false,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.1)'
                        },
                        ticks: {
                            callback: function(value) {
                                return '¥' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    generateStrategyDetailData(strategy) {
        const days = 30;
        const labels = [];
        const profits = [];
        let cumulativeProfit = 0;

        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - (days - i - 1));
            labels.push(date.toLocaleDateString());
            
            // Generate daily profit based on strategy performance
            const dailyProfit = (Math.random() - 0.5) * strategy.volatility * 100;
            cumulativeProfit += dailyProfit;
            profits.push(cumulativeProfit);
        }

        return { labels, profits };
    }

    populateTradesTable(strategy) {
        const tbody = document.getElementById('tradesTableBody');
        const mockTrades = this.generateMockTrades(strategy);

        tbody.innerHTML = mockTrades.map(trade => `
            <tr>
                <td>${trade.time}</td>
                <td>${trade.pair}</td>
                <td class="${trade.direction === '买入' ? 'positive' : 'negative'}">${trade.direction}</td>
                <td>¥${trade.price}</td>
                <td>${trade.amount}</td>
                <td class="${trade.profit >= 0 ? 'positive' : 'negative'}">${trade.profit >= 0 ? '+' : ''}¥${trade.profit}</td>
            </tr>
        `).join('');
    }

    generateMockTrades(strategy) {
        const trades = [];
        const pairs = strategy.tradingPairs;
        
        for (let i = 0; i < Math.min(strategy.tradeCount, 20); i++) {
            const pair = pairs[Math.floor(Math.random() * pairs.length)];
            const direction = Math.random() > 0.5 ? '买入' : '卖出';
            const basePrice = 50000 + Math.random() * 20000;
            const price = (basePrice * (1 + (Math.random() - 0.5) * 0.1)).toFixed(2);
            const amount = (Math.random() * 10 + 0.1).toFixed(4);
            const profit = direction === '买入' ? 
                Math.floor(Math.random() * 1000 - 200) : 
                Math.floor(Math.random() * 1000 - 200);
            
            trades.push({
                time: new Date(Date.now() - i * 60 * 60 * 1000).toLocaleString(),
                pair,
                direction,
                price,
                amount,
                profit
            });
        }

        return trades;
    }

    populateLogs(strategy) {
        const container = document.getElementById('logsContainer');
        const logs = this.generateMockLogs(strategy);

        container.innerHTML = logs.map(log => `
            <div class="log-item ${log.level}">
                <div class="log-time">${log.time}</div>
                <div class="log-level">[${log.level.toUpperCase()}]</div>
                <div class="log-message">${log.message}</div>
            </div>
        `).join('');
    }

    generateMockLogs(strategy) {
        const logs = [];
        const logTypes = {
            info: [
                '策略启动成功',
                '交易信号生成',
                '订单执行完成',
                '参数更新成功',
                '数据获取成功'
            ],
            warning: [
                '交易延迟检测',
                '滑点超过预期',
                '资金利用率较高',
                '市场波动异常'
            ],
            error: [
                'API连接失败',
                '订单执行失败',
                '数据获取异常',
                '策略计算错误'
            ]
        };

        for (let i = 0; i < 20; i++) {
            const level = Math.random() > 0.8 ? (Math.random() > 0.5 ? 'warning' : 'error') : 'info';
            const messages = logTypes[level];
            const message = messages[Math.floor(Math.random() * messages.length)];
            
            logs.push({
                time: new Date(Date.now() - i * 5 * 60 * 1000).toLocaleString(),
                level,
                message
            });
        }

        return logs;
    }

    handleStrategyControl(strategyId, action) {
        const strategy = this.strategies.find(s => s.id === strategyId);
        if (!strategy) return;

        switch (action) {
            case 'start':
                strategy.status = 'running';
                strategy.lastUpdate = new Date();
                break;
            case 'stop':
                strategy.status = 'stopped';
                strategy.lastUpdate = new Date();
                break;
            case 'edit':
                // Navigate to strategy edit page
                window.location.href = `strategy-creation.html?id=${strategyId}`;
                break;
            case 'view':
                this.openStrategyDetails(strategyId);
                break;
        }

        this.renderStrategyCards();
        this.showNotification(`策略 ${strategy.name} 已${this.getActionText(action)}`, 'success');
    }

    openAlertSettingsModal() {
        document.getElementById('profitAlertThreshold').value = this.alertSettings.profitThreshold;
        document.getElementById('lossAlertThreshold').value = this.alertSettings.lossThreshold;
        document.getElementById('maxDrawdownAlert').value = this.alertSettings.maxDrawdown;
        document.getElementById('enableEmailAlerts').checked = this.alertSettings.emailAlerts;
        document.getElementById('enablePushAlerts').checked = this.alertSettings.pushAlerts;
        
        document.getElementById('alertSettingsModal').style.display = 'flex';
    }

    closeAlertSettingsModal() {
        document.getElementById('alertSettingsModal').style.display = 'none';
    }

    saveAlertSettings() {
        this.alertSettings = {
            profitThreshold: parseFloat(document.getElementById('profitAlertThreshold').value),
            lossThreshold: parseFloat(document.getElementById('lossAlertThreshold').value),
            maxDrawdown: parseFloat(document.getElementById('maxDrawdownAlert').value),
            emailAlerts: document.getElementById('enableEmailAlerts').checked,
            pushAlerts: document.getElementById('enablePushAlerts').checked
        };

        this.closeAlertSettingsModal();
        this.showNotification('告警设置已保存', 'success');
    }

    closeStrategyDetailsModal() {
        document.getElementById('strategyDetailsModal').style.display = 'none';
        if (this.strategyDetailChart) {
            this.strategyDetailChart.destroy();
            this.strategyDetailChart = null;
        }
    }

    switchTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));

        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}Tab`).classList.add('active');
    }

    refreshData() {
        // Simulate data refresh
        this.strategies.forEach(strategy => {
            if (strategy.status === 'running') {
                // Update with random changes
                const change = (Math.random() - 0.5) * 100;
                strategy.todayProfit += change;
                strategy.todayReturn = (strategy.todayProfit / 10000) * 100;
                strategy.lastUpdate = new Date();
            }
        });

        this.renderStrategyCards();
        this.updatePerformanceChart();
        this.showNotification('数据已刷新', 'success');
    }

    startRealTimeUpdates() {
        // Update every 30 seconds
        setInterval(() => {
            this.updateRealTimeData();
        }, 30000);
    }

    updateRealTimeData() {
        this.strategies.forEach(strategy => {
            if (strategy.status === 'running') {
                // Simulate real-time updates
                const change = (Math.random() - 0.5) * 50;
                strategy.todayProfit += change;
                strategy.todayReturn = (strategy.todayProfit / 10000) * 100;
                strategy.lastUpdate = new Date();

                // Check for alerts
                this.checkAlerts(strategy);
            }
        });

        this.renderStrategyCards();
    }

    checkAlerts(strategy) {
        // Check profit/loss alerts
        if (strategy.todayReturn >= this.alertSettings.profitThreshold) {
            this.createAlert('info', `${strategy.name}高收益`, `今日收益 +${strategy.todayReturn.toFixed(2)}%，超过设定阈值 +${this.alertSettings.profitThreshold}%`, strategy.id);
        }

        if (strategy.todayReturn <= this.alertSettings.lossThreshold) {
            this.createAlert('warning', `${strategy.name}亏损告警`, `今日收益 ${strategy.todayReturn.toFixed(2)}%，低于设定阈值 ${this.alertSettings.lossThreshold}%`, strategy.id);
        }

        // Check max drawdown alert
        if (strategy.maxDrawdown <= -this.alertSettings.maxDrawdown) {
            this.createAlert('error', `${strategy.name}回撤告警`, `最大回撤 ${strategy.maxDrawdown}%，超过设定阈值 ${this.alertSettings.maxDrawdown}%`, strategy.id);
        }
    }

    createAlert(type, title, message, strategyId) {
        const alert = {
            id: Date.now(),
            type,
            title,
            message,
            time: new Date(),
            strategyId,
            read: false
        };

        this.alerts.unshift(alert);
        this.renderAlerts();
        this.showNotification(title, type);
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            notification.remove();
        }, 5000);

        // Manual close
        notification.querySelector('.notification-close').addEventListener('click', () => {
            notification.remove();
        });
    }

    // Utility methods
    getStatusClass(status) {
        return `status-${status}`;
    }

    getStatusText(status) {
        const statusMap = {
            running: '运行中',
            stopped: '已停止',
            error: '异常'
        };
        return statusMap[status] || status;
    }

    getHealthClass(health) {
        return `health-${health}`;
    }

    getAlertTypeClass(type) {
        return `alert-${type}`;
    }

    getAlertIcon(type) {
        const iconMap = {
            info: 'info-circle',
            warning: 'exclamation-triangle',
            error: 'times-circle'
        };
        return iconMap[type] || 'info-circle';
    }

    getNotificationIcon(type) {
        const iconMap = {
            success: 'check-circle',
            error: 'times-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return iconMap[type] || 'info-circle';
    }

    getActionText(action) {
        const actionMap = {
            start: '启动',
            stop: '停止',
            edit: '编辑',
            view: '查看'
        };
        return actionMap[action] || action;
    }

    formatTime(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (minutes < 1) return '刚刚';
        if (minutes < 60) return `${minutes}分钟前`;
        if (hours < 24) return `${hours}小时前`;
        return `${days}天前`;
    }

    getTimeAgo(date) {
        return this.formatTime(date);
    }

    handleAlertClick(alertId) {
        const alert = this.alerts.find(a => a.id === alertId);
        if (alert) {
            alert.read = true;
            this.renderAlerts();
            
            if (alert.strategyId) {
                this.openStrategyDetails(alert.strategyId);
            }
        }
    }

    viewAllAlerts() {
        // Show all alerts in a modal or navigate to alerts page
        console.log('View all alerts:', this.alerts);
        this.showNotification('查看所有告警功能开发中', 'info');
    }
}

// Initialize the monitoring system when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new StrategyMonitoring();
});