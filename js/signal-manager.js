/**
 * 实时信号管理器
 * 负责管理策略信号的实时监控和广播
 */

class SignalManager {
    constructor() {
        this.activeStrategies = new Map(); // 存储活跃策略
        this.signalCallbacks = []; // 信号回调函数数组
        this.websocket = null; // WebSocket连接
        this.reconnectInterval = 5000; // 重连间隔
        this.isConnected = false;
        this.signalHistory = []; // 信号历史记录
        this.maxHistorySize = 1000; // 最大历史记录数
        
        this.init();
    }

    /**
     * 初始化信号管理器
     */
    init() {
        this.setupWebSocket();
        this.setupEventListeners();
        this.loadActiveStrategies();
    }

    /**
     * 设置WebSocket连接
     */
    setupWebSocket() {
        const wsUrl = `ws://${window.location.host}/ws/signals`;
        
        try {
            this.websocket = new WebSocket(wsUrl);
            
            this.websocket.onopen = () => {
                console.log('信号WebSocket连接已建立');
                this.isConnected = true;
                this.subscribeToActiveStrategies();
            };

            this.websocket.onmessage = (event) => {
                try {
                    const signal = JSON.parse(event.data);
                    this.handleIncomingSignal(signal);
                } catch (error) {
                    console.error('解析信号数据失败:', error);
                }
            };

            this.websocket.onclose = () => {
                console.log('信号WebSocket连接已关闭');
                this.isConnected = false;
                this.attemptReconnect();
            };

            this.websocket.onerror = (error) => {
                console.error('WebSocket错误:', error);
                this.isConnected = false;
            };

        } catch (error) {
            console.error('创建WebSocket连接失败:', error);
            this.attemptReconnect();
        }
    }

    /**
     * 尝试重新连接WebSocket
     */
    attemptReconnect() {
        setTimeout(() => {
            console.log('尝试重新连接WebSocket...');
            this.setupWebSocket();
        }, this.reconnectInterval);
    }

    /**
     * 订阅活跃策略
     */
    subscribeToActiveStrategies() {
        if (!this.isConnected) return;

        const strategyIds = Array.from(this.activeStrategies.keys());
        if (strategyIds.length > 0) {
            const message = {
                type: 'subscribe',
                strategyIds: strategyIds
            };
            this.websocket.send(JSON.stringify(message));
        }
    }

