/**
 * 行情页面跳转逻辑模块
 * 处理现货/合约交易对的跳转和参数传递
 */

class MarketJumpHandler {
    constructor() {
        this.jumpLock = false;
        this.debounceDelay = 500; // 500ms 防重复点击
        this.confirmationDisabled = localStorage.getItem('disableConfirmTrade') === 'true';
        this.riskWarningAccepted = localStorage.getItem('riskWarningAccepted') === 'true';
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupRiskWarningModal();
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 绑定表格行点击事件
        document.addEventListener('click', (e) => {
            const row = e.target.closest('tr[data-symbol]');
            if (row && !this.isInteractiveElement(e.target)) {
                this.handleRowClick(row, e);
            }
        });

        // 绑定交易按钮点击事件
        document.addEventListener('click', (e) => {
            const btn = e.target.closest('.trade-btn');
            if (btn) {
                this.handleTradeButtonClick(btn, e);
            }
        });
    }

    /**
     * 检查是否为交互元素
     */
    isInteractiveElement(element) {
        return element.classList.contains('favorite-btn') ||
               element.classList.contains('trade-btn') ||
               element.closest('.favorite-btn') ||
               element.closest('.trade-btn');
    }

    /**
     * 处理表格行点击
     */
    handleRowClick(row, event) {
        if (this.jumpLock) return;

        this.jumpLock = true;
        
        try {
            performance.mark('jump-start');
        } catch (e) {
            // 忽略性能标记错误
        }

        const symbol = row.dataset.symbol;
        const type = row.dataset.type || this.getCurrentTabType();
        
        // 延迟执行，防止重复点击
        setTimeout(() => {
            this.executeJump(symbol, type, row);
            this.jumpLock = false;
        }, this.debounceDelay);
    }

    /**
     * 处理交易按钮点击
     */
    handleTradeButtonClick(btn, event) {
        event.stopPropagation();
        
        if (this.jumpLock) return;
        this.jumpLock = true;

        const symbol = btn.dataset.symbol;
        const type = btn.dataset.type;
        
        setTimeout(() => {
            this.executeJump(symbol, type, btn);
            this.jumpLock = false;
        }, this.debounceDelay);
    }

    /**
     * 获取当前标签页类型
     */
    getCurrentTabType() {
        const activeTab = document.querySelector('.tab-btn.active');
        if (activeTab) {
            return activeTab.dataset.tab;
        }
        return 'spot'; // 默认现货
    }

    /**
     * 执行跳转
     */
    async executeJump(symbol, type, sourceElement) {
        try {
            // 构建跳转URL
            const jumpUrl = this.buildJumpUrl(symbol, type);
            
            // 显示确认对话框
            const confirmed = await this.showConfirmation(symbol, type);
            if (!confirmed) {
                return;
            }

            // 合约交易需要额外的风险提示
            if (type === 'contract' && !this.riskWarningAccepted) {
                const riskAccepted = await this.showRiskWarning();
                if (!riskAccepted) {
                    return;
                }
            }

            // 执行跳转
            this.performJump(jumpUrl, symbol, type);
            
        } catch (error) {
            console.error('跳转失败:', error);
            this.showError('跳转失败，请重试');
        }
    }

    /**
     * 构建跳转URL
     */
    buildJumpUrl(symbol, type) {
        const baseUrl = this.getBaseUrl();
        const params = new URLSearchParams({ symbol: symbol });
        return `${baseUrl}/trade.html?${params.toString()}`;
    }

    /**
     * 智能分割交易对符号
     */
    smartSplitSymbol(symbol) {
        const commonBases = ['BTC', 'ETH', 'BNB', 'SOL', 'ADA', 'XRP', 'DOT', 'DOGE'];
        const commonQuotes = ['USDT', 'USDC', 'BUSD', 'EUR', 'USD'];
        
        // 尝试匹配已知的基准货币
        for (const base of commonBases) {
            if (symbol.startsWith(base)) {
                const quotePart = symbol.slice(base.length);
                if (commonQuotes.includes(quotePart)) {
                    return `${base}/${quotePart}`;
                }
            }
        }
        
        // 默认处理方式
        if (symbol.length > 8) {
            return `${symbol.slice(0, -4)}/${symbol.slice(-4)}`;
        } else if (symbol.length > 4) {
            return `${symbol.slice(0, 3)}/${symbol.slice(3)}`;
        }
        
        return `${symbol}/USDT`; // 默认USDT
    }

