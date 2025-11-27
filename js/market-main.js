/**
 * 行情页面主模块
 * 负责页面初始化、数据加载、UI更新等核心功能
 */

class MarketPage {
    constructor() {
        this.currentTab = 'spot';
        this.searchFilter = '';
        this.sortBy = 'volume';
        this.favorites = this.loadFavorites();
        this.favoritesType = this.loadFavoritesType();
        this.updateInterval = null;
        this.miniChart = null;
        this.backendAvailable = false;
        try{ this.useMock = localStorage.getItem('marketUseMock')==='1' }catch(_){ this.useMock = false }
        this.inFlight = { klines: false, rows: false };
        try{
            const host = String(window.location.hostname||'');
            const isLocal = (host==='localhost'||host==='127.0.0.1');
            if (!isLocal) {
                if (localStorage.getItem('marketMiniCharts')===null) localStorage.setItem('marketMiniCharts','0');
                if (localStorage.getItem('marketAutoRefresh')===null) localStorage.setItem('marketAutoRefresh','0');
                if (localStorage.getItem('marketUseMock')===null) localStorage.setItem('marketUseMock','0');
            }
        }catch(_){ }
        
        this.elements = {};
        this.init();
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        try{ const params=new URLSearchParams(window.location.search||''); const t=String(params.get('tab')||''); if(t==='spot'||t==='contract'||t==='favorites'){ this.switchTab(t) } }catch(_){ }
        this.detectBackend().then(()=>{ this.loadInitialData() });
        this.startAutoUpdate();
        
        // 初始化跳转处理器
        if (window.MarketJump) {
            window.MarketJump.initMarketJump();
        }
    }

