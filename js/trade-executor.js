/**
 * 交易执行器
 * 负责执行交易信号、管理仓位和处理交易所交互
 */

class TradeExecutor {
    constructor() {
        this.exchanges = new Map(); // 交易所实例
        this.positions = new Map(); // 当前持仓
        this.orders = new Map(); // 订单记录
        this.balance = new Map(); // 账户余额
        this.riskManager = new RiskManager();
        this.performanceTracker = new PerformanceTracker();
        this.isInitialized = false;
        
        this.init();
    }

    /**
     * 初始化交易执行器
     */
    async init() {
        try {
            await this.loadConfiguration();
            await this.initializeExchanges();
            await this.loadPositions();
            await this.loadBalance();
            
            this.isInitialized = true;
            console.log('交易执行器初始化完成');
            
        } catch (error) {
            console.error('交易执行器初始化失败:', error);
            throw error;
        }
    }

    /**
     * 加载配置
     */
    async loadConfiguration() {
        try {
            const response = await fetch('/api/config/trading');
            const config = await response.json();
            
            this.riskManager.setConfiguration(config.riskManagement);
            this.performanceTracker.setConfiguration(config.performance);
            
        } catch (error) {
            console.warn('加载交易配置失败，使用默认配置:', error);
            // 使用默认配置
            this.riskManager.setConfiguration({
                maxPositionSize: 0.1,
                dailyLossLimit: 0.05,
                maxLeverage: 10,
                stopLossPercentage: 0.02,
                takeProfitPercentage: 0.05
            });
        }
    }

    /**
     * 初始化交易所
     */
    async initializeExchanges() {
        // 这里可以初始化多个交易所
        // 目前使用模拟交易所
        this.exchanges.set('simulation', new SimulationExchange());
        
        // 实际交易所初始化（需要API密钥）
        // this.exchanges.set('binance', new BinanceExchange(apiKey, apiSecret));
        // this.exchanges.set('okx', new OKXExchange(apiKey, apiSecret));
    }

    /**
     * 加载持仓数据
     */
    async loadPositions() {
        try {
            const savedPositions = localStorage.getItem('tradePositions');
            if (savedPositions) {
                const positions = JSON.parse(savedPositions);
                positions.forEach(pos => {
                    this.positions.set(pos.id, pos);
                });
            }
        } catch (error) {
            console.error('加载持仓数据失败:', error);
        }
    }

    /**
     * 加载账户余额
     */
    async loadBalance() {
        try {
            const savedBalance = localStorage.getItem('accountBalance');
            if (savedBalance) {
                const balance = JSON.parse(savedBalance);
                Object.entries(balance).forEach(([asset, amount]) => {
                    this.balance.set(asset, amount);
                });
            } else {
                // 初始化默认余额
                this.balance.set('USDT', 10000); // 默认10000 USDT
                this.balance.set('BTC', 0);
                this.balance.set('ETH', 0);
            }
        } catch (error) {
            console.error('加载账户余额失败:', error);
        }
    }

    /**
     * 执行交易信号
     */
    async executeSignal(signal) {
        if (!this.isInitialized) {
            throw new Error('交易执行器未初始化');
        }

        try {
            console.log('执行交易信号:', signal);

            // 1. 风险检查
            const riskCheck = await this.riskManager.checkRisk(signal, this);
            if (!riskCheck.allowed) {
                throw new Error(`风险检查失败: ${riskCheck.reason}`);
            }

            // 2. 获取交易所
            const exchange = this.getExchange(signal.exchange || 'simulation');
            if (!exchange) {
                throw new Error('交易所不可用');
            }

            // 3. 执行交易
            let result;
            switch (signal.type) {
                case 'buy':
                case 'long':
                    result = await this.executeBuy(signal, exchange);
                    break;
                case 'sell':
                case 'short':
                    result = await this.executeSell(signal, exchange);
                    break;
                case 'close_long':
                    result = await this.executeCloseLong(signal, exchange);
                    break;
                case 'close_short':
                    result = await this.executeCloseShort(signal, exchange);
                    break;
                default:
                    throw new Error(`不支持的交易类型: ${signal.type}`);
            }

            // 4. 更新持仓和余额
            await this.updatePositions(result);
            await this.updateBalance(result);

            // 5. 记录交易
            this.recordOrder(result);

            // 6. 性能跟踪
            this.performanceTracker.recordTrade(result);

            // 7. 广播交易结果
            this.broadcastTradeResult(result);

            console.log('交易执行成功:', result);
            return result;

        } catch (error) {
            console.error('交易执行失败:', error);
            this.recordFailedTrade(signal, error.message);
            throw error;
        }
    }

    /**
     * 执行买入
     */
    async executeBuy(signal, exchange) {
        const order = {
            id: generateOrderId(),
            type: 'market',
            side: 'buy',
            symbol: signal.symbol,
            quantity: signal.quantity,
            price: signal.price,
            timestamp: new Date().toISOString(),
            signalId: signal.id,
            strategyId: signal.strategyId
        };

        return await exchange.createOrder(order);
    }

