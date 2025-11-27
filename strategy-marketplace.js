class StrategyMarketplace {
    constructor() {
        this.strategies = [];
        this.featuredStrategies = [];
        this.authors = [];
        this.currentFilters = {
            category: 'all',
            sortBy: 'popularity',
            priceRange: 'all',
            tradeType: 'all',
            riskLevel: 'all',
            searchTerm: ''
        };
        this.currentView = 'grid';
        this.currentPage = 1;
        this.itemsPerPage = 12;
        this.strategyChart = null;
        this.init();
    }

    init() {
        this.generateMockData();
        this.setupEventListeners();
        this.renderFeaturedStrategies();
        this.renderStrategies();
        this.renderTopAuthors();
        this.updateFilterCounts();
    }

    generateMockData() {
        // Generate mock strategies
        this.strategies = [
            {
                id: 1,
                name: 'AI智能趋势策略',
                author: 'QuantMaster',
                authorAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20quantitative%20analyst%20avatar%2C%20modern%20business%20style%2C%20clean%20headshot&image_size=square',
                category: 'ai',
                type: 'both',
                riskLevel: 'medium',
                price: 299,
                priceType: 'subscription',
                currency: '¥',
                period: '月',
                totalReturn: 245.7,
                monthlyReturn: 15.2,
                winRate: 78.5,
                sharpeRatio: 2.15,
                maxDrawdown: -8.2,
                rating: 4.8,
                reviewCount: 127,
                purchaseCount: 892,
                tags: ['AI', '趋势', '智能'],
                description: '基于深度学习的趋势跟踪策略，结合多因子模型和情绪分析',
                features: ['AI信号生成', '实时风险管理', '多时间框架', '自适应优化'],
                requirements: {
                    minCapital: 10000,
                    tradingPairs: ['BTC/USDT', 'ETH/USDT'],
                    frequency: '高频',
                    riskLevel: '中等'
                },
                isFeatured: true,
                isFavorite: false,
                createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
                lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000)
            },
            {
                id: 2,
                name: '均值回归大师',
                author: 'StatArbPro',
                authorAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Statistical%20arbitrage%20expert%20avatar%2C%20professional%20analyst%20style%2C%20modern%20headshot&image_size=square',
                category: 'mean-reversion',
                type: 'spot',
                riskLevel: 'low',
                price: 0,
                priceType: 'free',
                currency: '¥',
                period: '',
                totalReturn: 89.3,
                monthlyReturn: 6.8,
                winRate: 72.1,
                sharpeRatio: 1.68,
                maxDrawdown: -12.5,
                rating: 4.5,
                reviewCount: 234,
                purchaseCount: 1567,
                tags: ['均值回归', '统计套利', '低风险'],
                description: '基于统计套利的均值回归策略，适合稳健投资者',
                features: ['统计模型', '风险控制', '多品种分散', '长期稳定'],
                requirements: {
                    minCapital: 5000,
                    tradingPairs: ['BTC/USDT', 'ETH/USDT', 'BNB/USDT'],
                    frequency: '中频',
                    riskLevel: '低'
                },
                isFeatured: true,
                isFavorite: false,
                createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
                lastUpdated: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000)
            },
            {
                id: 3,
                name: '高频套利机器人',
                author: 'HFTExpert',
                authorAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=High%20frequency%20trading%20expert%20avatar%2C%20tech%20professional%20style%2C%20modern%20headshot&image_size=square',
                category: 'arbitrage',
                type: 'contract',
                riskLevel: 'high',
                price: 599,
                priceType: 'subscription',
                currency: '¥',
                period: '月',
                totalReturn: 412.8,
                monthlyReturn: 28.5,
                winRate: 65.2,
                sharpeRatio: 1.92,
                maxDrawdown: -15.8,
                rating: 4.7,
                reviewCount: 89,
                purchaseCount: 445,
                tags: ['高频', '套利', '算法交易'],
                description: '专业级高频套利策略，利用市场微观结构获利',
                features: ['微秒级执行', '智能路由', '风险控制', '实时监控'],
                requirements: {
                    minCapital: 50000,
                    tradingPairs: ['BTC/USDT', 'ETH/USDT'],
                    frequency: '超高频',
                    riskLevel: '高'
                },
                isFeatured: false,
                isFavorite: true,
                createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
                lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
            },
            {
                id: 4,
                name: '网格交易专家',
                author: 'GridMaster',
                authorAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Grid%20trading%20specialist%20avatar%2C%20analytical%20professional%20style%2C%20modern%20headshot&image_size=square',
                category: 'grid',
                type: 'both',
                riskLevel: 'medium',
                price: 149,
                priceType: 'subscription',
                currency: '¥',
                period: '月',
                totalReturn: 156.4,
                monthlyReturn: 11.2,
                winRate: 68.9,
                sharpeRatio: 1.43,
                maxDrawdown: -8.9,
                rating: 4.3,
                reviewCount: 167,
                purchaseCount: 723,
                tags: ['网格', '波动', '稳健'],
                description: '智能化网格交易策略，自动调整网格参数适应市场',
                features: ['动态网格', '参数优化', '风险控制', '多币种支持'],
                requirements: {
                    minCapital: 8000,
                    tradingPairs: ['BTC/USDT', 'ETH/USDT', 'ADA/USDT'],
                    frequency: '中频',
                    riskLevel: '中等'
                },
                isFeatured: false,
                isFavorite: false,
                createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
                lastUpdated: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
            },
            {
                id: 5,
                name: '突破交易神器',
                author: 'BreakoutKing',
                authorAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Breakout%20trading%20expert%20avatar%2C%20dynamic%20professional%20style%2C%20modern%20headshot&image_size=square',
                category: 'breakout',
                type: 'contract',
                riskLevel: 'high',
                price: 399,
                priceType: 'one-time',
                currency: '¥',
                period: '',
                totalReturn: 298.6,
                monthlyReturn: 19.8,
                winRate: 62.4,
                sharpeRatio: 1.31,
                maxDrawdown: -18.3,
                rating: 4.6,
                reviewCount: 78,
                purchaseCount: 334,
                tags: ['突破', '动量', '高收益'],
                description: '基于突破理论的动量策略，捕捉大趋势行情',
                features: ['突破识别', '动量确认', '趋势跟踪', '止损保护'],
                requirements: {
                    minCapital: 15000,
                    tradingPairs: ['BTC/USDT', 'ETH/USDT', 'SOL/USDT'],
                    frequency: '中频',
                    riskLevel: '高'
                },
                isFeatured: true,
                isFavorite: false,
                createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
                lastUpdated: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
            },
            {
                id: 6,
                name: '趋势跟踪大师',
                author: 'TrendFollower',
                authorAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Trend%20following%20expert%20avatar%2C%20professional%20trader%20style%2C%20modern%20headshot&image_size=square',
                category: 'trend',
                type: 'spot',
                riskLevel: 'medium',
                price: 0,
                priceType: 'free',
                currency: '¥',
                period: '',
                totalReturn: 134.7,
                monthlyReturn: 9.1,
                winRate: 58.3,
                sharpeRatio: 1.19,
                maxDrawdown: -13.6,
                rating: 4.2,
                reviewCount: 312,
                purchaseCount: 2891,
                tags: ['趋势', '长期', '稳定'],
                description: '经典趋势跟踪策略，适合长期投资者',
                features: ['趋势识别', '仓位管理', '风险控制', '长期持有'],
                requirements: {
                    minCapital: 10000,
                    tradingPairs: ['BTC/USDT', 'ETH/USDT'],
                    frequency: '低频',
                    riskLevel: '中等'
                },
                isFeatured: false,
                isFavorite: false,
                createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
                lastUpdated: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000)
            }
        ];

        // Generate mock top authors
        this.authors = [
            {
                id: 1,
                name: 'QuantMaster',
                avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Professional%20quantitative%20analyst%20avatar%2C%20modern%20business%20style%2C%20clean%20headshot&image_size=square',
                title: '量化交易专家',
                rating: 4.9,
                strategyCount: 12,
                totalFollowers: 8421,
                totalProfit: 1247800,
                verified: true,
                bio: '10年量化交易经验，专注AI策略开发'
            },
            {
                id: 2,
                name: 'StatArbPro',
                avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Statistical%20arbitrage%20expert%20avatar%2C%20professional%20analyst%20style%2C%20modern%20headshot&image_size=square',
                title: '统计套利专家',
                rating: 4.8,
                strategyCount: 8,
                totalFollowers: 6234,
                totalProfit: 892300,
                verified: true,
                bio: '统计学博士，专注市场中性策略'
            },
            {
                id: 3,
                name: 'HFTExpert',
                avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=High%20frequency%20trading%20expert%20avatar%2C%20tech%20professional%20style%2C%20modern%20headshot&image_size=square',
                title: '高频交易专家',
                rating: 4.7,
                strategyCount: 6,
                totalFollowers: 4456,
                totalProfit: 1567200,
                verified: false,
                bio: '前投行交易员，专注高频策略开发'
            },
            {
                id: 4,
                name: 'GridMaster',
                avatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=Grid%20trading%20specialist%20avatar%2C%20analytical%20professional%20style%2C%20modern%20headshot&image_size=square',
                title: '网格交易专家',
                rating: 4.6,
                strategyCount: 15,
                totalFollowers: 7891,
                totalProfit: 678900,
                verified: true,
                bio: '资深交易员，网格策略领域专家'
            }
        ];
    }

    setupEventListeners() {
        // Search functionality
        const searchInput = document.getElementById('searchInput');
        const clearSearch = document.getElementById('clearSearch');
        
        searchInput.addEventListener('input', (e) => {
            this.currentFilters.searchTerm = e.target.value;
            this.renderStrategies();
        });

        clearSearch.addEventListener('click', () => {
            searchInput.value = '';
            this.currentFilters.searchTerm = '';
            this.renderStrategies();
        });

        // Filter tags
        document.querySelectorAll('.filter-tag').forEach(tag => {
            tag.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-tag').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.currentFilters.category = e.target.dataset.category;
                this.renderStrategies();
            });
        });

        // Filter controls
        document.getElementById('sortBy').addEventListener('change', (e) => {
            this.currentFilters.sortBy = e.target.value;
            this.renderStrategies();
        });

        document.getElementById('priceRange').addEventListener('change', (e) => {
            this.currentFilters.priceRange = e.target.value;
            this.renderStrategies();
        });

        document.getElementById('tradeType').addEventListener('change', (e) => {
            this.currentFilters.tradeType = e.target.value;
            this.renderStrategies();
        });

        document.getElementById('riskLevel').addEventListener('change', (e) => {
            this.currentFilters.riskLevel = e.target.value;
            this.renderStrategies();
        });

        // View controls
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentView = e.target.dataset.view;
                this.renderStrategies();
            });
        });

        // Action buttons
        document.getElementById('myStrategiesBtn').addEventListener('click', () => {
            this.showMyStrategies();
        });

        document.getElementById('publishStrategyBtn').addEventListener('click', () => {
            this.openPublishModal();
        });

        document.getElementById('loadMoreBtn').addEventListener('click', () => {
            this.loadMoreStrategies();
        });

        // Modal controls
        document.getElementById('closeStrategyModal').addEventListener('click', () => {
            this.closeStrategyModal();
        });

        document.getElementById('closePublishModal').addEventListener('click', () => {
            this.closePublishModal();
        });

        document.getElementById('cancelPublish').addEventListener('click', () => {
            this.closePublishModal();
        });

        document.getElementById('confirmPublish').addEventListener('click', () => {
            this.publishStrategy();
        });

        // Price type change
        document.getElementById('priceType').addEventListener('change', (e) => {
            const priceGroup = document.getElementById('priceGroup');
            if (e.target.value === 'free') {
                priceGroup.style.display = 'none';
            } else {
                priceGroup.style.display = 'block';
            }
        });

        // Tab navigation in strategy modal
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tabName = e.target.dataset.tab;
                this.switchStrategyTab(tabName);
            });
        });

        // Strategy actions
        document.getElementById('purchaseStrategyBtn').addEventListener('click', () => {
            this.purchaseStrategy();
        });

        document.getElementById('previewStrategyBtn').addEventListener('click', () => {
            this.previewStrategy();
        });

        document.getElementById('favoriteStrategyBtn').addEventListener('click', () => {
            this.toggleFavorite();
        });

        document.getElementById('writeReviewBtn').addEventListener('click', () => {
            this.writeReview();
        });

        // Click outside modal to close
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }

    renderFeaturedStrategies() {
        const container = document.getElementById('featuredStrategies');
        const featured = this.strategies.filter(s => s.isFeatured);
        
        container.innerHTML = featured.map(strategy => this.createFeaturedStrategyCard(strategy)).join('');
        
        // Add event listeners
        container.querySelectorAll('.featured-strategy-card').forEach(card => {
            card.addEventListener('click', () => {
                const strategyId = parseInt(card.dataset.strategyId);
                this.openStrategyDetails(strategyId);
            });
        });
    }

    createFeaturedStrategyCard(strategy) {
        const priceText = strategy.priceType === 'free' ? '免费' : `${strategy.currency}${strategy.price}${strategy.period ? '/' + strategy.period : ''}`;
        const profitClass = strategy.totalReturn >= 0 ? 'positive' : 'negative';

        return `
            <div class="featured-strategy-card" data-strategy-id="${strategy.id}">
                <div class="card-badge">
                    <i class="fas fa-crown"></i>
                    精选
                </div>
                <div class="card-header">
                    <div class="strategy-info">
                        <h4 class="strategy-name">${strategy.name}</h4>
                        <div class="strategy-author">
                            <img src="${strategy.authorAvatar}" alt="${strategy.author}" class="author-avatar">
                            <span class="author-name">${strategy.author}</span>
                            <span class="strategy-category ${strategy.category}">${this.getCategoryName(strategy.category)}</span>
                        </div>
                    </div>
                    <div class="strategy-price">
                        <span class="price-text">${priceText}</span>
                    </div>
                </div>
                <div class="card-content">
                    <div class="strategy-metrics">
                        <div class="metric">
                            <span class="metric-label">总收益</span>
                            <span class="metric-value ${profitClass}">${strategy.totalReturn >= 0 ? '+' : ''}${strategy.totalReturn}%</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">胜率</span>
                            <span class="metric-value">${strategy.winRate}%</span>
                        </div>
                        <div class="metric">
                            <span class="metric-label">夏普比率</span>
                            <span class="metric-value">${strategy.sharpeRatio}</span>
                        </div>
                    </div>
                    <div class="strategy-rating">
                        <div class="rating-stars">
                            ${this.generateStarRating(strategy.rating)}
                        </div>
                        <span class="rating-count">(${strategy.reviewCount})</span>
                    </div>
                    <p class="strategy-description">${strategy.description}</p>
                </div>
                <div class="card-footer">
                    <div class="strategy-tags">
                        ${strategy.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                    </div>
                    <div class="strategy-stats">
                        <span class="stat">
                            <i class="fas fa-users"></i>
                            ${strategy.purchaseCount}
                        </span>
                        <span class="stat">
                            <i class="fas fa-chart-line"></i>
                            ${strategy.monthlyReturn}%/月
                        </span>
                    </div>
                </div>
            </div>
        `;
    }

    renderStrategies() {
        const container = document.getElementById('strategiesGrid');
        const filteredStrategies = this.filterStrategies();
        const sortedStrategies = this.sortStrategies(filteredStrategies);
        const paginatedStrategies = sortedStrategies.slice(0, this.currentPage * this.itemsPerPage);

        if (this.currentView === 'grid') {
            container.innerHTML = `<div class="strategies-grid-container">${paginatedStrategies.map(strategy => this.createStrategyCard(strategy)).join('')}</div>`;
        } else {
            container.innerHTML = `<div class="strategies-list-container">${paginatedStrategies.map(strategy => this.createStrategyListItem(strategy)).join('')}</div>`;
        }

        // Add event listeners
        container.querySelectorAll('.strategy-card, .strategy-list-item').forEach(item => {
            item.addEventListener('click', () => {
                const strategyId = parseInt(item.dataset.strategyId);
                this.openStrategyDetails(strategyId);
            });
        });

        // Add favorite button listeners
        container.querySelectorAll('.favorite-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const strategyId = parseInt(btn.dataset.strategyId);
                this.toggleStrategyFavorite(strategyId);
            });
        });

        // Update load more button
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (paginatedStrategies.length >= sortedStrategies.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'flex';
        }
    }

    createStrategyCard(strategy) {
        const priceText = strategy.priceType === 'free' ? '免费' : `${strategy.currency}${strategy.price}${strategy.period ? '/' + strategy.period : ''}`;
        const profitClass = strategy.totalReturn >= 0 ? 'positive' : 'negative';

        return `
            <div class="strategy-card" data-strategy-id="${strategy.id}">
                <div class="card-header">
                    <div class="strategy-info">
                        <h4 class="strategy-name">${strategy.name}</h4>
                        <div class="strategy-author">
                            <img src="${strategy.authorAvatar}" alt="${strategy.author}" class="author-avatar">
                            <span class="author-name">${strategy.author}</span>
                        </div>
                    </div>
                    <div class="strategy-actions">
                        <button class="favorite-btn ${strategy.isFavorite ? 'active' : ''}" data-strategy-id="${strategy.id}">
                            <i class="${strategy.isFavorite ? 'fas' : 'far'} fa-heart"></i>
                        </button>
                    </div>
                </div>
                <div class="card-content">
                    <div class="strategy-category">
                        <span class="category-tag ${strategy.category}">${this.getCategoryName(strategy.category)}</span>
                        <span class="type-tag ${strategy.type}">${this.getTypeName(strategy.type)}</span>
                        <span class="risk-tag ${strategy.riskLevel}">${this.getRiskName(strategy.riskLevel)}</span>
                    </div>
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
                    <div class="strategy-rating">
                        <div class="rating-stars">
                            ${this.generateStarRating(strategy.rating)}
                        </div>
                        <span class="rating-count">(${strategy.reviewCount})</span>
                    </div>
                    <p class="strategy-description">${strategy.description}</p>
                </div>
                <div class="card-footer">
                    <div class="strategy-price">
                        <span class="price-text">${priceText}</span>
                    </div>
                    <div class="strategy-stats">
                        <span class="stat">
                            <i class="fas fa-users"></i>
                            ${strategy.purchaseCount}
                        </span>
                        <span class="stat">
                            <i class="fas fa-calendar"></i>
                            ${this.formatTimeAgo(strategy.createdAt)}
                        </span>
                    </div>
                </div>
            </div>
        `;
    }

    createStrategyListItem(strategy) {
        const priceText = strategy.priceType === 'free' ? '免费' : `${strategy.currency}${strategy.price}${strategy.period ? '/' + strategy.period : ''}`;
        const profitClass = strategy.totalReturn >= 0 ? 'positive' : 'negative';

        return `
            <div class="strategy-list-item" data-strategy-id="${strategy.id}">
                <div class="list-item-header">
                    <div class="strategy-info">
                        <h4 class="strategy-name">${strategy.name}</h4>
                        <div class="strategy-author">
                            <img src="${strategy.authorAvatar}" alt="${strategy.author}" class="author-avatar">
                            <span class="author-name">${strategy.author}</span>
                        </div>
                    </div>
                    <div class="strategy-actions">
                        <button class="favorite-btn ${strategy.isFavorite ? 'active' : ''}" data-strategy-id="${strategy.id}">
                            <i class="${strategy.isFavorite ? 'fas' : 'far'} fa-heart"></i>
                        </button>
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
                    <div class="strategy-meta">
                        <span class="category-tag ${strategy.category}">${this.getCategoryName(strategy.category)}</span>
                        <span class="type-tag ${strategy.type}">${this.getTypeName(strategy.type)}</span>
                        <span class="risk-tag ${strategy.riskLevel}">${this.getRiskName(strategy.riskLevel)}</span>
                        <div class="rating-info">
                            <div class="rating-stars">
                                ${this.generateStarRating(strategy.rating)}
                            </div>
                            <span class="rating-count">(${strategy.reviewCount})</span>
                        </div>
                    </div>
                </div>
                <div class="list-item-footer">
                    <div class="strategy-price">
                        <span class="price-text">${priceText}</span>
                    </div>
                    <div class="strategy-stats">
                        <span class="stat">
                            <i class="fas fa-users"></i>
                            ${strategy.purchaseCount}
                        </span>
                        <span class="stat">
                            <i class="fas fa-calendar"></i>
                            ${this.formatTimeAgo(strategy.createdAt)}
                        </span>
                    </div>
                </div>
            </div>
        `;
    }

    renderTopAuthors() {
        const container = document.getElementById('topAuthors');
        
        container.innerHTML = this.authors.map(author => this.createAuthorCard(author)).join('');
        
        // Add event listeners
        container.querySelectorAll('.author-card').forEach(card => {
            card.addEventListener('click', () => {
                const authorId = parseInt(card.dataset.authorId);
                this.viewAuthorProfile(authorId);
            });
        });
    }

    createAuthorCard(author) {
        const profitClass = author.totalProfit >= 0 ? 'positive' : 'negative';

        return `
            <div class="author-card" data-author-id="${author.id}">
                <div class="author-header">
                    <img src="${author.avatar}" alt="${author.name}" class="author-avatar">
                    <div class="author-info">
                        <h4 class="author-name">
                            ${author.name}
                            ${author.verified ? '<i class="fas fa-check-circle verified-badge"></i>' : ''}
                        </h4>
                        <p class="author-title">${author.title}</p>
                        <p class="author-bio">${author.bio}</p>
                    </div>
                </div>
                <div class="author-stats">
                    <div class="stat">
                        <span class="stat-label">策略数</span>
                        <span class="stat-value">${author.strategyCount}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">关注者</span>
                        <span class="stat-value">${this.formatNumber(author.totalFollowers)}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">总收益</span>
                        <span class="stat-value ${profitClass}">¥${this.formatNumber(author.totalProfit)}</span>
                    </div>
                    <div class="stat">
                        <span class="stat-label">评分</span>
                        <span class="stat-value">
                            <i class="fas fa-star"></i>
                            ${author.rating}
                        </span>
                    </div>
                </div>
                <div class="author-actions">
                    <button class="btn btn-outline btn-sm">
                        <i class="fas fa-user-plus"></i>
                        关注
                    </button>
                    <button class="btn btn-primary btn-sm">
                        <i class="fas fa-eye"></i>
                        查看策略
                    </button>
                </div>
            </div>
        `;
    }

    filterStrategies() {
        return this.strategies.filter(strategy => {
            // Category filter
            if (this.currentFilters.category !== 'all' && strategy.category !== this.currentFilters.category) {
                return false;
            }

            // Trade type filter
            if (this.currentFilters.tradeType !== 'all' && strategy.type !== this.currentFilters.tradeType) {
                return false;
            }

            // Risk level filter
            if (this.currentFilters.riskLevel !== 'all' && strategy.riskLevel !== this.currentFilters.riskLevel) {
                return false;
            }

            // Price range filter
            if (this.currentFilters.priceRange !== 'all') {
                if (this.currentFilters.priceRange === 'free' && strategy.priceType !== 'free') {
                    return false;
                }
                if (this.currentFilters.priceRange === '0-100' && (strategy.price > 100 || strategy.priceType === 'free')) {
                    return false;
                }
                if (this.currentFilters.priceRange === '100-500' && (strategy.price <= 100 || strategy.price > 500)) {
                    return false;
                }
                if (this.currentFilters.priceRange === '500-1000' && (strategy.price <= 500 || strategy.price > 1000)) {
                    return false;
                }
                if (this.currentFilters.priceRange === '1000+' && strategy.price <= 1000) {
                    return false;
                }
            }

            // Search term filter
            if (this.currentFilters.searchTerm) {
                const searchTerm = this.currentFilters.searchTerm.toLowerCase();
                const searchableText = `${strategy.name} ${strategy.author} ${strategy.description} ${strategy.tags.join(' ')}`.toLowerCase();
                if (!searchableText.includes(searchTerm)) {
                    return false;
                }
            }

            return true;
        });
    }

    sortStrategies(strategies) {
        return strategies.sort((a, b) => {
            switch (this.currentFilters.sortBy) {
                case 'popularity':
                    return b.purchaseCount - a.purchaseCount;
                case 'profit':
                    return b.totalReturn - a.totalReturn;
                case 'win-rate':
                    return b.winRate - a.winRate;
                case 'newest':
                    return b.createdAt - a.createdAt;
                case 'price':
                    if (a.priceType === 'free') return -1;
                    if (b.priceType === 'free') return 1;
                    return a.price - b.price;
                default:
                    return 0;
            }
        });
    }

    openStrategyDetails(strategyId) {
        const strategy = this.strategies.find(s => s.id === strategyId);
        if (!strategy) return;

        this.currentStrategy = strategy;
        this.populateStrategyModal(strategy);
        document.getElementById('strategyDetailsModal').style.display = 'flex';
        
        // Initialize performance chart
        setTimeout(() => {
            this.initStrategyChart(strategy);
        }, 100);
    }

    populateStrategyModal(strategy) {
        document.getElementById('strategyModalTitle').textContent = strategy.name;
        document.getElementById('strategyAuthor').textContent = strategy.author;
        document.getElementById('strategyAuthorDesc').textContent = '专业量化交易员，5年经验';
        document.getElementById('modalTotalReturn').textContent = `${strategy.totalReturn >= 0 ? '+' : ''}${strategy.totalReturn}%`;
        document.getElementById('modalWinRate').textContent = `${strategy.winRate}%`;
        document.getElementById('modalSharpeRatio').textContent = strategy.sharpeRatio;
        document.getElementById('modalMaxDrawdown').textContent = `${strategy.maxDrawdown}%`;
        document.getElementById('strategyDescription').textContent = strategy.description;
        document.getElementById('strategyPrice').innerHTML = `
            <span class="price-value">${strategy.priceType === 'free' ? '免费' : strategy.currency + strategy.price}</span>
            ${strategy.period ? `<span class="price-period">/${strategy.period}</span>` : ''}
        `;

        // Update favorite button
        const favoriteBtn = document.getElementById('favoriteStrategyBtn');
        favoriteBtn.innerHTML = `<i class="${strategy.isFavorite ? 'fas' : 'far'} fa-heart"></i>`;
        favoriteBtn.classList.toggle('active', strategy.isFavorite);

        // Update features
        const featuresList = document.getElementById('strategyFeatures');
        featuresList.innerHTML = strategy.features.map(feature => `
            <li><i class="fas fa-check"></i>${feature}</li>
        `).join('');

        // Update reviews
        this.renderReviews(strategy);
    }

    initStrategyChart(strategy) {
        const ctx = document.getElementById('strategyPerformanceChart');
        if (!ctx) return;

        const data = this.generateStrategyPerformanceData(strategy);

        this.strategyChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: '累计收益',
                    data: data.returns,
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
                                return value + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    generateStrategyPerformanceData(strategy) {
        const months = 12;
        const labels = [];
        const returns = [];
        let cumulativeReturn = 0;

        for (let i = 0; i < months; i++) {
            const date = new Date();
            date.setMonth(date.getMonth() - (months - i - 1));
            labels.push(date.toLocaleDateString('zh-CN', { month: 'short' }));
            
            // Generate monthly return based on strategy performance
            const monthlyReturn = (Math.random() - 0.5) * strategy.monthlyReturn * 2;
            cumulativeReturn += monthlyReturn;
            returns.push(cumulativeReturn);
        }

        return { labels, returns };
    }

    renderReviews(strategy) {
        const reviews = this.generateMockReviews(strategy);
        const container = document.getElementById('reviewsList');
        
        container.innerHTML = reviews.map(review => this.createReviewItem(review)).join('');
    }

    generateMockReviews(strategy) {
        const reviews = [];
        const comments = [
            '非常优秀的策略，收益稳定，推荐！',
            '策略逻辑清晰，执行效果很好。',
            '用了三个月，收益超出预期。',
            '风险管理做得很好，回撤控制得当。',
            '客服响应及时，策略更新频繁。',
            '适合新手，操作简单易懂。',
            '高收益策略，值得一试。',
            '回测数据真实，实盘表现也不错。',
            '策略稳定性很好，推荐使用。',
            '性价比很高，值得推荐。'
        ];

        for (let i = 0; i < Math.min(strategy.reviewCount, 10); i++) {
            const rating = Math.floor(Math.random() * 2) + 4; // 4-5 stars
            const comment = comments[Math.floor(Math.random() * comments.length)];
            
            reviews.push({
                id: i + 1,
                userName: `用户${i + 1}`,
                userAvatar: `https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=User%20avatar%20${i + 1}%2C%20friendly%20style%2C%20modern%20headshot&image_size=square`,
                rating: rating,
                comment: comment,
                date: new Date(Date.now() - i * 24 * 60 * 60 * 1000),
                helpful: Math.floor(Math.random() * 50) + 10
            });
        }

        return reviews;
    }

    createReviewItem(review) {
        return `
            <div class="review-item">
                <div class="review-header">
                    <div class="reviewer-info">
                        <img src="${review.userAvatar}" alt="${review.userName}" class="reviewer-avatar">
                        <div class="reviewer-details">
                            <h5 class="reviewer-name">${review.userName}</h5>
                            <div class="review-rating">
                                ${this.generateStarRating(review.rating)}
                            </div>
                        </div>
                    </div>
                    <div class="review-date">
                        ${this.formatTimeAgo(review.date)}
                    </div>
                </div>
                <div class="review-content">
                    <p class="review-comment">${review.comment}</p>
                </div>
                <div class="review-footer">
                    <button class="helpful-btn">
                        <i class="fas fa-thumbs-up"></i>
                        有帮助 (${review.helpful})
                    </button>
                </div>
            </div>
        `;
    }

    switchStrategyTab(tabName) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(panel => panel.classList.remove('active'));

        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(`${tabName}Tab`).classList.add('active');

        // Reinitialize chart if switching to performance tab
        if (tabName === 'performance' && this.strategyChart) {
            setTimeout(() => {
                this.strategyChart.resize();
            }, 100);
        }
    }

    closeStrategyModal() {
        document.getElementById('strategyDetailsModal').style.display = 'none';
        if (this.strategyChart) {
            this.strategyChart.destroy();
            this.strategyChart = null;
        }
    }

    openPublishModal() {
        document.getElementById('publishStrategyModal').style.display = 'flex';
    }

    closePublishModal() {
        document.getElementById('publishStrategyModal').style.display = 'none';
        document.getElementById('publishForm').reset();
        document.getElementById('priceGroup').style.display = 'none';
    }

    publishStrategy() {
        const form = document.getElementById('publishForm');
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        // Get form data
        const formData = new FormData(form);
        const strategyData = {
            name: document.getElementById('strategyName').value,
            description: document.getElementById('strategyDesc').value,
            type: document.getElementById('strategyType').value,
            category: document.getElementById('strategyCategory').value,
            priceType: document.getElementById('priceType').value,
            price: document.getElementById('strategyPrice').value || 0
        };

        // Simulate publishing
        this.showNotification('策略发布成功！', 'success');
        this.closePublishModal();
        
        // Add to strategies list (in real app, this would come from API)
        const newStrategy = {
            id: this.strategies.length + 1,
            ...strategyData,
            author: '我',
            authorAvatar: 'https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=My%20avatar%2C%20professional%20style%2C%20modern%20headshot&image_size=square',
            riskLevel: 'medium',
            currency: '¥',
            period: '月',
            totalReturn: 0,
            monthlyReturn: 0,
            winRate: 0,
            sharpeRatio: 0,
            maxDrawdown: 0,
            rating: 0,
            reviewCount: 0,
            purchaseCount: 0,
            tags: ['新发布'],
            features: ['新策略'],
            requirements: {
                minCapital: 10000,
                tradingPairs: ['BTC/USDT'],
                frequency: '中频',
                riskLevel: '中等'
            },
            isFeatured: false,
            isFavorite: false,
            createdAt: new Date(),
            lastUpdated: new Date()
        };

        this.strategies.unshift(newStrategy);
        this.renderStrategies();
    }

    purchaseStrategy() {
        if (!this.currentStrategy) return;

        if (this.currentStrategy.priceType === 'free') {
            this.showNotification('免费策略已添加到您的策略库！', 'success');
        } else {
            this.showNotification(`策略购买成功！已扣除 ${this.currentStrategy.currency}${this.currentStrategy.price}`, 'success');
        }
        
        this.closeStrategyModal();
    }

    previewStrategy() {
        if (!this.currentStrategy) return;
        this.showNotification('策略预览功能开发中...', 'info');
    }

    toggleFavorite() {
        if (!this.currentStrategy) return;
        
        this.currentStrategy.isFavorite = !this.currentStrategy.isFavorite;
        const favoriteBtn = document.getElementById('favoriteStrategyBtn');
        favoriteBtn.innerHTML = `<i class="${this.currentStrategy.isFavorite ? 'fas' : 'far'} fa-heart"></i>`;
        favoriteBtn.classList.toggle('active', this.currentStrategy.isFavorite);
        
        this.renderStrategies(); // Refresh to update favorite status
    }

    toggleStrategyFavorite(strategyId) {
        const strategy = this.strategies.find(s => s.id === strategyId);
        if (strategy) {
            strategy.isFavorite = !strategy.isFavorite;
            this.renderStrategies();
        }
    }

    writeReview() {
        this.showNotification('评价功能开发中...', 'info');
    }

    loadMoreStrategies() {
        this.currentPage++;
        this.renderStrategies();
    }

    showMyStrategies() {
        this.showNotification('我的策略页面开发中...', 'info');
    }

    viewAuthorProfile(authorId) {
        this.showNotification('作者主页开发中...', 'info');
    }

    updateFilterCounts() {
        // Update filter counts based on current filters
        const filtered = this.filterStrategies();
        
        // Update category counts
        const categories = ['trend', 'mean-reversion', 'arbitrage', 'grid', 'breakout', 'ai'];
        categories.forEach(category => {
            const count = filtered.filter(s => s.category === category).length;
            const tagElement = document.querySelector(`[data-category="${category}"]`);
            if (tagElement && count > 0) {
                tagElement.setAttribute('data-count', count);
            }
        });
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

    generateStarRating(rating) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 >= 0.5;
        const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
        
        let stars = '';
        for (let i = 0; i < fullStars; i++) {
            stars += '<i class="fas fa-star"></i>';
        }
        if (hasHalfStar) {
            stars += '<i class="fas fa-star-half-alt"></i>';
        }
        for (let i = 0; i < emptyStars; i++) {
            stars += '<i class="far fa-star"></i>';
        }
        
        return stars;
    }

    formatTimeAgo(date) {
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const months = Math.floor(days / 30);
        const years = Math.floor(days / 365);

        if (years > 0) return `${years}年前`;
        if (months > 0) return `${months}个月前`;
        if (days > 0) return `${days}天前`;
        return '刚刚';
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toString();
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
}

// Initialize the marketplace when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new StrategyMarketplace();
});