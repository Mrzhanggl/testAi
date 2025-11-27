class IndicatorCache {
  static getInstance() {
    if (!window.__qm_indicator_cache) window.__qm_indicator_cache = new IndicatorCache();
    return window.__qm_indicator_cache;
  }
  constructor() {
    this.store = new Map();
    this.ttlDefault = 60000;
    this.metrics = { hits:0, misses:0, sets:0, warmups:0, preloads:0, saved:0, entries:0, bytes:0 };
    this.bc = null;
    try { this.bc = new BroadcastChannel('qm-ind-cache'); } catch(_) {}
    if (this.bc) { this.bc.onmessage = (e)=>{ this._applyMessage(e.data); }; }
  }
  _sizeOf(v){ try { return JSON.stringify(v).length; } catch(_) { return 0; } }
  _key(symbol, interval, list, limit){ return `${symbol}:${interval}:${list}:${limit||''}`; }
  get(key){
    const e = this.store.get(key);
    if (!e) { this.metrics.misses++; this._updateStats(); return null; }
    if (e.exp && e.exp <= Date.now()) { this.store.delete(key); this.metrics.entries = this.store.size; this.metrics.misses++; this._updateStats(); return null; }
    this.metrics.hits++; this.metrics.saved++;
    this._updateStats();
    return e.val;
  }
  set(key, val, ttlMs){
    const exp = Date.now() + (typeof ttlMs==='number' ? ttlMs : this.ttlDefault);
    const old = this.store.get(key);
    if (old) this.metrics.bytes -= old.sz;
    const sz = this._sizeOf(val);
    this.store.set(key, { val, exp, sz });
    this.metrics.sets++; this.metrics.entries = this.store.size; this.metrics.bytes += sz;
    this._broadcast({ type:'set', key });
    this._updateStats();
  }
  invalidate(key){ if (this.store.delete(key)) { this.metrics.entries = this.store.size; } this._updateStats(); }
  invalidateByPrefix(prefix){ for (const k of Array.from(this.store.keys())) { if (k.startsWith(prefix)) this.store.delete(k); } this.metrics.entries = this.store.size; this._updateStats(); }
  snapshot(){ return { metrics: Object.assign({}, this.metrics), entries: Array.from(this.store.keys()).slice(0,50) }; }
  _broadcast(msg){ if (this.bc) { try { this.bc.postMessage(msg); } catch(_){} } }
  _applyMessage(_){ }
  _dispatch(){ try { window.dispatchEvent(new CustomEvent('indicatorCache:update', { detail: this.snapshot() })); } catch(_){} }
  _updateStats(){ this._dispatch(); }
  configure(opts){ if (!opts || typeof opts!=='object') return; if (typeof opts.ttl==='number') this.ttlDefault = opts.ttl; }
  async warmup(api, configs){
    const list = Array.isArray(configs) ? configs : [];
    for (const c of list){
      try {
        const key = this._key(c.symbol, c.interval, c.list, c.limit);
        if (this.get(key)) continue;
        const data = await api.getIndicatorsBatch(c.symbol, c.interval, c.limit||200, c.list);
        this.set(key, data, this.ttlDefault);
        this.metrics.warmups++;
      } catch(_){}
    }
    this._updateStats();
  }
  async preload(api, symbol, intervals, lists, limit){
    const ivs = Array.isArray(intervals) ? intervals : [intervals];
    const lss = Array.isArray(lists) ? lists : [lists];
    for (const iv of ivs){
      for (const ls of lss){
        try {
          const key = this._key(symbol, iv, Array.isArray(ls)?ls.join(','):String(ls||''), limit||200);
          if (this.get(key)) continue;
          const data = await api.getIndicatorsBatch(symbol, iv, limit||200, ls);
          this.set(key, data, this.ttlDefault);
          this.metrics.preloads++;
        } catch(_){}
      }
    }
    this._updateStats();
  }
  bootstrap(api){
    try {
      const hotSymbols = ['BTC/USDT','ETH/USDT'];
      const intervals = ['1m','5m','1h'];
      const lists = ['rsi,macd,ema20,ema50'];
      const cfgs = [];
      for (const s of hotSymbols){ for (const i of intervals){ for (const l of lists){ cfgs.push({ symbol:s, interval:i, list:l, limit:200 }); } } }
      this.warmup(api, cfgs);
      const nav = document.querySelectorAll('a');
      nav.forEach(a=>{
        a.addEventListener('mouseover', ()=>{
          const txt = String(a.textContent||'');
          if (txt.includes('策略')||txt.includes('signals')||txt.includes('行情')){
            this.preload(api, 'BTC/USDT', ['1m','5m'], ['rsi,macd'], 200);
          }
        });
      });
    } catch(_){}
  }
}

window.IndicatorCache = IndicatorCache