    /**
     * 缓存DOM元素
     */
    cacheElements() {
        this.elements = {
            // 标签页
            tabSpot: document.getElementById('tab-spot'),
            tabContract: document.getElementById('tab-contract'),
            tabFavorites: document.getElementById('tab-favorites'),
            
            // 区域
            spotSection: document.getElementById('spot-section'),
            contractSection: document.getElementById('contract-section'),
            favoritesSection: document.getElementById('favorites-section'),
            favTabSpot: document.getElementById('fav-tab-spot'),
            favTabContract: document.getElementById('fav-tab-contract'),
            favoritesCount: document.getElementById('favorites-count'),
            
            // 表格
            spotTbody: document.getElementById('spot-tbody'),
            contractTbody: document.getElementById('contract-tbody'),
            favoritesTbody: document.getElementById('favorites-tbody'),
            
            // 加载状态
            spotLoading: document.getElementById('spot-loading'),
            contractLoading: document.getElementById('contract-loading'),
            favoritesLoading: document.getElementById('favorites-loading'),
            
            // 搜索和过滤
            searchInput: document.getElementById('search-input'),
            searchBtn: document.getElementById('search-btn'),
            sortSelect: document.getElementById('sort-select'),
            exchangeSelect: document.getElementById('exchange-select'),
            colPriceToggle: document.getElementById('toggle-price'),
            colChangeToggle: document.getElementById('toggle-change'),
            colVolumeToggle: document.getElementById('toggle-volume'),
            colFundingToggle: document.getElementById('toggle-funding'),
            miniChartsToggle: document.getElementById('mini-charts-toggle'),
            useMockToggle: document.getElementById('use-mock-toggle'),
            refreshBtn: document.getElementById('refresh-btn'),
            miniChartsWrap: document.getElementById('mini-charts-wrap'),
            useMockWrap: document.getElementById('use-mock-wrap'),
            
            // 统计信息
            totalVolume: document.getElementById('total-volume'),
            activePairs: document.getElementById('active-pairs'),
            spotCount: document.getElementById('spot-count'),
            contractCount: document.getElementById('contract-count'),
            fundingRate: document.getElementById('funding-rate'),
            
            // 其他
            emptyFavorites: document.getElementById('empty-favorites'),
            clearFavoritesBtn: document.getElementById('clear-favorites'),
            globalLoading: document.getElementById('global-loading'),
            miniChartTooltip: document.getElementById('mini-chart-tooltip'),
            miniChart: document.getElementById('mini-chart')
        };
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 标签页切换
        if (this.elements.tabSpot) {
            this.elements.tabSpot.addEventListener('click', () => this.switchTab('spot'));
        }
        if (this.elements.tabContract) {
            this.elements.tabContract.addEventListener('click', () => this.switchTab('contract'));
        }
        if (this.elements.tabFavorites) {
            this.elements.tabFavorites.addEventListener('click', () => this.switchTab('favorites'));
        }

        if (this.elements.favTabSpot) {
            this.elements.favTabSpot.addEventListener('click', () => this.switchFavoritesType('spot'));
        }
        if (this.elements.favTabContract) {
            this.elements.favTabContract.addEventListener('click', () => this.switchFavoritesType('contract'));
        }

        // 搜索功能
        if (this.elements.searchInput) {
            this.elements.searchInput.addEventListener('input', this.debounce((e) => {
                this.searchFilter = e.target.value;
                this.refreshCurrentTab();
            }, 300));
        }

        if (this.elements.searchBtn) {
            this.elements.searchBtn.addEventListener('click', () => {
                this.searchFilter = this.elements.searchInput.value;
                this.refreshCurrentTab();
            });
        }

        // 列显示开关
        const colsPref = this.loadColsPref();
        this.applyColumnToggles(colsPref);
        const bindColToggle = (el,key)=>{ if (!el) return; el.checked = !!colsPref[key]; el.addEventListener('change', ()=>{ const p=this.loadColsPref(); p[key]=!!el.checked; this.saveColsPref(p); this.applyColumnToggles(p) }) };
        bindColToggle(this.elements.colPriceToggle,'price');
        bindColToggle(this.elements.colChangeToggle,'change');
        bindColToggle(this.elements.colVolumeToggle,'volume');
        bindColToggle(this.elements.colFundingToggle,'funding');

        // 排序
        if (this.elements.sortSelect) {
            this.elements.sortSelect.addEventListener('change', (e) => {
                this.sortBy = e.target.value;
                this.refreshCurrentTab();
            });
        }

        // 交易所切换
        if (this.elements.exchangeSelect) {
            try { const cur = (localStorage.getItem('marketExchange')||'binance').toLowerCase(); this.elements.exchangeSelect.value = cur }catch(_){}
            this.elements.exchangeSelect.addEventListener('change', (e) => {
                try { localStorage.setItem('marketExchange', String(e.target.value||'binance').toLowerCase()) } catch(_) {}
                this.refreshCurrentTab();
                try{ window.dispatchEvent(new Event('market:exchangeChanged')) }catch(_){}
            });
        }

        // 模拟数据开关
        if (this.elements.useMockToggle) {
            try{ this.elements.useMockToggle.checked = !!this.useMock }catch(_){ }
            this.elements.useMockToggle.addEventListener('change', (e)=>{
                this.useMock = !!e.target.checked;
                try{ localStorage.setItem('marketUseMock', this.useMock ? '1':'0') }catch(_){ }
                this.refreshCurrentTab();
            });
        }

        // 迷你图网络开关
        if (this.elements.miniChartsToggle) {
            try{ const enabled = (localStorage.getItem('marketMiniCharts')||'1') !== '0'; this.elements.miniChartsToggle.checked = enabled }catch(_){ }
            this.elements.miniChartsToggle.addEventListener('change', (e)=>{
                try{ localStorage.setItem('marketMiniCharts', e.target.checked ? '1':'0') }catch(_){ }
                this.refreshCurrentTab();
            });
        }

        // 刷新
        if (this.elements.refreshBtn) {
            this.elements.refreshBtn.addEventListener('click', () => {
                this.refreshData();
            });
        }

        // 清空自选
        if (this.elements.clearFavoritesBtn) {
            this.elements.clearFavoritesBtn.addEventListener('click', () => {
                this.clearFavorites();
            });
        }

        // 回车键搜索
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && document.activeElement === this.elements.searchInput) {
                this.searchFilter = this.elements.searchInput.value;
                this.refreshCurrentTab();
            }
        });

        // 迷你图表悬停
        this.setupMiniChartHover();
    }

    /**
     * 防抖函数
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * 切换标签页
     */
    switchTab(tab) {
        if (this.currentTab === tab) return;

        this.currentTab = tab;
        
        // 更新标签页状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        
        const activeTab = document.querySelector(`[data-tab="${tab}"]`);
        if (activeTab) {
            activeTab.classList.add('active');
        }

        // 显示对应区域
        const sections = ['spot', 'contract', 'favorites'];
        sections.forEach(section => {
            const element = this.elements[`${section}Section`];
            if (element) {
                element.style.display = section === tab ? 'block' : 'none';
            }
        });

        // 加载对应数据
        this.refreshCurrentTab();
        if (tab === 'favorites') { this.updateFavoritesTabsUI() }
        try{ window.dispatchEvent(new Event('market:visibleChange')) }catch(_){ }
        try{ var u=new URL(window.location.href); u.searchParams.set('tab', tab); history.replaceState(null,'',u.toString()) }catch(_){ }
    }

    /**
     * 加载初始数据
     */
    loadInitialData() {
        this.showGlobalLoading();
        
        setTimeout(() => {
            this.updateMarketStats();
            this.refreshCurrentTab();
            this.hideGlobalLoading();
        }, 1000);
    }

    /**
     * 刷新当前标签页
     */
    refreshCurrentTab() {
        switch (this.currentTab) {
            case 'spot':
                this.loadSpotData();
                break;
            case 'contract':
                this.loadContractData();
                break;
            case 'favorites':
                this.loadFavoritesData();
                break;
        }
    }

    /**
     * 加载现货数据
     */
    loadSpotData() {
        if (!this.elements.spotTbody) return;

        this.showLoading('spot');
        
        (async()=>{
            if(this.shouldSkipBackendFetch()){ var defaults=['BTCUSDT','ETHUSDT','BNBUSDT','SOLUSDT','XRPUSDT','ADAUSDT','DOGEUSDT'].map(function(s){ return { symbol:s } }); this.renderSpotTable(defaults); this.updateSectionCount('spot', defaults.length); this.hideLoading('spot'); return }
            let data = []
            const ex=(localStorage.getItem('marketExchange')||'binance');
            const url=`/api/v1/exchange/tickers?type=spot&exchange=${encodeURIComponent(ex)}`;
            const withTimeout = async (u, ms)=>{ try{ const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort('timeout'), ms||6000); const r=await fetch(u,{ signal: ctl.signal, cache:'no-store' }); clearTimeout(t); return r }catch(_){ return null } };
            try{ const r=await withTimeout(url, 6000); if(r && r.ok){ const ct=(r.headers.get('content-type')||'').toLowerCase(); const raw=await r.text(); let j={}; try{ j = ct.includes('application/json')? JSON.parse(raw): JSON.parse(raw) }catch(_){ j = {} } const arr=Array.isArray(j.tickers)? j.tickers: (Array.isArray(j)? j: []); try{ localStorage.setItem('marketCache:'+String(ex).toLowerCase()+':spot', JSON.stringify(arr.slice(0,500))) }catch(_){ } data = this.applySearchSort(arr) } }catch(_){ }
            if ((!data || data.length===0) && this.useMock){ data = window.MarketData ? window.MarketData.getSpotData(this.searchFilter, this.sortBy) : [] }
            this.renderSpotTable(data);
            this.updateSectionCount('spot', data.length);
            this.hideLoading('spot');
        })();
    }

    /**
     * 加载合约数据
     */
    loadContractData() {
        if (!this.elements.contractTbody) return;

        this.showLoading('contract');
        
        (async()=>{
            if(this.shouldSkipBackendFetch()){ var defaults=['BTCUSDT','ETHUSDT','BNBUSDT','SOLUSDT'].map(function(s){ return { symbol:s } }); this.renderContractTable(defaults); this.updateSectionCount('contract', defaults.length); this.updateFundingRate([]); this.hideLoading('contract'); return }
            let data = []
            const ex=(localStorage.getItem('marketExchange')||'binance');
            const url=`/api/v1/exchange/tickers?type=contract&exchange=${encodeURIComponent(ex)}`;
            const withTimeout = async (u, ms)=>{ try{ const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort('timeout'), ms||6000); const r=await fetch(u,{ signal: ctl.signal, cache:'no-store' }); clearTimeout(t); return r }catch(_){ return null } };
            try{ const r=await withTimeout(url, 6000); if(r && r.ok){ const ct=(r.headers.get('content-type')||'').toLowerCase(); const raw=await r.text(); let j={}; try{ j = ct.includes('application/json')? JSON.parse(raw): JSON.parse(raw) }catch(_){ j = {} } const arr=Array.isArray(j.tickers)? j.tickers: (Array.isArray(j)? j: []); try{ localStorage.setItem('marketCache:'+String(ex).toLowerCase()+':contract', JSON.stringify(arr.slice(0,500))) }catch(_){ } data = this.applySearchSort(arr) } }catch(_){ }
            if ((!data || data.length===0) && this.useMock){ data = window.MarketData ? window.MarketData.getContractData(this.searchFilter, this.sortBy) : [] }
            this.renderContractTable(data);
            this.updateSectionCount('contract', data.length);
            this.updateFundingRate(data);
            this.hideLoading('contract');
        })();
    }

    /**
     * 加载自选数据
     */
    loadFavoritesData() {
        if (!this.elements.favoritesTbody) return;

        this.showLoading('favorites');
        (async()=>{
            let spot=[]; let contract=[]
            try{ const ex=(localStorage.getItem('marketExchange')||'binance'); const rs=await fetch(`/api/v1/exchange/tickers?type=spot&exchange=${encodeURIComponent(ex)}`); if(rs && rs.ok){ const js=await rs.json(); spot = Array.isArray(js.tickers)? js.tickers: [] } }catch(_){ spot=[] }
            try{ const ex=(localStorage.getItem('marketExchange')||'binance'); const rc=await fetch(`/api/v1/exchange/tickers?type=contract&exchange=${encodeURIComponent(ex)}`); if(rc && rc.ok){ const jc=await rc.json(); contract = Array.isArray(jc.tickers)? jc.tickers: [] } }catch(_){ contract=[] }
            if ((spot.length+contract.length===0) && this.useMock){
                spot = window.MarketData ? window.MarketData.getSpotData() : []
                contract = window.MarketData ? window.MarketData.getContractData() : []
            }
            const allData = [...spot, ...contract]
            let favoritesData = allData.filter(item => this.favorites.includes(`${item.symbol}-${item.type}`) && item.type === this.favoritesType)
            favoritesData = this.applySearchSort(favoritesData)
            this.renderFavoritesTable(favoritesData)
            this.updateSectionCount('favorites', favoritesData.length)
            this.hideLoading('favorites')
        })();
    }

    applySearchSort(data) {
        const q = String(this.searchFilter||'').trim().toLowerCase();
        let out = data;
        if (q) {
            out = out.filter(it => String(it.symbol||'').toLowerCase().includes(q));
        }
        const sortKey = this.sortBy || 'volume';
        const cmp = (a,b,prop)=>{ const va=a[prop]||0, vb=b[prop]||0; return vb-va };
        if (sortKey==='volume') out.sort((a,b)=>cmp(a,b,'volume_24h'));
        else if (sortKey==='change') out.sort((a,b)=>cmp(a,b,'change_24h'));
        else if (sortKey==='price') out.sort((a,b)=>cmp(a,b,'price'));
        else if (sortKey==='name') out.sort((a,b)=> String(a.symbol||'').localeCompare(String(b.symbol||'')) );
        return out;
    }

    formatDisplaySymbol(sym){ try{ const ex=(localStorage.getItem('marketExchange')||'binance').toLowerCase(); const s=String(sym||''); if(ex==='okx') return s.replace('/', '-').toUpperCase(); if(ex==='huobi') return s.replace('/', '').toLowerCase(); return s.replace('/', '').toUpperCase() }catch(_){ return sym } }
    getExchange(){ try{ return (localStorage.getItem('marketExchange')||'binance').toLowerCase() }catch(_){ return 'binance' } }
    normalizeSymbolForExchange(sym, ex){ try{ const u=String(sym||''); const e=String(ex||'').toLowerCase(); if(e==='okx') return u.replace('/', '-').toUpperCase(); if(e==='huobi') return u.replace('/', '').toLowerCase(); return u.replace('/', '').toUpperCase(); }catch(_){ return sym } }
    openTrade(symbol, type){
        try{
            const ex='binance';
            const norm=this.normalizeSymbolForExchange(symbol, ex);
            const t = (String(type||'spot').toLowerCase()==='contract') ? 'futures' : 'spot';
            let url=`trade.html?symbol=${encodeURIComponent(norm)}&type=${encodeURIComponent(t)}&exchange=${encodeURIComponent(ex)}`;
            try{
                const params=new URLSearchParams(String(window.location.search||''));
                ['localpush','wsdev','source','tv'].forEach(function(k){ if(params.has(k)){ url += `&${k}=${params.get(k)}` } });
            }catch(_){ }
            try{ url += `&__v=${Date.now()}` }catch(_){ }
            window.location.href=url
        }catch(_){ }
    }
    navigateToTrade(symbol, type){ try{ this.openTrade(symbol, type) }catch(_){ } }
    bindTradeButtons(){ try{ document.querySelectorAll('.trade-btn').forEach(btn=>{ btn.addEventListener('click',(e)=>{ try{ e.stopPropagation(); const sym=btn.getAttribute('data-symbol'); const typ=btn.getAttribute('data-type'); this.openTrade(sym, typ) }catch(_){ } }) }) }catch(_){ } }

    loadColsPref(){ try{ const v=localStorage.getItem('marketCols'); if(v){ const o=JSON.parse(v); return Object.assign({price:true,change:true,volume:true,funding:true}, o) } }catch(_){ } return {price:true,change:true,volume:true,funding:true} }
    saveColsPref(p){ try{ localStorage.setItem('marketCols', JSON.stringify(p||{})) }catch(_){ } }
    applyColumnToggles(p){ try{ const map={ price:'.col-price', change:'.col-change', volume:'.col-volume', funding:'.col-funding' }; Object.keys(map).forEach(k=>{ const sel=map[k]; const show=!!p[k]; document.querySelectorAll('table thead '+sel+', table tbody '+sel).forEach(el=>{ el.style.display = show? '' : 'none' }) }) }catch(_){ } }
    isMiniChartsEnabled(){ try{ if(this.shouldSkipBackendFetch()) return false; return (localStorage.getItem('marketMiniCharts')||'1') !== '0' }catch(_){ return true } }

    /**
     * 渲染现货表格
     */
    renderSpotTable(data) {
        if (!this.elements.spotTbody) return;

        if (data.length === 0) {
            this.elements.spotTbody.innerHTML = `
                <tr>
                    <td colspan="8" style="text-align: center; padding: 40px; color: var(--text-secondary);">
                        未找到匹配的现货交易对
                    </td>
                </tr>
            `;
            return;
        }

        this.elements.spotTbody.innerHTML = data.map(item => {
            const isFavorite = this.favorites.includes(`${item.symbol}-${item.type}`);
            const p=Number(item.price||0)||0;
            const ch=Number(item.change_24h||0)||0;
            const v=Number(item.volume_24h||0)||0;
            const changeClass = ch >= 0 ? 'positive' : 'negative';
            const changeText = (ch>=0?'+':'') + (Number(ch)||0).toFixed(2) + '%';
            const displaySym = this.formatDisplaySymbol(item.symbol);
            return `
                <tr class="market-row" data-symbol="${item.symbol}" data-type="${item.type}" data-pair="${item.symbol}">
                    <td class="col-favorite">
                        <button class="favorite-btn ${isFavorite ? 'active' : ''}" data-symbol="${item.symbol}" data-type="${item.type}" title="${isFavorite ? '移除自选' : '添加自选'}">⭐</button>
                    </td>
                    <td class="col-pair symbol-cell">
                        <span class="connection-indicator disconnected" title="等待数据更新"></span>
                        <div class="pair-name">${displaySym}</div>
                    </td>
                    <td class="col-price price-cell" data-field="price">
                        <div class="price-value">$${window.MarketData ? window.MarketData.formatPrice(p) : p.toFixed(2)}</div>
                    </td>
                    <td class="col-change change-cell ${changeClass}" data-field="change">
                        <div class="${changeClass}">${changeText}</div>
                    </td>
                    <td class="col-volume volume-cell" data-field="volume">
                        <div class="volume-value">$${window.MarketData ? window.MarketData.formatNumber(v) : (v / 1e6).toFixed(1) + 'M'}</div>
                    </td>
                    <td class="col-chart chart-cell">
                        <div class="mini-chart-container" data-sparkline="${Array.isArray(item.sparkline)? item.sparkline.join(',') : ''}">
                            <canvas class="mini-chart-canvas" width="100" height="30"></canvas>
                        </div>
                    </td>
                    <td class="col-action action-cell">
                        <button class="trade-btn" data-symbol="${item.symbol}" data-type="${item.type}">交易</button>
                    </td>
                </tr>
            `;
        }).join('');

        // 渲染迷你图表
        this.renderMiniCharts();
        
        // 绑定自选/交易按钮事件
        this.bindFavoriteButtons();
        this.bindTradeButtons();
        this.applyColumnToggles(this.loadColsPref());
        this.enrichRowsWithBackend('spot'); if (this.isMiniChartsEnabled()) this.enrichMiniChartsWithBackend('spot')
        try{ window.dispatchEvent(new Event('market:visibleChange')) }catch(_){}}

    /**
     * 渲染合约表格
     */
    renderContractTable(data) {
        if (!this.elements.contractTbody) return;

        if (data.length === 0) {
            this.elements.contractTbody.innerHTML = `
                <tr>
                    <td colspan="9" style="text-align: center; padding: 40px; color: var(--text-secondary);">
                        未找到匹配的合约交易对
                    </td>
                </tr>
            `;
            return;
        }

        this.elements.contractTbody.innerHTML = data.map(item => {
            const isFavorite = this.favorites.includes(`${item.symbol}-${item.type}`);
            const p=Number(item.price||0)||0;
            const ch=Number(item.change_24h||0)||0;
            const v=Number(item.volume_24h||0)||0;
            const fr=Number(item.funding_rate||0)||0;
            const lev=Number(item.max_leverage||0)||0;
            const changeClass = ch >= 0 ? 'positive' : 'negative';
            const changeText = (ch>=0?'+':'') + (Number(ch)||0).toFixed(2) + '%';
            const fundingClass = fr >= 0 ? 'positive' : 'negative';
            const displaySym = this.formatDisplaySymbol(item.symbol);
            return `
                <tr class="market-row" data-symbol="${item.symbol}" data-type="${item.type}" data-pair="${item.symbol}">
                    <td class="col-favorite">
                        <button class="favorite-btn ${isFavorite ? 'active' : ''}" data-symbol="${item.symbol}" data-type="${item.type}" title="${isFavorite ? '移除自选' : '添加自选'}">⭐</button>
                    </td>
                    <td class="col-pair symbol-cell">
                        <span class="connection-indicator disconnected" title="等待数据更新"></span>
                        <div class="pair-name">${displaySym}</div>
                    </td>
                    <td class="col-price price-cell" data-field="price">
                        <div class="price-value">$${window.MarketData ? window.MarketData.formatPrice(p) : p.toFixed(2)}</div>
                    </td>
                    <td class="col-change change-cell ${changeClass}" data-field="change">
                        <div class="${changeClass}">${changeText}</div>
                    </td>
                    <td class="col-volume volume-cell" data-field="volume">
                        <div class="volume-value">$${window.MarketData ? window.MarketData.formatNumber(v) : (v / 1e6).toFixed(1) + 'M'}</div>
                    </td>
                    <td class="col-funding">
                        <div class="${fundingClass}">${window.MarketData ? window.MarketData.formatPercent(fr) : (fr >= 0 ? '+' : '') + fr.toFixed(3) + '%'}</div>
                    </td>
                    <td class="col-leverage">
                        <div class="leverage-value">${lev}x</div>
                    </td>
                    <td class="col-chart chart-cell">
                        <div class="mini-chart-container" data-sparkline="${Array.isArray(item.sparkline)? item.sparkline.join(',') : ''}">
                            <canvas class="mini-chart-canvas" width="100" height="30"></canvas>
                        </div>
                    </td>
                    <td class="col-action action-cell">
                        <button class="trade-btn" data-symbol="${item.symbol}" data-type="${item.type}">交易</button>
                    </td>
                </tr>
            `;
        }).join('');

        // 渲染迷你图表
        this.renderMiniCharts();
        
        // 绑定自选/交易按钮事件
        this.bindFavoriteButtons();
        this.bindTradeButtons();
        this.applyColumnToggles(this.loadColsPref());
        this.enrichRowsWithBackend('contract'); if (this.isMiniChartsEnabled()) this.enrichMiniChartsWithBackend('contract')
        try{ window.dispatchEvent(new Event('market:visibleChange')) }catch(_){}}

    /**
     * 渲染自选表格
     */
    renderFavoritesTable(data) {
        if (!this.elements.favoritesTbody) return;

        if (data.length === 0) {
            this.elements.favoritesTbody.innerHTML = '';
            if (this.elements.emptyFavorites) {
                this.elements.emptyFavorites.style.display = 'block';
            }
            return;
        }

        if (this.elements.emptyFavorites) {
            this.elements.emptyFavorites.style.display = 'none';
        }

        this.elements.favoritesTbody.innerHTML = data.map(item => {
            const ch=Number(item.change_24h||0)||0;
            const changeClass = ch >= 0 ? 'positive' : 'negative';
            const changeText = (ch>=0?'+':'') + (Number(ch)||0).toFixed(2) + '%';
            const typeBadge = item.type === 'contract' ? '<span style="background: var(--warning-color); color: white; padding: 2px 6px; border-radius: 4px; font-size: 0.7rem;">合约</span>' : '<span style="background: var(--success-color); color: white; padding: 2px 6px; border-radius: 4px; font-size: 0.7rem;">现货</span>';
            const p=Number(item.price||0)||0;
            const v=Number(item.volume_24h||0)||0;
            const displaySym = this.formatDisplaySymbol(item.symbol);
            return `
                <tr class="market-row" data-symbol="${item.symbol}" data-type="${item.type}" data-pair="${item.symbol}">
                    <td class="col-favorite">
                        <button class="favorite-btn active" data-symbol="${item.symbol}" data-type="${item.type}" title="移除自选">⭐</button>
                    </td>
                    <td class="col-pair symbol-cell">
                        <span class="connection-indicator disconnected" title="等待数据更新"></span>
                        <div class="pair-name">${displaySym}</div>
                    </td>
                    <td class="col-type">${typeBadge}</td>
                    <td class="col-price price-cell" data-field="price">
                        <div class="price-value">$${window.MarketData ? window.MarketData.formatPrice(p) : p.toFixed(2)}</div>
                    </td>
                    <td class="col-change change-cell ${changeClass}" data-field="change">
                        <div class="${changeClass}">${changeText}</div>
                    </td>
                    <td class="col-volume volume-cell" data-field="volume">
                        <div class="volume-value">$${window.MarketData ? window.MarketData.formatNumber(v) : (v / 1e6).toFixed(1) + 'M'}</div>
                    </td>
                    <td class="col-chart chart-cell">
                        <div class="mini-chart-container" data-sparkline="${Array.isArray(item.sparkline)? item.sparkline.join(',') : ''}">
                            <canvas class="mini-chart-canvas" width="100" height="30"></canvas>
                        </div>
                    </td>
                    <td class="col-action action-cell">
                        <button class="trade-btn" data-symbol="${item.symbol}" data-type="${item.type}">交易</button>
                    </td>
                </tr>
            `;
        }).join('');

        // 渲染迷你图表
        this.renderMiniCharts();
        
        // 绑定自选/交易按钮事件
        this.bindFavoriteButtons();
        this.bindTradeButtons();
        try{ window.dispatchEvent(new Event('market:visibleChange')) }catch(_){}
    }

    /**
     * 渲染迷你图表
     */
    renderMiniCharts() {
        const containers = document.querySelectorAll('.mini-chart-container');
        
        containers.forEach(container => {
            const sparklineData = container.dataset.sparkline;
            if (!sparklineData) return;
            
            const data = sparklineData.split(',').map(Number);
            const canvas = container.querySelector('.mini-chart-canvas');
            
            if (!canvas) return;
            
            const ctx = canvas.getContext('2d');
            const width = canvas.width;
            const height = canvas.height;
            
            // 清除画布
            ctx.clearRect(0, 0, width, height);
            
            if (data.length < 2) return;
            
            // 计算数据范围
            const min = Math.min(...data);
            const max = Math.max(...data);
            const range = max - min || 1;
            
            // 计算坐标
            const points = data.map((value, index) => ({
                x: (index / (data.length - 1)) * width,
                y: height - ((value - min) / range) * height * 0.8 - height * 0.1
            }));
            
            // 绘制线条
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            
            for (let i = 1; i < points.length; i++) {
                ctx.lineTo(points[i].x, points[i].y);
            }
            
            // 设置样式
            const isUp = data[data.length - 1] > data[0];
            ctx.strokeStyle = isUp ? '#10b981' : '#ef4444';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            // 绘制渐变填充
            ctx.lineTo(points[points.length - 1].x, height);
            ctx.lineTo(points[0].x, height);
            ctx.closePath();
            
            const gradient = ctx.createLinearGradient(0, 0, 0, height);
            gradient.addColorStop(0, isUp ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)');
            gradient.addColorStop(1, isUp ? 'rgba(16, 185, 129, 0)' : 'rgba(239, 68, 68, 0)');
            
            ctx.fillStyle = gradient;
            ctx.fill();
        });
    }

    /**
     * 设置迷你图表悬停效果
     */
    setupMiniChartHover() {
        // 这里可以添加更复杂的迷你图表交互
        // 由于 lightweight-charts 体积较大，暂时使用 Canvas 实现
    }

    /**
     * 绑定自选按钮事件
     */
    bindFavoriteButtons() {
        const favoriteButtons = document.querySelectorAll('.favorite-btn');
        
        favoriteButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleFavorite(btn.dataset.symbol, btn.dataset.type);
            });
        });
    }

    /**
     * 切换自选状态
     */
    toggleFavorite(symbol, type) {
        const key = `${symbol}-${type}`;
        const index = this.favorites.indexOf(key);
        
        if (index > -1) {
            this.favorites.splice(index, 1);
        } else {
            this.favorites.push(key);
        }
        
        this.saveFavorites();
        this.refreshCurrentTab();
        
        // 显示提示
        this.showFavoriteToast(index > -1 ? '已移除自选' : '已添加自选');
    }

    /**
     * 清空自选
     */
    clearFavorites() {
        if (confirm('确定要清空当前类型的自选吗？')) {
            this.favorites = this.favorites.filter(k => !k.endsWith(`-${this.favoritesType}`));
            this.saveFavorites();
            this.refreshCurrentTab();
            this.showFavoriteToast('已清空自选');
        }
    }

    /**
     * 显示自选提示
     */
    showFavoriteToast(message) {
        // 简单的提示实现
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--success-color);
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            z-index: 1000;
            font-size: 0.9rem;
            animation: slideIn 0.3s ease;
        `;
        toast.textContent = message;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 2000);
    }

    /**
     * 加载自选数据
     */
    loadFavorites() {
        try {
            const saved = localStorage.getItem('marketFavorites');
            return saved ? JSON.parse(saved) : [];
        } catch (e) {
            console.error('加载自选数据失败:', e);
            return [];
        }
    }

    loadFavoritesType() {
        try {
            const v = localStorage.getItem('marketFavoritesType');
            return v === 'contract' ? 'contract' : 'spot';
        } catch(_) { return 'spot' }
    }

    saveFavoritesType() {
        try { localStorage.setItem('marketFavoritesType', this.favoritesType) } catch(_) {}
    }

    switchFavoritesType(t) {
        if (t !== 'spot' && t !== 'contract') return;
        this.favoritesType = t;
        this.saveFavoritesType();
        this.updateFavoritesTabsUI();
        this.refreshCurrentTab();
    }

    updateFavoritesTabsUI() {
        try{
            if (this.elements.favTabSpot && this.elements.favTabContract) {
                this.elements.favTabSpot.classList.remove('active');
                this.elements.favTabContract.classList.remove('active');
                (this.favoritesType === 'spot' ? this.elements.favTabSpot : this.elements.favTabContract).classList.add('active');
            }
        }catch(_){ }
    }

    /**
     * 保存自选数据
     */
    saveFavorites() {
        try {
            localStorage.setItem('marketFavorites', JSON.stringify(this.favorites));
        } catch (e) {
            console.error('保存自选数据失败:', e);
        }
    }

    /**
     * 更新市场统计
     */
    updateMarketStats() {
        if (!window.MarketData) return;
        
        const stats = window.MarketData.getMarketStats();
        
        if (this.elements.totalVolume) {
            this.elements.totalVolume.textContent = '$' + window.MarketData.formatNumber(stats.totalVolume);
        }
        
        if (this.elements.activePairs) {
            this.elements.activePairs.textContent = stats.totalPairs;
        }
    }

    /**
     * 更新区域计数
     */
    updateSectionCount(section, count) {
        const element = this.elements[`${section}Count`];
        if (element) {
            element.textContent = count;
        }
        if (section==='favorites' && this.elements.favoritesCount) {
            this.elements.favoritesCount.textContent = count;
        }
    }

    /**
     * 更新资金费率
     */
    updateFundingRate(contractData) {
        if (!this.elements.fundingRate || !contractData.length) return;
        
        // 计算平均资金费率
        const avgFunding = contractData.reduce((sum, item) => sum + item.funding_rate, 0) / contractData.length;
        
        this.elements.fundingRate.textContent = (avgFunding >= 0 ? '+' : '') + avgFunding.toFixed(3) + '%';
        this.elements.fundingRate.className = avgFunding >= 0 ? 'change-positive' : 'change-negative';
    }

    /**
     * 刷新数据
     */
    refreshData() {
        this.refreshCurrentTab();
        try{ window.dispatchEvent(new Event('market:visibleChange')) }catch(_){}
        this.showRefreshToast();
    }

    /**
     * 显示刷新提示
     */
    showRefreshToast() {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--primary-color);
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            z-index: 1000;
            font-size: 0.9rem;
            animation: slideIn 0.3s ease;
        `;
        toast.innerHTML = '🔄 数据已刷新';
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(toast);
            }, 300);
        }, 1500);
    }

    /**
     * 开始自动更新
     */
    startAutoUpdate() { }
    startAutoUpdate() { 
        try{
            const enabled = (localStorage.getItem('marketAutoRefresh')||'1') !== '0';
            const ms = Number(localStorage.getItem('marketRefreshMs')||15000) || 15000;
            if (this.updateInterval) clearInterval(this.updateInterval);
            if (!enabled) return;
            this.updateInterval = setInterval(()=>{ this.refreshCurrentTab() }, ms);
        }catch(_){}
    }

    async detectBackend(){
        try{ if(this.shouldSkipBackendFetch()){ this.backendAvailable=false; return } }catch(_){ }
        const withTimeout = async (url, ms)=>{ try{ const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort('timeout'), ms||2000); const r=await fetch(url,{ signal: ctl.signal, cache:'no-store' }); clearTimeout(t); return r }catch(e){ return null } };
        try{ const r = await withTimeout(`/api/v1/health`, 2000); this.backendAvailable = !!(r && r.ok) }catch(_){ this.backendAvailable = false }
    }
    shouldSkipBackendFetch(){ try{ const qs=new URLSearchParams(location.search||''); const src=String(qs.get('source')||'').toLowerCase(); const lp=String(qs.get('localpush')||''); const wd=String(qs.get('wsdev')||''); if(lp==='1' || src==='binance' || wd==='1') return true; if(window.backendFallback && window.backendFallback.shouldUseFallback()) return true; if(!this.backendAvailable) return true; if(window.configManager){ const cfg=window.configManager.getConfig(); if(!cfg.enableBackendWS) return true } }catch(_){ } return false }

    async enrichRowsWithBackend(type){
        if(this.shouldSkipBackendFetch()){ this.inFlight.rows=false; return }
        if (this.inFlight.rows) return;
        this.inFlight.rows = true;
        try{
            const tbody = type==='contract' ? this.elements.contractTbody : this.elements.spotTbody;
            if (!tbody) return;
            const rows = Array.from(tbody.querySelectorAll('tr[data-symbol]'));
            const symbols = rows.map(r=>r.getAttribute('data-symbol')).filter(Boolean).slice(0, 50);
            if (!symbols.length) return;
            const ex = (localStorage.getItem('marketExchange')||'binance');
            const withTimeout = async (url, ms)=>{ try{ const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort('timeout'), ms||4500); const r=await fetch(url,{ signal: ctl.signal, cache:'no-store' }); clearTimeout(t); return r }catch(e){ return null } };
            const url = `/api/v1/exchange/tickers?type=${type}&exchange=${encodeURIComponent(ex)}&symbols=${encodeURIComponent(symbols.join(','))}`;
            let bySymbol = {};
            try{
                const r = await withTimeout(url, 5000);
                if (r && r.ok){
                    const ct=(r.headers.get('content-type')||'').toLowerCase(); const raw=await r.text(); let j={}; try{ j = ct.includes('application/json')? JSON.parse(raw): JSON.parse(raw) }catch(_){ j = {} }
                    const arr = Array.isArray(j.tickers) ? j.tickers : (Array.isArray(j) ? j : []);
                    arr.forEach(it=>{ const s = String(it.symbol||''); if (s) bySymbol[s] = it });
                }
            }catch(_){ bySymbol = {} }

            const fmtP = (p)=> (window.MarketData ? window.MarketData.formatPrice(p) : (Number(p)||0).toFixed(2));
            const fmtPct = (x)=> (window.MarketData ? window.MarketData.formatPercent(x) : ((x>=0?'+':'')+(Number(x)||0).toFixed(2)+'%'));
            const fmtNum = (x)=> (window.MarketData ? window.MarketData.formatNumber(x) : (Number(x)||0).toFixed(0));

            for (const row of rows){
                const sym = row.getAttribute('data-symbol');
                let it = bySymbol[sym];
                if (!it){
                    // 回退单条请求，避免漏更新
                    try{
                        const ex2 = (localStorage.getItem('marketExchange')||'binance');
                        const rr = await withTimeout(`/api/v1/exchange/ticker?symbol=${encodeURIComponent(sym)}&type=${type}&exchange=${encodeURIComponent(ex2)}`, 4500);
                        if (rr && rr.ok){ const ct=(rr.headers.get('content-type')||'').toLowerCase(); const raw=await rr.text(); try{ it = ct.includes('application/json')? JSON.parse(raw): JSON.parse(raw) }catch(_){ it = null } }
                    }catch(_){ it = null }
                }
                if (!it) continue;
                const price = Number(it.price ?? it.last ?? it.Last ?? 0);
                const change = Number(it.change_24h ?? it.change24h ?? it.change ?? 0);
                const volume = Number(it.volume_24h ?? it.volume24h ?? it.volume ?? 0);
                const funding = Number(it.funding_rate ?? it.fundingRate ?? 0);
                const maxLev = it.max_leverage ?? it.maxLeverage;
                const priceEl = row.querySelector('.col-price .price-value'); if (priceEl && !isNaN(price)) priceEl.textContent = '$'+fmtP(price);
                const changeEl = row.querySelector('.col-change div'); if (changeEl){ changeEl.className = (change>=0?'change-positive':'change-negative'); changeEl.textContent = fmtPct(change) }
                const volEl = row.querySelector('.col-volume .volume-value'); if (volEl && !isNaN(volume)) volEl.textContent = '$'+fmtNum(volume);
                if (type==='contract'){
                    const fundEl = row.querySelector('.col-funding div'); if (fundEl && !isNaN(funding)) { fundEl.className = (funding>=0?'change-positive':'change-negative'); fundEl.textContent = fmtPct(funding) }
                    const levEl = row.querySelector('.col-leverage .leverage-value'); if (levEl && maxLev) levEl.textContent = String(maxLev)+'x';
                }
            }
        }catch(_){ }
        this.inFlight.rows = false;
    }

    async enrichMiniChartsWithBackend(type){
        if(this.shouldSkipBackendFetch()){ this.inFlight.klines=false; return }
        if (this.inFlight.klines) return;
        this.inFlight.klines = true;
        try{
            const tbody = type==='contract' ? this.elements.contractTbody : this.elements.spotTbody;
            if (!tbody) { this.inFlight.klines=false; return; }
            const rows = Array.from(tbody.querySelectorAll('tr[data-symbol]')).slice(0, 12);
            const ex = (localStorage.getItem('marketExchange')||'binance');
            const interval = '1h';
            const klTimeoutMs = Number(localStorage.getItem('marketKlinesTimeoutMs')||5500) || 5500;
            const klConcurrent = Number(localStorage.getItem('marketKlinesConcurrent')||4) || 4;
            const withTimeout = async (url, ms)=>{ try{ const ctl=new AbortController(); const t=setTimeout(()=>ctl.abort('timeout'), ms||klTimeoutMs); const r=await fetch(url,{ signal: ctl.signal, cache:'no-store' }); clearTimeout(t); return r }catch(e){ return null } };
            const maxConcurrent = klConcurrent;
            let idx = 0;
            while (idx < rows.length){
                const batch = rows.slice(idx, idx + maxConcurrent);
                await Promise.allSettled(batch.map(async (row)=>{
                    const sym = row.getAttribute('data-symbol');
                    if (!sym) return;
                    const normalizeForEx = (s, exName)=>{ try{ const u=String(s||''); if(exName==='okx') return u.replace('/', '-').toUpperCase(); if(exName==='huobi') return u.replace('/', '').toLowerCase(); return u.replace('/', '').toUpperCase(); }catch(_){ return s } };
                    const norm = this.normalizeSymbolForExchange(sym, ex);
                    const url = `/api/v1/exchange/klines?exchange=${encodeURIComponent(ex)}&symbol=${encodeURIComponent(norm)}&interval=${encodeURIComponent(interval)}&limit=50`;
                    const r = await withTimeout(url, klTimeoutMs);
                    if (!r || !r.ok) return;
                    const raw = await r.text(); let j={}; try{ j = JSON.parse(raw) }catch(_){ j = {} }
                    const closes = Array.isArray(j.closes) ? j.closes : [];
                    if (closes.length){
                        const container = row.querySelector('.mini-chart-container');
                        if (container){ container.dataset.sparkline = closes.slice(-50).join(',') }
                    }
                }));
                idx += maxConcurrent;
            }
            this.renderMiniCharts();
        }catch(_){ }
        this.inFlight.klines = false;
    }

    /**
     * 显示加载状态
     */
    showLoading(type) {
        const loading = this.elements[`${type}Loading`];
        if (loading) {
            loading.classList.add('active');
        }
    }

    /**
     * 隐藏加载状态
     */
    hideLoading(type) {
        const loading = this.elements[`${type}Loading`];
        if (loading) {
            loading.classList.remove('active');
        }
    }

    /**
     * 显示全局加载
     */
    showGlobalLoading() {
        if (this.elements.globalLoading) {
            this.elements.globalLoading.classList.add('active');
        }
    }

    /**
     * 隐藏全局加载
     */
    hideGlobalLoading() {
        if (this.elements.globalLoading) {
            this.elements.globalLoading.classList.remove('active');
        }
    }

    /**
     * 销毁
     */
    destroy() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
    }
}

