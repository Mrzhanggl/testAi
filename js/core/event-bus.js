class EventBus {
  constructor() {
    this.events = new Map()
    this.history = []
    this.maxHistory = 100
  }
  on(event, callback, options) {
    options = options || {}
    if (!this.events.has(event)) this.events.set(event, [])
    const handler = { callback, once: !!options.once, context: options.context || null }
    this.events.get(event).push(handler)
    return () => this.off(event, callback)
  }
  once(event, callback, context) {
    return this.on(event, callback, { once: true, context: context || null })
  }
  off(event, callback) {
    const handlers = this.events.get(event)
    if (!handlers) return
    if (typeof callback === 'undefined') {
      this.events.set(event, [])
      return
    }
    this.events.set(event, handlers.filter(h => h.callback !== callback))
  }
  clear(event) {
    if (event) {
      this.events.set(event, [])
    } else {
      this.events.clear()
      this.history = []
    }
  }
  getListenerCount(event) {
    const handlers = this.events.get(event)
    return handlers ? handlers.length : 0
  }
  emit(event, data) {
    this.recordEvent(event, data)
    const handlers = this.events.get(event)
    if (!handlers) return
    const remain = []
    for (let i = 0; i < handlers.length; i++) {
      try {
        const h = handlers[i]
        const ctx = h.context || this
        h.callback.call(ctx, data)
        if (!h.once) remain.push(h)
      } catch (e) {
        try { console.error('Event '+String(event)+' handler error:', e) } catch(_) {}
      }
    }
    this.events.set(event, remain)
    const any = this.events.get('*')
    if (any) {
      for (let i = 0; i < any.length; i++) {
        try { const h = any[i]; const ctx = h.context || this; h.callback.call(ctx, { event, data }) } catch(_) {}
      }
    }
  }
  recordEvent(event, data) {
    try {
      this.history.push({ timestamp: Date.now(), event, data: this.sanitizeData(data) })
      if (this.history.length > this.maxHistory) this.history.shift()
    } catch(_) {}
  }
  sanitizeData(data) {
    try {
      if (data && typeof data === 'object') {
        const sanitized = Object.assign({}, data)
        delete sanitized.event
        delete sanitized.callback
        return sanitized
      }
    } catch(_) {}
    return data
  }
  getEventHistory(filter) {
    try {
      if (filter) {
        return this.history.filter(e => String(e.event || '').includes(filter) || JSON.stringify(e.data || '').includes(filter))
      }
      return this.history.slice()
    } catch(_) { return [] }
  }
}

window.eventBus = new EventBus()

try {
  if (!window.eventBusHistory) window.eventBusHistory = []
  window.eventBusDebug = {
    enabled: false,
    maxHistory: 50,
    enable: function(){ try { this.enabled = true; window.ENV = 'development'; console.log('事件总线调试已启用，将记录最近50个事件'); return true } catch(_) { return false } },
    disable: function(){ try { this.enabled = false; console.log('事件总线调试已禁用'); return true } catch(_) { return false } },
    history: function(){ try { if (!Array.isArray(window.eventBusHistory) || window.eventBusHistory.length===0){ console.log('暂无事件历史记录'); return [] } console.log('最近事件历史:', window.eventBusHistory); return window.eventBusHistory.slice() } catch(_) { return [] } },
    listeners: function(eventName){ try { const count = window.eventBus.getListenerCount(eventName); console.log('事件 '+String(eventName)+' 的监听器数量: '+String(count)); return count } catch(_) { return 0 } },
    stats: function(){ try { const keys = Array.from(window.eventBus.events.keys()); console.log('事件总线统计 - 总事件类型: '+String(keys.length)); keys.forEach(function(k){ const c = window.eventBus.getListenerCount(k); console.log('  '+String(k)+': '+String(c)+' 个监听器') }); return { totalEventTypes: keys.length, eventKeys: keys } } catch(_) { return { totalEventTypes: 0, eventKeys: [] } } }
  }
} catch(_) {}

