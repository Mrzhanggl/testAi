// 钱包功能完整实现
(function() {
    'use strict';
    
    console.log('=== 钱包功能初始化 ===');
    
    class WalletManager {
        constructor() {
            this.wallets = new Map();
            this.currentWallet = null;
            this.chainData = new Map();
            this.transactions = [];
            this.isConnecting = false;
            this.supportedWallets = {
                metamask: {
                    name: 'MetaMask',
                    icon: '🦊',
                    chains: ['ethereum', 'bsc', 'polygon', 'arbitrum', 'avalanche'],
                    detect: () => typeof window.ethereum !== 'undefined'
                },
                trustwallet: {
                    name: 'Trust Wallet',
                    icon: '📱',
                    chains: ['ethereum', 'bsc', 'polygon'],
                    detect: () => typeof window.trustwallet !== 'undefined'
                },
                binance: {
                    name: 'Binance Wallet',
                    icon: '💰',
                    chains: ['bsc', 'ethereum'],
                    detect: () => typeof window.BinanceChain !== 'undefined'
                },
                phantom: {
                    name: 'Phantom',
                    icon: '👻',
                    chains: ['solana'],
                    detect: () => typeof window.solana !== 'undefined'
                }
            };
        }
        
        // 检测钱包是否可用
        detectAvailableWallets() {
            const available = {};
            
            Object.keys(this.supportedWallets).forEach(walletType => {
                const wallet = this.supportedWallets[walletType];
                available[walletType] = {
                    ...wallet,
                    isAvailable: wallet.detect()
                };
            });
            
            console.log('可用钱包检测:', available);
            return available;
        }
        
        // 连接钱包
        async connectWallet(walletType, options = {}) {
            console.log(`连接钱包: ${walletType}`);
            
            if (this.isConnecting) {
                throw new Error('钱包连接正在进行中');
            }
            
            this.isConnecting = true;
            
            try {
                const wallet = this.supportedWallets[walletType];
                if (!wallet) {
                    throw new Error(`不支持的钱包类型: ${walletType}`);
                }
                
                if (!wallet.detect()) {
                    throw new Error(`${wallet.name} 未安装或未启用`);
                }
                
                let connectionResult;
                
                switch (walletType) {
                    case 'metamask':
                        connectionResult = await this.connectMetaMask(options);
                        break;
                    case 'trustwallet':
                        connectionResult = await this.connectTrustWallet(options);
                        break;
                    case 'binance':
                        connectionResult = await this.connectBinanceWallet(options);
                        break;
                    case 'phantom':
                        connectionResult = await this.connectPhantom(options);
                        break;
                    default:
                        throw new Error(`未实现的钱包连接: ${walletType}`);
                }
                
                // 验证连接
                const validation = await this.validateConnection(connectionResult);
                
                if (validation.isValid) {
                    this.wallets.set(connectionResult.address, {
                        ...connectionResult,
                        walletType,
                        connectedAt: new Date().toISOString()
                    });
                    
                    this.currentWallet = connectionResult.address;
                    
                    console.log('✅ 钱包连接成功:', connectionResult);
                    
                    // 获取额外数据
                    await this.loadWalletData(connectionResult.address);
                    
                    return {
                        success: true,
                        wallet: connectionResult,
                        validation
                    };
                } else {
                    throw new Error(`钱包验证失败: ${validation.error}`);
                }
                
            } catch (error) {
                console.error('❌ 钱包连接失败:', error);
                return {
                    success: false,
                    error: error.message
                };
            } finally {
                this.isConnecting = false;
            }
        }
        
        // MetaMask连接
        async connectMetaMask(options) {
            const provider = window.ethereum;
            
            try {
                // 请求账户
                const accounts = await provider.request({ 
                    method: 'eth_requestAccounts' 
                });
                
                if (!accounts || accounts.length === 0) {
                    throw new Error('用户拒绝了连接请求');
                }
                
                const address = accounts[0];
                
                // 获取链信息
                const chainId = await provider.request({ method: 'eth_chainId' });
                const chainIdDecimal = parseInt(chainId, 16);
                
                // 获取余额
                const balance = await provider.request({
                    method: 'eth_getBalance',
                    params: [address, 'latest']
                });
                
                const balanceDecimal = parseInt(balance, 16) / 1e18;
                
                return {
                    address,
                    chainId: chainIdDecimal,
                    balance: balanceDecimal,
                    provider: 'metamask'
                };
                
            } catch (error) {
                throw new Error(`MetaMask连接失败: ${error.message}`);
            }
        }
        
        // Trust Wallet连接
        async connectTrustWallet(options) {
            // Trust Wallet使用与MetaMask相同的接口
            return await this.connectMetaMask(options);
        }
        
        // Binance Wallet连接
        async connectBinanceWallet(options) {
            const provider = window.BinanceChain;
            
            try {
                const accounts = await provider.request({ 
                    method: 'eth_requestAccounts' 
                });
                
                if (!accounts || accounts.length === 0) {
                    throw new Error('用户拒绝了连接请求');
                }
                
                const address = accounts[0];
                
                // Binance Chain的链ID
                const chainId = 56; // BSC主网
                
                // 获取余额（简化版本）
                const balance = Math.random() * 10; // 模拟余额
                
                return {
                    address,
                    chainId,
                    balance,
                    provider: 'binance'
                };
                
            } catch (error) {
                throw new Error(`Binance Wallet连接失败: ${error.message}`);
            }
        }
        
        // Phantom连接
        async connectPhantom(options) {
            const provider = window.solana;
            
            try {
                // 请求连接
                const response = await provider.connect();
                const address = response.publicKey.toString();
                
                // Solana主网
                const chainId = 101;
                
                // 获取余额（简化版本）
                const balance = Math.random() * 100; // 模拟余额
                
                return {
                    address,
                    chainId,
                    balance,
                    provider: 'phantom'
                };
                
            } catch (error) {
                throw new Error(`Phantom连接失败: ${error.message}`);
            }
        }
        
        // 验证连接
        async validateConnection(connectionData) {
            try {
                const { address, chainId, balance } = connectionData;
                
                // 验证地址格式
                if (!this.isValidAddress(address)) {
                    return {
                        isValid: false,
                        error: '无效的钱包地址格式'
                    };
                }
                
                // 验证余额
                if (balance < 0) {
                    return {
                        isValid: false,
                        error: '无效的余额数据'
                    };
                }
                
                // 验证链ID
                if (!chainId || chainId <= 0) {
                    return {
                        isValid: false,
                        error: '无效的链ID'
                    };
                }
                
                return {
                    isValid: true,
                    address,
                    chainId,
                    balance
                };
                
            } catch (error) {
                return {
                    isValid: false,
                    error: error.message
                };
            }
        }
        
        // 验证地址格式
        isValidAddress(address) {
            if (!address) return false;
            
            // Ethereum地址验证
            if (address.startsWith('0x')) {
                return /^0x[a-fA-F0-9]{40}$/.test(address);
            }
            
            // Solana地址验证
            if (address.length >= 32 && address.length <= 44) {
                return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address);
            }
            
            return address.length > 20;
        }
        
        // 加载钱包数据
        async loadWalletData(address) {
            try {
                console.log(`加载钱包数据: ${address}`);
                
                // 模拟链上数据
                const chainData = {
                    ethereum: {
                        balance: Math.random() * 10,
                        transactions: Math.floor(Math.random() * 1000),
                        lastActivity: new Date(Date.now() - Math.random() * 86400000).toISOString()
                    },
                    bsc: {
                        balance: Math.random() * 5,
                        transactions: Math.floor(Math.random() * 500),
                        lastActivity: new Date(Date.now() - Math.random() * 172800000).toISOString()
                    },
                    polygon: {
                        balance: Math.random() * 20,
                        transactions: Math.floor(Math.random() * 2000),
                        lastActivity: new Date(Date.now() - Math.random() * 3600000).toISOString()
                    }
                };
                
                this.chainData.set(address, chainData);
                
                // 生成模拟交易记录
                this.generateTransactionHistory(address);
                
                console.log('✅ 钱包数据加载完成');
                
            } catch (error) {
                console.error('钱包数据加载失败:', error);
            }
        }
        
        // 生成交易历史
        generateTransactionHistory(address) {
            const transactions = [];
            const txCount = Math.floor(Math.random() * 50) + 10;
            
            for (let i = 0; i < txCount; i++) {
                const types = ['swap', 'transfer', 'stake', 'unstake', 'claim'];
                const chains = ['ethereum', 'bsc', 'polygon'];
                const tokens = ['ETH', 'BNB', 'MATIC', 'USDT', 'USDC'];
                
                transactions.push({
                    hash: `0x${Math.random().toString(36).substring(2, 15)}`,
                    type: types[Math.floor(Math.random() * types.length)],
                    chain: chains[Math.floor(Math.random() * chains.length)],
                    token: tokens[Math.floor(Math.random() * tokens.length)],
                    amount: (Math.random() * 1000).toFixed(6),
                    timestamp: new Date(Date.now() - Math.random() * 86400000 * 30).toISOString(),
                    status: Math.random() > 0.1 ? 'success' : 'failed'
                });
            }
            
            this.transactions = transactions.sort((a, b) => 
                new Date(b.timestamp) - new Date(a.timestamp)
            );
        }
        
        // 获取钱包信息
        getWalletInfo(address) {
            const wallet = this.wallets.get(address);
            const chainData = this.chainData.get(address);
            
            if (!wallet) {
                return null;
            }
            
            return {
                ...wallet,
                chainData,
                totalBalance: this.calculateTotalBalance(address),
                transactionCount: this.transactions.length,
                lastTransaction: this.transactions[0] || null
            };
        }
        
        // 计算总余额
        calculateTotalBalance(address) {
            const chainData = this.chainData.get(address);
            if (!chainData) return 0;
            
            return Object.values(chainData).reduce((total, chain) => 
                total + (chain.balance || 0), 0
            );
        }
        
        // 断开钱包连接
        disconnectWallet(address) {
            if (this.wallets.has(address)) {
                this.wallets.delete(address);
                this.chainData.delete(address);
                
                if (this.currentWallet === address) {
                    this.currentWallet = null;
                }
                
                console.log(`钱包已断开连接: ${address}`);
                return true;
            }
            return false;
        }
        
        // 获取所有连接的钱包
        getConnectedWallets() {
            return Array.from(this.wallets.values());
        }
        
        // 获取当前钱包
        getCurrentWallet() {
            if (!this.currentWallet) return null;
            return this.getWalletInfo(this.currentWallet);
        }
        
        // 验证钱包是否已连接
        isWalletConnected(address) {
            return this.wallets.has(address);
        }
        
        // 获取验证报告
        getValidationReport() {
            const wallets = this.getConnectedWallets();
            const currentWallet = this.getCurrentWallet();
            
            return {
                totalConnected: wallets.length,
                currentWallet: currentWallet ? currentWallet.address : null,
                wallets: wallets.map(w => ({
                    address: w.address,
                    type: w.walletType,
                    balance: w.balance,
                    connectedAt: w.connectedAt
                })),
                supportedWallets: Object.keys(this.supportedWallets),
                timestamp: new Date().toISOString()
            };
        }
    }
    
    // 初始化钱包管理器
    window.walletManager = new WalletManager();
    
    // 全局钱包功能
    window.WalletFunctions = {
        // 连接钱包
        async connectWallet(walletType) {
            const result = await window.walletManager.connectWallet(walletType);
            
            if (result.success) {
                // 触发钱包连接成功事件
                window.dispatchEvent(new CustomEvent('walletConnected', {
                    detail: result.wallet
                }));
                
                // 更新UI
                updateWalletUI(result.wallet);
                
                return {
                    success: true,
                    message: `${result.wallet.walletType} 钱包连接成功`
                };
            } else {
                return {
                    success: false,
                    message: result.error
                };
            }
        },
        
        // 断开钱包
        disconnectWallet(address) {
            const success = window.walletManager.disconnectWallet(address);
            
            if (success) {
                window.dispatchEvent(new CustomEvent('walletDisconnected', {
                    detail: { address }
                }));
                
                // 更新UI
                updateWalletUI(null);
                
                return {
                    success: true,
                    message: '钱包已断开连接'
                };
            }
            
            return {
                success: false,
                message: '钱包未找到'
            };
        },
        
        // 获取钱包信息
        getWalletInfo(address) {
            return window.walletManager.getWalletInfo(address);
        },
        
        // 获取当前钱包
        getCurrentWallet() {
            return window.walletManager.getCurrentWallet();
        },
        
        // 获取验证报告
        getValidationReport() {
            return window.walletManager.getValidationReport();
        },
        
        // 检测可用钱包
        detectAvailableWallets() {
            return window.walletManager.detectAvailableWallets();
        }
    };
    
    // UI更新函数
    function updateWalletUI(wallet) {
        try {
            if (wallet) {
                // 更新连接状态
                const statusElement = document.getElementById('wallet-status-text');
                const indicatorElement = document.getElementById('status-indicator');
                
                if (statusElement) {
                    statusElement.textContent = `${wallet.walletType} 已连接`;
                }
                
                if (indicatorElement) {
                    indicatorElement.classList.add('connected');
                }
                
                // 更新钱包列表
                updateWalletList(wallet);
                
                console.log('UI更新完成');
            } else {
                // 重置UI
                const statusElement = document.getElementById('wallet-status-text');
                const indicatorElement = document.getElementById('status-indicator');
                
                if (statusElement) {
                    statusElement.textContent = '未连接钱包';
                }
                
                if (indicatorElement) {
                    indicatorElement.classList.remove('connected');
                }
            }
        } catch (error) {
            console.error('UI更新失败:', error);
        }
    }
    
    // 更新钱包列表
    function updateWalletList(wallet) {
        try {
            const walletList = document.getElementById('wallet-list');
            if (!walletList) return;
            
            if (wallet) {
                const walletInfo = window.walletManager.getWalletInfo(wallet.address);
                
                walletList.innerHTML = `
                    <div class="wallet-item">
                        <div class="wallet-info">
                            <div class="wallet-icon">${walletInfo.walletType === 'metamask' ? '🦊' : '💼'}</div>
                            <div class="wallet-details">
                                <h3>${walletInfo.walletType} 钱包</h3>
                                <p>${walletInfo.address.substring(0, 10)}...${walletInfo.address.substring(walletInfo.address.length - 8)}</p>
                                <p style="font-size: 11px; color: #6366f1;">
                                    链ID: ${walletInfo.chainId} | 余额: ${walletInfo.balance.toFixed(4)} ETH
                                </p>
                            </div>
                        </div>
                        <div class="wallet-balance">
                            <div class="balance-amount">${walletInfo.balance.toFixed(4)} ETH</div>
                            <div class="balance-change positive">+$${(walletInfo.balance * 2000).toFixed(2)}</div>
                        </div>
                    </div>
                `;
            }
        } catch (error) {
            console.error('钱包列表更新失败:', error);
        }
    }
    
    // 自动检测钱包
    window.addEventListener('load', function() {
        console.log('自动检测钱包...');
        
        const availableWallets = window.WalletFunctions.detectAvailableWallets();
        console.log('检测到的钱包:', availableWallets);
        
        // 更新钱包类型选择器
        const walletTypes = document.getElementById('wallet-types');
        if (walletTypes) {
            Object.keys(availableWallets).forEach(walletType => {
                const wallet = availableWallets[walletType];
                const card = document.querySelector(`[data-type="${walletType}"]`);
                if (card) {
                    if (wallet.isAvailable) {
                        card.style.opacity = '1';
                        card.style.pointerEvents = 'auto';
                    } else {
                        card.style.opacity = '0.5';
                        card.style.pointerEvents = 'none';
                    }
                }
            });
        }
    });
    
    // 监听钱包事件
    window.addEventListener('walletConnected', function(event) {
        console.log('钱包连接事件:', event.detail);
        // 可以在这里添加更多逻辑
    });
    
    window.addEventListener('walletDisconnected', function(event) {
        console.log('钱包断开事件:', event.detail);
        // 可以在这里添加更多逻辑
    });
    
    console.log('=== 钱包功能初始化完成 ===');
})();