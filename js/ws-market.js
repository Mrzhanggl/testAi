/**
 * 市场页 WebSocket 连接 - 修复版
 * 添加错误处理和降级机制，避免连接不存在的服务
 */

class WSMarket {
  constructor(){ this.ws=null; this.reconnectAttempts=0; this.maxReconnectAttempts=3; this.isConnected=false; this.shouldConnect=false; this.checkConnectionNeeded() }
  checkConnectionNeeded(){ const urlParams=new URLSearchParams(window.location.search||''); this.shouldConnect = urlParams.has('wsdev') || (urlParams.has('localpush') && !urlParams.has('source')); if(!this.shouldConnect){ console.log('🚫 跳过市场页 WebSocket 连接 - 使用其他数据源'); return } console.log('🔌 初始化市场页 WebSocket 连接'); this.connect() }
  connect(){ if(!this.shouldConnect) return; if(this.reconnectAttempts>=this.maxReconnectAttempts){ console.warn('已达到最大重连次数，停止市场页 WebSocket 连接'); return } try{ const protocol = window.location.protocol==='https:'?'wss:':'ws:'; const wsUrl = `${protocol}//${window.location.host}/ws/market`; console.log(`尝试连接市场页 WebSocket: ${wsUrl}`); this.ws = new WebSocket(wsUrl); this.ws.onopen=()=>{ console.log('✅ 市场页 WebSocket 连接成功'); this.isConnected=true; this.reconnectAttempts=0; this.onConnected() }; this.ws.onclose=(event)=>{ console.log(`市场页 WebSocket 连接关闭: ${event.code} - ${event.reason}`); this.isConnected=false; this.onDisconnected(); if(this.shouldConnect){ this.scheduleReconnect() } }; this.ws.onerror=(error)=>{ console.error('市场页 WebSocket 连接错误:', error); this.isConnected=false; if(error && error.type==='error'){ console.warn('市场页 WebSocket 服务可能不存在，停止连接尝试'); this.shouldConnect=false; if(window.backendFallback){ try{ window.backendFallback.activateFallbackMode() }catch(_){ } } } }; this.ws.onmessage=(event)=>{ try{ const data=JSON.parse(event.data||'{}'); this.onMessage(data) }catch(err){ console.error('市场页 WebSocket 消息解析错误:', err) } } }catch(error){ console.error('创建市场页 WebSocket 连接失败:', error); this.scheduleReconnect() } }
  onConnected(){ this.subscribeToMarketData(); this.updateConnectionStatus(true) }
  onDisconnected(){ this.updateConnectionStatus(false) }
  onMessage(data){ if(data && data.type==='ticker' && window.marketDataSource){ try{ window.marketDataSource.updateTicker(data) }catch(_){ } } else if(data && data.type==='depth'){ try{ if(window.updateDepth) window.updateDepth(data) }catch(_){ } } else if(data && data.type==='trades'){ try{ if(window.deliverTrades) window.deliverTrades(data) }catch(_){ } } }
  subscribeToMarketData(){ if(!this.isConnected || !this.ws) return; const subscription={ action:'subscribe', channels:['ticker','depth','trades'], symbols: (window.currentSymbols && window.currentSymbols.length? window.currentSymbols : ['BTCUSDT','ETHUSDT']) }; try{ this.ws.send(JSON.stringify(subscription)) }catch(_){ } }
  scheduleReconnect(){ if(!this.shouldConnect) return; this.reconnectAttempts++; const delay=Math.min(1000*this.reconnectAttempts, 10000); console.log(`${delay}ms 后尝试第 ${this.reconnectAttempts} 次重连...`); setTimeout(()=>{ this.connect() }, delay) }
  updateConnectionStatus(connected){ const el=document.getElementById('ws-market-status'); if(el){ el.textContent = connected? '已连接':'已断开'; el.className = connected? 'connected':'disconnected' } try{ document.dispatchEvent(new CustomEvent('wsMarketStatusChange',{ detail:{ connected, reconnectAttempts:this.reconnectAttempts } })) }catch(_){ } }
  disconnect(){ this.shouldConnect=false; try{ if(this.ws){ this.ws.close(); this.ws=null } }catch(_){ } this.isConnected=false; console.log('市场页 WebSocket 连接已断开') }
  reconnect(){ this.reconnectAttempts=0; this.shouldConnect=true; this.connect() }
  getStatus(){ return { isConnected:this.isConnected, reconnectAttempts:this.reconnectAttempts, shouldConnect:this.shouldConnect } }
}
let wsMarketInstance=null;
function initWSMarket(){ const urlParams=new URLSearchParams(window.location.search||''); const shouldInit = urlParams.has('wsdev') || (urlParams.has('localpush') && !urlParams.has('source')); if(shouldInit && !wsMarketInstance){ console.log('初始化市场页 WebSocket 连接管理器'); wsMarketInstance = new WSMarket() } return wsMarketInstance }
window.WSMarket = { init: initWSMarket, getInstance: ()=> wsMarketInstance, reconnect: ()=> wsMarketInstance && wsMarketInstance.reconnect(), disconnect: ()=> wsMarketInstance && wsMarketInstance.disconnect(), getStatus: ()=> wsMarketInstance ? wsMarketInstance.getStatus() : null }
window.wsMarket = window.WSMarket
document.addEventListener('DOMContentLoaded', function(){ setTimeout(()=>{ try{ if(!window.backendFallback || !window.backendFallback.shouldUseFallback()) initWSMarket(); else console.log('降级模式激活，跳过市场页 WebSocket 初始化') }catch(_){ } }, 2000) })
if(window.ENV==='development'){ console.log('🔧 市场页 WebSocket 管理器已加载'); console.log('可用命令:'); console.log('  - WSMarket.init(): 手动初始化'); console.log('  - WSMarket.reconnect(): 重新连接'); console.log('  - WSMarket.getStatus(): 获取状态') }
class BinanceWS {
  constructor(kind='spot'){
    this.kind = kind
    this.base = kind==='spot' ? 'wss://stream.binance.com:9443' : 'wss://fstream.binance.com'
    this.ws = null
    this.retries = 0
    this.maxRetries = 5
    this.backoff = [1000, 2000, 4000, 8000, 16000]
    this.rpm = 0
    this.data = {}
    this.origMap = {}
    this.connect()
  }
  visibleSymbols(){
    try{
      const tbody = this.kind==='spot' ? document.getElementById('spot-tbody') : document.getElementById('contract-tbody')
      const rows = Array.from(tbody ? tbody.querySelectorAll('tr[data-symbol]') : [])
      return rows.map(r=>r.getAttribute('data-symbol')).filter(Boolean).slice(0, 50)
    }catch(_){ return [] }
  }
  streams(){
    const syms = this.visibleSymbols().map(s=> this.normalizeSymbol(s))
    const kl = syms.map(s=>`${s}@kline_5m`)
    const tk = syms.map(s=>`${s}@ticker`)
    return [...tk, ...kl]
  }
  normalizeSymbol(sym){
    try{
      const p = String(sym||'').toUpperCase()
      if (p.includes('/')) { const [b,q] = p.split('/'); const out=(b+q).toLowerCase(); this.origMap[out] = `${b}/${q}`; return out }
      if (p.includes('PERP')) { const base = p.split('-')[0]; const out=(base+'USDT').toLowerCase(); this.origMap[out] = `${base}-PERP`; return out }
      const out=p.replace(/\s+/g,'').toLowerCase(); this.origMap[out] = sym; return out
    }catch(_){ return 'ethusdt' }
  }
  connect(){
    const params = this.streams()
    if(!params.length){ setTimeout(()=>this.connect(), 1500); return }
    try{
      this.ws = new WebSocket(`${this.base}/stream?streams=${encodeURIComponent(params.join('/'))}`)
      this.ws.onopen = ()=>{ console.log(`Market WS ${this.kind}: connect ${params.length} streams`); this.retries=0; try{ this.prefetchKlines(30) }catch(_){ } }
      this.ws.onmessage = (ev)=>{
        try{
          const msg = JSON.parse(ev.data||'{}')
          const d = msg.data || msg
          if(d.e === '24hrTicker' || d.e === 'ticker'){
            const sym = this.origMap[d.s] || d.s
            const price = parseFloat(d.c)
            const change = parseFloat(d.P)
            const volume = parseFloat(d.v)
            const funding = this.kind==='contract' ? parseFloat(d.f||0) : undefined
            this.data[sym] = Object.assign(this.data[sym]||{}, { price, change, volume, funding })
            this.updateRow(sym)
            this.updateStats()
          } else if (d.e === 'kline'){
            const sym = this.origMap[d.s] || d.s
            const k = d.k||{}
            if(k && k.x){ // closed
              const bar = { t:k.t, o:parseFloat(k.o), h:parseFloat(k.h), l:parseFloat(k.l), c:parseFloat(k.c), v:parseFloat(k.v) }
              const arr = this.data[sym] && this.data[sym].kline ? this.data[sym].kline : []
              this.data[sym] = Object.assign(this.data[sym]||{}, { kline: [...arr, bar].slice(-50) })
              this.updateMini(sym)
            }
          }
          const now = Date.now();
          window.__market_rpm = (window.__market_rpm||[]).filter(t=> now - t < 60000 );
          window.__market_rpm.push(now)
          this.rpm = window.__market_rpm.length
        }catch(_){ }
      }
      this.ws.onerror = ()=>{ console.warn(`Market WS ${this.kind}: error`) }
      this.ws.onclose = ()=>{
        this.retries++
        if(this.retries <= this.maxRetries){ const delay = this.backoff[this.retries-1]||16000; console.warn(`Market WS ${this.kind}: retry ${this.retries} in ${delay}ms`); setTimeout(()=>this.connect(), delay) } else { console.warn(`Market WS ${this.kind}: fallback mock`); this.mock() }
      }
    }catch(_){ this.ws = null; this.retries++; const delay = this.backoff[Math.min(this.retries-1, this.backoff.length-1)]; setTimeout(()=>this.connect(), delay) }
  }
  async prefetchKlines(limit=30){
    try{
      const list = this.visibleSymbols();
      if(!list.length) return;
      const ex = (localStorage.getItem('marketExchange')||'binance').toLowerCase();
      const norm = (s)=>{ const u=String(s||''); if(ex==='okx') return u.replace('/', '-').toUpperCase(); if(ex==='huobi') return u.replace('/', '').toLowerCase(); return u.replace('/', '').toUpperCase() };
      for(const name of list){
        const s = norm(name);
        const url = `/api/v1/exchange/klines?exchange=${encodeURIComponent(ex)}&symbol=${encodeURIComponent(s)}&interval=5m&limit=${encodeURIComponent(limit)}`;
        try{
          const resp = await fetch(url, { method:'GET' }); const j = await resp.json(); const closes = Array.isArray(j.closes)? j.closes: []; const highs = Array.isArray(j.highs)? j.highs: []; const lows = Array.isArray(j.lows)? j.lows: []; const times = Array.isArray(j.times)? j.times: []; const vols = Array.isArray(j.volumes)? j.volumes: []; if(!closes.length||!times.length) continue; const bars = closes.map((c,i)=>({ t:Number(times[i]||0), o:c, h:Number(highs[i]||c), l:Number(lows[i]||c), c:Number(c||0), v:Number(vols[i]||0) }));
          const orig = this.origMap[s.toLowerCase()] || name;
          const d = this.data[orig] || {}; d.kline = bars; d.price = (bars[bars.length-1]||{}).c||d.price; this.data[orig] = d;
          this.updateMini(orig); this.updateRow(orig);
        }catch(_){ }
      }
    }catch(_){ }
  }
  updateRow(sym){
    try{
      const row = document.querySelector(`tr[data-symbol="${sym}"]`)
      if(!row) return
      const d = this.data[sym]||{}
      const priceEl = row.querySelector('.price-value')
      const volEl = row.querySelector('.volume-value')
      const chEl = row.querySelector('.col-change > div')
      const fundEl = row.querySelector('.col-funding > div')
      if(priceEl) priceEl.textContent = `$${(d.price||0).toFixed(2)}`
      if(volEl) volEl.textContent = `$${(d.volume||0).toLocaleString()}`
      if(chEl){ chEl.textContent = `${(d.change>=0? '↗' : '↘')} ${(d.change||0).toFixed(2)}%`; chEl.className = d.change>=0 ? 'change-positive' : 'change-negative' }
      if(fundEl && typeof d.funding==='number'){ fundEl.textContent = `${d.funding>=0? '+' : ''}${(d.funding*100).toFixed(3)}%`; fundEl.className = d.funding>=0 ? 'change-positive' : 'change-negative' }
    }catch(_){ }
  }
  updateStats(){
    try{
      const totalVol = Object.values(this.data).reduce((s,v)=> s + (v.volume||0), 0)
      const tv = document.getElementById('total-volume'); if(tv) tv.textContent = `$${totalVol.toLocaleString()}`
      const ap = document.getElementById('active-pairs'); if(ap) ap.textContent = Object.keys(this.data).length
    }catch(_){ }
  }
  updateMini(sym){
    try{
      const row = document.querySelector(`tr[data-symbol="${sym}"]`)
      if(!row) return
      const container = row.querySelector('.mini-chart-container')
      const canvas = container && container.querySelector('.mini-chart-canvas')
      const arr = this.data[sym] && this.data[sym].kline
      if(!canvas || !arr || arr.length<2) return
      const ctx = canvas.getContext('2d'); const w=canvas.width; const h=canvas.height
      ctx.clearRect(0,0,w,h)
      const vals = arr.map(b=>b.c)
      const min = Math.min(...vals), max = Math.max(...vals), range = (max-min)||1
      const pts = vals.map((v,i)=>({ x: (i/(vals.length-1))*w, y: h - ((v-min)/range)*h*0.8 - h*0.1 }))
      ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for(let i=1;i<pts.length;i++){ ctx.lineTo(pts[i].x, pts[i].y) }
      const up = vals[vals.length-1] > vals[0]; ctx.strokeStyle = up? '#10b981' : '#ef4444'; ctx.lineWidth=2; ctx.stroke()
      ctx.lineTo(pts[pts.length-1].x, h); ctx.lineTo(pts[0].x, h); ctx.closePath(); const g=ctx.createLinearGradient(0,0,0,h); g.addColorStop(0, up? 'rgba(16,185,129,.3)' : 'rgba(239,68,68,.3)'); g.addColorStop(1, up? 'rgba(16,185,129,0)' : 'rgba(239,68,68,0)'); ctx.fillStyle=g; ctx.fill()
    }catch(_){ }
  }
  mock(){
    setInterval(()=>{
      this.visibleSymbols().forEach(sym=>{ const d = this.data[sym]||{ price: 2000, change: 0, volume: 0 }; d.price *= (1 + (Math.random()-0.5)*0.002); d.change = (Math.random()-0.5)*2; d.volume += Math.random()*1000; this.data[sym]=d; this.updateRow(sym); })
      this.updateStats()
    }, 5000)
  }
}