try {
  if (!window.performanceMonitor) {
    window.eventMetrics = {}
    window.performanceMonitor = {
      trackEvent: function(eventName){
        try {
          const now = (window.performance && performance.now) ? performance.now() : Date.now()
          if (!window.eventMetrics[eventName]) window.eventMetrics[eventName] = []
          window.eventMetrics[eventName].push(now)
          if (window.eventMetrics[eventName].length > 100) window.eventMetrics[eventName].shift()
        } catch(_) {}
      },
      getEventRate: function(eventName){
        try {
          const arr = window.eventMetrics[eventName] || []
          if (arr.length < 2) return 0
          const duration = arr[arr.length - 1] - arr[0]
          return duration > 0 ? (arr.length - 1) / (duration / 1000) : 0
        } catch(_) { return 0 }
      },
      getStats: function(){
        try {
          const stats = {}
          const keys = Object.keys(window.eventMetrics || {})
          keys.forEach(function(k){ stats[k] = { count: window.eventMetrics[k].length, rate: window.performanceMonitor.getEventRate(k) } })
          console.log('事件性能统计:', stats)
          return stats
        } catch(_) { return {} }
      }
    }
  }
  const originalEmit = window.eventBus.emit.bind(window.eventBus)
  window.eventBus.emit = function(event, data){ try { window.performanceMonitor && window.performanceMonitor.trackEvent(event); if(window.eventBusDebug && window.eventBusDebug.enabled){ try { const rec = { ts: Date.now(), event: String(event||''), data: (function(x){ try { return JSON.parse(JSON.stringify(x)) } catch(_) { return x } })((data===undefined)? null : data) }; window.eventBusHistory.push(rec); if(window.eventBusHistory.length > (window.eventBusDebug.maxHistory||50)) window.eventBusHistory.shift() } catch(_) {} } } catch(_) {} return originalEmit(event, data) }
} catch(_) {}

