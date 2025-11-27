/**
 * 行情数据模块
 * 提供现货和合约的模拟数据
 */

// 现货交易对数据
const spotData = [
    {
        symbol: 'BTC/USDT',
        base: 'BTC',
        quote: 'USDT',
        price: 43250.50,
        change_24h: 2.45,
        high_24h: 44500.00,
        low_24h: 42100.00,
        volume_24h: 125000000,
        market_cap: 850000000000,
        sparkline: [42000, 42500, 43000, 42800, 43250, 43100, 43250],
        type: 'spot'
    },
    {
        symbol: 'ETH/USDT',
        base: 'ETH',
        quote: 'USDT',
        price: 2650.75,
        change_24h: -1.20,
        high_24h: 2720.00,
        low_24h: 2610.00,
        volume_24h: 85000000,
        market_cap: 320000000000,
        sparkline: [2680, 2650, 2620, 2640, 2650, 2645, 2650],
        type: 'spot'
    },
    {
        symbol: 'BNB/USDT',
        base: 'BNB',
        quote: 'USDT',
        price: 315.20,
        change_24h: 3.80,
        high_24h: 325.50,
        low_24h: 302.10,
        volume_24h: 45000000,
        market_cap: 48000000000,
        sparkline: [302, 308, 315, 312, 318, 314, 315],
        type: 'spot'
    },
    {
        symbol: 'SOL/USDT',
        base: 'SOL',
        quote: 'USDT',
        price: 98.45,
        change_24h: 5.60,
        high_24h: 102.30,
        low_24h: 93.20,
        volume_24h: 38000000,
        market_cap: 42000000000,
        sparkline: [93, 95, 98, 96, 99, 97, 98],
        type: 'spot'
    },
    {
        symbol: 'ADA/USDT',
        base: 'ADA',
        quote: 'USDT',
        price: 0.485,
        change_24h: -2.10,
        high_24h: 0.520,
        low_24h: 0.475,
        volume_24h: 28000000,
        market_cap: 17000000000,
        sparkline: [0.50, 0.49, 0.48, 0.49, 0.485, 0.48, 0.485],
        type: 'spot'
    },
    {
        symbol: 'XRP/USDT',
        base: 'XRP',
        quote: 'USDT',
        price: 0.625,
        change_24h: 1.85,
        high_24h: 0.645,
        low_24h: 0.610,
        volume_24h: 35000000,
        market_cap: 34000000000,
        sparkline: [0.61, 0.62, 0.625, 0.62, 0.63, 0.624, 0.625],
        type: 'spot'
    },
    {
        symbol: 'DOT/USDT',
        base: 'DOT',
        quote: 'USDT',
        price: 7.85,
        change_24h: -0.50,
        high_24h: 8.15,
        low_24h: 7.65,
        volume_24h: 18000000,
        market_cap: 9800000000,
        sparkline: [7.9, 7.8, 7.85, 7.82, 7.9, 7.83, 7.85],
        type: 'spot'
    },
    {
        symbol: 'DOGE/USDT',
        base: 'DOGE',
        quote: 'USDT',
        price: 0.0875,
        change_24h: 4.20,
        high_24h: 0.0920,
        low_24h: 0.0840,
        volume_24h: 42000000,
        market_cap: 12500000000,
        sparkline: [0.084, 0.086, 0.087, 0.088, 0.0875, 0.087, 0.0875],
        type: 'spot'
    }
];

// 合约交易对数据
const contractData = [
    {
        symbol: 'BTC-PERP',
        base: 'BTC',
        quote: 'USDT',
        price: 43250.50,
        change_24h: 2.45,
        high_24h: 44500.00,
        low_24h: 42100.00,
        volume_24h: 250000000,
        market_cap: 0,
        funding_rate: 0.01,
        max_leverage: 125,
        sparkline: [42000, 42500, 43000, 42800, 43250, 43100, 43250],
        type: 'contract'
    },
    {
        symbol: 'ETH-PERP',
        base: 'ETH',
        quote: 'USDT',
        price: 2650.75,
        change_24h: -1.20,
        high_24h: 2720.00,
        low_24h: 2610.00,
        volume_24h: 180000000,
        market_cap: 0,
        funding_rate: -0.005,
        max_leverage: 100,
        sparkline: [2680, 2650, 2620, 2640, 2650, 2645, 2650],
        type: 'contract'
    },
    {
        symbol: 'SOL-PERP',
        base: 'SOL',
        quote: 'USDT',
        price: 98.45,
        change_24h: 5.60,
        high_24h: 102.30,
        low_24h: 93.20,
        volume_24h: 85000000,
        market_cap: 0,
        funding_rate: 0.008,
        max_leverage: 75,
        sparkline: [93, 95, 98, 96, 99, 97, 98],
        type: 'contract'
    },
    {
        symbol: 'ADA-PERP',
        base: 'ADA',
        quote: 'USDT',
        price: 0.485,
        change_24h: -2.10,
        high_24h: 0.520,
        low_24h: 0.475,
        volume_24h: 45000000,
        market_cap: 0,
        funding_rate: 0.012,
        max_leverage: 50,
        sparkline: [0.50, 0.49, 0.48, 0.49, 0.485, 0.48, 0.485],
        type: 'contract'
    },
    {
        symbol: 'DOT-PERP',
        base: 'DOT',
        quote: 'USDT',
        price: 7.85,
        change_24h: -0.50,
        high_24h: 8.15,
        low_24h: 7.65,
        volume_24h: 35000000,
        market_cap: 0,
        funding_rate: 0.006,
        max_leverage: 50,
        sparkline: [7.9, 7.8, 7.85, 7.82, 7.9, 7.83, 7.85],
        type: 'contract'
    },
    {
        symbol: 'DOGE-PERP',
        base: 'DOGE',
        quote: 'USDT',
        price: 0.0875,
        change_24h: 4.20,
        high_24h: 0.0920,
        low_24h: 0.0840,
        volume_24h: 68000000,
        market_cap: 0,
        funding_rate: -0.003,
        max_leverage: 50,
        sparkline: [0.084, 0.086, 0.087, 0.088, 0.0875, 0.087, 0.0875],
        type: 'contract'
    }
];