(function(){
  document.addEventListener('DOMContentLoaded', function(){
    let spotWS=null, contractWS=null
    const MarketConfig = {
      batchSize: Number(localStorage.getItem('marketBatchSize')||50) || 50,
      subscribeDelayMs: Number(localStorage.getItem('marketSubscribeDelayMs')||400) || 400,
      exchange: (localStorage.getItem('marketExchange')||'binance').toLowerCase()
    }
    class BackendMarketWS {
      constructor(kind){ this.kind=kind; this.ws=null; this.retries=0; this.maxRetries=3; this.subTimer=null; this.connect(); this.bindScroll() }
      visibleSymbols(){ try{ const tbody=this.kind==='spot'? document.getElementById('spot-tbody'): document.getElementById('contract-tbody'); const rows=Array.from(tbody? tbody.querySelectorAll('tr[data-symbol]'):[]); return rows.map(r=>r.getAttribute('data-symbol')).filter(Boolean).slice(0,MarketConfig.batchSize) }catch(_){ return [] } }
      sendSubscribe(){ try{ const syms=this.visibleSymbols(); if(this.ws && this.ws.readyState===1){ this.ws.send(JSON.stringify({ type:'subscribe', kind:this.kind, symbols: syms, exchange: MarketConfig.exchange })) } }catch(_){} }
      connect(){
        try{ if(window.backendFallback && window.backendFallback.shouldUseFallback()) return }catch(_){ }
        const scheme = (location.protocol==='https:'?'wss://':'ws://')
        const sameOrigin = scheme + location.host + "/ws/market"
        const backend = scheme + (window.location.hostname||'localhost') + ":8090/ws/market"
        const tryUrl = (url)=>{
          try{
            const ws = new WebSocket(url)
            this.ws = ws
            ws.onopen = ()=>{ this.retries=0; this.sendSubscribe() }
            ws.onmessage = (ev)=>{ try{ const msg=JSON.parse(ev.data||'{}'); if(msg.type==='sub_ack'){ /* ACK */ } else if(msg.type==='ping'){ /* heartbeat */ } else if(msg.type==='market_ticker'){ this.applyOne(msg) } else if(msg.type==='market_batch' && Array.isArray(msg.tickers)){ msg.tickers.forEach(t=>this.applyOne(t)) } }catch(_){} }
            ws.onerror = ()=>{ try{ ws.close() }catch(_){} }
            ws.onclose = ()=>{ this.retries++; const next = (url===backend)? sameOrigin : backend; if(this.retries<=this.maxRetries){ setTimeout(()=> tryUrl(next), 1200) } }
          }catch(_){ const next = (url===backend)? sameOrigin : backend; setTimeout(()=> tryUrl(next), 1200) }
        }
        tryUrl(backend)
      }
      applyOne(it){ try{ const sym=String(it.symbol||''); const row=document.querySelector(`tr[data-symbol="${sym}"]`); if(!row) return; const p=Number(it.price||0); const ch=Number(it.change_24h||0); const v=Number(it.volume_24h||0); const priceEl=row.querySelector('.price-value'); const chEl=row.querySelector('.col-change > div'); const volEl=row.querySelector('.volume-value'); if(priceEl) priceEl.textContent = '$'+(Number(p)||0).toFixed(2); if(chEl){ chEl.textContent = (ch>=0? '+':'-')+Math.abs(ch).toFixed(2)+'%'; chEl.className = ch>=0? 'change-positive':'change-negative' } if(volEl) volEl.textContent = '$'+(Number(v)||0).toLocaleString(); if(this.kind==='contract'){ const funding=Number(it.funding_rate||0); const lev=(it.max_leverage||''); const fundEl=row.querySelector('.col-funding div'); const levEl=row.querySelector('.col-leverage .leverage-value'); if(fundEl){ fundEl.className = funding>=0? 'change-positive':'change-negative'; fundEl.textContent = (funding>=0? '+':'-')+Math.abs(funding*100).toFixed(2)+'%' } if(levEl && lev) levEl.textContent = String(lev)+'x' } }catch(_){} }
      bindScroll(){ try{ const container = this.kind==='spot'? document.getElementById('spot-table'): document.getElementById('contract-table'); if(!container) return; container.addEventListener('scroll', ()=>{ clearTimeout(this.subTimer); this.subTimer = setTimeout(()=> this.sendSubscribe(), MarketConfig.subscribeDelayMs) }) }catch(_){} }
    }
    const spotBtn = document.getElementById('tab-spot')
    const contractBtn = document.getElementById('tab-contract')
    const favBtn = document.getElementById('tab-favorites')
    async function ensure(tab){ setTimeout(async ()=>{ try{ if(window.backendFallback && window.backendFallback.shouldUseFallback()){ if(tab==='spot'){ if(spotWS) return; spotWS = new BinanceWS('spot') } else if(tab==='contract'){ if(contractWS) return; contractWS = new BinanceWS('contract') } return } const test = await fetch('/api/v1/exchange/ticker?symbol=BTCUSDT&type=spot'); const ok = !!(test && test.ok); if(tab==='spot'){ if(spotWS) return; spotWS = ok ? new BackendMarketWS('spot') : new BinanceWS('spot') } else if(tab==='contract'){ if(contractWS) return; contractWS = ok ? new BackendMarketWS('contract') : new BinanceWS('contract') } }catch(_){ if(tab==='spot'){ if(spotWS) return; spotWS = new BinanceWS('spot') } else if(tab==='contract'){ if(contractWS) return; contractWS = new BinanceWS('contract') } } }, 300) }
    spotBtn && spotBtn.addEventListener('click', ()=> ensure('spot'))
    contractBtn && contractBtn.addEventListener('click', ()=> ensure('contract'))
    // 初始为现货标签
    ensure('spot')
    window.addEventListener('market:visibleChange', function(){
      try { if (spotWS && spotWS.ws) spotWS.ws.close(); } catch(_){}
      try { if (contractWS && contractWS.ws) contractWS.ws.close(); } catch(_){}
      setTimeout(function(){ try{ spotWS && spotWS.connect && spotWS.connect() }catch(_){} try{ contractWS && contractWS.connect && contractWS.connect() }catch(_){} }, 200);
    });
    window.addEventListener('market:exchangeChanged', function(){
      try{ MarketConfig.exchange = (localStorage.getItem('marketExchange')||'binance').toLowerCase() }catch(_){}
      try { if (spotWS && spotWS.ws) spotWS.ws.close(); } catch(_){}
      try { if (contractWS && contractWS.ws) contractWS.ws.close(); } catch(_){}
      setTimeout(function(){ try{ spotWS && spotWS.connect && spotWS.connect() }catch(_){} try{ contractWS && contractWS.connect && contractWS.connect() }catch(_){} }, 200);
    });
  })
})();