    /**
     * 设置事件监听器
     */
    setupEventListeners() {
        // 监听本地存储变化，实现跨页面通信
        window.addEventListener('storage', (event) => {
            if (event.key === 'newTradingSignal') {
                try {
                    const signal = JSON.parse(event.newValue);
                    this.broadcastSignal(signal);
                } catch (error) {
                    console.error('解析本地存储信号失败:', error);
                }
            }
        });

        // 监听页面可见性变化，优化性能
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.pauseMonitoring();
            } else {
                this.resumeMonitoring();
            }
        });
    }

    /**
     * 加载活跃策略
     */
    loadActiveStrategies() {
        try {
            const savedStrategies = localStorage.getItem('activeStrategies');
            if (savedStrategies) {
                const strategies = JSON.parse(savedStrategies);
                strategies.forEach(strategy => {
                    this.activeStrategies.set(strategy.id, strategy);
                });
            }
        } catch (error) {
            console.error('加载活跃策略失败:', error);
        }
    }

    /**
     * 启动策略监控
     */
    async startStrategyMonitoring(strategyId, strategyData = null) {
        try {
            let strategy = strategyData;
            
            // 如果未提供策略数据，从后端获取
            if (!strategy) {
                strategy = await this.fetchStrategy(strategyId);
            }

            if (!strategy) {
                console.error('策略不存在:', strategyId);
                return false;
            }

            // 添加到活跃策略列表
            this.activeStrategies.set(strategyId, {
                id: strategyId,
                name: strategy.name,
                startTime: new Date().toISOString(),
                status: 'running',
                lastSignal: null,
                signalCount: 0
            });

            // 保存到本地存储
            this.saveActiveStrategies();

            // 订阅WebSocket信号
            if (this.isConnected) {
                const message = {
                    type: 'subscribe',
                    strategyIds: [strategyId]
                };
                this.websocket.send(JSON.stringify(message));
            }

            // 广播策略启动事件
            this.broadcastEvent('strategy:started', { strategyId, strategy });
            
            console.log(`策略监控已启动: ${strategy.name} (${strategyId})`);
            return true;

        } catch (error) {
            console.error('启动策略监控失败:', error);
            return false;
        }
    }

    /**
     * 停止策略监控
     */
    async stopStrategyMonitoring(strategyId) {
        try {
            if (!this.activeStrategies.has(strategyId)) {
                console.warn('策略未在监控中:', strategyId);
                return false;
            }

            const strategy = this.activeStrategies.get(strategyId);
            this.activeStrategies.delete(strategyId);

            // 保存到本地存储
            this.saveActiveStrategies();

            // 取消WebSocket订阅
            if (this.isConnected) {
                const message = {
                    type: 'unsubscribe',
                    strategyIds: [strategyId]
                };
                this.websocket.send(JSON.stringify(message));
            }

            // 广播策略停止事件
            this.broadcastEvent('strategy:stopped', { strategyId, strategy });
            
            console.log(`策略监控已停止: ${strategy.name} (${strategyId})`);
            return true;

        } catch (error) {
            console.error('停止策略监控失败:', error);
            return false;
        }
    }

    /**
     * 处理传入信号
     */
    handleIncomingSignal(signal) {
        try {
            // 验证信号格式
            if (!this.validateSignal(signal)) {
                console.warn('无效的信号格式:', signal);
                return;
            }

            // 添加到历史记录
            this.addToHistory(signal);

            // 更新策略统计
            this.updateStrategyStats(signal);

            // 广播信号到所有监听器
            this.broadcastSignal(signal);

            // 显示通知
            this.showSignalNotification(signal);

            console.log('收到新信号:', signal);

        } catch (error) {
            console.error('处理信号失败:', error);
        }
    }

    /**
     * 验证信号格式
     */
    validateSignal(signal) {
        return signal &&
               signal.id &&
               signal.strategyId &&
               signal.type &&
               signal.symbol &&
               typeof signal.price === 'number' &&
               typeof signal.quantity === 'number' &&
               signal.timestamp;
    }

    /**
     * 添加到历史记录
     */
    addToHistory(signal) {
        this.signalHistory.push({
            ...signal,
            receivedAt: new Date().toISOString()
        });

        // 限制历史记录大小
        if (this.signalHistory.length > this.maxHistorySize) {
            this.signalHistory = this.signalHistory.slice(-this.maxHistorySize);
        }

        // 保存到本地存储
        localStorage.setItem('signalHistory', JSON.stringify(this.signalHistory));
    }

    /**
     * 更新策略统计
     */
    updateStrategyStats(signal) {
        const strategy = this.activeStrategies.get(signal.strategyId);
        if (strategy) {
            strategy.lastSignal = signal.timestamp;
            strategy.signalCount = (strategy.signalCount || 0) + 1;
            this.activeStrategies.set(signal.strategyId, strategy);
            this.saveActiveStrategies();
        }
    }

    /**
     * 广播信号
     */
    broadcastSignal(signal) {
        // 使用自定义事件广播
        const event = new CustomEvent('storage:newTradingSignal', {
            detail: signal
        });
        window.dispatchEvent(event);

        // 保存到本地存储（用于跨页面通信）
        localStorage.setItem('newTradingSignal', JSON.stringify(signal));

        // 调用注册的回调函数
        this.signalCallbacks.forEach(callback => {
            try {
                callback(signal);
            } catch (error) {
                console.error('信号回调函数执行失败:', error);
            }
        });
    }

    /**
     * 广播事件
     */
    broadcastEvent(eventType, data) {
        const event = new CustomEvent(`signalManager:${eventType}`, {
            detail: data
        });
        window.dispatchEvent(event);
    }

    /**
     * 显示信号通知
     */
    showSignalNotification(signal) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const title = `交易信号: ${signal.type.toUpperCase()}`;
            const options = {
                body: `${signal.symbol} @ $${signal.price.toFixed(2)}`,
                icon: '/favicon.ico',
                badge: '/favicon.ico',
                tag: signal.id,
                requireInteraction: true
            };
            
            new Notification(title, options);
        }
    }

    /**
     * 注册信号回调
     */
    onSignal(callback) {
        if (typeof callback === 'function') {
            this.signalCallbacks.push(callback);
        }
    }

    /**
     * 移除信号回调
     */
    offSignal(callback) {
        const index = this.signalCallbacks.indexOf(callback);
        if (index > -1) {
            this.signalCallbacks.splice(index, 1);
        }
    }

    /**
     * 获取活跃策略
     */
    getActiveStrategies() {
        return Array.from(this.activeStrategies.values());
    }

    /**
     * 获取信号历史
     */
    getSignalHistory(strategyId = null) {
        if (strategyId) {
            return this.signalHistory.filter(signal => signal.strategyId === strategyId);
        }
        return [...this.signalHistory];
    }

    /**
     * 获取策略统计
     */
    getStrategyStats(strategyId) {
        const strategy = this.activeStrategies.get(strategyId);
        if (!strategy) return null;

        const signals = this.getSignalHistory(strategyId);
        return {
            strategyId,
            name: strategy.name,
            startTime: strategy.startTime,
            signalCount: signals.length,
            lastSignal: strategy.lastSignal,
            buySignals: signals.filter(s => s.type === 'buy').length,
            sellSignals: signals.filter(s => s.type === 'sell').length,
            avgConfidence: signals.reduce((sum, s) => sum + (s.confidence || 0), 0) / signals.length || 0
        };
    }

    /**
     * 暂停监控
     */
    pauseMonitoring() {
        console.log('信号监控已暂停');
        // 可以在这里实现更复杂的暂停逻辑
    }

    /**
     * 恢复监控
     */
    resumeMonitoring() {
        console.log('信号监控已恢复');
        // 重新订阅活跃策略
        this.subscribeToActiveStrategies();
    }

    /**
     * 保存活跃策略
     */
    saveActiveStrategies() {
        const strategies = Array.from(this.activeStrategies.values());
        localStorage.setItem('activeStrategies', JSON.stringify(strategies));
    }

    /**
     * 从后端获取策略
     */
    async fetchStrategy(strategyId) {
        try {
            const response = await fetch(`/api/strategies/${strategyId}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('获取策略失败:', error);
            return null;
        }
    }

    /**
     * 清除历史记录
     */
    clearHistory() {
        this.signalHistory = [];
        localStorage.removeItem('signalHistory');
        console.log('信号历史已清除');
    }

    /**
     * 销毁信号管理器
     */
    destroy() {
        // 停止所有监控
        const strategyIds = Array.from(this.activeStrategies.keys());
        strategyIds.forEach(id => this.stopStrategyMonitoring(id));

        // 关闭WebSocket连接
        if (this.websocket) {
            this.websocket.close();
        }

        // 清除事件监听器
        this.signalCallbacks = [];

        console.log('信号管理器已销毁');
    }
}

// 创建全局信号管理器实例
window.signalManager = new SignalManager();