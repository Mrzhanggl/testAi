const EventTypes = {
  STATE_STRATEGIES_UPDATED: 'state:strategies:updated',
  STATE_MARKET_UPDATED: 'state:market:updated',
  STATE_SIGNALS_UPDATED: 'state:signals:updated',
  STATE_USER_UPDATED: 'state:user:updated',
  CACHE_HIT: 'cache:hit',
  CACHE_MISS: 'cache:miss',
  CACHE_UPDATED: 'cache:updated',
  SYNC_REQUEST: 'sync:request',
  SYNC_RESPONSE: 'sync:response'
};

class EventManager {
  static getInstance() {
    if (!window.__qm_evt_mgr) window.__qm_evt_mgr = new EventManager();
    return window.__qm_evt_mgr;
  }
  constructor() {
    this.handlers = new Map();
    this.bc = null;
    try {
      this.bc = new BroadcastChannel('qm-events');
      if (this.bc) {
        this.bc.onmessage = (e) => {
          const m = e.data || {};
          this.emit(m.type, m.data);
        };
      }
    } catch (_) {}
    window.addEventListener('storage', (e) => {
      if (e && e.key === '__evt__') {
        try {
          const m = JSON.parse(e.newValue || 'null');
          if (m && m.type) this.emit(m.type, m.data);
        } catch (_) {}
      }
    });
  }
  on(eventType, handler, options = {}) {
    const list = this.handlers.get(eventType) || [];
    list.push({ h: handler, once: !!options.once, prio: options.priority || 0 });
    list.sort((a, b) => b.prio - a.prio);
    this.handlers.set(eventType, list);
  }
  emit(eventType, data) {
    const list = (this.handlers.get(eventType) || []).slice();
    for (let i = 0; i < list.length; i++) {
      try {
        const fn = list[i].h;
        const r = fn({ type: eventType, detail: data });
        if (r && typeof r.then === 'function') r.catch(() => {});
        if (list[i].once) {
          const cur = this.handlers.get(eventType) || [];
          const idx = cur.indexOf(list[i]);
          if (idx !== -1) {
            cur.splice(idx, 1);
            this.handlers.set(eventType, cur);
          }
        }
      } catch (_) {}
    }
  }
  broadcast(eventType, data) {
    try {
      if (this.bc) this.bc.postMessage({ type: eventType, data });
      localStorage.setItem('__evt__', JSON.stringify({ type: eventType, data }));
    } catch (_) {}
  }
}

const CacheConfig = {
  ttl: { indicators: 60000, marketData: 10000, strategies: 300000, signals: 30000 },
  limits: { maxEntries: 1000, maxSize: 50 * 1024 * 1024 },
  cleanup: { interval: 60000, strategy: 'LRU' }
};

