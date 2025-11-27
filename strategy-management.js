class StrategyManagement {
    constructor() {
        this.strategies = [];
        this.purchasedStrategies = [];
        this.favoriteStrategies = [];
        this.archivedStrategies = [];
        this.strategyGroups = [];
        this.selectedStrategies = new Set();
        this.currentTab = 'my-strategies';
        this.currentView = 'grid';
        this.performanceChart = null;
        this.positionChart = null;
        this.init();
    }

    init() {
        this.generateMockData();
        this.setupEventListeners();
        this.renderOverviewCards();
        this.renderStrategies();
        this.renderStrategyGroups();
        this.initCharts();
        this.renderRiskAlerts();
    }

    generateMockData() {
        // Generate mock strategies
        this.strategies = [
            {
                id: 1,
                name: 'AI智能趋势策略',
                status: 'running',
                type: 'both',
                category: 'ai',
                createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                lastRun: new Date(Date.now() - 2 * 60 * 60 * 1000),
                totalReturn: 245.7,
                monthlyReturn: 15.2,
                winRate: 78.5,
                sharpeRatio: 2.15,
                maxDrawdown: -8.2,
                trades: 127,
                profit: 12500,
                balance: 22500,
                initialCapital: 10000,
                riskLevel: 'medium',
                isFavorite: false,
                group: '高频策略',
                description: '基于深度学习的趋势跟踪策略',
                parameters: {
                    leverage: 3,
                    stopLoss: 3,
                    takeProfit: 6,
                    maxPosition: 5
                }
            },
            {
                id: 2,
                name: '均值回归大师',
                status: 'paused',
                type: 'spot',
                category: 'mean-reversion',
                createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
                lastRun: new Date(Date.now() - 8 * 60 * 60 * 1000),
                totalReturn: 89.3,
                monthlyReturn: 6.8,
                winRate: 72.1,
                sharpeRatio: 1.68,
                maxDrawdown: -12.5,
                trades: 234,
                profit: 8930,
                balance: 18930,
                initialCapital: 10000,
                riskLevel: 'low',
                isFavorite: true,
                group: '稳健策略',
                description: '基于统计套利的均值回归策略',
                parameters: {
                    leverage: 1,
                    stopLoss: 2,
                    takeProfit: 4,
                    maxPosition: 3
                }
            },
            {
                id: 3,
                name: '高频套利机器人',
                status: 'error',
                type: 'contract',
                category: 'arbitrage',
                createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
                lastRun: new Date(Date.now() - 1 * 60 * 60 * 1000),
                totalReturn: 412.8,
                monthlyReturn: 28.5,
                winRate: 65.2,
                sharpeRatio: 1.92,
                maxDrawdown: -15.8,
                trades: 89,
                profit: 20640,
                balance: 30640,
                initialCapital: 10000,
                riskLevel: 'high',
                isFavorite: false,
                group: '高频策略',
                description: '专业级高频套利策略',
                parameters: {
                    leverage: 5,
                    stopLoss: 5,
                    takeProfit: 10,
                    maxPosition: 2
                },
                error: 'API连接超时'
            },
            {
                id: 4,
                name: '网格交易专家',
                status: 'running',
                type: 'both',
                category: 'grid',
                createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
                lastRun: new Date(Date.now() - 30 * 60 * 1000),
                totalReturn: 156.4,
                monthlyReturn: 11.2,
                winRate: 68.9,
                sharpeRatio: 1.43,
                maxDrawdown: -8.9,
                trades: 167,
                profit: 7820,
                balance: 17820,
                initialCapital: 10000,
                riskLevel: 'medium',
                isFavorite: true,
                group: '稳健策略',
                description: '智能化网格交易策略',
                parameters: {
                    leverage: 2,
                    stopLoss: 4,
                    takeProfit: 8,
                    maxPosition: 4
                }
            },
            {
                id: 5,
                name: '突破交易神器',
                status: 'stopped',
                type: 'contract',
                category: 'breakout',
                createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
                lastRun: new Date(Date.now() - 24 * 60 * 60 * 1000),
                totalReturn: 298.6,
                monthlyReturn: 19.8,
                winRate: 62.4,
                sharpeRatio: 1.31,
                maxDrawdown: -18.3,
                trades: 78,
                profit: 14930,
                balance: 24930,
                initialCapital: 10000,
                riskLevel: 'high',
                isFavorite: false,
                group: '激进策略',
                description: '基于突破理论的动量策略',
                parameters: {
                    leverage: 4,
                    stopLoss: 6,
                    takeProfit: 12,
                    maxPosition: 3
                }
            },
            {
                id: 6,
                name: '趋势跟踪大师',
                status: 'running',
                type: 'spot',
                category: 'trend',
                createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
                lastRun: new Date(Date.now() - 10 * 60 * 1000),
                totalReturn: 134.7,
                monthlyReturn: 9.1,
                winRate: 58.3,
                sharpeRatio: 1.19,
                maxDrawdown: -13.6,
                trades: 312,
                profit: 6735,
                balance: 16735,
                initialCapital: 10000,
                riskLevel: 'medium',
                isFavorite: false,
                group: '长期策略',
                description: '经典趋势跟踪策略',
                parameters: {
                    leverage: 2,
                    stopLoss: 3,
                    takeProfit: 6,
                    maxPosition: 5
                }
            }
        ];

        // Generate mock purchased strategies
        this.purchasedStrategies = [
            {
                id: 7,
                name: 'AI量化选股策略',
                status: 'running',
                type: 'spot',
                category: 'ai',
                author: 'QuantExpert',
                price: 299,
                purchasedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
                totalReturn: 187.5,
                monthlyReturn: 13.8,
                winRate: 71.2,
                sharpeRatio: 1.95,
                maxDrawdown: -9.1,
                trades: 156,
                profit: 9375,
                balance: 19375,
                initialCapital: 10000,
                riskLevel: 'medium',
                isFavorite: true,
                description: '基于AI的股票选股策略'
            }
        ];

        // Generate mock strategy groups
        this.strategyGroups = [
            {
                id: 1,
                name: '高频策略',
                color: '#3b82f6',
                strategies: [1, 3],
                totalReturn: 329.25,
                monthlyReturn: 21.85
            },
            {
                id: 2,
                name: '稳健策略',
                color: '#10b981',
                strategies: [2, 4],
                totalReturn: 122.85,
                monthlyReturn: 9.0
            },
            {
                id: 3,
                name: '激进策略',
                color: '#f59e0b',
                strategies: [5],
                totalReturn: 298.6,
                monthlyReturn: 19.8
            },
            {
                id: 4,
                name: '长期策略',
                color: '#8b5cf6',
                strategies: [6],
                totalReturn: 134.7,
                monthlyReturn: 9.1
            }
        ];
    }

    setupEventListeners() {
        // Header actions
        document.getElementById('importStrategyBtn').addEventListener('click', () => {
            this.openImportModal();
        });

        document.getElementById('createStrategyBtn').addEventListener('click', () => {
            window.location.href = 'strategy-creation.html';
        });

        // Tab navigation
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.closest('.tab-btn').dataset.tab;
                if (tabName) {
                    this.switchTab(tabName);
                }
            });
        });

        // Search and filter
        document.getElementById('strategySearch').addEventListener('input', (e) => {
            this.filterStrategies(e.target.value);
        });

        document.getElementById('statusFilter').addEventListener('change', (e) => {
            this.filterByStatus(e.target.value);
        });

        // View controls
        document.querySelectorAll('.view-controls .view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const view = e.target.closest('.view-btn').dataset.view;
                this.switchView(view);
            });
        });

        // Time filter
        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const period = e.target.dataset.period;
                this.updateTimeFilter(period);
            });
        });

        // Chart controls
        document.querySelectorAll('.chart-controls .chart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const chart = e.target.dataset.chart;
                this.switchChart(chart);
            });
        });

        // Modal controls
        document.getElementById('closeModalBtn').addEventListener('click', () => {
            this.closeStrategyModal();
        });

        document.getElementById('closeBatchModalBtn').addEventListener('click', () => {
            this.closeBatchModal();
        });

        document.getElementById('closeImportModalBtn').addEventListener('click', () => {
            this.closeImportModal();
        });

        document.getElementById('cancelBatchBtn').addEventListener('click', () => {
            this.closeBatchModal();
        });

        document.getElementById('confirmBatchBtn').addEventListener('click', () => {
            this.executeBatchOperation();
        });

        document.getElementById('editStrategyBtn').addEventListener('click', () => {
            this.editStrategy();
        });

        document.getElementById('saveStrategyBtn').addEventListener('click', () => {
            this.saveStrategySettings();
        });

        // Import methods
        document.querySelectorAll('.import-method').forEach(method => {
            method.addEventListener('click', (e) => {
                const importMethod = e.currentTarget.dataset.method;
                this.handleImport(importMethod);
            });
        });

        // Create group
        document.getElementById('createGroupBtn').addEventListener('click', () => {
            this.createGroup();
        });

        // Click outside modal to close
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    renderOverviewCards() {
        const running = this.strategies.filter(s => s.status === 'running').length;
        const paused = this.strategies.filter(s => s.status === 'paused').length;
        const error = this.strategies.filter(s => s.status === 'error').length;
        const total = this.strategies.length;

        document.querySelector('.overview-card:nth-child(1) .card-number').textContent = running;
        document.querySelector('.overview-card:nth-child(2) .card-number').textContent = paused;
        document.querySelector('.overview-card:nth-child(3) .card-number').textContent = error;
        document.querySelector('.overview-card:nth-child(4) .card-number').textContent = total;
    }

    switchTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.tab-nav .tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update tab panels
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`${tabName}-tab`).classList.add('active');

        this.currentTab = tabName;
        this.renderStrategies();
    }

    switchView(view) {
        // Update view buttons
        document.querySelectorAll('.view-controls .view-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');

        this.currentView = view;
        this.renderStrategies();
    }

    getCurrentStrategies() {
        switch (this.currentTab) {
            case 'my-strategies':
                return this.strategies;
            case 'purchased':
                return this.purchasedStrategies;
            case 'favorites':
                return [...this.strategies, ...this.purchasedStrategies].filter(s => s.isFavorite);
            case 'archived':
                return this.archivedStrategies;
            default:
                return this.strategies;
        }
    }

    renderStrategies() {
        const container = document.getElementById(`${this.currentTab.replace('-', '')}StrategiesContainer`);
        const strategies = this.getCurrentStrategies();

        if (this.currentView === 'grid') {
            container.innerHTML = `<div class="strategies-grid">${strategies.map(strategy => this.createStrategyCard(strategy)).join('')}</div>`;
        } else {
            container.innerHTML = `<div class="strategies-list">${strategies.map(strategy => this.createStrategyListItem(strategy)).join('')}</div>`;
        }

        // Add event listeners
        container.querySelectorAll('.strategy-card, .strategy-list-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.closest('.strategy-actions')) {
                    const strategyId = parseInt(item.dataset.strategyId);
                    this.openStrategyDetails(strategyId);
                }
            });
        });

        // Add action button listeners
        container.querySelectorAll('.action-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;
                const strategyId = parseInt(btn.dataset.strategyId);
                this.executeStrategyAction(strategyId, action);
            });
        });

        // Add favorite button listeners
        container.querySelectorAll('.favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const strategyId = parseInt(btn.dataset.strategyId);
                this.toggleFavorite(strategyId);
            });
        });

        // Add checkbox listeners for batch operations
        container.querySelectorAll('.strategy-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const strategyId = parseInt(checkbox.dataset.strategyId);
                if (checkbox.checked) {
                    this.selectedStrategies.add(strategyId);
                } else {
                    this.selectedStrategies.delete(strategyId);
                }
                this.updateBatchOperations();
            });
        });
    }

    createStrategyCard(strategy) {
        const statusClass = this.getStatusClass(strategy.status);
        const statusIcon = this.getStatusIcon(strategy.status);
        const profitClass = strategy.totalReturn >= 0 ? 'positive' : 'negative';

        return `
            <div class="strategy-card" data-strategy-id="${strategy.id}">
                <div class="card-header">
                    <div class="strategy-info">
                        <div class="strategy-name">
                            <span class="status-indicator ${statusClass}">
                                <i class="${statusIcon}"></i>
                            </span>
                            ${strategy.name}
                        </div>
                        <div class="strategy-meta">
                            <span class="type-tag ${strategy.type}">${this.getTypeName(strategy.type)}</span>
                            <span class="risk-tag ${strategy.riskLevel}">${this.getRiskName(strategy.riskLevel)}</span>
                            <span class="category-tag ${strategy.category}">${this.getCategoryName(strategy.category)}</span>
                        </div>
                    </div>
                    <div class="strategy-actions">
                        <button class="action-btn start" data-action="start" data-strategy-id="${strategy.id}" title="启动">
                            <i class="fas fa-play"></i>
                        </button>
                        <button class="action-btn pause" data-action="pause" data-strategy-id="${strategy.id}" title="暂停">
                            <i class="fas fa-pause"></i>
                        </button>
                        <button class="action-btn stop" data-action="stop" data-strategy-id="${strategy.id}" title="停止">
                            <i class="fas fa-stop"></i>
                        </button>
                        <button class="favorite-btn ${strategy.isFavorite ? 'active' : ''}" data-strategy-id="${strategy.id}" title="收藏">
                            <i class="${strategy.isFavorite ? 'fas' : 'far'} fa-heart"></i>
                        </button>
                        <input type="checkbox" class="strategy-checkbox" data-strategy-id="${strategy.id}">
                    </div>
                </div>
                <div class="card-content">
                    <div class="strategy-metrics">
                        <div class="metric">
                            <span class="metric-label">总收益</span>
                            <span class="metric-value ${profitClass}">${strategy.totalReturn >= 0 ? '+' : ''}${strategy.totalReturn}%</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">月收益</span>
                            <span class="metric-value ${profitClass}">${strategy.monthlyReturn >= 0 ? '+' : ''}${strategy.monthlyReturn}%</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">胜率</span>
                            <span class="metric-value">${strategy.winRate}%</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">夏普</span>
                            <span class="metric-value">${strategy.sharpeRatio}</span>
                        </div>
                    </div>
                    <div class="strategy-balance">
                        <div class="balance-item">
                            <span class="balance-label">余额</span>
                            <span class="balance-value">¥${this.formatNumber(strategy.balance)}</span>
                        </div>
                        <div class="balance-item">
                            <span class="balance-label">初始资金</span>
                            <span class="balance-value">¥${this.formatNumber(strategy.initialCapital)}</span>
                        </div>
                        <div class="balance-item">
                            <span class="balance-label">盈亏</span>
                            <span class="balance-value ${profitClass}">¥${this.formatNumber(strategy.profit)}</span>
                        </div>
                    </div>
                    ${strategy.error ? `<div class="strategy-error">${strategy.error}</div>` : ''}
                </div>
                <div class="card-footer">
                    <div class="strategy-info">
                        <span class="strategy-group">${strategy.group || '未分组'}</span>
                        <span class="last-run">最后运行: ${this.formatTimeAgo(strategy.lastRun)}</span>
                    </div>
                    <div class="strategy-stats">
                        <span class="stat">
                            <i class="fas fa-exchange-alt"></i>
                            ${strategy.trades} 笔交易
                        </span>
                    </div>
                </div>
            </div>
        `;
    }

    createStrategyListItem(strategy) {
        const statusClass = this.getStatusClass(strategy.status);
        const statusIcon = this.getStatusIcon(strategy.status);
        const profitClass = strategy.totalReturn >= 0 ? 'positive' : 'negative';

        return `
            <div class="strategy-list-item" data-strategy-id="${strategy.id}">
                <div class="list-item-header">
                    <div class="strategy-info">
                        <div class="strategy-name">
                            <span class="status-indicator ${statusClass}">
                                <i class="${statusIcon}"></i>
                            </span>
                            ${strategy.name}
                        </div>
                        <div class="strategy-meta">
                            <span class="type-tag ${strategy.type}">${this.getTypeName(strategy.type)}</span>
                            <span class="risk-tag ${strategy.riskLevel}">${this.getRiskName(strategy.riskLevel)}</span>
                            <span class="category-tag ${strategy.category}">${this.getCategoryName(strategy.category)}</span>
                        </div>
                    </div>
                    <div class="strategy-actions">
                        <button class="action-btn start" data-action="start" data-strategy-id="${strategy.id}" title="启动">
                            <i class="fas fa-play"></i>
                        </button>
                        <button class="action-btn pause" data-action="pause" data-strategy-id="${strategy.id}" title="暂停">
                            <i class="fas fa-pause"></i>
                        </button>
                        <button class="action-btn stop" data-action="stop" data-strategy-id="${strategy.id}" title="停止">
                            <i class="fas fa-stop"></i>
                        </button>
                        <button class="favorite-btn ${strategy.isFavorite ? 'active' : ''}" data-strategy-id="${strategy.id}" title="收藏">
                            <i class="${strategy.isFavorite ? 'fas' : 'far'} fa-heart"></i>
                        </button>
                        <input type="checkbox" class="strategy-checkbox" data-strategy-id="${strategy.id}">
                    </div>
                </div>
                <div class="list-item-content">
                    <div class="strategy-metrics">
                        <div class="metric">
                            <span class="metric-label">总收益</span>
                            <span class="metric-value ${profitClass}">${strategy.totalReturn >= 0 ? '+' : ''}${strategy.totalReturn}%</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">月收益</span>
                            <span class="metric-value ${profitClass}">${strategy.monthlyReturn >= 0 ? '+' : ''}${strategy.monthlyReturn}%</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">胜率</span>
                            <span class="metric-value">${strategy.winRate}%</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">夏普</span>
                            <span class="metric-value">${strategy.sharpeRatio}</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">回撤</span>
                            <span class="metric-value negative">${strategy.maxDrawdown}%</span>
                        </div>
                    </div>
                    <div class="strategy-balance">
                        <div class="balance-item">
                            <span class="balance-label">余额</span>
                            <span class="balance-value">¥${this.formatNumber(strategy.balance)}</span>
                        </div>
                        <div class="balance-item">
                            <span class="balance-label">盈亏</span>
                                <span class="balance-value ${profitClass}">¥${this.formatNumber(strategy.profit)}</span>
                        </div>
                    </div>
                </div>
                <div class="list-item-footer">
                    <div class="strategy-info">
                        <span class="strategy-group">${strategy.group || '未分组'}</span>
                        <span class="last-run">最后运行: ${this.formatTimeAgo(strategy.lastRun)}</span>
                    </div>
                    <div class="strategy-stats">
                        <span class="stat">
                            <i class="fas fa-exchange-alt"></i>
                            ${strategy.trades} 笔交易
                        </span>
                    </div>
                </div>
            </div>
        `;
    }

    renderStrategyGroups() {
        const container = document.getElementById('strategyGroups');
        
        container.innerHTML = this.strategyGroups.map(group => `
            <div class="group-card" data-group-id="${group.id}">
                <div class="group-header">
                    <div class="group-info">
                        <div class="group-color" style="background-color: ${group.color}"></div>
                        <h4 class="group-name">${group.name}</h4>
                        <span class="group-count">${group.strategies.length} 个策略</span>
                    </div>
                    <div class="group-actions">
                        <button class="btn btn-icon" title="编辑分组">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-icon" title="删除分组">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="group-performance">
                    <div class="performance-metric">
                        <span class="metric-label">总收益</span>
                        <span class="metric-value positive">+${group.totalReturn}%</span>
                    </div>
                    <div class="performance-metric">
                        <span class="metric-label">月收益</span>
                        <span class="metric-value positive">+${group.monthlyReturn}%</span>
                    </div>
                </div>
                <div class="group-strategies">
                    ${group.strategies.map(id => {
                        const strategy = this.strategies.find(s => s.id === id);
                        return strategy ? `
                            <div class="group-strategy">
                                <span class="strategy-name">${strategy.name}</span>
                                <span class="strategy-status ${strategy.status}">${this.getStatusName(strategy.status)}</span>
                            </div>
                        ` : '';
                    }).join('')}
                </div>
            </div>
        `).join('');
    }

    initCharts() {
        this.initPerformanceChart();
        this.initPositionChart();
    }

    initPerformanceChart() {
        const ctx = document.getElementById('performanceChart');
        if (!ctx) return;

        const strategies = this.strategies.filter(s => s.status === 'running');
        const data = this.generatePerformanceData(strategies);

        this.performanceChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: strategies.map((strategy, index) => ({
                    label: strategy.name,
                    data: data.returns[index],
                    borderColor: this.getStrategyColor(index),
                    backgroundColor: this.getStrategyColor(index, 0.1),
                    borderWidth: 2,
                    fill: false,
                    tension: 0.4
                }))
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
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
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    initPositionChart() {
        const ctx = document.getElementById('positionChart');
        if (!ctx) return;

        const runningStrategies = this.strategies.filter(s => s.status === 'running');
        const totalBalance = runningStrategies.reduce((sum, s) => sum + s.balance, 0);

        this.positionChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: runningStrategies.map(s => s.name),
                datasets: [{
                    data: runningStrategies.map(s => s.balance),
                    backgroundColor: runningStrategies.map((_, index) => this.getStrategyColor(index)),
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom'
                    }
                }
            }
        });
    }

    generatePerformanceData(strategies) {
        const days = 30;
        const labels = [];
        const returns = strategies.map(() => []);

        for (let i = 0; i < days; i++) {
            const date = new Date();
            date.setDate(date.getDate() - (days - i - 1));
            labels.push(date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }));
            
            strategies.forEach((strategy, index) => {
                // Generate random daily returns based on strategy performance
                const dailyReturn = (Math.random() - 0.5) * strategy.monthlyReturn * 0.1;
                returns[index].push(dailyReturn);
            });
        }

        return { labels, returns };
    }

    renderRiskAlerts() {
        const alerts = [
            {
                id: 1,
                type: 'warning',
                title: 'API连接超时',
                description: '高频套利机器人策略出现API连接问题',
                time: new Date(Date.now() - 30 * 60 * 1000),
                strategy: '高频套利机器人'
            },
            {
                id: 2,
                type: 'info',
                title: '高收益提醒',
                description: 'AI智能趋势策略月收益超过15%',
                time: new Date(Date.now() - 2 * 60 * 60 * 1000),
                strategy: 'AI智能趋势策略'
            },
            {
                id: 3,
                type: 'error',
                title: '高风险警告',
                description: '突破交易神器策略回撤超过15%',
                time: new Date(Date.now() - 4 * 60 * 60 * 1000),
                strategy: '突破交易神器'
            }
        ];

        const container = document.getElementById('riskAlerts');
        container.innerHTML = alerts.map(alert => `
            <div class="alert-item ${alert.type}">
                <div class="alert-icon">
                    <i class="fas fa-${this.getAlertIcon(alert.type)}"></i>
                </div>
                <div class="alert-content">
                    <h4 class="alert-title">${alert.title}</h4>
                    <p class="alert-description">${alert.description}</p>
                    <div class="alert-meta">
                        <span class="alert-strategy">${alert.strategy}</span>
                        <span class="alert-time">${this.formatTimeAgo(alert.time)}</span>
                    </div>
                </div>
                <div class="alert-actions">
                    <button class="btn btn-sm btn-outline" onclick="this.closest('.alert-item').remove()">忽略</button>
                    <button class="btn btn-sm btn-primary">查看</button>
                </div>
            </div>
        `).join('');
    }

    // Action methods
    executeStrategyAction(strategyId, action) {
        const strategy = this.findStrategyById(strategyId);
        if (!strategy) return;

        switch (action) {
            case 'start':
                strategy.status = 'running';
                strategy.lastRun = new Date();
                this.showNotification(`策略 ${strategy.name} 已启动`, 'success');
                break;
            case 'pause':
                strategy.status = 'paused';
                this.showNotification(`策略 ${strategy.name} 已暂停`, 'info');
                break;
            case 'stop':
                strategy.status = 'stopped';
                this.showNotification(`策略 ${strategy.name} 已停止`, 'info');
                break;
        }

        this.renderStrategies();
        this.renderOverviewCards();
        this.updateCharts();
    }

    toggleFavorite(strategyId) {
        const strategy = this.findStrategyById(strategyId);
        if (strategy) {
            strategy.isFavorite = !strategy.isFavorite;
            this.renderStrategies();
            this.showNotification(`策略 ${strategy.name} ${strategy.isFavorite ? '已添加到收藏' : '已从收藏中移除'}`, 'info');
        }
    }

    openStrategyDetails(strategyId) {
        const strategy = this.findStrategyById(strategyId);
        if (!strategy) return;

        this.currentStrategy = strategy;
        this.populateStrategyModal(strategy);
        document.getElementById('strategyDetailsModal').style.display = 'flex';
    }

    populateStrategyModal(strategy) {
        document.getElementById('modalStrategyName').textContent = strategy.name;
        // Populate other modal content based on active tab
        this.renderStrategyDetailsTab(strategy);
    }

    renderStrategyDetailsTab(strategy) {
        const container = document.getElementById('details-tab');
        container.innerHTML = `
            <div class="strategy-overview">
                <div class="overview-grid">
                    <div class="overview-item">
                        <span class="overview-label">状态</span>
                        <span class="overview-value ${strategy.status}">${this.getStatusName(strategy.status)}</span>
                    </div>
                    <div class="overview-item">
                        <span class="overview-label">类型</span>
                        <span class="overview-value">${this.getTypeName(strategy.type)}</span>
                    </div>
                    <div class="overview-item">
                        <span class="overview-label">风险等级</span>
                        <span class="overview-value ${strategy.riskLevel}">${this.getRiskName(strategy.riskLevel)}</span>
                    </div>
                    <div class="overview-item">
                        <span class="overview-label">分组</span>
                        <span class="overview-value">${strategy.group || '未分组'}</span>
                    </div>
                </div>
            </div>
            <div class="strategy-performance">
                <h4>性能表现</h4>
                <div class="performance-grid">
                    <div class="performance-item">
                        <span class="performance-label">总收益</span>
                        <span class="performance-value positive">${strategy.totalReturn >= 0 ? '+' : ''}${strategy.totalReturn}%</span>
                    </div>
                    <div class="performance-item">
                        <span class="performance-label">月收益</span>
                        <span class="performance-value positive">${strategy.monthlyReturn >= 0 ? '+' : ''}${strategy.monthlyReturn}%</span>
                    </div>
                    <div class="performance-item">
                        <span class="performance-label">胜率</span>
                        <span class="performance-value">${strategy.winRate}%</span>
                    </div>
                    <div class="performance-item">
                        <span class="performance-label">夏普比率</span>
                        <span class="performance-value">${strategy.sharpeRatio}</span>
                    </div>
                    <div class="performance-item">
                        <span class="performance-label">最大回撤</span>
                        <span class="performance-value negative">${strategy.maxDrawdown}%</span>
                    </div>
                    <div class="performance-item">
                        <span class="performance-label">交易次数</span>
                        <span class="performance-value">${strategy.trades}</span>
                    </div>
                </div>
            </div>
            <div class="strategy-capital">
                <h4>资金情况</h4>
                <div class="capital-grid">
                    <div class="capital-item">
                        <span class="capital-label">初始资金</span>
                        <span class="capital-value">¥${this.formatNumber(strategy.initialCapital)}</span>
                    </div>
                    <div class="capital-item">
                        <span class="capital-label">当前余额</span>
                        <span class="capital-value">¥${this.formatNumber(strategy.balance)}</span>
                    </div>
                    <div class="capital-item">
                        <span class="capital-label">累计盈亏</span>
                        <span class="capital-value ${strategy.profit >= 0 ? 'positive' : 'negative'}">¥${this.formatNumber(strategy.profit)}</span>
                    </div>
                </div>
            </div>
            <div class="strategy-parameters">
                <h4>策略参数</h4>
                <div class="parameters-grid">
                    <div class="parameter-item">
                        <span class="parameter-label">杠杆倍数</span>
                        <span class="parameter-value">${strategy.parameters.leverage}x</span>
                    </div>
                    <div class="parameter-item">
                        <span class="parameter-label">止损比例</span>
                        <span class="parameter-value">${strategy.parameters.stopLoss}%</span>
                    </div>
                    <div class="parameter-item">
                        <span class="parameter-label">止盈比例</span>
                        <span class="parameter-value">${strategy.parameters.takeProfit}%</span>
                    </div>
                    <div class="parameter-item">
                        <span class="parameter-label">最大持仓</span>
                        <span class="parameter-value">${strategy.parameters.maxPosition}</span>
                    </div>
                </div>
            </div>
        `;
    }

    // Utility methods
    getStatusClass(status) {
        const statusMap = {
            'running': 'running',
            'paused': 'paused',
            'stopped': 'stopped',
            'error': 'error'
        };
        return statusMap[status] || 'stopped';
    }

    getStatusIcon(status) {
        const iconMap = {
            'running': 'fa-play',
            'paused': 'fa-pause',
            'stopped': 'fa-stop',
            'error': 'fa-exclamation-triangle'
        };
        return iconMap[status] || 'fa-stop';
    }

    getStatusName(status) {
        const nameMap = {
            'running': '运行中',
            'paused': '已暂停',
            'stopped': '已停止',
            'error': '异常'
        };
        return nameMap[status] || '未知';
    }

    getTypeName(type) {
        const typeMap = {
            'spot': '现货',
            'contract': '合约',
            'both': '现货+合约'
        };
        return typeMap[type] || type;
    }

    getRiskName(risk) {
        const riskMap = {
            'low': '低风险',
            'medium': '中等风险',
            'high': '高风险'
        };
        return riskMap[risk] || risk;
    }

    getCategoryName(category) {
        const categoryMap = {
            'trend': '趋势跟踪',
            'mean-reversion': '均值回归',
            'arbitrage': '套利策略',
            'grid': '网格交易',
            'breakout': '突破策略',
            'ai': 'AI智能'
        };
        return categoryMap[category] || category;
    }

    getAlertIcon(type) {
        const iconMap = {
            'warning': 'exclamation-triangle',
            'error': 'times-circle',
            'info': 'info-circle',
            'success': 'check-circle'
        };
        return iconMap[type] || 'info-circle';
    }

    getStrategyColor(index, alpha = 1) {
        const colors = [
            `rgba(59, 130, 246, ${alpha})`,
            `rgba(16, 185, 129, ${alpha})`,
            `rgba(245, 158, 11, ${alpha})`,
            `rgba(139, 92, 246, ${alpha})`,
            `rgba(239, 68, 68, ${alpha})`,
            `rgba(34, 197, 94, ${alpha})`
        ];
        return colors[index % colors.length];
    }

    findStrategyById(strategyId) {
        return [...this.strategies, ...this.purchasedStrategies].find(s => s.id === strategyId);
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
    }

    formatTimeAgo(date) {
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days > 0) return `${days}天前`;
        if (hours > 0) return `${hours}小时前`;
        if (minutes > 0) return `${minutes}分钟前`;
        return '刚刚';
    }

    showNotification(message, type = 'info') {
        // Implementation similar to marketplace notification
        console.log(`[${type.toUpperCase()}] ${message}`);
    }

    // Modal methods
    openImportModal() {
        document.getElementById('importStrategyModal').style.display = 'flex';
    }

    closeImportModal() {
        document.getElementById('importStrategyModal').style.display = 'none';
    }

    closeStrategyModal() {
        document.getElementById('strategyDetailsModal').style.display = 'none';
    }

    openBatchModal() {
        document.getElementById('batchOperationsModal').style.display = 'flex';
        this.updateSelectedStrategiesList();
    }

    closeBatchModal() {
        document.getElementById('batchOperationsModal').style.display = 'none';
    }

    updateBatchOperations() {
        const count = this.selectedStrategies.size;
        document.getElementById('selectedCount').textContent = count;
        
        if (count > 0) {
            this.openBatchModal();
        } else {
            this.closeBatchModal();
        }
    }

    updateSelectedStrategiesList() {
        const container = document.getElementById('selectedStrategiesList');
        const strategies = Array.from(this.selectedStrategies).map(id => this.findStrategyById(id)).filter(Boolean);
        
        container.innerHTML = strategies.map(strategy => `
            <div class="selected-strategy">
                <span class="strategy-name">${strategy.name}</span>
                <button class="remove-btn" onclick="this.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `).join('');
    }

    // Chart update methods
    updateCharts() {
        this.updatePerformanceChart();
        this.updatePositionChart();
    }

    updatePerformanceChart() {
        if (this.performanceChart) {
            const strategies = this.strategies.filter(s => s.status === 'running');
            const data = this.generatePerformanceData(strategies);
            
            this.performanceChart.data.datasets = strategies.map((strategy, index) => ({
                label: strategy.name,
                data: data.returns[index],
                borderColor: this.getStrategyColor(index),
                backgroundColor: this.getStrategyColor(index, 0.1),
                borderWidth: 2,
                fill: false,
                tension: 0.4
            }));
            
            this.performanceChart.update();
        }
    }

    updatePositionChart() {
        if (this.positionChart) {
            const runningStrategies = this.strategies.filter(s => s.status === 'running');
            
            this.positionChart.data.labels = runningStrategies.map(s => s.name);
            this.positionChart.data.datasets[0].data = runningStrategies.map(s => s.balance);
            this.positionChart.data.datasets[0].backgroundColor = runningStrategies.map((_, index) => this.getStrategyColor(index));
            
            this.positionChart.update();
        }
    }

    // Filter methods
    filterStrategies(searchTerm) {
        // Implementation for search filtering
        this.renderStrategies();
    }

    filterByStatus(status) {
        // Implementation for status filtering
        this.renderStrategies();
    }

    updateTimeFilter(period) {
        // Update time filter buttons
        document.querySelectorAll('.time-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-period="${period}"]`).classList.add('active');
        
        // Update charts based on period
        this.updateCharts();
    }

    switchChart(chartType) {
        // Update chart control buttons
        document.querySelectorAll('.chart-controls .chart-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-chart="${chartType}"]`).classList.add('active');
        
        // Update chart display
        this.updatePerformanceChart();
    }

    // Other action methods
    handleImport(method) {
        switch (method) {
            case 'file':
                document.querySelector('.file-input').click();
                break;
            case 'url':
                this.showNotification('URL导入功能开发中...', 'info');
                break;
            case 'marketplace':
                window.location.href = 'strategy-marketplace.html';
                break;
        }
    }

    createGroup() {
        this.showNotification('创建分组功能开发中...', 'info');
    }

    editStrategy() {
        if (this.currentStrategy) {
            window.location.href = `strategy-creation.html?edit=${this.currentStrategy.id}`;
        }
    }

    saveStrategySettings() {
        this.showNotification('策略设置已保存', 'success');
        this.closeStrategyModal();
    }

    executeBatchOperation() {
        const action = document.querySelector('.batch-btn.active')?.dataset.action;
        if (!action) return;

        const count = this.selectedStrategies.size;
        this.showNotification(`批量${this.getActionName(action)} ${count} 个策略`, 'success');
        
        // Execute action on selected strategies
        Array.from(this.selectedStrategies).forEach(strategyId => {
            this.executeStrategyAction(strategyId, action);
        });
        
        this.selectedStrategies.clear();
        this.closeBatchModal();
    }

    getActionName(action) {
        const actionMap = {
            'start': '启动',
            'pause': '暂停',
            'stop': '停止',
            'export': '导出',
            'delete': '删除'
        };
        return actionMap[action] || action;
    }
}

// Initialize the management system when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new StrategyManagement();
});