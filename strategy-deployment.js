class StrategyDeployment {
    constructor() {
        this.currentEnvironment = 'demo';
        this.selectedAccount = '';
        this.deploymentConfig = {};
        this.isDeploying = false;
        this.currentStep = 0;
        
        this.initializeElements();
        this.bindEvents();
        this.loadConfiguration();
        this.updateSummary();
    }

    initializeElements() {
        // Environment selection
        this.envOptions = document.querySelectorAll('.env-option');
        
        // Account selection
        this.tradingAccount = document.getElementById('tradingAccount');
        
        // Allocation inputs
        this.allocationAmount = document.getElementById('allocationAmount');
        this.accountBalance = document.querySelector('.account-balance');
        this.allocationPercentage = document.querySelector('.allocation-percentage');
        
        // Risk controls
        this.maxDrawdown = document.getElementById('maxDrawdown');
        this.dailyLossLimit = document.getElementById('dailyLossLimit');
        this.stopLossEnabled = document.getElementById('stopLossEnabled');
        
        // Risk acceptance
        this.riskAcknowledged = document.getElementById('riskAcknowledged');
        
        // Deploy button
        this.deployButton = document.getElementById('deployButton');
        
        // Summary elements
        this.summaryEnvironment = document.getElementById('summaryEnvironment');
        this.summaryAccount = document.getElementById('summaryAccount');
        this.summaryAllocation = document.getElementById('summaryAllocation');
        this.summaryRisk = document.getElementById('summaryRisk');
        
        // Modal elements
        this.deploymentModal = document.getElementById('deploymentModal');
        this.successModal = document.getElementById('successModal');
        this.deploymentProgress = document.getElementById('deploymentProgress');
        this.deploymentProgressText = document.getElementById('deploymentProgressText');
        this.deploymentStatus = document.getElementById('deploymentStatus');
        
        // Deployment steps
        this.deploymentSteps = document.querySelectorAll('.step');
        
        // Strategy info
        this.strategyId = document.getElementById('strategyId');
        this.startTime = document.getElementById('startTime');
    }

    bindEvents() {
        // Environment selection
        this.envOptions.forEach(option => {
            option.addEventListener('click', (e) => this.selectEnvironment(e));
        });
        
        // Account selection
        this.tradingAccount.addEventListener('change', () => this.updateAccountInfo());
        
        // Allocation amount
        this.allocationAmount.addEventListener('input', () => this.updateAllocation());
        
        // Risk controls
        this.maxDrawdown.addEventListener('input', () => this.updateRiskSummary());
        this.dailyLossLimit.addEventListener('input', () => this.updateRiskSummary());
        this.stopLossEnabled.addEventListener('change', () => this.updateRiskSummary());
        
        // Risk acceptance
        this.riskAcknowledged.addEventListener('change', () => this.updateDeployButton());
        
        // Deploy button
        this.deployButton.addEventListener('click', () => this.startDeployment());
        
        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => this.closeModal(e));
        });
        
        // Modal overlay clicks
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => this.closeModal(e));
        });
    }

    loadConfiguration() {
        // Load saved configuration from previous steps
        const savedConfig = sessionStorage.getItem('strategyConfig');
        if (savedConfig) {
            this.deploymentConfig = JSON.parse(savedConfig);
            console.log('Loaded deployment configuration:', this.deploymentConfig);
            this.populateReviewData();
        }
        
        // Set default account balance (would come from API in real implementation)
        this.updateAccountBalance();
    }

    populateReviewData() {
        // Populate strategy review section with saved data
        const reviewItems = document.querySelectorAll('.review-item .value');
        if (this.deploymentConfig.strategyName) {
            reviewItems[0].textContent = this.deploymentConfig.strategyName;
        }
        if (this.deploymentConfig.tradingMode) {
            reviewItems[1].textContent = this.deploymentConfig.tradingMode === 'contract' ? '合约交易' : '现货交易';
        }
        if (this.deploymentConfig.strategyType) {
            reviewItems[2].textContent = this.getStrategyTypeName(this.deploymentConfig.strategyType);
        }
        if (this.deploymentConfig.leverage) {
            reviewItems[3].textContent = `${this.deploymentConfig.leverage}x`;
        }
    }

    getStrategyTypeName(type) {
        const typeMap = {
            'trend': '趋势跟踪',
            'mean-reversion': '均值回归',
            'arbitrage': '套利策略',
            'momentum': '动量策略',
            'custom': '自定义策略'
        };
        return typeMap[type] || '未知类型';
    }

    selectEnvironment(event) {
        const option = event.currentTarget;
        const environment = option.dataset.env;
        
        // Update active state
        this.envOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        
        this.currentEnvironment = environment;
        
        // Update UI based on environment
        this.updateEnvironmentUI();
        this.updateSummary();
        
        console.log(`Selected environment: ${environment}`);
    }

    updateEnvironmentUI() {
        const isLive = this.currentEnvironment === 'live';
        
        // Show/hide live-specific elements
        const liveOnlyElements = document.querySelectorAll('.live-only');
        liveOnlyElements.forEach(el => {
            el.style.display = isLive ? 'block' : 'none';
        });
        
        // Update risk warning visibility
        const riskWarning = document.querySelector('.risk-warning');
        if (isLive) {
            riskWarning.style.display = 'block';
        } else {
            riskWarning.style.display = 'none';
            // Auto-accept risk for demo environment
            this.riskAcknowledged.checked = true;
        }
        
        this.updateDeployButton();
    }

    updateAccountInfo() {
        this.selectedAccount = this.tradingAccount.value;
        this.updateAccountBalance();
        this.updateSummary();
    }

    updateAccountBalance() {
        // Simulate different account balances (would come from API in real implementation)
        const accountBalances = {
            'binance-main': 5234.56,
            'binance-sub': 2341.23,
            'okx-main': 8765.43,
            'bybit-main': 3456.78,
            '': 0
        };
        
        const balance = accountBalances[this.selectedAccount] || 0;
        this.accountBalance.textContent = `$${balance.toFixed(2)}`;
        
        this.updateAllocation();
    }

    updateAllocation() {
        const amount = parseFloat(this.allocationAmount.value) || 0;
        const balanceText = this.accountBalance.textContent.replace('$', '').replace(',', '');
        const balance = parseFloat(balanceText) || 0;
        
        const percentage = balance > 0 ? (amount / balance * 100).toFixed(1) : 0;
        this.allocationPercentage.textContent = `${percentage}%`;
        
        // Validate allocation amount
        if (amount > balance) {
            this.allocationAmount.style.borderColor = 'var(--danger)';
            this.allocationAmount.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
        } else {
            this.allocationAmount.style.borderColor = '';
            this.allocationAmount.style.backgroundColor = '';
        }
        
        this.updateSummary();
    }

    updateRiskSummary() {
        const maxDrawdown = this.maxDrawdown.value;
        const dailyLossLimit = this.dailyLossLimit.value;
        const stopLossEnabled = this.stopLossEnabled.checked;
        
        let riskText = '';
        if (stopLossEnabled) {
            riskText = `最大回撤 ${maxDrawdown}%, 日亏损 ${dailyLossLimit}%`;
        } else {
            riskText = `最大回撤 ${maxDrawdown}%`;
        }
        
        this.summaryRisk.textContent = riskText;
    }

    updateSummary() {
        // Update environment
        this.summaryEnvironment.textContent = this.currentEnvironment === 'demo' ? '模拟环境' : '实盘环境';
        
        // Update account
        const accountNames = {
            'binance-main': '币安主账户',
            'binance-sub': '币安子账户',
            'okx-main': 'OKX主账户',
            'bybit-main': 'Bybit主账户',
            '': '未选择'
        };
        this.summaryAccount.textContent = accountNames[this.selectedAccount] || '未选择';
        
        // Update allocation
        const allocation = parseFloat(this.allocationAmount.value) || 0;
        this.summaryAllocation.textContent = `${allocation.toLocaleString()} USDT`;
        
        // Update risk (already handled in updateRiskSummary)
        this.updateRiskSummary();
    }

    updateDeployButton() {
        const isValid = this.validateDeployment();
        this.deployButton.disabled = !isValid;
        
        if (isValid) {
            this.deployButton.classList.remove('btn-disabled');
            this.deployButton.classList.add('btn-primary');
        } else {
            this.deployButton.classList.remove('btn-primary');
            this.deployButton.classList.add('btn-disabled');
        }
    }

    validateDeployment() {
        // Basic validation
        if (this.currentEnvironment === 'live' && !this.selectedAccount) {
            return false;
        }
        
        if (this.currentEnvironment === 'live' && !this.riskAcknowledged.checked) {
            return false;
        }
        
        const allocation = parseFloat(this.allocationAmount.value) || 0;
        if (allocation <= 0) {
            return false;
        }
        
        const balanceText = this.accountBalance.textContent.replace('$', '').replace(',', '');
        const balance = parseFloat(balanceText) || 0;
        if (allocation > balance) {
            return false;
        }
        
        return true;
    }

    async startDeployment() {
        if (!this.validateDeployment()) {
            return;
        }
        
        this.isDeploying = true;
        this.currentStep = 0;
        
        // Show deployment modal
        this.showDeploymentModal();
        
        // Start deployment process
        await this.runDeploymentSteps();
    }

    showDeploymentModal() {
        this.deploymentModal.style.display = 'flex';
        this.resetDeploymentSteps();
        this.updateDeploymentProgress(0);
    }

    resetDeploymentSteps() {
        this.deploymentSteps.forEach(step => {
            step.classList.remove('completed', 'active');
        });
        this.deploymentSteps[0].classList.add('active');
    }

    async runDeploymentSteps() {
        const steps = [
            {
                name: '验证配置',
                description: '检查策略参数和账户设置',
                duration: 2000,
                action: () => this.validateConfiguration()
            },
            {
                name: '连接交易所',
                description: '建立API连接',
                duration: 3000,
                action: () => this.connectExchange()
            },
            {
                name: '安全检查',
                description: '验证资金和风险设置',
                duration: 2500,
                action: () => this.performSecurityCheck()
            },
            {
                name: '启动策略',
                description: '开始自动交易',
                duration: 2000,
                action: () => this.startStrategy()
            }
        ];
        
        for (let i = 0; i < steps.length; i++) {
            if (!this.isDeploying) break;
            
            const step = steps[i];
            this.currentStep = i;
            
            // Update UI
            this.updateDeploymentStep(i);
            this.updateDeploymentStatus(step.name, step.description);
            
            // Perform step action
            try {
                await step.action();
            } catch (error) {
                console.error(`Deployment step ${i + 1} failed:`, error);
                this.handleDeploymentError(error);
                return;
            }
            
            // Wait for step duration
            await this.delay(step.duration);
            
            // Update progress
            const progress = ((i + 1) / steps.length) * 100;
            this.updateDeploymentProgress(progress);
        }
        
        if (this.isDeploying) {
            this.completeDeployment();
        }
    }

    updateDeploymentStep(stepIndex) {
        // Update step states
        this.deploymentSteps.forEach((step, index) => {
            step.classList.remove('active', 'completed');
            if (index < stepIndex) {
                step.classList.add('completed');
            } else if (index === stepIndex) {
                step.classList.add('active');
            }
        });
    }

    updateDeploymentStatus(name, description) {
        this.deploymentStatus.textContent = `${name}: ${description}`;
    }

    updateDeploymentProgress(percent) {
        this.deploymentProgress.style.width = `${percent}%`;
        this.deploymentProgressText.textContent = `${Math.round(percent)}%`;
    }

    async validateConfiguration() {
        console.log('Validating configuration...');
        
        // Simulate configuration validation
        const config = {
            environment: this.currentEnvironment,
            account: this.selectedAccount,
            allocation: parseFloat(this.allocationAmount.value),
            maxDrawdown: parseFloat(this.maxDrawdown.value),
            dailyLossLimit: parseFloat(this.dailyLossLimit.value),
            stopLossEnabled: this.stopLossEnabled.checked,
            strategyConfig: this.deploymentConfig
        };
        
        // Validate API keys for live environment
        if (this.currentEnvironment === 'live') {
            const hasApiKeys = await this.checkApiKeys(this.selectedAccount);
            if (!hasApiKeys) {
                throw new Error('API密钥未配置');
            }
        }
        
        // Validate allocation
        if (config.allocation <= 0) {
            throw new Error('分配金额必须大于0');
        }
        
        console.log('Configuration validation passed');
    }

    async connectExchange() {
        console.log('Connecting to exchange...');
        
        if (this.currentEnvironment === 'demo') {
            // Simulate connection for demo
            await this.delay(1000);
            console.log('Demo environment - connection simulated');
            return;
        }
        
        // Simulate API connection for live environment
        const connectionResult = await this.simulateApiConnection(this.selectedAccount);
        if (!connectionResult.success) {
            throw new Error('交易所连接失败: ' + connectionResult.error);
        }
        
        console.log('Exchange connection established');
    }

    async performSecurityCheck() {
        console.log('Performing security check...');
        
        // Check account permissions
        const permissions = await this.checkAccountPermissions(this.selectedAccount);
        if (!permissions.trading) {
            throw new Error('账户没有交易权限');
        }
        
        // Verify balance
        const balance = await this.getAccountBalance(this.selectedAccount);
        const allocation = parseFloat(this.allocationAmount.value);
        
        if (balance < allocation) {
            throw new Error('账户余额不足');
        }
        
        // Validate risk settings
        const maxDrawdown = parseFloat(this.maxDrawdown.value);
        const dailyLossLimit = parseFloat(this.dailyLossLimit.value);
        
        if (maxDrawdown > 50) {
            throw new Error('最大回撤设置过高');
        }
        
        if (dailyLossLimit > 20) {
            throw new Error('日亏损限制设置过高');
        }
        
        console.log('Security check passed');
    }

    async startStrategy() {
        console.log('Starting strategy...');
        
        // Generate strategy ID
        const strategyId = this.generateStrategyId();
        
        // Create strategy instance
        const strategyData = {
            id: strategyId,
            name: this.deploymentConfig.strategyName || '未命名策略',
            environment: this.currentEnvironment,
            account: this.selectedAccount,
            allocation: parseFloat(this.allocationAmount.value),
            config: this.deploymentConfig,
            riskSettings: {
                maxDrawdown: parseFloat(this.maxDrawdown.value),
                dailyLossLimit: parseFloat(this.dailyLossLimit.value),
                stopLossEnabled: this.stopLossEnabled.checked
            },
            startTime: new Date().toISOString(),
            status: 'running'
        };
        
        // Save strategy data
        this.saveStrategyData(strategyData);
        
        // Update UI with strategy info
        this.strategyId.textContent = strategyId;
        this.startTime.textContent = new Date().toLocaleString('zh-CN');
        
        console.log('Strategy started successfully');
    }

    completeDeployment() {
        this.isDeploying = false;
        
        // Hide deployment modal
        this.deploymentModal.style.display = 'none';
        
        // Show success modal
        this.showSuccessModal();
        
        console.log('Deployment completed successfully');
    }

    handleDeploymentError(error) {
        this.isDeploying = false;
        
        // Show error message
        alert(`部署失败: ${error.message}`);
        
        // Hide deployment modal
        this.deploymentModal.style.display = 'none';
        
        console.error('Deployment failed:', error);
    }

    showSuccessModal() {
        this.successModal.style.display = 'flex';
    }

    closeModal(event) {
        const modal = event.currentTarget.closest('.modal');
        if (modal && !this.isDeploying) {
            modal.style.display = 'none';
        }
    }

    // Simulation methods (would be replaced with real API calls)
    async checkApiKeys(account) {
        // Simulate API key check
        await this.delay(500);
        return true; // Assume keys are valid for demo
    }

    async simulateApiConnection(account) {
        // Simulate API connection
        await this.delay(1500);
        return { success: true }; // Assume connection successful for demo
    }

    async checkAccountPermissions(account) {
        // Simulate permission check
        await this.delay(300);
        return { trading: true, withdrawal: false }; // Assume trading enabled
    }

    async getAccountBalance(account) {
        // Simulate balance check
        await this.delay(200);
        const balanceText = this.accountBalance.textContent.replace('$', '').replace(',', '');
        return parseFloat(balanceText) || 0;
    }

    generateStrategyId() {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        return `STR-${new Date().getFullYear()}-${random}`;
    }

    saveStrategyData(strategyData) {
        // Save to localStorage (would be API call in real implementation)
        const existingStrategies = JSON.parse(localStorage.getItem('runningStrategies') || '[]');
        existingStrategies.push(strategyData);
        localStorage.setItem('runningStrategies', JSON.stringify(existingStrategies));
        
        console.log('Strategy data saved:', strategyData);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Global functions for modal navigation
function closeDeploymentModal() {
    const modal = document.getElementById('deploymentModal');
    modal.style.display = 'none';
}

function closeSuccessModal() {
    const modal = document.getElementById('successModal');
    modal.style.display = 'none';
}

function goToMonitoring() {
    window.location.href = 'strategy-monitoring.html';
}

function goToStrategyCenter() {
    window.location.href = 'index.html';
}

// Initialize the deployment system when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new StrategyDeployment();
});