try {
  (function(){
    var logs = { connection: [], market: [], trade: [] }
    var cfg = { c: false, m: false, t: false }
    window.connectionDebug = {
      enabled: false,
      toggleLog: function(b){ this.enabled = (typeof b==='undefined') ? !this.enabled : !!b; cfg.c = !!this.enabled; console.log('连接池调试日志: '+(this.enabled?'启用':'禁用')) },
      status: function(){ try { var pool = window.connectionPool || null; if(pool){ var st = { connected: (typeof pool.isConnected==='function')? pool.isConnected(): !!pool.connected, currentSource: pool.currentSource || null, connectionState: pool.connectionState || null }; console.log('连接池状态:', st); return st } var mgr = window.marketDataSourceManager || window.dataSourceManager || null; var st2 = { connected: (mgr && mgr.currentState==='connected'), currentSource: mgr ? mgr.currentSource : null, connectionState: mgr ? mgr.currentState : null }; console.log('连接状态:', st2); return st2 } catch(_) { return null } }
    }
    window.marketDebug = {
      enabled: false,
      toggleLog: function(b){ this.enabled = (typeof b==='undefined') ? !this.enabled : !!b; cfg.m = !!this.enabled; console.log('市场数据流调试: '+(this.enabled?'启用':'禁用')) },
      data: function(){ try { var feed = window.marketFeed || null; if(feed){ var st = (typeof feed.getState==='function')? feed.getState(): (feed.state||{}); console.log('市场数据流状态:', st); return st } var tickers = window.__marketTickers || {}; var keys = Object.keys(tickers); var snap = { symbols: keys, count: keys.length, tickers: tickers }; console.log('市场数据快照:', snap); return snap } catch(_) { return null } },
      loadTabData: function(tab){ try { var t = String(tab||'spot').toLowerCase(); if(t==='futures') t='contract'; if(window.marketFeed && typeof window.marketFeed.loadTabData==='function'){ window.marketFeed.loadTabData(t); console.log('加载 '+t+' 标签数据') } else { window.eventBus && window.eventBus.emit('market.tabChanged', { tab: t }); console.log('广播 market.tabChanged: '+t) } } catch(_) {} }
    }
    window.tradeDebug = {
      enabled: false,
      toggleLog: function(b){ this.enabled = (typeof b==='undefined') ? !this.enabled : !!b; cfg.t = !!this.enabled; console.log('交易数据流调试: '+(this.enabled?'启用':'禁用')) },
      data: function(){ try { var feed = window.tradeFeed || null; if(feed){ var st = (typeof feed.getState==='function')? feed.getState(): (feed.state||{}); console.log('交易数据流状态:', st); return st } var snap = { symbol: window.__tradeSymbol || null, ticker: window.__tradeTicker || null, trades: window.__tradeTrades || [], depth: window.__tradeDepth || {} }; console.log('交易数据快照:', snap); return snap } catch(_) { return null } },
      setSymbol: function(sym){ try { var s = String(sym||''); if(window.tradeFeed && typeof window.tradeFeed.setSymbol==='function'){ window.tradeFeed.setSymbol(s); console.log('设置交易符号为: '+s) } else { window.__tradeSymbol = s; window.eventBus && window.eventBus.emit('trade.symbolChanged', s); console.log('广播 trade.symbolChanged: '+s) } } catch(_) {} },
      subscribe: function(){ try { if(window.tradeFeed && typeof window.tradeFeed.subscribe==='function'){ window.tradeFeed.subscribe(); console.log('手动订阅数据') } else { console.log('交易数据流未正确初始化') } } catch(_) {} }
    }
    window.eventBus.on('connection.connected', function(d){ try { if(cfg.c){ logs.connection.push({ type:'connected', data:d, ts:Date.now() }); if(logs.connection.length>200) logs.connection.shift() } } catch(_) {} })
    window.eventBus.on('connection.disconnected', function(d){ try { if(cfg.c){ logs.connection.push({ type:'disconnected', data:d, ts:Date.now() }); if(logs.connection.length>200) logs.connection.shift() } } catch(_) {} })
    window.eventBus.on('connection.degraded', function(d){ try { if(cfg.c){ logs.connection.push({ type:'degraded', data:d, ts:Date.now() }); if(logs.connection.length>200) logs.connection.shift() } } catch(_) {} })
    window.eventBus.on('data.ticker', function(t){ try { var s=String(t&&t.symbol||'').toUpperCase(); if(s){ if(!window.__marketTickers) window.__marketTickers={}; window.__marketTickers[s]=t } if(cfg.m){ logs.market.push({ type:'ticker', data:t, ts:Date.now() }); if(logs.market.length>500) logs.market.shift() } } catch(_) {} })
    window.eventBus.on('trade.tickerUpdated', function(t){ try { window.__tradeTicker = t; if(cfg.t){ logs.trade.push({ type:'ticker', data:t, ts:Date.now() }); if(logs.trade.length>500) logs.trade.shift() } } catch(_) {} })
    window.eventBus.on('trade.tradesUpdated', function(arr){ try { window.__tradeTrades = Array.isArray(arr)? arr.slice(-200) : []; if(cfg.t){ logs.trade.push({ type:'trades', size:(window.__tradeTrades||[]).length, ts:Date.now() }); if(logs.trade.length>500) logs.trade.shift() } } catch(_) {} })
    window.eventBus.on('trade.depthUpdated', function(depth){ try { window.__tradeDepth = depth||{}; if(cfg.t){ logs.trade.push({ type:'depth', ts:Date.now() }); if(logs.trade.length>500) logs.trade.shift() } } catch(_) {} })
  })()
} catch(_) {}
try{ console.log('事件总线调试工具已初始化') }catch(_){}