    /**
     * 执行卖出
     */
    async executeSell(signal, exchange) {
        const order = {
            id: generateOrderId(),
            type: 'market',
            side: 'sell',
            symbol: signal.symbol,
            quantity: signal.quantity,
            price: signal.price,
            timestamp: new Date().toISOString(),
            signalId: signal.id,
            strategyId: signal.strategyId
        };

        return await exchange.createOrder(order);
    }

    /**
     * 执行平多
     */
    async executeCloseLong(signal, exchange) {
        const position = this.getPosition(signal.symbol);
        if (!position || position.side !== 'long') {
            throw new Error('没有可平的多头仓位');
        }

        const order = {
            id: generateOrderId(),
            type: 'market',
            side: 'sell',
            symbol: signal.symbol,
            quantity: Math.min(signal.quantity, position.quantity),
            price: signal.price,
            timestamp: new Date().toISOString(),
            signalId: signal.id,
            strategyId: signal.strategyId,
            reduceOnly: true
        };

        return await exchange.createOrder(order);
    }

    /**
     * 执行平空
     */
    async executeCloseShort(signal, exchange) {
        const position = this.getPosition(signal.symbol);
        if (!position || position.side !== 'short') {
            throw new Error('没有可平的空头仓位');
        }

        const order = {
            id: generateOrderId(),
            type: 'market',
            side: 'buy',
            symbol: signal.symbol,
            quantity: Math.min(signal.quantity, position.quantity),
            price: signal.price,
            timestamp: new Date().toISOString(),
            signalId: signal.id,
            strategyId: signal.strategyId,
            reduceOnly: true
        };

        return await exchange.createOrder(order);
    }

    /**
     * 更新持仓
     */
    async updatePositions(tradeResult) {
        const { symbol, side, quantity, price, fee } = tradeResult;
        const positionKey = `${symbol}_${side}`;
        
        let position = this.positions.get(positionKey);
        
        if (!position) {
            // 新建持仓
            position = {
                id: generatePositionId(),
                symbol: symbol,
                side: side,
                quantity: 0,
                entryPrice: 0,
                currentPrice: price,
                unrealizedPnl: 0,
                realizedPnl: 0,
                timestamp: new Date().toISOString(),
                orders: []
            };
        }

        // 更新持仓数量
        const oldQuantity = position.quantity;
        position.quantity += (side === 'buy' ? quantity : -quantity);
        
        // 更新平均入场价格
        if (oldQuantity === 0) {
            position.entryPrice = price;
        } else {
            position.entryPrice = (position.entryPrice * oldQuantity + price * quantity) / (oldQuantity + quantity);
        }

        // 更新已实现盈亏
        position.realizedPnl -= fee;

        // 添加订单记录
        position.orders.push(tradeResult.id);

        // 如果持仓数量为0，删除持仓
        if (Math.abs(position.quantity) < 0.000001) {
            this.positions.delete(positionKey);
        } else {
            this.positions.set(positionKey, position);
        }

        // 保存到本地存储
        this.savePositions();
    }

    /**
     * 更新余额
     */
    async updateBalance(tradeResult) {
        const { symbol, side, quantity, price, fee } = tradeResult;
        const [baseAsset, quoteAsset] = symbol.split('/');

        if (side === 'buy') {
            // 买入：减少quote资产，增加base资产
            const quoteAmount = quantity * price + fee;
            const currentQuote = this.balance.get(quoteAsset) || 0;
            this.balance.set(quoteAsset, currentQuote - quoteAmount);

            const currentBase = this.balance.get(baseAsset) || 0;
            this.balance.set(baseAsset, currentBase + quantity);
        } else {
            // 卖出：减少base资产，增加quote资产
            const quoteAmount = quantity * price - fee;
            const currentQuote = this.balance.get(quoteAsset) || 0;
            this.balance.set(quoteAsset, currentQuote + quoteAmount);

            const currentBase = this.balance.get(baseAsset) || 0;
            this.balance.set(baseAsset, currentBase - quantity);
        }

        this.saveBalance();
    }

    /**
     * 获取交易所
     */
    getExchange(name) {
        return this.exchanges.get(name);
    }

    /**
     * 获取持仓
     */
    getPosition(symbol) {
        for (const position of this.positions.values()) {
            if (position.symbol === symbol) {
                return position;
            }
        }
        return null;
    }

    /**
     * 获取所有持仓
     */
    getAllPositions() {
        return Array.from(this.positions.values());
    }

    /**
     * 获取余额
     */
    getBalance(asset = null) {
        if (asset) {
            return this.balance.get(asset) || 0;
        }
        return Object.fromEntries(this.balance);
    }

    /**
     * 记录订单
     */
    recordOrder(order) {
        this.orders.set(order.id, order);
        this.saveOrders();
    }

    /**
     * 记录失败的交易
     */
    recordFailedTrade(signal, error) {
        const failedTrade = {
            id: generateOrderId(),
            signal: signal,
            error: error,
            timestamp: new Date().toISOString()
        };

        // 保存失败记录
        let failedTrades = JSON.parse(localStorage.getItem('failedTrades') || '[]');
        failedTrades.push(failedTrade);
        localStorage.setItem('failedTrades', JSON.stringify(failedTrades));

        // 广播失败事件
        this.broadcastEvent('trade:failed', failedTrade);
    }