class CacheManager {
  static getInstance() {
    if (!window.__qm_cache_mgr) window.__qm_cache_mgr = new CacheManager();
    return window.__qm_cache_mgr;
  }
  constructor() {
    this.store = new Map();
    this.order = new Map();
    this.bytes = 0;
    this.em = EventManager.getInstance();
    setInterval(() => { this.cleanup(); }, CacheConfig.cleanup.interval);
  }
  key(category, key) { return category + ':' + key; }
  sizeOf(v) { try { return JSON.stringify(v).length; } catch (_) { return 0; } }
  get(category, key) {
    const id = this.key(category, key);
    const e = this.store.get(id);
    if (!e) { this.em.emit(EventTypes.CACHE_MISS, { category, key }); return null; }
    if (e.exp > 0 && e.exp <= Date.now()) {
      this.bytes -= e.sz; this.store.delete(id);
      const ord = this.order.get(category) || []; const idx = ord.indexOf(id);
      if (idx !== -1) ord.splice(idx, 1); this.order.set(category, ord);
      this.em.emit(EventTypes.CACHE_MISS, { category, key }); return null;
    }
    const ord = this.order.get(category) || []; const idx = ord.indexOf(id);
    if (idx !== -1) ord.splice(idx, 1); ord.push(id); this.order.set(category, ord);
    this.em.emit(EventTypes.CACHE_HIT, { category, key }); return e.val;
  }
  set(category, key, value, ttl) {
    const id = this.key(category, key);
    const sz = this.sizeOf(value);
    const old = this.store.get(id); if (old) this.bytes -= old.sz;
    this.store.set(id, { val: value, exp: ttl ? Date.now() + ttl : 0, sz });
    const ord = this.order.get(category) || []; const idx = ord.indexOf(id);
    if (idx !== -1) ord.splice(idx, 1); ord.push(id); this.order.set(category, ord);
    this.bytes += sz; this.em.emit(EventTypes.CACHE_UPDATED, { category, key });
    this.enforceLimits();
  }
  enforceLimits() {
    while (this.bytes > CacheConfig.limits.maxSize || this.store.size > CacheConfig.limits.maxEntries) {
      let victim = null;
      for (const [cat, ord] of this.order.entries()) {
        if (ord.length) { victim = ord.shift(); this.order.set(cat, ord); break; }
      }
      if (!victim) break;
      const e = this.store.get(victim); if (e) this.bytes -= e.sz; this.store.delete(victim);
    }
  }
  cleanup() {
    const now = Date.now();
    for (const [id, e] of this.store.entries()) {
      if (e.exp > 0 && e.exp <= now) { this.bytes -= e.sz; this.store.delete(id); }
    }
  }
  async getCached(category, key, fetcher) {
    const ttl = CacheConfig.ttl[category] || 60000;
    const hit = this.get(category, key);
    if (hit != null) return hit;
    const v = await fetcher(); this.set(category, key, v, ttl); return v;
  }
  preload(category, keys) {
    const arr = Array.isArray(keys) ? keys : [];
    arr.forEach(k => { const ttl = CacheConfig.ttl[category] || 60000; const id = this.key(category, k); if (!this.store.has(id)) this.set(category, k, null, ttl); });
  }
  invalidate(category, key) {
    const id = this.key(category, key); const e = this.store.get(id);
    if (e) { this.bytes -= e.sz; this.store.delete(id);
      const ord = this.order.get(category) || []; const idx = ord.indexOf(id);
      if (idx !== -1) ord.splice(idx, 1); this.order.set(category, ord);
      this.em.emit(EventTypes.CACHE_UPDATED, { category, key }); }
  }
}