/**
 * 获取现货数据
 */
function getSpotData(filter = '', sortBy = 'volume') {
    let data = [...spotData];
    
    // 应用搜索过滤
    if (filter) {
        const searchTerm = filter.toLowerCase();
        data = data.filter(item => 
            item.symbol.toLowerCase().includes(searchTerm) ||
            item.base.toLowerCase().includes(searchTerm) ||
            item.quote.toLowerCase().includes(searchTerm)
        );
    }
    
    // 应用排序
    data.sort((a, b) => {
        switch (sortBy) {
            case 'volume':
                return b.volume_24h - a.volume_24h;
            case 'change':
                return Math.abs(b.change_24h) - Math.abs(a.change_24h);
            case 'price':
                return b.price - a.price;
            case 'name':
                return a.symbol.localeCompare(b.symbol);
            default:
                return b.volume_24h - a.volume_24h;
        }
    });
    
    return data;
}

/**
 * 获取合约数据
 */
function getContractData(filter = '', sortBy = 'volume') {
    let data = [...contractData];
    
    // 应用搜索过滤
    if (filter) {
        const searchTerm = filter.toLowerCase();
        data = data.filter(item => 
            item.symbol.toLowerCase().includes(searchTerm) ||
            item.base.toLowerCase().includes(searchTerm) ||
            item.quote.toLowerCase().includes(searchTerm)
        );
    }
    
    // 应用排序
    data.sort((a, b) => {
        switch (sortBy) {
            case 'volume':
                return b.volume_24h - a.volume_24h;
            case 'change':
                return Math.abs(b.change_24h) - Math.abs(a.change_24h);
            case 'price':
                return b.price - a.price;
            case 'name':
                return a.symbol.localeCompare(b.symbol);
            default:
                return b.volume_24h - a.volume_24h;
        }
    });
    
    return data;
}

/**
 * 获取市场统计信息
 */
function getMarketStats() {
    const totalVolume = [...spotData, ...contractData]
        .reduce((sum, item) => sum + item.volume_24h, 0);
    
    return {
        totalVolume,
        spotPairs: spotData.length,
        contractPairs: contractData.length,
        totalPairs: spotData.length + contractData.length
    };
}

/**
 * 更新数据（模拟实时更新）
 */
function updateMarketData() {
    // 更新现货数据
    spotData.forEach(item => {
        const changePercent = (Math.random() - 0.5) * 0.5; // ±0.25% 变化
        item.price *= (1 + changePercent / 100);
        item.change_24h += (Math.random() - 0.5) * 0.2;
        item.volume_24h *= (0.9 + Math.random() * 0.2); // ±10% 成交量变化
        
        // 更新价格范围
        item.high_24h = Math.max(item.high_24h, item.price);
        item.low_24h = Math.min(item.low_24h, item.price);
        
        // 更新迷你图表数据
        item.sparkline.push(item.price);
        if (item.sparkline.length > 24) {
            item.sparkline.shift();
        }
    });
    
    // 更新合约数据
    contractData.forEach(item => {
        const changePercent = (Math.random() - 0.5) * 0.8; // ±0.4% 变化
        item.price *= (1 + changePercent / 100);
        item.change_24h += (Math.random() - 0.5) * 0.3;
        item.volume_24h *= (0.85 + Math.random() * 0.3); // ±15% 成交量变化
        
        // 更新价格范围
        item.high_24h = Math.max(item.high_24h, item.price);
        item.low_24h = Math.min(item.low_24h, item.price);
        
        // 更新资金费率
        item.funding_rate += (Math.random() - 0.5) * 0.002;
        item.funding_rate = Math.max(-0.05, Math.min(0.05, item.funding_rate)); // 限制在 ±5%
        
        // 更新迷你图表数据
        item.sparkline.push(item.price);
        if (item.sparkline.length > 24) {
            item.sparkline.shift();
        }
    });
}

/**
 * 格式化数字
 */
function formatNumber(num, decimals = 2) {
    if (num >= 1e9) return (num / 1e9).toFixed(decimals) + 'B';
    if (num >= 1e6) return (num / 1e6).toFixed(decimals) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(decimals) + 'K';
    return num.toFixed(decimals);
}

/**
 * 格式化价格
 */
function formatPrice(price) {
    if (price >= 1000) return price.toFixed(2);
    if (price >= 1) return price.toFixed(4);
    if (price >= 0.01) return price.toFixed(6);
    return price.toFixed(8);
}

/**
 * 格式化百分比
 */
function formatPercent(percent) {
    const sign = percent >= 0 ? '+' : '';
    return sign + percent.toFixed(2) + '%';
}

// 导出函数
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getSpotData,
        getContractData,
        getMarketStats,
        updateMarketData,
        formatNumber,
        formatPrice,
        formatPercent
    };
} else {
    // 浏览器环境
    window.MarketData = {
        getSpotData,
        getContractData,
        getMarketStats,
        updateMarketData,
        formatNumber,
        formatPrice,
        formatPercent
    };
}