    /**
     * 广播交易结果
     */
    broadcastTradeResult(result) {
        this.broadcastEvent('trade:executed', result);
    }

    /**
     * 广播事件
     */
    broadcastEvent(eventType, data) {
        const event = new CustomEvent(`tradeExecutor:${eventType}`, {
            detail: data
        });
        window.dispatchEvent(event);
    }

    /**
     * 保存数据到本地存储
     */
    savePositions() {
        const positions = Array.from(this.positions.values());
        localStorage.setItem('tradePositions', JSON.stringify(positions));
    }

    saveBalance() {
        const balance = Object.fromEntries(this.balance);
        localStorage.setItem('accountBalance', JSON.stringify(balance));
    }

    saveOrders() {
        const orders = Array.from(this.orders.values());
        localStorage.setItem('tradeOrders', JSON.stringify(orders));
    }

    /**
     * 获取交易统计
     */
    getTradingStats() {
        return this.performanceTracker.getStats();
    }

    /**
     * 销毁交易执行器
     */
    destroy() {
        this.isInitialized = false;
        console.log('交易执行器已销毁');
    }
}

/**
 * 风险管理器
 */
class RiskManager {
    constructor() {
        this.config = {};
        this.dailyTrades = 0;
        this.dailyLoss = 0;
        this.lastResetDate = new Date().toDateString();
    }

    setConfiguration(config) {
        this.config = config;
    }

    async checkRisk(signal, executor) {
        // 检查每日交易限制
        this.resetDailyStatsIfNeeded();
        
        if (this.config.maxDailyTrades && this.dailyTrades >= this.config.maxDailyTrades) {
            return { allowed: false, reason: '超过每日交易限制' };
        }

        // 检查每日亏损限制
        if (this.config.dailyLossLimit && this.dailyLoss >= this.config.dailyLossLimit) {
            return { allowed: false, reason: '超过每日亏损限制' };
        }

        // 检查仓位大小
        const positionSize = signal.quantity * signal.price;
        const totalBalance = Object.values(executor.getBalance()).reduce((sum, val) => sum + val, 0);
        
        if (this.config.maxPositionSize && positionSize > totalBalance * this.config.maxPositionSize) {
            return { allowed: false, reason: '仓位大小超过限制' };
        }

        return { allowed: true };
    }

    resetDailyStatsIfNeeded() {
        const currentDate = new Date().toDateString();
        if (currentDate !== this.lastResetDate) {
            this.dailyTrades = 0;
            this.dailyLoss = 0;
            this.lastResetDate = currentDate;
        }
    }

    recordTrade(trade) {
        this.dailyTrades++;
        if (trade.realizedPnl < 0) {
            this.dailyLoss += Math.abs(trade.realizedPnl);
        }
    }
}

/**
 * 性能跟踪器
 */
class PerformanceTracker {
    constructor() {
        this.trades = [];
        this.stats = {
            totalTrades: 0,
            winningTrades: 0,
            losingTrades: 0,
            totalProfit: 0,
            totalLoss: 0,
            maxDrawdown: 0,
            sharpeRatio: 0
        };
    }

    setConfiguration(config) {
        this.config = config;
    }

    recordTrade(trade) {
        this.trades.push(trade);
        this.updateStats(trade);
    }

    updateStats(trade) {
        this.stats.totalTrades++;
        
        if (trade.realizedPnl > 0) {
            this.stats.winningTrades++;
            this.stats.totalProfit += trade.realizedPnl;
        } else {
            this.stats.losingTrades++;
            this.stats.totalLoss += Math.abs(trade.realizedPnl);
        }
    }

    getStats() {
        const winRate = this.stats.totalTrades > 0 ? this.stats.winningTrades / this.stats.totalTrades : 0;
        const profitFactor = this.stats.totalLoss > 0 ? this.stats.totalProfit / this.stats.totalLoss : 0;
        
        return {
            ...this.stats,
            winRate: winRate,
            profitFactor: profitFactor,
            netProfit: this.stats.totalProfit - this.stats.totalLoss
        };
    }
}

/**
 * 模拟交易所
 */
class SimulationExchange {
    async createOrder(order) {
        // 模拟订单执行
        const executionPrice = order.price * (1 + (Math.random() - 0.5) * 0.001); // 添加滑点
        const fee = order.quantity * executionPrice * 0.001; // 0.1%手续费
        
        return {
            ...order,
            id: generateOrderId(),
            status: 'filled',
            executedPrice: executionPrice,
            executedQuantity: order.quantity,
            fee: fee,
            timestamp: new Date().toISOString(),
            realizedPnl: 0
        };
    }
}

/**
 * 工具函数
 */
function generateOrderId() {
    return `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function generatePositionId() {
    return `position_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// 创建全局交易执行器实例
window.tradeExecutor = new TradeExecutor();