    /**
     * 获取基础URL
     */
    getBaseUrl() {
        const currentOrigin = window.location.origin;
        const currentPath = window.location.pathname;
        
        // 处理不同的部署环境
        if (currentPath.includes('/coin-ai/')) {
            return currentOrigin + '/coin-ai/public';
        } else if (currentPath.includes('/public/')) {
            return currentOrigin + '/public';
        }
        
        return currentOrigin;
    }

    /**
     * 显示确认对话框
     */
    async showConfirmation(symbol, type) {
        if (this.confirmationDisabled) {
            return true;
        }

        const typeText = type === 'spot' ? '现货' : '合约';
        const message = `确认交易 ${symbol} (${typeText})？`;
        
        return new Promise((resolve) => {
            const confirmed = confirm(message);
            resolve(confirmed);
        });
    }

    /**
     * 显示风险提示
     */
    async showRiskWarning() {
        return new Promise((resolve) => {
            const modal = document.getElementById('risk-warning-modal');
            const acceptBtn = document.getElementById('accept-risk');
            const cancelBtn = document.getElementById('cancel-contract');
            const dontShowAgain = document.getElementById('dont-show-again');
            const closeBtn = document.getElementById('close-risk-modal');

            if (!modal) {
                resolve(true);
                return;
            }

            modal.classList.add('active');

            const cleanup = () => {
                modal.classList.remove('active');
                acceptBtn.removeEventListener('click', handleAccept);
                cancelBtn.removeEventListener('click', handleCancel);
                closeBtn.removeEventListener('click', handleCancel);
            };

            const handleAccept = () => {
                if (dontShowAgain.checked) {
                    localStorage.setItem('riskWarningAccepted', 'true');
                    this.riskWarningAccepted = true;
                }
                cleanup();
                resolve(true);
            };

            const handleCancel = () => {
                cleanup();
                resolve(false);
            };

            acceptBtn.addEventListener('click', handleAccept);
            cancelBtn.addEventListener('click', handleCancel);
            closeBtn.addEventListener('click', handleCancel);

            // 点击背景关闭
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    handleCancel();
                }
            });
        });
    }

    /**
     * 执行页面跳转
     */
    performJump(url, symbol, type) {
        try {
            // 记录跳转信息
            sessionStorage.setItem('lastJumpSymbol', symbol);
            sessionStorage.setItem('lastJumpType', type);
            sessionStorage.setItem('jumpTimestamp', Date.now().toString());
            
            // 执行跳转
            window.location.href = url;
            
        } catch (error) {
            console.error('页面跳转失败:', error);
            throw new Error('页面跳转失败');
        }
    }

    /**
     * 显示错误信息
     */
    showError(message) {
        // 简单的错误提示
        alert(message);
    }

    /**
     * 设置风险提示弹窗
     */
    setupRiskWarningModal() {
        // 检查是否已经接受风险提示
        if (localStorage.getItem('riskWarningAccepted') === 'true') {
            this.riskWarningAccepted = true;
        }
    }

    /**
     * 重置跳转锁（用于错误恢复）
     */
    resetJumpLock() {
        this.jumpLock = false;
    }

    /**
     * 获取跳转统计信息
     */
    getJumpStats() {
        return {
            jumpLock: this.jumpLock,
            confirmationDisabled: this.confirmationDisabled,
            riskWarningAccepted: this.riskWarningAccepted,
            lastJumpSymbol: sessionStorage.getItem('lastJumpSymbol'),
            lastJumpType: sessionStorage.getItem('lastJumpType'),
            jumpTimestamp: sessionStorage.getItem('jumpTimestamp')
        };
    }
}

// 初始化跳转处理器
let marketJumpHandler;

function initMarketJump() {
    if (!marketJumpHandler) {
        marketJumpHandler = new MarketJumpHandler();
    }
    return marketJumpHandler;
}

// 导出功能
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MarketJumpHandler,
        initMarketJump
    };
} else {
    // 浏览器环境
    window.MarketJump = {
        MarketJumpHandler,
        initMarketJump,
        handler: null
    };
    
    // 自动初始化
    document.addEventListener('DOMContentLoaded', () => {
        window.MarketJump.handler = initMarketJump();
    });
}