// 初始化市场页面
let marketPage;

function initMarketPage() {
    if (!marketPage) {
        marketPage = new MarketPage();
    }
    return marketPage;
}

// 导出功能
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        MarketPage,
        initMarketPage
    };
} else {
    // 浏览器环境
    window.MarketPage = {
        MarketPage,
        initMarketPage,
        instance: null
    };
    
    // 自动初始化
    document.addEventListener('DOMContentLoaded', () => {
        window.MarketPage.instance = initMarketPage();
        try{ if(typeof initDataSourceIntegration==='function') initDataSourceIntegration() }catch(_){ }
        try{ initLastUpdateTime() }catch(_){ }
    });
    
    // 页面卸载时清理
    window.addEventListener('beforeunload', () => {
        if (window.MarketPage.instance) {
            window.MarketPage.instance.destroy();
        }
    });
}
// 数据源管理器集成
let currentSymbols = [];
let dataSourceManager = null;
function initDataSourceIntegration(){ try{ if(!window.dataSourceManager){ var check=setInterval(function(){ if(window.dataSourceManager){ clearInterval(check); initDataSourceIntegration() } }, 200); return } dataSourceManager = window.dataSourceManager; dataSourceManager.on('connected', function(){ try{ subscribeToCurrentSymbols(); var badge=document.getElementById('data-source-status'); if(badge) badge.style.display='block' }catch(_){ } }); dataSourceManager.on('ticker', function(t){ updateRowWithTickerData(t) }); document.addEventListener('visibilitychange', function(){ try{ if(!document.hidden && dataSourceManager && dataSourceManager.currentState==='connected'){ setTimeout(subscribeToCurrentSymbols, 1000) } }catch(_){ } }) }catch(_){ } }
function subscribeToCurrentSymbols(){ try{ if(!dataSourceManager || dataSourceManager.currentState!=='connected') return; var symbols=getCurrentDisplaySymbols(); if(symbols.length) subscribeToSymbols(symbols) }catch(_){ } }
function getCurrentDisplaySymbols(){ try{ var rows=document.querySelectorAll('tr[data-symbol]'); var set=new Set(); rows.forEach(function(r){ var s=r.getAttribute('data-symbol')||''; if(s) set.add(s) }); return Array.from(set) }catch(_){ return [] } }
function subscribeToSymbols(symbols){ try{ if(!dataSourceManager || !Array.isArray(symbols) || !symbols.length) return; var ex=(localStorage.getItem('marketExchange')||'binance'); symbols.forEach(function(sym){ var s=String(sym||''); var norm = (window.normSymbol? window.normSymbol(ex, s) : s.replace(/[-\/]/g,'').toUpperCase()); dataSourceManager.subscribe(norm,'ticker') }); currentSymbols = Array.from(new Set(currentSymbols.concat(symbols))) }catch(_){ } }
function updateRowWithTickerData(t){ try{ if(!t||!t.symbol) return; var ex=(localStorage.getItem('marketExchange')||'binance'); var base=String(t.symbol||''); var norm = (window.normSymbol? window.normSymbol(ex, base) : base.replace(/[-\/]/g,'').toUpperCase()); var variants=[norm, base.toUpperCase(), base.replace('/','-').toUpperCase(), base.replace('-','/').toUpperCase(), base.replace('/','').toUpperCase()]; var row=null; for(var i=0;i<variants.length;i++){ var v=variants[i]; row=document.querySelector('[data-symbol="'+v+'"]') || document.querySelector('[data-pair="'+v+'"]'); if(row) break } if(!row) return; var priceCell = row.querySelector('.col-price .price-value, .price, [data-field="price"]'); if(priceCell && t.price!==undefined){ var old=parseFloat((priceCell.textContent||'').replace(/[^0-9.-]/g,'')); var now=parseFloat(t.price); priceCell.textContent = formatPriceDisplay(now); priceCell.classList.remove('price-up','price-down'); if(!isNaN(old)){ if(now>old) priceCell.classList.add('price-up'); else if(now<old) priceCell.classList.add('price-down') } row.dispatchEvent(new CustomEvent('priceUpdate',{ detail:{ symbol:variants[0], oldPrice:old, newPrice:now } })) } var changeCell = row.querySelector('.col-change div, .change, [data-field="change"]'); var pct=(t.change_percent_24h!==undefined)? Number(t.change_percent_24h): ((t.change_24h!==undefined && t.price!==undefined)? Number(t.change_24h): undefined); if(changeCell && pct!==undefined){ var pos=pct>=0; changeCell.textContent=(pos?'+':'')+pct.toFixed(2)+'%'; changeCell.className='change '+(pos?'positive':'negative') } var volCell=row.querySelector('.volume, [data-field="volume"]'); if(volCell && t.volume_24h!==undefined){ volCell.textContent = formatVolumeDisplay(Number(t.volume_24h)) } row.classList.add('row-updated'); setTimeout(function(){ row.classList.remove('row-updated') }, 1000) }catch(_){ } }
function formatPriceDisplay(price){ try{ var n=Number(price||0); if(n>=1000) return n.toFixed(2); if(n>=1) return n.toFixed(3); if(n>=0.01) return n.toFixed(5); return n.toFixed(8) }catch(_){ return String(price) } }
function formatVolumeDisplay(vol){ try{ var v=Number(vol||0); if(v>=1000000) return (v/1000000).toFixed(2)+'M'; if(v>=1000) return (v/1000).toFixed(2)+'K'; return v.toFixed(2) }catch(_){ return String(vol) } }
function onTableRendered(){ try{ if(typeof updateConnectionIndicators==='function') updateConnectionIndicators(); if(dataSourceManager && dataSourceManager.currentState==='connected'){ setTimeout(subscribeToCurrentSymbols, 500) } }catch(_){ } }
window.marketDataSource = { subscribeToSymbols, getCurrentSymbols: function(){ return currentSymbols.slice() }, updateTicker: updateRowWithTickerData, initDataSourceIntegration };
function updateConnectionIndicators(){ try{ var inds=document.querySelectorAll('.connection-indicator'); if(!inds||!inds.length) return; var state=(window.dataSourceManager&&window.dataSourceManager.currentState)||'disconnected'; var source=(window.dataSourceManager&&window.dataSourceManager.currentSource)||''; inds.forEach(function(ind){ ind.className='connection-indicator'; if(state==='connected'||state==='degraded'){ ind.classList.add(state); ind.title = source? ('数据源: '+source+' '+(state==='degraded'?'(已降级)':'(已连接)')) : '' } else { ind.classList.add('disconnected'); ind.title='等待数据连接' } }) }catch(_){ } }
function updatePageTitleTime(date){ try{ var t=(date||new Date()).toLocaleTimeString(); var orig=document.title.replace(/\s*\[.*?\]\s*/,''); document.title = orig+' ['+t+']' }catch(_){ } }
function updateLastUpdateTime(){ try{ var el=document.getElementById('last-update-time'); if(!el) return; var d=new Date(); var hh=String(d.getHours()).padStart(2,'0'); var mm=String(d.getMinutes()).padStart(2,'0'); var ss=String(d.getSeconds()).padStart(2,'0'); el.textContent = hh+':'+mm+':'+ss; el.classList.add('time-updated'); setTimeout(function(){ try{ el.classList.remove('time-updated') }catch(_){ } }, 1000); updatePageTitleTime(d) }catch(_){ } }
function createLastUpdateTimeElement(){ try{ var exist=document.getElementById('last-update-time'); if(exist) return; var title=document.getElementById('market-title'); var header= title ? title.parentElement : null; if(!header) return; var cont=document.createElement('div'); cont.className='last-update-container'; cont.innerHTML='<span>最后更新: </span><span id="last-update-time" class="last-update">--:--:--</span><span class="realtime-badge">实时</span>'; header.appendChild(cont) }catch(_){ } }
function initLastUpdateTime(){ try{ createLastUpdateTimeElement(); updateLastUpdateTime(); setInterval(function(){ try{ updateLastUpdateTime() }catch(_){ } }, 60000) }catch(_){ } }
        // 生产入口隐藏部分开关
        try{
            const host = String(window.location.hostname||'');
            const isLocal = (host==='localhost'||host==='127.0.0.1');
            if (!isLocal) {
                if (this.elements.miniChartsWrap) this.elements.miniChartsWrap.style.display = 'none';
                if (this.elements.useMockWrap) this.elements.useMockWrap.style.display = 'none';
            }
        }catch(_){ }