class StateManager {
  static getInstance() { if (!window.__qm_state_mgr) window.__qm_state_mgr = new StateManager(); return window.__qm_state_mgr; }
  constructor() {
    this.eventManager = EventManager.getInstance();
    this.cacheManager = CacheManager.getInstance();
    this.ttl = { indicators: CacheConfig.ttl.indicators, strategies: CacheConfig.ttl.strategies, signals: CacheConfig.ttl.signals, market: CacheConfig.ttl.marketData };
    this.schema = { strategies: { list: [], lastUpdated: 0, selected: null }, market: { tickers: new Map(), favorites: new Set(), currentSymbol: '' }, signals: { active: [], history: [], statistics: {} }, user: { preferences: {}, layout: {} } };
    this.bc = null; this.initialize();
  }
  initialize() {
    try { this.bc = new BroadcastChannel('qm-state'); if (this.bc) { this.bc.onmessage = (e) => { const m = e.data || {}; if (m && m.type === EventTypes.SYNC_RESPONSE) this._applySync(m.data); }; } } catch (_) {}
    window.addEventListener('storage', (e) => { if (e && e.key === '__state__') { try { const s = JSON.parse(e.newValue || 'null'); if (s) this._applySync(s); } catch (_) {} } });
    this._load();
  }
  _load() { try { const raw = localStorage.getItem('__state__'); if (raw) { const s = JSON.parse(raw || 'null'); if (s) this._fromPersist(s); } } catch (_) {} }
  _fromPersist(s) {
    try {
      this.schema.strategies.list = Array.isArray(s.strategies && s.strategies.list) ? s.strategies.list : [];
      this.schema.strategies.lastUpdated = Number(s.strategies && s.strategies.lastUpdated) || 0;
      this.schema.strategies.selected = s.strategies && s.strategies.selected || null;
      const fav = Array.isArray(s.market && s.market.favorites) ? new Set(s.market.favorites) : new Set(); this.schema.market.favorites = fav;
      this.schema.market.currentSymbol = s.market && s.market.currentSymbol || '';
      const tks = s.market && s.market.tickers || {}; const mp = new Map(Object.entries(tks)); this.schema.market.tickers = mp;
      this.schema.signals.active = Array.isArray(s.signals && s.signals.active) ? s.signals.active : [];
      this.schema.signals.history = Array.isArray(s.signals && s.signals.history) ? s.signals.history : [];
      this.schema.signals.statistics = s.signals && s.signals.statistics || {};
      this.schema.user.preferences = s.user && s.user.preferences || {};
      this.schema.user.layout = s.user && s.user.layout || {};
    } catch (_) {}
  }
  setStrategies(list) { this.schema.strategies.list = Array.isArray(list) ? list : []; this.schema.strategies.lastUpdated = Date.now(); this.persist(); this.eventManager.emit(EventTypes.STATE_STRATEGIES_UPDATED, { list: this.schema.strategies.list }); }
  getStrategy(id) { const arr = this.schema.strategies.list || []; for (let i = 0; i < arr.length; i++) { const s = arr[i]; if (String(s && s.id) === String(id)) return s; } return null; }
  updateTicker(symbol, data) { const mp = this.schema.market.tickers; const k = String(symbol); mp.set(k, Object.assign({}, mp.get(k) || {}, data || {})); this.persistPartial('market'); this.eventManager.emit(EventTypes.STATE_MARKET_UPDATED, { symbol, data: mp.get(k) }); }
  toggleFavorite(symbol) { const f = this.schema.market.favorites; const s = String(symbol); if (f.has(s)) f.delete(s); else f.add(s); this.persistPartial('market'); this.eventManager.emit(EventTypes.STATE_MARKET_UPDATED, { favorites: Array.from(f) }); }
  addSignal(signal) { const a = this.schema.signals.active; const h = this.schema.signals.history; const st = this.schema.signals.statistics || {}; a.unshift(signal); if (h.length > 500) h.shift(); st.count = (st.count || 0) + 1; this.schema.signals.statistics = st; this.persistPartial('signals'); this.eventManager.emit(EventTypes.STATE_SIGNALS_UPDATED, { active: a, statistics: st }); }
  syncToOtherTabs() { const snap = this._snapshot(); try { if (this.bc) this.bc.postMessage({ type: EventTypes.SYNC_RESPONSE, data: snap }); localStorage.setItem('__state__', JSON.stringify(snap)); } catch (_) {} }
  persist() { this.syncToOtherTabs(); }
  persistPartial(section) { const snap = this._snapshot(); try { localStorage.setItem('__state__', JSON.stringify(snap)); if (this.bc) this.bc.postMessage({ type: EventTypes.SYNC_RESPONSE, data: snap }); } catch (_) {} }
  _applySync(s) {
    this._fromPersist(s);
    this.eventManager.emit(EventTypes.STATE_STRATEGIES_UPDATED, { list: this.schema.strategies.list });
    this.eventManager.emit(EventTypes.STATE_MARKET_UPDATED, { tickers: Object.fromEntries(this.schema.market.tickers), favorites: Array.from(this.schema.market.favorites) });
    this.eventManager.emit(EventTypes.STATE_SIGNALS_UPDATED, { active: this.schema.signals.active, statistics: this.schema.signals.statistics });
    this.eventManager.emit(EventTypes.STATE_USER_UPDATED, { preferences: this.schema.user.preferences, layout: this.schema.user.layout });
  }
  _snapshot() {
    return {
      strategies: { list: this.schema.strategies.list, lastUpdated: this.schema.strategies.lastUpdated, selected: this.schema.strategies.selected },
      market: { tickers: Object.fromEntries(this.schema.market.tickers), favorites: Array.from(this.schema.market.favorites), currentSymbol: this.schema.market.currentSymbol },
      signals: { active: this.schema.signals.active, history: this.schema.signals.history, statistics: this.schema.signals.statistics },
      user: { preferences: this.schema.user.preferences, layout: this.schema.user.layout }
    };
  }
  configure(opts) {
    if (!opts || typeof opts !== 'object') return;
    if (opts.ttl && typeof opts.ttl === 'object') this.ttl = Object.assign({}, this.ttl, opts.ttl);
    if (typeof opts.maxEntries === 'number' || typeof opts.maxBytes === 'number') {
      CacheConfig.limits.maxEntries = typeof opts.maxEntries === 'number' ? opts.maxEntries : CacheConfig.limits.maxEntries;
      CacheConfig.limits.maxSize = typeof opts.maxBytes === 'number' ? opts.maxBytes : CacheConfig.limits.maxSize;
    }
  }
}

window.EventTypes = EventTypes;
window.EventManager = EventManager;
window.CacheManager = CacheManager;
window.StateManager = StateManager;