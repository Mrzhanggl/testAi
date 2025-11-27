// 策略中心功能
const fmtNum = (v, d = 2) => Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: d, maximumFractionDigits: d })
const fmtPct = (v, d = 2) => (Number(v || 0).toFixed(d) + '%')
const fmtCompact = (v) => {
  const n = Number(v || 0)
  if (n >= 1e9) return (n/1e9).toFixed(2) + 'B'
  if (n >= 1e6) return (n/1e6).toFixed(2) + 'M'
  if (n >= 1e3) return (n/1e3).toFixed(2) + 'K'
  return n.toFixed(2)
}

// 市场页面功能已删除
// Market functionality removed as requested

// 交易页面逻辑
if (window.location.pathname.endsWith('/trade.html')) {
  (function(){
      const cm = window.ChartManager && ChartManager.getInstance()
      const titleEl = document.getElementById('trade-title')
      const intervalSel = document.getElementById('kline-interval')
      const typeSel = document.getElementById('chart-type')
      const tfGroup = document.querySelector('.timeframe-group')
      const indBox = document.getElementById('indicator-box')
      const drawTb = document.querySelector('.drawing-toolbar')
      const tabSpot = document.getElementById('tab-spot')
      const tabContract = document.getElementById('tab-contract')
      
      // URL参数解析
      const parseParams = () => {
        const params = new URLSearchParams(window.location.search)
        return {
          pair: params.get('pair') || 'ETHUSDT',
          type: params.get('type') || 'spot'
        }
      }
      
      let currentParams = parseParams()
      let currentType = currentParams.type // 'spot' or 'contract'
      let currentPair = currentParams.pair

      function showToast(msg, type){ try{ const div=document.createElement('div'); div.style.position='fixed'; div.style.top='20px'; div.style.right='20px'; div.style.background= type==='warning' ? '#ef4444' : type==='info' ? '#3b82f6' : '#111827'; div.style.color='#fff'; div.style.padding='10px 14px'; div.style.borderRadius='6px'; div.style.zIndex='1002'; div.textContent=String(msg||''); document.body.appendChild(div); setTimeout(()=>{ try{ div.remove() }catch(_){ } },1500) }catch(_){ } }

      if(!window.__fetchPatched){ try{ const originalFetch = window.fetch; window.fetch = function(resource, options){ const opts = options||{}; const timeout = Number(opts.timeout||8000); const rest = Object.assign({}, opts); delete rest.timeout; return new Promise((resolve, reject)=>{ const timer = setTimeout(()=>{ try{ reject(new Error('Fetch timeout after '+timeout+'ms')) }catch(_){ } }, timeout); originalFetch(resource, rest).then(resp=>{ try{ clearTimeout(timer); resolve(resp) }catch(_){ } }).catch(err=>{ try{ clearTimeout(timer); reject(err) }catch(_){ } }) }); }; window.__fetchPatched = true }catch(_){ } }

      async function checkNetworkConnectivity(){ try{ if(window.waitProxyReady){ try{ const proxyReady = await window.waitProxyReady(2000); if(proxyReady){ return true } }catch(_){ } } }catch(_){ } try{ const r = await fetch('/js/state-store.js?v='+(Date.now()), { method:'GET', cache:'no-store', timeout:3000 }); if(r && (r.ok || r.status===200)){ return true } }catch(_){ } try{ await fetch('https://www.google.com/favicon.ico?'+Date.now(), { mode:'no-cors', timeout:5000 }); return true }catch(_){ } return false }

      function RealDataSource(){ this.wsKeys=['__trade_ws','__depth_ws','__trades_ws','__ticker_ws','__allTickerWS']; this.wsConnections=new Map() }
      RealDataSource.prototype.preloadRestData = async function(){ try{ const pair=String(currentPair||''); const type=String(currentType||''); const iv=(intervalSel&&intervalSel.value)||'1h'; await Promise.allSettled([ (async()=>{ try{ await fetchRealKlines(pair, type, iv, 120) }catch(_){ } })(), (async()=>{ try{ await fetchDepthSnapshot(pair, type, 20) }catch(_){ } })(), (async()=>{ try{ await fetchRestTickerSnapshot(pair, type) }catch(_){ } })() ]) }catch(_){ } }
      RealDataSource.prototype.connect = async function(){ try{ const dws = connectDepthWS(); if(dws) this.wsConnections.set('depth', dws); const tws = connectTradesWS(); if(tws) this.wsConnections.set('trades', tws); const interval=(intervalSel&&intervalSel.value)||'15m'; const sym=(function(){ try{ const p=String(currentPair||'').toLowerCase(); return p.includes('/')? p.replace('/','') : p.includes('perp')? (p.split('-')[0]+'usdt') : p }catch(_){ return 'ethusdt' } })(); const host = currentType==='contract' ? 'wss://fstream.binance.com' : 'wss://stream.binance.com:9443'; const url = `${host}/ws/${sym}@kline_${interval}`; const kws = reconnectWS(url, ()=>{}, null, ()=>{}, ()=>{}); if(kws) this.wsConnections.set('kline', kws); try{ const am = connectAllMarketTickerWS(); if(am) this.wsConnections.set('allMarketTicker', am) }catch(_){ } try{ const st = connectTickerWS(); if(st) this.wsConnections.set('singleTicker', st) }catch(_){ } return true }catch(_){ return false }
      }
      RealDataSource.prototype.start = async function(){ try{ await this.preloadRestData(); await this.connect(); return true }catch(_){ return false } }
      RealDataSource.prototype.stop = async function(){ try{ this.wsConnections.forEach((ws)=>{ try{ if(ws && ws.readyState===1) ws.close() }catch(_){ } }); this.wsConnections.clear(); this.wsKeys.forEach(k=>{ try{ const ws=window[k]; if(ws && ws.readyState===1){ ws.close() } window[k]=null }catch(_){ } }) }catch(_){ } return true }

      function MockDataSource(){ this.intervals=[]; this.mockData={ basePrice:50000, volatility:0.02, updateInterval:2000 } }
      MockDataSource.prototype.start = async function(){ try{ this.startPriceUpdates(); this.startTradeUpdates(); this.startKlineUpdates(); showToast('使用模拟数据模式','warning') }catch(_){ } return true }
      MockDataSource.prototype.stop = async function(){ try{ this.intervals.forEach(it=>{ try{ clearInterval(it) }catch(_){ } }); this.intervals=[] }catch(_){ } return true }
      MockDataSource.prototype.startPriceUpdates = function(){ try{ const it = setInterval(()=>{ try{ const pairs=['BTCUSDT','ETHUSDT','BNBUSDT','ADAUSDT']; const updates = pairs.map(symbol=>{ const change=(Math.random()-0.5)*this.mockData.volatility; const newPrice=this.mockData.basePrice*(1+change); return { s:symbol, c:newPrice.toFixed(2), p:(change*this.mockData.basePrice).toFixed(2), P:(change*100).toFixed(2), h:(newPrice*1.02).toFixed(2), l:(newPrice*0.98).toFixed(2), v:(1000+Math.random()*500).toFixed(2) } }); if(window.batchUpdatePairPrices){ window.batchUpdatePairPrices(updates) } }catch(_){ } }, this.mockData.updateInterval); this.intervals.push(it) }catch(_){ } }
      MockDataSource.prototype.startTradeUpdates = function(){ try{ const it = setInterval(()=>{ try{ const tr={ t:Date.now(), p:(this.mockData.basePrice*(0.99+Math.random()*0.02)).toFixed(2), q:(Math.random()*10).toFixed(4), m: Math.random()>0.5 }; if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().addTrade(tr) } }catch(_){ } }, 1000); this.intervals.push(it) }catch(_){ } }
      MockDataSource.prototype.startKlineUpdates = function(){ try{ const it = setInterval(()=>{ try{ if(window.StateStore && window.StateStore.getState){ const kline = window.StateStore.getState().trading.kline; if(kline && kline.length){ const last=kline[kline.length-1]; const priceChange=(Math.random()-0.5)*this.mockData.volatility; const newClose = Number(last.close||0)*(1+priceChange); const newVol = Number(last.volume||0) + Math.random()*10; window.StateStore.getState().updateKlineWithTrade({ p:newClose, q:newVol }) } } }catch(_){ } }, 5000); this.intervals.push(it) }catch(_){ } }

      function DataSourceManager(){ this.currentSource=null; this.real=new RealDataSource(); this.mock=new MockDataSource(); this.isOnline=false; this.monitorId=null }
      DataSourceManager.prototype.initialize = async function(){ try{ this.isOnline = await checkNetworkConnectivity(); if(this.isOnline){ await this.switchToReal(); this.startNetworkMonitoring() } else { await this.switchToMock() } return this.isOnline }catch(_){ return false } }
      DataSourceManager.prototype.switchToReal = async function(){ try{ if(this.currentSource){ await this.currentSource.stop() } this.currentSource=this.real; await this.currentSource.start(); this.isOnline=true; showToast('已连接到实时数据','info'); try{ if(typeof window.refreshRealtimeConnections==='function'){ window.refreshRealtimeConnections() } }catch(_){ } }catch(_){ } }
      DataSourceManager.prototype.switchToMock = async function(){ try{ if(this.currentSource){ await this.currentSource.stop() } this.currentSource=this.mock; await this.currentSource.start(); this.isOnline=false }catch(_){ } }
      DataSourceManager.prototype.startNetworkMonitoring = function(){ try{ clearInterval(this.monitorId); this.monitorId = setInterval(async ()=>{ try{ const prev=this.isOnline; const now = await checkNetworkConnectivity(); this.isOnline = now; if(prev && !now){ await this.switchToMock() } else if(!prev && now){ await this.switchToReal() } }catch(_){ } }, 30000) }catch(_){ } }

      window.dataSourceManager = new DataSourceManager()
      try{ DataSourceManager.prototype.getStatus = function(){ try{ return { isOnline:this.isOnline, currentSource:(this.currentSource && this.currentSource.constructor && this.currentSource.constructor.name)||'', connections: (this.currentSource && this.currentSource.wsConnections && Array.from(this.currentSource.wsConnections.keys()))||[] } }catch(_){ return { isOnline:false, currentSource:'', connections:[] } } } }catch(_){ }
      try{ DataSourceManager.prototype.refreshConnections = async function(){ try{ if(this.isOnline){ await this.switchToReal() } }catch(_){ } } }catch(_){ }
      try{ window.getDataSourceStatus = function(){ try{ return window.dataSourceManager && window.dataSourceManager.getStatus ? window.dataSourceManager.getStatus() : null }catch(_){ return null } } }catch(_){ }
      try{ window.__startDepthSim = function(){ try{ clearInterval(window.__depthSimId); const seed = function(){ try{ const st = window.StateStore && window.StateStore.getState && window.StateStore.getState(); if(!st) return; const base = Number(st.ticker && st.ticker.price) || 50000; const levels = 20, step = 5; const bids = Array.from({length:levels}, (_,i)=>[+(base - (i+1)*step).toFixed(2), +(Math.random()*3+0.5).toFixed(4)]); const asks = Array.from({length:levels}, (_,i)=>[+(base + (i+1)*step).toFixed(2), +(Math.random()*3+0.5).toFixed(4)]); st.setDepthSnapshot && st.setDepthSnapshot(bids, asks) }catch(_){ } }; const tick = function(){ try{ const st = window.StateStore && window.StateStore.getState && window.StateStore.getState(); if(!st) return; const base = Number(st.ticker && st.ticker.price) || 50000; const upd = { bids: Array.from({length:10},(_,i)=>[+(base - (i+1)*5).toFixed(2), +(Math.random()*3+0.5).toFixed(4)]), asks: Array.from({length:10},(_,i)=>[+(base + (i+1)*5).toFixed(2), +(Math.random()*3+0.5).toFixed(4)]) }; st.applyDepthUpdates && st.applyDepthUpdates(upd) }catch(_){ } }; seed(); window.__depthSimId = setInterval(tick, 800) }catch(_){ } }
      }catch(_){ }
      try{ window.__stopDepthSim = function(){ try{ clearInterval(window.__depthSimId); window.__depthSimId = null }catch(_){ } } }catch(_){ }
      try{ const oldSR = DataSourceManager.prototype.switchToReal; DataSourceManager.prototype.switchToReal = async function(){ try{ await oldSR.call(this); try{ if(typeof window.__stopDepthSim==='function') window.__stopDepthSim() }catch(_){ } }catch(_){ } } }catch(_){ }
      try{ const oldSM = DataSourceManager.prototype.switchToMock; DataSourceManager.prototype.switchToMock = async function(){ try{ await oldSM.call(this); try{ if(typeof window.__startDepthSim==='function') window.__startDepthSim() }catch(_){ } }catch(_){ } } }catch(_){ }
      
      // 更新页面标题
      const updateTitle = () => {
        try{
          const typeText = currentType === 'contract' ? '合约' : '现货'
          if(titleEl) titleEl.textContent = `${currentPair} ${typeText}交易`
        }catch(_){ }
      }
      
      // 显示/隐藏合约相关元素
      const toggleContractUI = (isContract) => {
        const contractElements = document.querySelectorAll('#contract-only-1, #contract-only-2')
        contractElements.forEach(el => {
          el.classList.toggle('hidden', !isContract)
        })
        
        // 更新交易按钮文本
        const buyBtn = document.getElementById('trade-buy')
        const sellBtn = document.getElementById('trade-sell')
        if (isContract) {
          buyBtn.textContent = '开多'
          sellBtn.textContent = '开空'
        } else {
          buyBtn.textContent = '买入'
          sellBtn.textContent = '卖出'
        }
      }
      
      // 杠杆滑块初始化
      const initLeverageSlider = () => {
        const leverageSlider = document.getElementById('contract-leverage')
        const leverageDisplay = document.getElementById('leverage-display')
        
        if (leverageSlider && leverageDisplay) {
          leverageSlider.addEventListener('input', (e) => {
            const value = e.target.value
            leverageDisplay.textContent = `x${value}`
            updateOrderTotal()
          });
        }
      }
      
      // 更新订单总价
      const updateOrderTotal = () => {
        const qty = parseFloat(document.getElementById('trade-qty').value) || 0
        const price = parseFloat(document.getElementById('trade-price').value) || 0
        const leverage = currentType === 'contract' ? 
          parseInt(document.getElementById('contract-leverage').value) || 1 : 1
        
        let total = 0
        if (qty > 0) {
          if (document.getElementById('trade-type').value === 'market') {
            // 市价单使用模拟价格
            total = qty * 2500 * leverage // 假设ETH价格2500
          } else {
            total = qty * price * leverage
          }
        }
        
        const ot = document.getElementById('order-total')
        ot.textContent = `$${total.toFixed(2)}`
        ot.classList.add('highlight')
        setTimeout(()=>{ ot.classList.remove('highlight') }, 600)
      }
      
      // 模拟资金费率更新
      const updateFundingFee = () => {
        if (currentType === 'contract') {
          const fundingFeeEl = document.getElementById('funding-fee-value')
          if (fundingFeeEl) {
            // 模拟资金费率变化（每次±0.01%）
            const baseRate = 0.01
            const variation = (Math.random() - 0.5) * 0.0002
            const rate = baseRate + variation
            const sign = rate >= 0 ? '+' : ''
            fundingFeeEl.textContent = `${sign}${rate.toFixed(3)}%`
            
            // 每30秒更新一次
            setTimeout(updateFundingFee, 30000)
          }
        }
      }
      
      // Tab切换处理
      const handleTabSwitch = (type) => {
        currentType = type
        
        // 更新URL参数
        const newUrl = new URL(window.location)
        newUrl.searchParams.set('type', type)
        window.history.replaceState({}, '', newUrl)
        
        // 更新UI
        tabSpot.classList.toggle('active', type === 'spot')
        tabContract.classList.toggle('active', type === 'contract')
        
        toggleContractUI(type === 'contract')
        updateTitle()
        updateOrderTotal()
        
        loadMockData()
        try{ const iv=(intervalSel&&intervalSel.value)||'1h'; fetchRealKlines(currentPair,currentType,iv,120) }catch(_){ }
      }
      
      // 加载模拟数据（禁用）
      const loadMockData = () => { }
      
      // 加载现货模拟数据
      const loadSpotMockData = () => {}
      
      // 加载合约模拟数据
      const loadContractMockData = () => {}
      
      // 生成模拟K线数据
      const generateMockKlineData = () => { return [] }
      
      // 加载现货订单簿
      const loadSpotOrderBook = () => { const bidsEl = document.getElementById('order-book-bids'); const asksEl = document.getElementById('order-book-asks'); if(bidsEl) bidsEl.innerHTML=''; if(asksEl) asksEl.innerHTML=''; const bc=document.getElementById('bids-count'); const ac=document.getElementById('asks-count'); if(bc) bc.textContent='0'; if(ac) ac.textContent='0' }
      
      // 加载合约订单簿
      const loadContractOrderBook = () => { loadSpotOrderBook() }

      const restNormalizeSymbol = (pair, type) => {
        try{
          const p=String(pair||'').toUpperCase()
          if (p.includes('/')) { const [b,q]=p.split('/'); return (b+q).toUpperCase() }
          if (p.includes('PERP')) { const base=p.split('-')[0]; return (base+'USDT').toUpperCase() }
          return p.replace(/\s+/g,'').toUpperCase()
        }catch(_){ return 'ETHUSDT' }
      }
      const getDepthLimit = () => { try{ const lim = Number(window.__depthLimit||20); return lim>0? lim : 20 }catch(_){ return 20 } }
      const fetchRealKlines = async (pair, type, interval, limit=120) => {
        try{
          const sym = restNormalizeSymbol(pair,type)
          const host = type==='contract' ? 'fapi.binance.com' : 'api.binance.com'
          const path = type==='contract' ? `/fapi/v1/klines?symbol=${encodeURIComponent(sym)}&interval=${encodeURIComponent(interval)}&limit=${encodeURIComponent(limit)}` : `/api/v3/klines?symbol=${encodeURIComponent(sym)}&interval=${encodeURIComponent(interval)}&limit=${encodeURIComponent(limit)}`
          const url = `/proxy/${host}${path}`
          const resp = await proxyFetch(url, { method:'GET' })
          const arr = await resp.json()
          if (!Array.isArray(arr)) return
          const rows = arr.map(x=>({ time: Number(x[0]), open: Number(x[1]), high: Number(x[2]), low: Number(x[3]), close: Number(x[4]), volume: Number(x[5]) }))
          if(window.StateStore && window.StateStore.getState){
            try{ window.StateStore.getState().setKlineData(rows) }catch(_){ }
          } else {
            try{ if(cm) cm.updateData(rows.map(d=>({ timestamp:d.time, open:d.open, high:d.high, low:d.low, close:d.close, volume:d.volume }))) }catch(_){ }
            try{ if(cm && cm.time && cm.time.applyNewData) cm.time.applyNewData(rows.map(d=>({ timestamp:d.time, value:d.close }))) }catch(_){ }
          }
          try{ if(window.__fundingHistory) renderFundingMarkers(window.__fundingHistory) }catch(_){ }
        }catch(_){ }
      }

      const fetchDepthSnapshot = async (pair, type, limit=20) => {
        try{
          const sym = restNormalizeSymbol(pair,type)
          const host = type==='contract' ? 'fapi.binance.com' : 'api.binance.com'
          const path = type==='contract' ? `/fapi/v1/depth?symbol=${encodeURIComponent(sym)}&limit=${encodeURIComponent(limit)}` : `/api/v3/depth?symbol=${encodeURIComponent(sym)}&limit=${encodeURIComponent(limit)}`
          const url = `/proxy/${host}${path}`
          const resp = await proxyFetch(url, { method:'GET' })
          const j = await resp.json()
          const bids = j && (j.bids||j.b||[])
          const asks = j && (j.asks||j.a||[])
          try{ if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().setDepthSnapshot(bids||[], asks||[]) } else { renderDepthTables(bids||[], asks||[]) } }catch(_){ }
        }catch(_){ }
      }

      const fetchRestTickerSnapshot = async (pair, type) => {
        try{
          const sym = restNormalizeSymbol(pair,type)
          const host = type==='contract' ? 'fapi.binance.com' : 'api.binance.com'
          const path = type==='contract' ? `/fapi/v1/ticker/24hr?symbol=${encodeURIComponent(sym)}` : `/api/v3/ticker/24hr?symbol=${encodeURIComponent(sym)}`
          const url = `/proxy/${host}${path}`
          const resp = await proxyFetch(url, { method:'GET' })
          const j = await resp.json()
          try{ if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().updateTicker(j) } }catch(_){ }
        }catch(_){ }
      }

      const renderDepthTables = (bids, asks) => {
        try{
          const bidsEl = document.getElementById('order-book-bids')
          const asksEl = document.getElementById('order-book-asks')
          const bc = document.getElementById('bids-count'); const ac = document.getElementById('asks-count')
          const lim = getDepthLimit ? getDepthLimit() : 20
          const b10 = bids.slice(0,lim), a10 = asks.slice(0,lim)
          const mb = Math.max(1, ...b10.map(x=> Number(x[1]||x[0]||0)))
          const ma = Math.max(1, ...a10.map(x=> Number(x[1]||x[0]||0)))
          const fmt = (n)=> Number(n||0).toFixed(3)
          const step = !!window.__depthStep
          const base = (()=>{ try{ const p=String(currentPair||'').toUpperCase(); if(p.includes('/')) return p.split('/')[0]; if(p.includes('-')) return p.split('-')[0]; return p.replace(/USDT|USD|FDUSD/,'') }catch(_){ return '' } })()
          let ca = 0; const aTotal = a10.reduce((s,v)=> s+Number(v[1]||0),0); const ahtml = a10.map(x=>{ const p=Number(x[0]); const q=Number(x[1]); ca += q; const w = Math.min(100, (step ? (ca/ aTotal) : (q/ma)) * 100 ); return `<tr data-price="${p}" data-cum="${ca}" data-total="${aTotal}" data-base="${base}"><td class="ob-cell" style="color:#ef4444"><div class="ob-bar ask" style="width:${w}%"></div>$${p.toFixed(2)}</td><td class="ob-cell"><div class="ob-bar ask" style="width:${w}%"></div>${fmt(q)}</td><td class="ob-cell" style="color:#ef4444"><div class="ob-bar ask" style="width:${w}%"></div>${fmt(ca)} ${base}</td></tr>` })
          let cb = 0; const bTotal = b10.reduce((s,v)=> s+Number(v[1]||0),0); const bhtml = b10.map(x=>{ const p=Number(x[0]); const q=Number(x[1]); cb += q; const w = Math.min(100, (step ? (cb/ bTotal) : (q/mb)) * 100 ); return `<tr data-price="${p}" data-cum="${cb}" data-total="${bTotal}" data-base="${base}"><td class="ob-cell" style="color:#10b981"><div class="ob-bar bid" style="width:${w}%"></div>$${p.toFixed(2)}</td><td class="ob-cell"><div class="ob-bar bid" style="width:${w}%"></div>${fmt(q)}</td><td class="ob-cell" style="color:#10b981"><div class="ob-bar bid" style="width:${w}%"></div>${fmt(cb)} ${base}</td></tr>` })
          if(asksEl) asksEl.innerHTML = ahtml.join('')
          if(bidsEl) bidsEl.innerHTML = bhtml.join('')
          try{
            const container = (bidsEl && bidsEl.closest('.order-book')) || (asksEl && asksEl.closest('.order-book'))
            let overlay = document.getElementById('ob-tooltip')
            if(!overlay && container){ overlay = document.createElement('div'); overlay.id='ob-tooltip'; overlay.className='tooltip-overlay'; container.appendChild(overlay) }
            const showTip = (evt, tr) => { try{ if(!overlay) return; let tip = overlay.querySelector('.tooltip'); if(!tip){ tip = document.createElement('div'); tip.className = 'tooltip'; overlay.appendChild(tip) } const cum = Number(tr.getAttribute('data-cum')||0); const total = Number(tr.getAttribute('data-total')||1); const base = tr.getAttribute('data-base')||''; const bestBid = bids[0] ? Number(bids[0][0]) : 0; const bestAsk = asks[0] ? Number(asks[0][0]) : 0; const mid = bestBid && bestAsk ? (bestBid + bestAsk)/2 : (bestBid||bestAsk||0); const spr = bestBid && bestAsk ? (bestAsk - bestBid) : 0; const pct = mid ? (spr/mid*100) : 0; tip.innerHTML = `累计 ${cum.toFixed(2)} ${base}<br>占比 ${(cum/total*100).toFixed(1)}%<br>价差 ${pct.toFixed(2)}%`; const rect = container.getBoundingClientRect(); tip.style.left = (evt.clientX - rect.left + 10)+'px'; tip.style.top = (evt.clientY - rect.top - 10)+'px'; tip.classList.add('show'); tip.style.color = pct>10 ? '#ef4444' : pct<5 ? '#10b981' : '#e5e7eb'; }catch(_){ } }
            const hideTip = () => { try{ const tip = overlay && overlay.querySelector('.tooltip'); if(tip){ tip.classList.remove('show'); setTimeout(()=>{ tip && tip.remove() }, 200) } }catch(_){ } }
            if(bidsEl && !bidsEl.dataset.tooltipBound){ bidsEl.dataset.tooltipBound='1'; bidsEl.addEventListener('mouseenter', e=>{ const tr=e.target.closest('tr'); if(tr) showTip(e,tr) }); bidsEl.addEventListener('mousemove', e=>{ const tr=e.target.closest('tr'); if(tr) showTip(e,tr) }); bidsEl.addEventListener('mouseleave', hideTip); let bt; bidsEl.addEventListener('touchstart', e=>{ const tr=e.target.closest('tr'); clearTimeout(bt); bt=setTimeout(()=>{ if(tr){ const t=e.touches && e.touches[0] ? e.touches[0] : e; showTip(t,tr) } },300) }, { passive:false }); bidsEl.addEventListener('touchend', ()=>{ clearTimeout(bt); hideTip() }) }
            if(asksEl && !asksEl.dataset.tooltipBound){ asksEl.dataset.tooltipBound='1'; asksEl.addEventListener('mouseenter', e=>{ const tr=e.target.closest('tr'); if(tr) showTip(e,tr) }); asksEl.addEventListener('mousemove', e=>{ const tr=e.target.closest('tr'); if(tr) showTip(e,tr) }); asksEl.addEventListener('mouseleave', hideTip); let at; asksEl.addEventListener('touchstart', e=>{ const tr=e.target.closest('tr'); clearTimeout(at); at=setTimeout(()=>{ if(tr){ const t=e.touches && e.touches[0] ? e.touches[0] : e; showTip(t,tr) } },300) }, { passive:false }); asksEl.addEventListener('touchend', ()=>{ clearTimeout(at); hideTip() }) }
          }catch(_){ }
          if(bc) bc.textContent = String(Math.min(bids.length,lim)); if(ac) ac.textContent = String(Math.min(asks.length,lim))
          const bestBid = bids[0] ? Number(bids[0][0]) : 0
          const bestAsk = asks[0] ? Number(asks[0][0]) : 0
          const mid = bestBid && bestAsk ? (bestBid + bestAsk)/2 : (bestBid||bestAsk||0)
          const spr = bestBid && bestAsk ? (bestAsk - bestBid) : 0
          const mp = document.getElementById('mid-price'); const sp = document.getElementById('spread-value')
          if(mp) mp.textContent = `$${mid.toFixed(2)}`
          if(sp){ const pct = mid ? (spr/mid*100) : 0; sp.textContent = `Δ ${spr.toFixed(2)} (${pct.toFixed(2)}%)`; sp.classList.remove('high','low'); if(pct>10){ sp.classList.add('high') } else if(pct<5){ sp.classList.add('low') } }
          try{ window.__lastBids = bids; window.__lastAsks = asks; }catch(_){ }
        }catch(_){ }
      }

      const renderFundingMarkers = (arr) => {
        try{
          const box = document.getElementById('funding-markers');
          const kc = document.getElementById('kline-container');
          if(!box || !kc || !cm || !Array.isArray(arr)) return;
          let minT = 0; let maxT = 0;
          try{ const r = cm.kline && cm.kline.getVisibleRange && cm.kline.getVisibleRange(); if(r){ minT = Number((r.from && (r.from.timestamp||r.from)) || r.from || 0); maxT = Number((r.to && (r.to.timestamp||r.to)) || r.to || 0); } }catch(_){ }
          if(!minT || !maxT || maxT<=minT){ const data = (cm.data && cm.data.length) ? cm.data : []; const getTs = (d)=>{ try{ return Number(d.timestamp||d.t||d[0]||0) }catch(_){ return 0 } }; minT = data.length ? getTs(data[0]) : 0; maxT = data.length ? getTs(data[data.length-1]) : 0; }
          const w = kc.clientWidth || box.clientWidth || 0;
          box.innerHTML = '';
          if(!w || !maxT || maxT<=minT) return;
          const vis = arr.filter(it=>{ const ts=Number(it.timestamp||it.t||0); return ts>=minT && ts<=maxT });
          vis.forEach(it=>{
            const ts = Number(it.timestamp||it.t||0);
            const r = Number(it.rate||it.r||0);
            const x = Math.floor((ts - minT) / (maxT - minT) * w);
            const line = document.createElement('div');
            line.className = 'funding-line';
            line.style.left = x + 'px';
            line.style.background = r>=0 ? 'rgba(16,185,129,0.75)' : 'rgba(239,68,68,0.75)';
            const dot = document.createElement('div');
            dot.className = 'funding-dot';
            dot.style.left = x + 'px';
            dot.style.background = r>=0 ? '#10b981' : '#ef4444';
            dot.title = `${r>=0?'+':''}${(r*100).toFixed(4)}%`;
            box.appendChild(line);
            box.appendChild(dot);
          });
        }catch(_){ }
      }

      const fetchFundingMeta = async (pair) => {
        try{
          const sym = restNormalizeSymbol(pair,'contract');
          const url = `/proxy/fapi.binance.com/fapi/v1/premiumIndex?symbol=${encodeURIComponent(sym)}`;
          const resp = await proxyFetch(url, { method:'GET' });
          const j = await resp.json();
          const fr = Number(j.lastFundingRate||j.fundingRate||0);
          const nt = Number(j.nextFundingTime||0);
          const el = document.getElementById('stat-funding'); const cd = document.getElementById('stat-funding-countdown');
          if(el) el.textContent = `${fr>=0?'+':''}${(fr*100).toFixed(4)}%`;
          if(cd){ if(nt){ const tick = ()=>{ const d = nt - Date.now(); if(d<=0){ cd.textContent = '结算进行中'; return } const h = Math.floor(d/3600000); const m = Math.floor((d%3600000)/60000); const s = Math.floor((d%60000)/1000); cd.textContent = `${h}h ${m}m ${s}s`; }; clearInterval(window.__fundingTimer); window.__fundingTimer = setInterval(tick, 1000); tick(); } else cd.textContent = ''; }
        }catch(_){ }
      }

      const fetchFundingHistory = async (pair, limit=8) => {
        try{
          const sym = restNormalizeSymbol(pair,'contract');
          const url = `/proxy/fapi.binance.com/fapi/v1/fundingRate?symbol=${encodeURIComponent(sym)}&limit=${encodeURIComponent(limit)}`;
          const resp = await proxyFetch(url, { method:'GET' });
          const arr = await resp.json();
          if(!Array.isArray(arr)) return;
          const bar = document.getElementById('funding-history');
          if(!bar) return;
          bar.innerHTML = arr.map(it=>{ const r=Number(it.fundingRate||0); const t=Number(it.fundingTime||0); const d=new Date(t); const hh=`${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:00`; const color=r>=0?'#10b981':'#ef4444'; return `<span style="border:1px solid ${color};color:${color};padding:2px 6px;border-radius:12px">${hh} ${r>=0?'+':''}${(r*100).toFixed(4)}%</span>` }).join('');
          try{ window.__fundingHistory = arr.map(it=>({ t:Number(it.fundingTime||0), r:Number(it.fundingRate||0) })); renderFundingMarkers(window.__fundingHistory) }catch(_){ }
        }catch(_){ }
      }
      
      // 加载现货持仓（无杠杆）
      const loadSpotPositions = () => {
        const positionsTable = document.getElementById('positions-table')
        const positionsSummary = document.getElementById('positions-summary')
        
        if (positionsTable && positionsSummary) {
          // 现货持仓示例
          const positions = [
            {
              pair: 'ETH/USDT',
              leverage: '1x',
              quantity: '0.5',
              avgPrice: '$2400',
              pnl: '+$50.25'
            }
          ]
          
          positionsTable.innerHTML = positions.map(pos => `
            <tr>
              <td>${pos.pair}</td>
              <td>${pos.leverage}</td>
              <td>${pos.quantity}</td>
              <td>${pos.avgPrice}</td>
              <td style="color:#10b981">${pos.pnl}</td>
            </tr>
          `).join('')
          
          positionsSummary.textContent = `总持仓: ${positions.length} 笔`
        }
      }
      
      // 加载合约持仓（带杠杆）
      const loadContractPositions = () => {
        const positionsTable = document.getElementById('positions-table')
        const positionsSummary = document.getElementById('positions-summary')
        
        if (positionsTable && positionsSummary) {
          // 合约持仓示例（带杠杆）
          const currentLeverage = document.getElementById('contract-leverage')?.value || '10'
          const positions = [
            {
              pair: 'ETH/USDT',
              leverage: `x${currentLeverage}`,
              quantity: '1.2',
              avgPrice: '$2480',
              pnl: '+$120.50'
            }
          ]
          
          positionsTable.innerHTML = positions.map(pos => `
            <tr>
              <td>${pos.pair}</td>
              <td>${pos.leverage}</td>
              <td>${pos.quantity}</td>
              <td>${pos.avgPrice}</td>
              <td style="color:#10b981">${pos.pnl}</td>
            </tr>
          `).join('')
          
          positionsSummary.textContent = `总持仓: ${positions.length} 笔 | 杠杆倍数: x${currentLeverage}`
        }
      }
      
      // 初始化事件监听
      const initEventListeners = () => {
        // Tab切换
        tabSpot.addEventListener('click', () => handleTabSwitch('spot'))
        tabContract.addEventListener('click', () => handleTabSwitch('contract'))
        
        // 图表类型切换
        if (typeSel) {
          typeSel.addEventListener('change', (e) => {
            try { cm && cm.setType(e.target.value) } catch(_){}
          })
        }

        // K线周期切换
        if (intervalSel) {
          intervalSel.addEventListener('change', (e) => {
            const iv = e.target.value
            try { cm && cm.load(currentPair.replace('/', ''), iv) } catch(_){}
          })
        }

        // 时间框按钮
        if (tfGroup) {
          tfGroup.querySelectorAll('button[data-tf]').forEach(btn => {
            btn.addEventListener('click', () => {
              const iv = btn.getAttribute('data-tf')
              if (intervalSel) intervalSel.value = iv
              try { cm && cm.load(currentPair.replace('/', ''), iv) } catch(_){}
            })
          })
        }

        // 指标勾选
        if (indBox) {
          indBox.querySelectorAll('input[type="checkbox"]').forEach(chk => {
            chk.addEventListener('change', () => {
              try { cm && cm.toggleIndicator(chk.value, chk.checked) } catch(_){}
            })
          })
          const maShort = document.getElementById('ma-short')
          const maMid = document.getElementById('ma-mid')
          const maLong = document.getElementById('ma-long')
          const rsiPeriod = document.getElementById('rsi-period')
          const applyMA = () => {
            const s = parseInt(maShort.value,10)
            const m = parseInt(maMid.value,10)
            const l = parseInt(maLong.value,10)
            const params = { periods:[s,m,l], colors:['#FF9600','#2196f3','#FF6384'] }
            try { cm && cm.removeIndicator('MA'); cm && cm.addIndicator('MA', params); performance.mark('indicator-param'); console.log('指标参数更新:', params) } catch(_){}
          }
          ;[maShort,maMid,maLong].forEach(sel=>{ sel && sel.addEventListener('change', applyMA) })
          const applyRSI = () => {
            const p = parseInt(rsiPeriod.value,10)
            const params = { period: p, color:'#FF6384' }
            try { cm && cm.removeIndicator('RSI'); cm && cm.addIndicator('RSI', params); performance.mark('indicator-param'); console.log('指标参数更新:', params) } catch(_){ }
          }
          rsiPeriod && rsiPeriod.addEventListener('change', applyRSI)
          const bollPeriod = document.getElementById('boll-period')
          const applyBOLL = () => {
            const p = parseInt(bollPeriod.value,10)
            const params = { period: p, colors: { mid: '#2196F3', up: '#E11D74', down: '#01C5C4' } }
            try { cm && cm.removeIndicator('BOLL'); cm && cm.addIndicator('BOLL', params); cm && cm.setIndicatorStyles('BOLL', params.colors); performance.mark('indicator-style'); console.log('BOLL 库调优:', params) } catch(_){ }
          }
          bollPeriod && bollPeriod.addEventListener('change', applyBOLL)
        }

        // 画图工具
        if (drawTb) {
          const map = { trendLine:'trend', horizontalLine:'horizontal', rectangle:'rect', fibonacci:'fibo' }
          drawTb.querySelectorAll('button[data-tool]').forEach(btn => {
            btn.addEventListener('click', () => {
              const t = btn.getAttribute('data-tool')
              const tool = map[t] || 'trend'
              try { cm && cm.setDrawTool(tool) } catch(_){}
            })
          })
          try{
            const colorInp = document.getElementById('draw-color');
            const widthInp = document.getElementById('draw-width');
            const fillInp = document.getElementById('draw-fill');
            const applyStyle = ()=>{
              try{
                const toolBtn = drawTb.querySelector('button.tool-active[data-tool]');
                const t = toolBtn && toolBtn.getAttribute('data-tool');
                const tool = map[t] || 'trend';
                const style = { color: String(colorInp && colorInp.value || '#f59e0b'), width: parseInt(widthInp && widthInp.value || '2',10)||2, fill: String(fillInp && fillInp.value || '#ff9600') };
                try{ cm && cm.setDrawStyle && cm.setDrawStyle(tool, style) }catch(_){ }
              }catch(_){ }
            };
            colorInp && colorInp.addEventListener('change', applyStyle);
            widthInp && widthInp.addEventListener('change', applyStyle);
            fillInp && fillInp.addEventListener('change', applyStyle);
          }catch(_){ }
        }

        // 交易类型切换
        document.getElementById('trade-type').addEventListener('change', (e) => {
          const priceInput = document.getElementById('trade-price')
          priceInput.disabled = e.target.value === 'market'
          if (e.target.value === 'market') {
            priceInput.value = '' // 市价单不需要价格
          }
          updateOrderTotal()
        })
        
        // 数量和价格输入
        document.getElementById('trade-qty').addEventListener('input', updateOrderTotal)
        document.getElementById('trade-price').addEventListener('input', updateOrderTotal)
        
        // 交易按钮
        document.getElementById('trade-buy').addEventListener('click', () => {
          executeTrade('buy')
        })
        
        document.getElementById('trade-sell').addEventListener('click', () => {
          executeTrade('sell')
        })
      }
      
      // 执行交易
      const executeTrade = (side) => {
        const qty = document.getElementById('trade-qty').value
        const type = document.getElementById('trade-type').value
        const price = document.getElementById('trade-price').value
        const sl = document.getElementById('trade-sl').value
        const tp = document.getElementById('trade-tp').value
        
        if (!qty || parseFloat(qty) <= 0) {
          alert('请输入有效的数量')
          return
        }
        
        if (type === 'limit' && (!price || parseFloat(price) <= 0)) {
          alert('请输入有效的价格')
          return
        }
        
        // 构建交易确认信息
        let confirmMsg = `${side === 'buy' ? '买入' : '卖出'} ${currentPair}\n`
        confirmMsg += `数量: ${qty}\n`
        confirmMsg += `类型: ${type === 'market' ? '市价' : '限价'}\n`
        
        if (type === 'limit') {
          confirmMsg += `价格: $${price}\n`
        }
        
        if (currentType === 'contract') {
          const leverage = document.getElementById('contract-leverage').value
          const total = document.getElementById('order-total').textContent
          confirmMsg += `杠杆: x${leverage}\n`
          confirmMsg += `总价: ${total}\n`
        }
        
        if (sl && parseFloat(sl) > 0) {
          confirmMsg += `止损: ${sl}%\n`
        }
        
        if (tp && parseFloat(tp) > 0) {
          confirmMsg += `止盈: ${tp}%\n`
        }
        
        if (confirm(confirmMsg)) {
          // 模拟交易执行
          alert('订单已提交！')
          
          // 重置表单
          document.getElementById('trade-qty').value = '0.1'
          if (type === 'limit') {
            document.getElementById('trade-price').value = ''
          }
          updateOrderTotal()
          
          // 重新加载持仓数据
          setTimeout(() => {
            if (currentType === 'spot') {
              loadSpotPositions()
            } else {
              loadContractPositions()
            }
          }, 1000)
        }
      }
      
      // 初始化页面
      const init = () => {
        updateTitle()
        toggleContractUI(currentType === 'contract')
        try{ if(cm){ cm.initKline('kline-container'); cm.initTime('time-container'); cm.attachTradeInteraction('kline-container'); try{ cm.load(currentPair.replace('/', ''), (intervalSel && intervalSel.value) || '1h') }catch(_){} } }catch(_){ }
        try{
          function renderTradesList(trades){ const tbody=document.getElementById('recent-trades'); if(!tbody) return; tbody.innerHTML=''; const max=30; trades.slice(0,max).forEach(tr=>{ const hh=new Date(Number(tr.time||Date.now())); const h=`${hh.getHours().toString().padStart(2,'0')}:${hh.getMinutes().toString().padStart(2,'0')}:${hh.getSeconds().toString().padStart(2,'0')}`; const color = tr.isBuyerMaker ? '#10b981' : '#ef4444'; const dir = tr.isBuyerMaker ? '买' : '卖'; const row = document.createElement('tr'); row.innerHTML = `<td>${h}</td><td style="color:${color}">$${Number(tr.price||0).toFixed(2)}</td><td>${Number(tr.quantity||0).toFixed(3)}</td><td style="color:${color}">${dir}</td>`; tbody.appendChild(row) }) }
          function initSubscriptions(){
            try{
              if(window.subscribeKline){
                window.subscribeKline(function(kline){
                  try{
                    if(cm){
                      const rows = kline.map(function(d){ return { timestamp:Number(d.time||0), open:Number(d.open||0), high:Number(d.high||0), low:Number(d.low||0), close:Number(d.close||0), volume:Number(d.volume||0) } })
                      cm.updateData(rows)
                      if(cm.time && cm.time.applyNewData){
                        cm.time.applyNewData(rows.map(function(d){ return { timestamp:d.timestamp, value:d.close } }))
                      }
                    }
                  }catch(_){ }
                })
              }
              if(window.subscribeTrades){
                window.subscribeTrades(function(ts){ try{ renderTradesList(ts) }catch(_){ } })
              }
              if(window.subscribeTicker){
                function renderTicker(t){ try{ const ch=document.getElementById('stat-change'); const hi=document.getElementById('stat-high'); const lo=document.getElementById('stat-low'); const vo=document.getElementById('stat-volume'); const qp=document.getElementById('qt-price'); if(ch){ ch.textContent = `${Number(t.changePercent||0)>=0?'+':''}${Number(t.changePercent||0).toFixed(2)}%`; ch.style.color = Number(t.changePercent||0)>=0? '#10b981' : '#ef4444' } if(hi){ hi.textContent = `$${Number(t.high||0).toFixed(2)}` } if(lo){ lo.textContent = `$${Number(t.low||0).toFixed(2)}` } if(vo){ vo.textContent = String(Number(t.volume||0).toFixed(3)) } if(qp){ qp.textContent = `$${Number(t.price||0).toFixed(2)}` } }catch(_){ }
                }
                window.subscribeTicker(function(t){ try{ renderTicker(t) }catch(_){ } })
              }
            }catch(_){ }
          }
          initSubscriptions()
          try{ if(window.dataSourceManager && window.dataSourceManager.isOnline){ if(!window.__allTickerWS){ window.__allTickerWS = new WebSocket('wss://stream.binance.com:9443/ws/!miniTicker@arr'); window.__allTickerWS.onmessage = function(ev){ try{ const arr=JSON.parse(ev.data||'[]'); if(window.batchUpdatePairPrices) window.batchUpdatePairPrices(arr) }catch(_){ } }; window.__allTickerWS.onclose = function(){ try{ window.__allTickerWS = null }catch(_){ } }; } } }catch(_){ }
        }catch(_){ }
        try{ const iv=(intervalSel&&intervalSel.value)||'1h'; fetchRealKlines(currentPair,currentType,iv,120) }catch(_){ }
        try{ cm && cm.subscribeVisibleSync() }catch(_){ }
        initLeverageSlider()
        initEventListeners()
        loadMockData()
        updateOrderTotal()
        try{ const ob=document.querySelector('.order-book'); setInterval(()=>{ try{ if(ob){ ob.classList.toggle('expand', Number(window.__depthLimit||20)===50) } }catch(_){ } }, 600) }catch(_){ }
        try{ const bidsEl=document.getElementById('order-book-bids'); const asksEl=document.getElementById('order-book-asks'); const setPrice=(evt)=>{ try{ const tr=evt.target.closest('tr'); const price=tr && tr.getAttribute('data-price'); const tp=document.getElementById('trade-type'); const ip=document.getElementById('trade-price'); if(tp && ip && price){ tp.value='limit'; ip.disabled=false; ip.value=Number(price).toFixed(2); updateOrderTotal() } }catch(_){ } }; bidsEl && bidsEl.addEventListener('click', setPrice); asksEl && asksEl.addEventListener('click', setPrice); }catch(_){ }
        try{ const fs=document.getElementById('fullscreen-btn'); const center=document.querySelector('.center-col'); const kc=document.getElementById('kline-container'); const rb=document.getElementById('refresh-btn'); fs && fs.addEventListener('click', ()=>{ try{ if(!document.fullscreenElement){ if(center && center.requestFullscreen) center.requestFullscreen(); else if(document.documentElement && document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); document.body.classList.add('fs-lock'); center && center.classList.add('fullscreen'); cm && cm.resize && cm.resize(); } else { document.exitFullscreen && document.exitFullscreen(); document.body.classList.remove('fs-lock'); center && center.classList.remove('fullscreen'); cm && cm.resize && cm.resize(); } }catch(_){ } }); document.addEventListener('fullscreenchange', ()=>{ try{ if(!document.fullscreenElement){ document.body.classList.remove('fs-lock'); center && center.classList.remove('fullscreen'); cm && cm.resize && cm.resize(); } }catch(_){ } }); rb && rb.addEventListener('click', ()=>{ try{ const iv=(intervalSel&&intervalSel.value)||'1h'; fetchRealKlines(currentPair,currentType,iv,120); reconnectWS(); connectDepthWS(); connectTradesWS(); }catch(_){ } }); }catch(_){ }
        try{ const ib=document.getElementById('toggle-indicator'); ib && ib.addEventListener('mouseenter', ()=>{ try{ ib.title='技术指标' }catch(_){ } }); const tabMain=document.getElementById('indicator-tab-main'); const tabSub=document.getElementById('indicator-tab-sub'); const mainPane=document.getElementById('main-pane'); const subPane=document.getElementById('sub-pane'); tabMain && tabMain.addEventListener('click', ()=>{ try{ mainPane.style.display='flex'; subPane.style.display='none'; }catch(_){ } }); tabSub && tabSub.addEventListener('click', ()=>{ try{ mainPane.style.display='none'; subPane.style.display='flex'; }catch(_){ } }); const iss=document.getElementById('indicator-sub-save'); const idsr=document.getElementById('indicator-sub-reset'); const getCfg=()=>{ try{ return JSON.parse(localStorage.getItem('ind-config')||'{}') }catch(_){ return {} } }; const setCfg=(cfg)=>{ try{ localStorage.setItem('ind-config', JSON.stringify(cfg||{})) }catch(_){ } }; const applyMacd=(cfg)=>{ try{ const macd=(cfg && cfg.macd) || { fast:12, slow:26, signal:9 }; const f=Math.max(2, parseInt(macd.fast||12,10)); const s=Math.max(f+1, parseInt(macd.slow||26,10)); const sig=Math.max(2, parseInt(macd.signal||9,10)); cm && cm.kline && cm.kline.createTechnicalIndicator && cm.kline.createTechnicalIndicator({ name:'MACD', calcParams:[f, s, sig] }, true); const colors=(cfg && cfg.macdColors) || { fast:'#22c55e', slow:'#3b82f6', signal:'#f59e0b', hist:'#ef4444' }; if(cm && cm.kline && cm.kline.setStyles){ cm.kline.setStyles({ technicalIndicator:{ MACD:{ fastLine: colors.fast, slowLine: colors.slow, signalLine: colors.signal, histogram: colors.hist } } }) } }catch(_){ } }; const applyLineInd=(name, cfg)=>{ try{ const obj=(cfg && cfg[name.toLowerCase()]) || { period:20, color:'#14b8a6' }; const p=Math.max(2, parseInt(obj.period||20,10)); cm && cm.kline && cm.kline.createTechnicalIndicator && cm.kline.createTechnicalIndicator({ name, calcParams:[p] }, false); cm && cm.kline && cm.kline.setStyles && cm.kline.setStyles({ technicalIndicator:{ [name]:{ line: obj.color } } }); }catch(_){ } }; iss && iss.addEventListener('click', ()=>{ try{ const cfg=getCfg(); cfg.macd = { fast:parseInt(document.getElementById('macd-fast').value||'12',10)||12, slow:parseInt(document.getElementById('macd-slow').value||'26',10)||26, signal:parseInt(document.getElementById('macd-signal').value||'9',10)||9 }; cfg.macdColors = { fast:String(document.getElementById('macd-fast-color').value||'#22c55e'), slow:String(document.getElementById('macd-slow-color').value||'#3b82f6'), signal:String(document.getElementById('macd-signal-color').value||'#f59e0b'), hist:String(document.getElementById('macd-hist-color').value||'#ef4444') }; cfg.ema = { period:parseInt(document.getElementById('ema-p').value||'20',10)||20, color:String(document.getElementById('ema-color').value||'#14b8a6') }; cfg.wma = { period:parseInt(document.getElementById('wma-p').value||'20',10)||20, color:String(document.getElementById('wma-color').value||'#8b5cf6') }; cfg.vwap = { period:parseInt(document.getElementById('vwap-p').value||'20',10)||20, color:String(document.getElementById('vwap-color').value||'#f43f5e') }; setCfg(cfg); applyMacd(cfg); applyLineInd('EMA', cfg); applyLineInd('WMA', cfg); applyLineInd('VWAP', cfg); const im=document.getElementById('indicator-modal'); im && (im.classList.add('hidden'), im.style.display='none') }catch(_){ } }); idsr && idsr.addEventListener('click', ()=>{ try{ const cfg=getCfg(); cfg.macd = { fast:12, slow:26, signal:9 }; cfg.macdColors = { fast:'#22c55e', slow:'#3b82f6', signal:'#f59e0b', hist:'#ef4444' }; cfg.ema = { period:20, color:'#14b8a6' }; cfg.wma = { period:20, color:'#8b5cf6' }; cfg.vwap = { period:20, color:'#f43f5e' }; setCfg(cfg); document.getElementById('macd-fast').value=12; document.getElementById('macd-slow').value=26; document.getElementById('macd-signal').value=9; document.getElementById('macd-fast-color').value='#22c55e'; document.getElementById('macd-slow-color').value='#3b82f6'; document.getElementById('macd-signal-color').value='#f59e0b'; document.getElementById('macd-hist-color').value='#ef4444'; document.getElementById('ema-p').value=20; document.getElementById('ema-color').value='#14b8a6'; document.getElementById('wma-p').value=20; document.getElementById('wma-color').value='#8b5cf6'; document.getElementById('vwap-p').value=20; document.getElementById('vwap-color').value='#f43f5e'; applyMacd(cfg); applyLineInd('EMA', cfg); applyLineInd('WMA', cfg); applyLineInd('VWAP', cfg); }catch(_){ } }); try{ applyMacd(getCfg()); applyLineInd('EMA', getCfg()); applyLineInd('WMA', getCfg()); applyLineInd('VWAP', getCfg()); }catch(_){ } }catch(_){ }
        try{ const dm=document.getElementById('dark-mode'); const al=document.getElementById('alerts'); const lg=document.getElementById('language-select'); const tc=document.getElementById('trade-confirm'); const applyLang=(lang)=>{ try{ const t=document.getElementById('settings-title'); const c=document.getElementById('settings-close'); if(t) t.textContent = lang==='en' ? 'Settings' : '设置'; if(c) c.textContent = lang==='en' ? 'Close' : '关闭'; }catch(_){ } }; const toast=(msg)=>{ try{ const div=document.createElement('div'); div.style.position='fixed'; div.style.top='20px'; div.style.right='20px'; div.style.background='#007BFF'; div.style.color='#fff'; div.style.padding='10px 14px'; div.style.borderRadius='6px'; div.style.zIndex='1002'; document.body.appendChild(div); div.textContent=String(msg||''); setTimeout(()=>{ try{ div.remove() }catch(_){ } },1500); }catch(_){ } }; let alertInterval= null; const getCurrentPrice=()=>{ try{ const qp=document.getElementById('qt-price'); const val=parseFloat(String(qp && qp.textContent || '').replace(/[^0-9.]/g,'')); if(val && !isNaN(val)) return val; const b=(window.__lastBids && window.__lastBids[0] && Number(window.__lastBids[0][0]))||0; const a=(window.__lastAsks && window.__lastAsks[0] && Number(window.__lastAsks[0][0]))||0; return b&&a? (a+b)/2 : (b||a||0); }catch(_){ return 0 } }; const enableAlerts=()=>{ try{ clearInterval(alertInterval); alertInterval = setInterval(()=>{ try{ const p = getCurrentPrice(); if(p>85000) toast('价格警报: BTC > $85,000!') }catch(_){ } }, 10000); }catch(_){ } }; const disableAlerts=()=>{ try{ clearInterval(alertInterval) }catch(_){ } }; const initPref=()=>{ try{ const d=localStorage.getItem('dark-mode')==='true'; const a=localStorage.getItem('alerts')==='true'; const l=localStorage.getItem('language')||'zh'; const tcf=(localStorage.getItem('trade-confirm')||'true')==='true'; if(dm) dm.checked=d; if(al) al.checked=a; if(lg) lg.value=l; if(tc) tc.checked=tcf; if(d) document.documentElement.classList.add('dark'); if(a) enableAlerts(); applyLang(l); }catch(_){ } }; initPref(); dm && dm.addEventListener('change', (e)=>{ try{ const on=!!e.target.checked; document.documentElement.classList.toggle('dark', on); localStorage.setItem('dark-mode', String(on)); toast(on? '暗黑主题启用' : '亮主题启用'); }catch(_){ } }); al && al.addEventListener('change', (e)=>{ try{ const on=!!e.target.checked; localStorage.setItem('alerts', String(on)); if(on){ enableAlerts(); toast('价格警报启用') } else { disableAlerts(); toast('价格警报禁用') } }catch(_){ } }); lg && lg.addEventListener('change', (e)=>{ try{ const v=e.target.value; localStorage.setItem('language', v); applyLang(v); toast(`语言切换至 ${v==='zh'?'中文':'English'}`); }catch(_){ } }); tc && tc.addEventListener('change', (e)=>{ try{ const on=!!e.target.checked; localStorage.setItem('trade-confirm', String(on)); toast(on? '已启用下单确认' : '已关闭下单确认'); }catch(_){ } }); }catch(_){ }

        try{ const qs=document.getElementById('qt-symbol'); const qp=document.getElementById('qt-price'); if(qs) qs.textContent=String(currentPair||'').toUpperCase(); }
        catch(_){ }
        try{
          const qtyBtns = document.querySelectorAll('#quick-trade [data-qty]');
          qtyBtns && qtyBtns.forEach(btn=>{ btn.addEventListener('click', ()=>{ try{ const perc = parseFloat(btn.getAttribute('data-qty')||'0'); const qb = (window.__lastBids && window.__lastBids[0] && Number(window.__lastBids[0][1])) || 0; const qa = (window.__lastAsks && window.__lastAsks[0] && Number(window.__lastAsks[0][1])) || 0; const base = qb || qa || 1; const inp = document.getElementById('trade-qty'); if(inp){ inp.value = (base * perc).toFixed(3); updateOrderTotal(); } }catch(_){ } }); });
          const fillBid = document.getElementById('qt-fill-bid');
          const fillAsk = document.getElementById('qt-fill-ask');
          fillBid && fillBid.addEventListener('click', ()=>{ try{ const p = (window.__lastBids && window.__lastBids[0] && Number(window.__lastBids[0][0])) || 0; const tp=document.getElementById('trade-type'); const ip=document.getElementById('trade-price'); if(tp && ip && p){ tp.value='limit'; ip.disabled=false; ip.value=Number(p).toFixed(2); updateOrderTotal(); } }catch(_){ } });
          fillAsk && fillAsk.addEventListener('click', ()=>{ try{ const p = (window.__lastAsks && window.__lastAsks[0] && Number(window.__lastAsks[0][0])) || 0; const tp=document.getElementById('trade-type'); const ip=document.getElementById('trade-price'); if(tp && ip && p){ tp.value='limit'; ip.disabled=false; ip.value=Number(p).toFixed(2); updateOrderTotal(); } }catch(_){ } });
          const qtBuy = document.getElementById('qt-buy'); const qtSell = document.getElementById('qt-sell');
          qtBuy && qtBuy.addEventListener('click', ()=>{ try{ const btn=document.getElementById('trade-buy'); if(btn) btn.click(); else console.log('BUY', document.getElementById('trade-qty')?.value, document.getElementById('trade-price')?.value) }catch(_){ } });
          qtSell && qtSell.addEventListener('click', ()=>{ try{ const btn=document.getElementById('trade-sell'); if(btn) btn.click(); else console.log('SELL', document.getElementById('trade-qty')?.value, document.getElementById('trade-price')?.value) }catch(_){ } });
        }catch(_){ }

        try{
          const mlBody = document.querySelector('#market-list tbody');
          const searchInput = document.getElementById('pair-search');
          const quoteSel = document.getElementById('quote-filter');
          const suggestPairs = (quote, type) => {
            const bases = ['BTC','ETH','BNB','SOL','ADA','XRP','DOGE','DOT','LTC','TRX','LINK','MATIC','ATOM','OP','ARB','SUI','APT','PEPE','UNI','TURBO'];
            return bases.map(b => type==='contract' ? `${b}-PERP` : `${b}/${quote}`);
          };
          const restSym = (sym, type) => { try{ const p=String(sym||'').toUpperCase(); if(p.includes('/')){ const [b,q]=p.split('/'); return (b+q).toUpperCase(); } if(p.includes('PERP')){ const base=p.split('-')[0]; return (base+'USDT').toUpperCase(); } return p.replace(/\s+/g,'').toUpperCase(); }catch(_){ return 'ETHUSDT' } };
          const mlState = { sort:'vol-desc', filter:'all', page:1, size:10, rows:[] };
          async function refreshMarketList(){
            try{
              if(!mlBody) return;
              const q = (quoteSel && quoteSel.value) || 'USDT';
              const pairs = suggestPairs(q, currentType);
              const term = (searchInput && searchInput.value || '').trim().toUpperCase();
              const filtered = term? pairs.filter(p=> p.toUpperCase().includes(term)) : pairs;
              const host = currentType==='contract' ? 'fapi.binance.com' : 'api.binance.com';
              const path = currentType==='contract' ? '/fapi/v1/ticker/24hr' : '/api/v3/ticker/24hr';
              const rows = [];
              for(const name of filtered){
                const sym = restSym(name, currentType);
                try{ const resp = await proxyFetch(`/proxy/${host}${path}?symbol=${encodeURIComponent(sym)}`); const d = await resp.json(); const price = Number(d.c||d.lastPrice||0); const change = Number(d.P||d.priceChangePercent||0); const high = Number(d.h||d.highPrice||0); const low = Number(d.l||d.lowPrice||0); const vol = Number(d.q||d.quoteVolume||d.v||0); rows.push({ name, price, change, high, low, vol }); }catch(_){ rows.push({ name, price:0, change:0, high:0, low:0, vol:0 }); }
              }
              mlState.rows = rows;
              try{ if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().setMarketPairs(rows.map(r=>({ symbol:r.name, price:r.price, change:r.change, changePercent:r.change, volume:r.vol, high:r.high, low:r.low }))) } }catch(_){ }
              renderMarketList();
            }catch(_){ }
          }
          function renderMarketList(){ try{ if(!mlBody) return; let list = mlState.rows.slice(); if(mlState.filter==='gainers'){ list = list.filter(r=> r.change>0) } else if(mlState.filter==='losers'){ list = list.filter(r=> r.change<0) } if(mlState.sort==='vol-asc'){ list.sort((a,b)=> a.vol-b.vol) } else if(mlState.sort==='change-desc'){ list.sort((a,b)=> b.change-a.change) } else if(mlState.sort==='change-asc'){ list.sort((a,b)=> a.change-b.change) } else { list.sort((a,b)=> b.vol-a.vol) } const total = list.length; const pages = Math.max(1, Math.ceil(total / mlState.size)); mlState.page = Math.min(Math.max(1, mlState.page), pages); const start = (mlState.page-1) * mlState.size; const view = list.slice(start, start + mlState.size); mlBody.innerHTML = view.map(r=>`<tr data-pair="${r.name}" title="24h范围 $${r.low.toFixed(2)} - $${r.high.toFixed(2)}"><td style="text-align:left">${r.name}</td><td class="price">$${r.price.toFixed(2)}</td><td class="change" style="color:${r.change>=0?'#10b981':'#ef4444'}">${r.change>=0?'+':''}${r.change.toFixed(2)}%</td><td class="high" style="color:#94a3b8">$${r.high.toFixed(2)}</td><td class="low" style="color:#94a3b8">$${r.low.toFixed(2)}</td><td class="volume">${r.vol.toFixed(2)}</td></tr>`).join(''); const pi=document.getElementById('page-info'); if(pi) pi.textContent = `第 ${mlState.page} 页 / 共 ${pages} 页`; const pj=document.getElementById('page-jump'); if(pj){ pj.max = String(pages) } }catch(_){ }
          }
          function setSort(type){ try{ mlState.sort = type; renderMarketList() }catch(_){ } }
          function setFilter(type){ try{ mlState.filter = type; mlState.page = 1; renderMarketList() }catch(_){ } }
          try{ const tabs=document.querySelectorAll('#quick-sort-tabs .tab-btn'); tabs && tabs.forEach(t=> t.addEventListener('click', ()=>{ try{ tabs.forEach(x=> x.classList.remove('active')); t.classList.add('active'); const v=t.getAttribute('data-sort')||'vol-desc'; if(window.StateStore && window.StateStore.getState){ if(v==='gainers'){ window.StateStore.getState().updateMarketFilter('gainers'); window.StateStore.getState().updateMarketSort('changePercent', true) } else if(v==='losers'){ window.StateStore.getState().updateMarketFilter('losers'); window.StateStore.getState().updateMarketSort('changePercent', false) } else if(v==='vol-asc'){ window.StateStore.getState().updateMarketFilter('all'); window.StateStore.getState().updateMarketSort('volume', false) } else if(v==='change-desc'){ window.StateStore.getState().updateMarketFilter('all'); window.StateStore.getState().updateMarketSort('changePercent', true) } else if(v==='change-asc'){ window.StateStore.getState().updateMarketFilter('all'); window.StateStore.getState().updateMarketSort('changePercent', false) } else { window.StateStore.getState().updateMarketFilter('all'); window.StateStore.getState().updateMarketSort('volume', true) } } }catch(_){ } })); const psSel=document.getElementById('page-size'); const prev=document.getElementById('page-prev'); const next=document.getElementById('page-next'); const first=document.getElementById('page-first'); const pj=document.getElementById('page-jump'); const go=document.getElementById('page-go'); psSel && psSel.addEventListener('change', ()=>{ try{ const size = parseInt(psSel.value||'10',10)||10; if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().updateMarketPage(1) } }catch(_){ } }); prev && prev.addEventListener('click', ()=>{ try{ if(window.StateStore && window.StateStore.getState){ const st=window.StateStore.getState().marketList; window.StateStore.getState().updateMarketPage(Math.max(1, st.currentPage-1)) } }catch(_){ } }); next && next.addEventListener('click', ()=>{ try{ if(window.StateStore && window.StateStore.getState){ const st=window.StateStore.getState().marketList; window.StateStore.getState().updateMarketPage(st.currentPage+1) } }catch(_){ } }); first && first.addEventListener('click', ()=>{ try{ if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().updateMarketPage(1) } }catch(_){ } }); go && go.addEventListener('click', ()=>{ try{ const v = parseInt(pj && pj.value || '1', 10) || 1; if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().updateMarketPage(v) } }catch(_){ } }); }catch(_){ }
          function applyPairSwitch(name){ try{ currentPair = name; updateTitle(); const iv=(intervalSel&&intervalSel.value)||'1h'; fetchRealKlines(currentPair,currentType,iv,120); reconnectWS(); connectDepthWS(); connectTradesWS(); }catch(_){ } }
          mlBody && mlBody.addEventListener('click', (e)=>{ try{ const tr=e.target.closest('tr'); if(!tr) return; const name=tr.getAttribute('data-pair'); applyPairSwitch(name); }catch(_){ } });
          searchInput && searchInput.addEventListener('input', ()=>{ try{ if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().updateMarketSearch((searchInput.value||'').trim()) } }catch(_){ } });
          quoteSel && quoteSel.addEventListener('change', ()=>{ try{ fetchMarketPairs && fetchMarketPairs() }catch(_){ } });
          try{ fetchMarketPairs && fetchMarketPairs() }catch(_){ }
        }catch(_){ }
        
        try{
          let attempts = 0
          const maxAttempts = 5
          const backoff = [1000,2000,4000,8000,16000]
          window.__wsStats = window.__wsStats || { msgs: [] }
          const wsStatus = document.querySelector('.websocket-status')
          const normalizeSymbol = (pair, type) => {
            try{
              const p = String(pair||'').toUpperCase()
              if (p.includes('/')) { const [b,q] = p.split('/'); return (b + q).toLowerCase() }
              if (p.includes('PERP')) { const base = p.split('-')[0]; return (base + 'USDT').toLowerCase() }
              return p.replace(/\s+/g,'').toLowerCase()
            }catch(_){ return 'ethusdt' }
          }
          const reconnectWS = () => {
            try{ if (window.__trade_ws && window.__trade_ws.readyState===1) window.__trade_ws.close() }catch(_){ }
            const sym = normalizeSymbol(currentPair, currentType)
            const interval = (intervalSel && intervalSel.value) || '15m'
            const pickHost = () => {
              if (currentType==='contract') {
                return attempts < 2 ? 'wss://fstream.binance.com' : 'wss://stream.binance.com:9443'
              }
              return 'wss://stream.binance.com:9443'
            }
            const host = pickHost()
            const url = `${host}/ws/${sym}@kline_${interval}`
            try{
              const ws = new WebSocket(url)
              window.__trade_ws = ws
              ws.onopen = ()=>{ if(wsStatus) wsStatus.textContent = `WS: 已连接 ${sym} @ ${host}`; attempts=0; console.log('WS connect', url) }
              ws.onmessage = (ev)=>{ try{ const d = JSON.parse(ev.data||'{}'); const k = d.k || {}; if(window.StateStore && window.StateStore.getState){ if(k && k.x){ window.StateStore.getState().addKlineItem({ t:k.t, o:k.o, h:k.h, l:k.l, c:k.c, v:k.v }) } else { window.StateStore.getState().updateKlineWithTrade({ T:k.t, p:k.c, q:k.v }) } } else { const open = parseFloat(k.o||d.open||0); const high = parseFloat(k.h||d.high||open); const low = parseFloat(k.l||d.low||open); const close = parseFloat(k.c||d.close||open); const vol = parseFloat(k.v||d.volume||0); const ts = Number(k.t||d.timestamp||Date.now()); const bar = { timestamp: ts, open, high, low, close, volume: vol }; cm && cm.applyUpdateData(bar) } window.dispatchEvent(new CustomEvent('marketDataUpdate', { detail: { symbol: sym.toUpperCase(), price: Number(k.c||d.close||0) } })); }catch(e){ console.warn('WS parse error') } }
              ws.onerror = ()=>{ console.warn('WS error') }
              ws.onclose = ()=>{ console.warn('WS close'); if(wsStatus) wsStatus.textContent = 'WS: 未连接'; const online = !!(window.dataSourceManager && window.dataSourceManager.isOnline); if(online && attempts < maxAttempts){ attempts++; const delay = backoff[Math.min(attempts-1, backoff.length-1)]; console.warn('WS retry', attempts, 'delay', delay); setTimeout(reconnectWS, delay) } }
              ws.addEventListener('message', ()=>{ try{ const now=Date.now(); window.__wsStats.msgs = (window.__wsStats.msgs||[]).filter(t=> now - t < 60000 ); window.__wsStats.msgs.push(now); }catch(_){ } })
              window.addEventListener('pagehide', ()=>{ try{ ws.close() }catch(_){ } })
              try{
                const seed = (price)=>{
                  try{
                    if(!cm || (cm.data && cm.data.length>5)) return;
                    const iv = interval;
                    const step = iv==='1d'? 86400000 : iv==='4h'? 14400000 : iv==='1h'? 3600000 : iv==='15m'? 900000 : iv==='5m'? 300000 : 60000;
                    const base = Number(price)||Number(close)||price||close||0;
                    const now = Date.now(); const out = []; let p = base;
                    for(let i=120;i>=0;i--){ const ts=now - i*step; const o=p; const h=o*(1+Math.random()*0.002); const l=o*(1-Math.random()*0.002); const c=l + Math.random()*(h-l); const v=500+Math.floor(Math.random()*1500); out.push({ timestamp:ts, open:o, high:h, low:l, close:c, volume:v }); p=c; }
                    cm.updateData(out);
                  }catch(_){ }
                }
                const tws = new WebSocket(`${host}/ws/${sym}@ticker`);
                tws.onmessage = (ev)=>{ try{ const d = JSON.parse(ev.data||'{}'); const price = parseFloat(d.c||0); seed(price); tws.close(); }catch(_){ try{ tws.close() }catch(__){} } }
                tws.onerror = ()=>{ try{ tws.close() }catch(_){ } }
              }catch(_){ }
            }catch(_){ if(attempts < maxAttempts){ attempts++; const delay = backoff[Math.min(attempts-1, backoff.length-1)]; setTimeout(reconnectWS, delay) } }
          }
          reconnectWS()
          const connectDepthWS = () => {
            try{ if (window.__depth_ws && window.__depth_ws.readyState===1) window.__depth_ws.close() }catch(_){ }
            const sym = normalizeSymbol(currentPair, currentType)
            const host = currentType==='contract' ? 'wss://fstream.binance.com' : 'wss://stream.binance.com:9443'
            const suffixes = currentType==='contract'
              ? ['depth@100ms','depth5@100ms','depth@500ms','depth5@500ms']
              : ['depth@100ms','depth5@100ms']
            let di = 0
            const tryConnect = () => {
              try{ if (window.__depth_ws && window.__depth_ws.readyState===1) window.__depth_ws.close() }catch(_){ }
              const suf = suffixes[Math.min(di, suffixes.length-1)]
              const url = `${host}/ws/${sym}@${suf}`
              try{
                const dws = new WebSocket(url)
                window.__depth_ws = dws
                try{ const bidsEl = document.getElementById('order-book-bids'); const asksEl = document.getElementById('order-book-asks'); const bc = document.getElementById('bids-count'); const ac = document.getElementById('asks-count'); if(bidsEl) bidsEl.innerHTML = '<tr><td colspan="3">加载中...</td></tr>'; if(asksEl) asksEl.innerHTML = '<tr><td colspan="3">加载中...</td></tr>'; if(bc) bc.textContent='0'; if(ac) ac.textContent='0'; }catch(_){ }
                let got = false
                dws.onmessage = (ev)=>{ try{ const jd = JSON.parse(ev.data||'{}'); const bids = jd.b || jd.bids || []; const asks = jd.a || jd.asks || []; if(bids && asks) got = true; if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().applyDepthUpdates({ bids, asks }) } else { renderDepthTables(bids, asks) } }catch(_){ } }
                dws.onerror = ()=>{ di++; if(di < suffixes.length) tryConnect() }
                dws.onclose = ()=>{ if(!got){ di++; if(di < suffixes.length) tryConnect() } }
                setTimeout(()=>{ try{ if(!got) fetchDepthSnapshot(currentPair,currentType,20) }catch(_){ } }, 3000)
                window.addEventListener('pagehide', ()=>{ try{ dws.close() }catch(_){ } })
              }catch(_){ di++; if(di < suffixes.length) tryConnect() }
            }
            tryConnect();
          };
          const connectTradesWS = () => {
            try { if (window.__trades_ws && window.__trades_ws.readyState === 1) window.__trades_ws.close(); } catch(_){}
            const sym = normalizeSymbol(currentPair, currentType);
            const host = currentType==='contract' ? 'wss://fstream.binance.com' : 'wss://stream.binance.com:9443';
            const suffixes = ['aggTrade','trade'];
            let ti = 0;
            const tsEl = document.getElementById('trades-status');
            function tryConnect(){
              const suf = suffixes[Math.min(ti, suffixes.length-1)];
              const url = `${host}/ws/${sym}@${suf}`;
              try {
                const tws = new WebSocket(url);
                window.__trades_ws = tws;
                if (tsEl) tsEl.textContent = `Trades: 连接中(${suf})`;
                tws.onmessage = (ev) => { try { const d = JSON.parse(ev.data||'{}'); if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().addTrade(d) } else { const p = Number(d.p||d.price||0); const q = Number(d.q||d.qty||d.quantity||0); const m = !!(d.m); const t = Number(d.T||d.tradeTime||Date.now()); const tbody = document.getElementById('recent-trades'); if(!tbody) return; const hh = new Date(t); const h = `${hh.getHours().toString().padStart(2,'0')}:${hh.getMinutes().toString().padStart(2,'0')}:${hh.getSeconds().toString().padStart(2,'0')}`; const color = m ? '#ef4444' : '#10b981'; const dir = m ? '卖' : '买'; const row = `<tr><td>${h}</td><td style="color:${color}">$${p.toFixed(2)}</td><td>${q.toFixed(3)}</td><td style="color:${color}">${dir}</td></tr>`; tbody.insertAdjacentHTML('afterbegin', row); const max=30; while(tbody.rows.length>max){ tbody.deleteRow(tbody.rows.length-1); } } if(tsEl) tsEl.textContent = `Trades: 已连接(${suf})`; } catch(_){ } };
                tws.onerror = () => { try { tws.close(); } catch(_){ } ti++; if (ti < suffixes.length) tryConnect(); };
                tws.onclose = () => { if (tsEl) tsEl.textContent = 'Trades: 未连接'; };
                window.addEventListener('pagehide', () => { try { tws.close(); } catch(_){ } });
              } catch(_){ ti++; if (ti < suffixes.length) tryConnect(); }
            }
            tryConnect();
          };
          connectDepthWS();
          try{ fetchDepthSnapshot && fetchDepthSnapshot(currentPair,currentType,20) }catch(_){ }
          connectTradesWS();
          try{ if(currentType==='contract'){ fetchFundingMeta(currentPair); fetchFundingHistory(currentPair); } }catch(_){ }
          const connectTickerWS = () => {
            try { if (window.__ticker_ws && window.__ticker_ws.readyState === 1) window.__ticker_ws.close(); } catch(_){ }
            const sym = normalizeSymbol(currentPair, currentType);
            const host = currentType==='contract' ? 'wss://fstream.binance.com' : 'wss://stream.binance.com:9443';
            const url = `${host}/ws/${sym}@ticker`;
            try {
              const tws = new WebSocket(url);
              window.__ticker_ws = tws;
              tws.onmessage = (ev) => {
                try { const d = JSON.parse(ev.data||'{}'); if(window.StateStore && window.StateStore.getState){ window.StateStore.getState().updateTicker(d) } } catch(_){ }
              };
              tws.onerror = () => { try { tws.close(); } catch(_){ } };
              window.addEventListener('pagehide', () => { try { tws.close(); } catch(_){ } });
            } catch(_){ }
          };
          connectTickerWS();
          try{ window.refreshRealtimeConnections = function(){ try{ const iv=(intervalSel&&intervalSel.value)||'1h'; fetchRealKlines(currentPair,currentType,iv,120) }catch(_){ } try{ reconnectWS() }catch(_){ } try{ connectDepthWS() }catch(_){ } try{ connectTradesWS() }catch(_){ } try{ connectTickerWS() }catch(_){ } } }catch(_){ }
          // 监听周期/类型变化后重连
          if(intervalSel) intervalSel.addEventListener('change', ()=>{ try{ const iv=(intervalSel&&intervalSel.value)||'1h'; fetchRealKlines(currentPair,currentType,iv,120); if(currentType==='contract') fetchFundingMeta(currentPair); }catch(_){ } reconnectWS(); });
          tabSpot && tabSpot.addEventListener('click', ()=> setTimeout(()=>{ try{ const iv=(intervalSel&&intervalSel.value)||'1h'; fetchRealKlines(currentPair,'spot',iv,120) }catch(_){ } reconnectWS(); connectDepthWS(); connectTradesWS(); connectTickerWS(); }, 300));
          tabContract && tabContract.addEventListener('click', ()=> setTimeout(()=>{ try{ const iv=(intervalSel&&intervalSel.value)||'1h'; fetchRealKlines(currentPair,'contract',iv,120); fetchFundingMeta(currentPair); }catch(_){ } reconnectWS(); connectDepthWS(); connectTradesWS(); connectTickerWS(); }, 300));
        }catch(_){ console.warn('WS init failed, fallback') }
        try{ cm && cm.attachHoverPrice('kline-container') }catch(_){ }
        try{
          const bidsEl=document.getElementById('order-book-bids');
          const asksEl=document.getElementById('order-book-asks');
          const getDepthLimit=function(){ try{ const v = Number(window.__depthLimit||20); return isNaN(v)?20:v }catch(_){ return 20 } };
          const patchSide=function(sideEl, rows, isBids){ if(!sideEl) return; const limit=getDepthLimit(); const data=(rows||[]).slice(0,limit); const tbody=sideEl; const existing=Array.from(tbody.querySelectorAll('tr')); const map=new Map(); existing.forEach(r=>{ const pr=r.getAttribute('data-price'); if(pr) map.set(pr, r) }); const maxTotal = (data&&data.length)? data[data.length-1].total : 1; data.forEach((rd, idx)=>{ const priceStr=String(rd.price); let row=map.get(priceStr); const qtyStr=String(rd.quantity); const totStr=(Number(rd.total)||0).toFixed(4); if(row){ const cs=row.querySelectorAll('td'); if(cs[0] && cs[0].textContent!==priceStr) cs[0].textContent=priceStr; if(cs[1] && cs[1].textContent!==qtyStr) cs[1].textContent=qtyStr; if(cs[2] && cs[2].textContent!==totStr) cs[2].textContent=totStr; let pb=row.querySelector('.depth-progress'); if(!pb){ pb=document.createElement('div'); pb.className='depth-progress'; row.appendChild(pb) } pb.style.width = Math.min((rd.total/maxTotal)*100,100)+'%'; pb.style.background = isBids? 'rgba(16,185,129,0.18)' : 'rgba(239,68,68,0.18)'; const curIdx=Array.from(tbody.children).indexOf(row); if(curIdx!==idx){ if(idx===0){ tbody.insertBefore(row, tbody.firstChild) } else { tbody.insertBefore(row, tbody.children[idx]) } } map.delete(priceStr) } else { row=document.createElement('tr'); row.setAttribute('data-price', priceStr); const td1=document.createElement('td'); td1.className = isBids? 'text-bid' : 'text-ask'; td1.textContent=priceStr; const td2=document.createElement('td'); td2.textContent=qtyStr; const td3=document.createElement('td'); td3.textContent=totStr; row.appendChild(td1); row.appendChild(td2); row.appendChild(td3); const pb=document.createElement('div'); pb.className='depth-progress'; pb.style.width = Math.min((rd.total/maxTotal)*100,100)+'%'; pb.style.background = isBids? 'rgba(16,185,129,0.18)' : 'rgba(239,68,68,0.18)'; row.style.position='relative'; row.appendChild(pb); tbody.appendChild(row) } }); map.forEach((r)=> r.remove()) };
          const applyHeatmapStyle=function(row, price, isBids){ try{ const st = window.StateStore && window.StateStore.getState && window.StateStore.getState(); const hm = st && st.trading && st.trading.depth && st.trading.depth.heatmap || {}; const ui = st && st.ui && st.ui.heatmap || { enabled:true, intensity:0.6 }; if(!ui.enabled){ row.style.background=''; return } const entry = hm[price] || hm[String(price)]; if(!entry){ row.style.background=''; return } const base = Math.max(0.1, (Number(entry.intensity||0)/100) * Number(ui.intensity||0.6)); const color = isBids ? `rgba(16,185,129,${base})` : `rgba(239,68,68,${base})`; const stop = Math.max(0, Math.min(100, Number(entry.intensity||0))); row.style.background = `linear-gradient(90deg, ${color} ${stop}%, transparent ${stop}%)` }catch(_){ } };
          const oldPatch=patchSide; patchSide=function(sideEl, rows, isBids){ oldPatch(sideEl, rows, isBids); try{ const tbody=sideEl; Array.from(tbody.querySelectorAll('tr')).forEach(tr=>{ const price=tr.getAttribute('data-price'); applyHeatmapStyle(tr, price, isBids) }) }catch(_){ } };
          if(window.subscribeDepth){ window.subscribeDepth((bids,asks)=>{ patchSide(bidsEl,bids,true); patchSide(asksEl,asks,false); }) }
        }catch(_){ }
        try{
          function initHeatmapControls(){ try{ const header = document.getElementById('order-book-header'); if(!header) return; if(header.querySelector('.heatmap-control')) return; const wrap=document.createElement('div'); wrap.className='heatmap-control'; wrap.style.display='flex'; wrap.style.alignItems='center'; wrap.style.gap='10px'; wrap.style.padding='5px 10px'; wrap.style.borderRadius='4px'; const label=document.createElement('label'); label.style.display='flex'; label.style.alignItems='center'; label.style.gap='6px'; label.htmlFor='heatmap-toggle'; const chk=document.createElement('input'); chk.type='checkbox'; chk.id='heatmap-toggle'; chk.checked=true; chk.setAttribute('aria-label','热力图开关'); chk.title='热力图开关'; const txt=document.createElement('span'); txt.textContent='热力图'; txt.id='heatmap-toggle-text'; const labelRange=document.createElement('label'); labelRange.htmlFor='heatmap-intensity'; labelRange.textContent='强度'; labelRange.style.marginLeft='6px'; const rng=document.createElement('input'); rng.type='range'; rng.id='heatmap-intensity'; rng.min='0'; rng.max='100'; rng.value='60'; rng.setAttribute('aria-label','热力图强度'); rng.title='热力图强度'; rng.setAttribute('aria-labelledby','heatmap-toggle-text'); label.appendChild(chk); label.appendChild(txt); wrap.appendChild(label); wrap.appendChild(labelRange); wrap.appendChild(rng); header.appendChild(wrap); chk.addEventListener('change', ()=>{ try{ StateStore.getState().toggleHeatmap() }catch(_){ } }); rng.addEventListener('input', (e)=>{ try{ const v = Number(e.target.value||'60')/100; StateStore.getState().updateHeatmapIntensity(v) }catch(_){ } }); window.subscribeHeatmap && window.subscribeHeatmap((h)=>{ try{ if(chk) chk.checked = !!h.enabled; if(rng) rng.value = String(Math.floor(Number(h.intensity||0)*100)); const d = StateStore.getState().trading.depth; const lim = getDepthLimit? getDepthLimit() : 20; const bidsEl=document.getElementById('order-book-bids'); const asksEl=document.getElementById('order-book-asks'); bidsEl && patchSide(bidsEl, (d.bids||[]).slice(0,lim), true); asksEl && patchSide(asksEl, (d.asks||[]).slice(0,lim), false) }catch(_){ } }) }catch(_){ } }
          initHeatmapControls()
        }catch(_){ }
        function fixDuplicateIds(){ try{ const ids=['ma-short','ma-mid','ma-long','rsi-period','boll-period']; ids.forEach(function(id){ try{ const els=document.querySelectorAll('#'+id); if(els && els.length>1){ els.forEach(function(el, idx){ if(idx>0){ const nid=id+'-'+(idx+1); el.id=nid; if(el.name){ el.name=nid } } }) } }catch(_){ } }) }catch(_){ } }
        function enhanceFormAccessibility(){ try{ const all=document.querySelectorAll('input, select, textarea'); all.forEach(function(el, idx){ try{ const tag=(el.tagName||'').toLowerCase(); const type=String(el.type||''); if(!el.id){ el.id='form-element-'+tag+'-'+idx } if((tag==='input' || tag==='select' || tag==='textarea') && !el.name && el.id){ el.name=el.id } if(!el.title){ let title=''; if(el.placeholder){ title=el.placeholder } else if(el.getAttribute('aria-label')){ title=el.getAttribute('aria-label') } else { if(tag==='select'){ title='下拉选择' } else if(type==='number'){ title='请输入数值' } else if(type==='color'){ title='选择颜色' } else if(type==='checkbox'){ title=el.checked?'已选中':'未选中' } else { title='表单'+tag+'元素' } } el.title=title } if(type==='number' && !el.placeholder){ el.placeholder='输入数值' } }catch(_){ } }) }catch(_){ } }
        try{ fixDuplicateIds(); enhanceFormAccessibility(); const mo = new MutationObserver(()=>{ try{ enhanceFormAccessibility() }catch(_){ } }); mo.observe(document.body, { childList:true, subtree:true }) }catch(_){ }
        function fixFormAccessibility(){ try{ const indicatorInputs=[{id:'ma1',title:'MA1 周期参数'},{id:'ma2',title:'MA2 周期参数'},{id:'ma3',title:'MA3 周期参数'},{id:'rsi-p',title:'RSI 周期参数'},{id:'boll-p',title:'布林带周期参数'},{id:'macd-fast',title:'MACD 快线周期'},{id:'macd-slow',title:'MACD 慢线周期'},{id:'macd-signal',title:'MACD 信号线周期'},{id:'ema-p',title:'EMA 周期参数'},{id:'wma-p',title:'WMA 周期参数'},{id:'vwap-p',title:'VWAP 周期参数'}]; indicatorInputs.forEach(function(inp){ try{ var el=document.getElementById(inp.id); if(el && !el.title){ el.title=inp.title; if(el.type==='number' && !el.placeholder){ el.placeholder='请输入数值' } } }catch(_){ } }); const colorInputs=[{id:'ma1c',title:'MA1 线条颜色'},{id:'ma2c',title:'MA2 线条颜色'},{id:'ma3c',title:'MA3 线条颜色'},{id:'boll-mid',title:'布林带中线颜色'},{id:'boll-up',title:'布林带上轨颜色'},{id:'boll-down',title:'布林带下轨颜色'},{id:'macd-fast-color',title:'MACD 快线颜色'},{id:'macd-slow-color',title:'MACD 慢线颜色'},{id:'macd-signal-color',title:'MACD 信号线颜色'},{id:'macd-hist-color',title:'MACD 柱状图颜色'},{id:'ema-color',title:'EMA 线条颜色'},{id:'wma-color',title:'WMA 线条颜色'},{id:'vwap-color',title:'VWAP 线条颜色'}]; colorInputs.forEach(function(inp){ try{ var el=document.getElementById(inp.id); if(el && !el.title){ el.title=inp.title } }catch(_){ } }); const selectElements=[{id:'page-size',title:'每页显示数量'},{id:'language-select',title:'语言选择'},{id:'ma1src',title:'MA1 数据源'},{id:'ma2src',title:'MA2 数据源'},{id:'ma3src',title:'MA3 数据源'}]; selectElements.forEach(function(sel){ try{ var el=document.getElementById(sel.id); if(el && !el.title){ el.title=sel.title } }catch(_){ } }); }catch(_){ } } try{ fixFormAccessibility() }catch(_){ }
        try{ window.addEventListener('resize', ()=>{ try{ if(window.__fundingHistory) renderFundingMarkers(window.__fundingHistory) }catch(_){ } }); const kc=document.getElementById('kline-container'); const tc=document.getElementById('time-container'); kc && kc.addEventListener('wheel', ()=>{ try{ if(window.__fundingHistory) renderFundingMarkers(window.__fundingHistory) }catch(_){ } }); tc && tc.addEventListener('wheel', ()=>{ try{ if(window.__fundingHistory) renderFundingMarkers(window.__fundingHistory) }catch(_){ } }); kc && kc.addEventListener('dblclick', ()=>{ try{ if(window.__fundingHistory) renderFundingMarkers(window.__fundingHistory) }catch(_){ } }); }catch(_){ }
        try{
          const kc=document.getElementById('kline-container');
          const km=document.getElementById('funding-markers');
          const tc=document.getElementById('time-container');
          const to=document.getElementById('time-crosshair-overlay');
          const ensureV=(wrap,id)=>{ try{ if(!wrap) return null; let ln=wrap.querySelector('#'+id); if(!ln){ ln=document.createElement('div'); ln.id=id; ln.className='sync-crosshair-line'; wrap.appendChild(ln); } return ln }catch(_){ return null } };
          const ensureH=(wrap,id)=>{ try{ if(!wrap) return null; let ln=wrap.querySelector('#'+id); if(!ln){ ln=document.createElement('div'); ln.id=id; ln.className='sync-crosshair-hline'; wrap.appendChild(ln); } return ln }catch(_){ return null } };
          const kV=ensureV(km,'sync-line-k');
          const kH=ensureH(km,'sync-line-k-h');
          const tV=ensureV(to,'sync-line-t');
          const tH=ensureH(to,'sync-line-t-h');
          const showV=(el,x)=>{ try{ if(!el) return; el.style.left=x+'px'; el.style.display='block' }catch(_){ } };
          const showH=(el,y)=>{ try{ if(!el) return; el.style.top=y+'px'; el.style.display='block' }catch(_){ } };
          const hide=(a)=>{ try{ (Array.isArray(a)?a:[a]).forEach(el=>{ if(el) el.style.display='none' }) }catch(_){ } };
          kc && kc.addEventListener('mousemove', (e)=>{ try{ const rK=kc.getBoundingClientRect(); const x=e.clientX-rK.left; const y=e.clientY-rK.top; const rT=tc.getBoundingClientRect(); const yPct=y/Math.max(1,rK.height); const yT=yPct*rT.height; showV(tV,x); showV(kV,x); showH(kH,y); showH(tH,yT); }catch(_){ } });
          kc && kc.addEventListener('mouseleave', ()=>{ try{ hide([kV,kH,tV,tH]) }catch(_){ } });
          tc && tc.addEventListener('mousemove', (e)=>{ try{ const rT=tc.getBoundingClientRect(); const x=e.clientX-rT.left; const y=e.clientY-rT.top; const rK=kc.getBoundingClientRect(); const yPct=y/Math.max(1,rT.height); const yK=yPct*rK.height; showV(kV,x); showV(tV,x); showH(tH,y); showH(kH,yK); }catch(_){ } });
          tc && tc.addEventListener('mouseleave', ()=>{ try{ hide([kV,kH,tV,tH]) }catch(_){ } });
        }catch(_){ }
        try{
          document.addEventListener('keydown', (e)=>{
            if(e.key==='5'){ if(intervalSel){ intervalSel.value='5m' } try{ cm && cm.load(currentPair.replace('/',''),'5m') }catch(_){ } }
            if(e.key==='6'){ if(intervalSel){ intervalSel.value='15m' } try{ cm && cm.load(currentPair.replace('/',''),'15m') }catch(_){ } }
            if(e.key==='7'){ if(intervalSel){ intervalSel.value='1h' } try{ cm && cm.load(currentPair.replace('/',''),'1h') }catch(_){ } }
          })
          window.addEventListener('chart:hoverPrice', (ev)=>{ try{ const p = document.getElementById('trade-price'); const tt = document.getElementById('trade-type'); if(p && tt && tt.value==='limit'){ p.value = String(ev.detail && ev.detail.price || '') } }catch(_){ } });
        }catch(_){ }
        try{ const tabSpot=document.getElementById('tab-spot'); const tabContract=document.getElementById('tab-contract'); const updateFundingUIByType = ()=>{ try{ const fh=document.getElementById('funding-history'); const sf=document.getElementById('stat-funding'); const sc=document.getElementById('stat-funding-countdown'); if(String(currentType)==='contract'){ if(fh){ fh.style.display='flex' } } else { if(fh){ fh.style.display='none'; fh.innerHTML='' } if(sf){ sf.textContent='--' } if(sc){ sc.textContent='' } try{ renderFundingMarkers([]) }catch(_){ } } }catch(_){ } }; updateFundingUIByType(); tabSpot && tabSpot.addEventListener('click', ()=>{ try{ currentType='spot'; updateFundingUIByType() }catch(_){ } }); tabContract && tabContract.addEventListener('click', ()=>{ try{ currentType='contract'; updateFundingUIByType(); fetchFundingMeta && fetchFundingMeta(currentPair); fetchFundingHistory && fetchFundingHistory(currentPair,8) }catch(_){ } }); }catch(_){ }

        try{ const sm=document.getElementById('settings-modal'); const sb=document.getElementById('settings-btn'); const sc=document.getElementById('settings-close'); if(sb){ sb.addEventListener('click', ()=>{ try{ if(sm){ sm.classList.remove('hidden'); sm.style.display='flex'; } }catch(_){ } }) } if(sc){ sc.addEventListener('click', ()=>{ try{ if(sm){ sm.classList.add('hidden'); sm.style.display='none'; } }catch(_){ } }) } sm && sm.addEventListener('click', (e)=>{ try{ if(e.target && e.target.id==='settings-modal'){ sm.classList.add('hidden'); sm.style.display='none'; } }catch(_){ } }); }catch(_){ }
        
        // 设置初始Tab状态
        tabSpot.classList.toggle('active', currentType === 'spot')
        tabContract.classList.toggle('active', currentType === 'contract')
      }
      
      // 页面加载完成后初始化
      const initAsync = async ()=>{ init(); try{ await window.dataSourceManager.initialize() }catch(_){ try{ await window.dataSourceManager.switchToMock() }catch(__){ } } }
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAsync)
      } else {
        initAsync()
      }
  })();
}

// 其他页面功能可以在这里添加
// Other page functionality can be added here
