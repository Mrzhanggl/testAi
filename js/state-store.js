function __simpleCreateStore(init){
  let state
  const listeners = new Set()
  const setState = (partial) => {
    const next = typeof partial === 'function' ? partial(state) : partial
    state = { ...(state||{}), ...(next||{}) }
    listeners.forEach(fn=>{ try{ fn(state) }catch(_){ } })
  }
  const getState = () => state
  state = init(setState, getState)
  const subscribe = (selector, callback) => {
    if(typeof selector==='function' && typeof callback==='function'){
      let prev = selector(state)
      const listener = (st) => { const next = selector(st); if(next!==prev){ prev=next; try{ callback(next) }catch(_){ } } }
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    } else if(typeof selector==='function'){
      listeners.add(selector)
      return () => { listeners.delete(selector) }
    } else {
      return () => {}
    }
  }
  return { setState, getState, subscribe }
}
var __createStoreImpl = (typeof __simpleCreateStore === 'function') ? __simpleCreateStore : function(init){
  var state; var listeners = new Set();
  function setState(partial){ var next = (typeof partial==='function')? partial(state) : partial; state = Object.assign({}, state||{}, next||{}); listeners.forEach(function(fn){ try{ fn(state) }catch(_){ } }) }
  function getState(){ return state }
  state = init(setState, getState)
  function subscribe(selector, callback){
    if(typeof selector==='function' && typeof callback==='function'){
      var prev = selector(state); var listener=function(st){ var next=selector(st); if(next!==prev){ prev=next; try{ callback(next) }catch(_){ } } }; listeners.add(listener); return function(){ listeners.delete(listener) }
    } else if(typeof selector==='function'){ listeners.add(selector); return function(){ listeners.delete(selector) } }
    return function(){}
  }
  return { setState:setState, getState:getState, subscribe:subscribe }
};
const StateStore = __createStoreImpl((set, get) => ({
  trading: {
    currentPair: 'BTCUSDT',
    currentType: 'spot',
    interval: '1m',
    kline: [],
    klineVersion: 0,
    depth: { bidsMap: {}, asksMap: {}, bids: [], asks: [], version: 0, heatmap: {} },
    trades: [],
    tradesVersion: 0,
    symbolMeta: { tickSize: 0.1, lotSize: 0, minNotional: 0 },
    symbolMetaVersion: 0
  },
  ticker: { price: 0, change: 0, changePercent: 0, high: 0, low: 0, volume: 0, version: 0 },
  marketList: { pairs: [], filteredPairs: [], searchText: '', sortBy: 'volume', sortDesc: true, filter: 'all', currentPage: 1, pageSize: 10, version: 0 },
  ui: { fullscreen: false, drawerOpen: false, layoutRatios: { left: 0.2, center: 0.6, right: 0.2, mainHeight: 0.7 }, centerMax: false, heatmap: { enabled: true, intensity: 0.6, version: 0 } },
  user: { darkMode: true, alerts: [], language: 'zh-CN', tradeConfirm: true },
  updateUserPreference: (key, value) => {
    const st = StateStore.getState();
    const nextUser = { ...st.user, [key]: value, preferenceVersion: (st.user.preferenceVersion||0)+1 };
    StateStore.setState({ user: nextUser });
    try{ const prefs = { ...nextUser }; delete prefs.preferenceVersion; localStorage.setItem('trading-preferences', JSON.stringify(prefs)); }catch(_){ }
  },
  loadUserPreferences: () => {
    const st = StateStore.getState();
    try{ const raw = localStorage.getItem('trading-preferences'); if(raw){ const obj = JSON.parse(raw); const nextUser = { ...st.user, ...obj, preferenceVersion: (st.user.preferenceVersion||0)+1 }; StateStore.setState({ user: nextUser }); } }catch(_){ }
  },
  setDepthSnapshot: (bids, asks) => {
    const state = StateStore.getState();
    const newBidsMap = Object.create(null);
    const newAsksMap = Object.create(null);
    const norm = (input)=>{
      try{
        if(Array.isArray(input)){
          if(input.length===0) return [];
          if(Array.isArray(input[0])) return input.map(it=> [ Number(it[0]), Number(it[1]) ] ).filter(it=> !isNaN(it[0]) && !isNaN(it[1]));
          if(typeof input[0]==='object' && input[0]!==null) return input.map(it=> [ Number(it.price??it[0]), Number(it.quantity??it.amount??it.qty??it[1]) ] ).filter(it=> !isNaN(it[0]) && !isNaN(it[1]));
          return [];
        }
        if(input && typeof input==='object') return Object.entries(input).map(([p,q])=> [ Number(p), Number(q) ] ).filter(it=> !isNaN(it[0]) && !isNaN(it[1]));
        return [];
      }catch(_){ return [] }
    };
    const bp = norm(bids);
    const ap = norm(asks);
    bp.forEach(([p,q]) => { newBidsMap[String(p)] = { price: Number(p), quantity: Number(q), total: 0 }; });
    ap.forEach(([p,q]) => { newAsksMap[String(p)] = { price: Number(p), quantity: Number(q), total: 0 }; });
    const newBids = calculateCumulative(Object.values(newBidsMap), true);
    const newAsks = calculateCumulative(Object.values(newAsksMap), false);
    const newHeatmap = calculateHeatmapData(newBids, newAsks);
    StateStore.setState({
      trading: {
        ...state.trading,
        depth: {
          bidsMap: newBidsMap,
          asksMap: newAsksMap,
          bids: newBids,
          asks: newAsks,
          heatmap: newHeatmap,
          version: (state.trading.depth.version||0)+1
        }
      }
    });
  },
  applyDepthUpdates: (updates) => {
    const state = StateStore.getState();
    const norm = (input)=>{
      try{
        if(Array.isArray(input)){
          if(input.length===0) return [];
          if(Array.isArray(input[0])) return input.map(it=> [ Number(it[0]), Number(it[1]) ] ).filter(it=> !isNaN(it[0]) && !isNaN(it[1]));
          if(typeof input[0]==='object' && input[0]!==null) return input.map(it=> [ Number(it.price??it[0]), Number(it.quantity??it.amount??it.qty??it[1]) ] ).filter(it=> !isNaN(it[0]) && !isNaN(it[1]));
          return [];
        }
        if(input && typeof input==='object') return Object.entries(input).map(([p,q])=> [ Number(p), Number(q) ] ).filter(it=> !isNaN(it[0]) && !isNaN(it[1]));
        return [];
      }catch(_){ return [] }
    };
    const ub = norm((updates && updates.bids) || []);
    const ua = norm((updates && updates.asks) || []);
    const baseBidsMap = state.trading.depth.bidsMap || Object.create(null);
    const baseAsksMap = state.trading.depth.asksMap || Object.create(null);
    const newBidsMap = { ...baseBidsMap };
    const newAsksMap = { ...baseAsksMap };
    ub.forEach(([p,q]) => { const k=String(p); const n=Number(q); if(!n){ delete newBidsMap[k]; } else { newBidsMap[k] = { price: Number(p), quantity: n, total: 0 }; } });
    ua.forEach(([p,q]) => { const k=String(p); const n=Number(q); if(!n){ delete newAsksMap[k]; } else { newAsksMap[k] = { price: Number(p), quantity: n, total: 0 }; } });
    const newBids = calculateCumulative(Object.values(newBidsMap), true);
    const newAsks = calculateCumulative(Object.values(newAsksMap), false);
    const newHeatmap = calculateHeatmapData(newBids, newAsks);
    StateStore.setState({
      trading: {
        ...state.trading,
        depth: {
          bidsMap: newBidsMap,
          asksMap: newAsksMap,
          bids: newBids,
          asks: newAsks,
          heatmap: newHeatmap,
          version: (state.trading.depth.version||0)+1
        }
      }
    });
  }
  ,
  calculateHeatmap: () => {
    const st = StateStore.getState();
    const bids = st.trading.depth.bids || [];
    const asks = st.trading.depth.asks || [];
    const all = bids.concat(asks);
    if(!all.length){ StateStore.setState({ trading:{ ...st.trading, depth:{ ...st.trading.depth, heatmap:{} } } }); return; }
    const volumes = all.map(l=> Number(l.quantity||0));
    const maxV = Math.max.apply(null, volumes);
    const minV = Math.min.apply(null, volumes);
    const span = maxV - minV;
    const map = {};
    all.forEach(l=>{ const q = Number(l.quantity||0); const hv = span>0 ? (q - minV) / span : 0; map[l.price] = { value: hv, intensity: Math.floor(hv * 100) }; });
    StateStore.setState({ trading:{ ...st.trading, depth:{ ...st.trading.depth, heatmap: map } } });
  },
  setKlineData: (data) => {
    const st = StateStore.getState();
    const arr = Array.isArray(data)? data : [];
    StateStore.setState({ trading:{ ...st.trading, kline: arr, klineVersion: (st.trading.klineVersion||0)+1 } });
  },
  updateKlineWithTrade: (trade) => {
    const st = StateStore.getState();
    const ks = st.trading.kline;
    if(!ks || !ks.length) return;
    const last = { ...ks[ks.length-1] };
    const tt = Number(trade.T||trade.t||0);
    const itv = getIntervalMs(st.trading.interval||'1m');
    const stt = Number(last.time||last.timestamp||0);
    if(tt>=stt && tt<stt+itv){ const price = Number(trade.p||trade.price||last.close||0); last.high = Math.max(Number(last.high||price), price); last.low = Math.min(Number(last.low||price), price); last.close = price; last.volume = Number(last.volume||0) + Number(trade.q||trade.quantity||0); const next = ks.slice(); next[next.length-1] = last; StateStore.setState({ trading:{ ...st.trading, kline: next, klineVersion: (st.trading.klineVersion||0)+1 } }); }
  },
  addKlineItem: (nk) => {
    const st = StateStore.getState();
    const ks = st.trading.kline.slice();
    const itm = { time: Number(nk.t||nk.time||0), open: Number(nk.o||nk.open||0), high: Number(nk.h||nk.high||0), low: Number(nk.l||nk.low||0), close: Number(nk.c||nk.close||0), volume: Number(nk.v||nk.volume||0) };
    if(ks.length){ const last=ks[ks.length-1]; if(Number(last.time||0)===itm.time){ ks[ks.length-1] = { ...last, ...itm }; } else { ks.push(itm); if(ks.length>120) ks.shift(); } } else { ks.push(itm); }
    StateStore.setState({ trading:{ ...st.trading, kline: ks, klineVersion: (st.trading.klineVersion||0)+1 } });
  },
  addTrade: (tr) => {
    const st = StateStore.getState();
    const arr = st.trading.trades.slice();
    const itm = { id: tr.t||tr.tradeId||Date.now(), price: Number(tr.p||tr.price||0), quantity: Number(tr.q||tr.quantity||0), time: Number(tr.T||tr.time||Date.now()), isBuyerMaker: (tr.m!==undefined? !!tr.m : !!tr.isBuyerMaker) };
    arr.unshift(itm);
    if(arr.length>30) arr.pop();
    StateStore.setState({ trading:{ ...st.trading, trades: arr, tradesVersion: (st.trading.tradesVersion||0)+1 } });
  },
  setTrades: (list) => {
    const st = StateStore.getState();
    const arr = (Array.isArray(list)? list : []).map(tr=> ({ id: tr.id||tr.t||Date.now(), price: Number(tr.price||tr.p||0), quantity: Number(tr.quantity||tr.q||0), time: Number(tr.time||tr.T||Date.now()), isBuyerMaker: (tr.isBuyerMaker!==undefined? !!tr.isBuyerMaker : !!tr.m) }));
    StateStore.setState({ trading:{ ...st.trading, trades: arr, tradesVersion: (st.trading.tradesVersion||0)+1 } });
  }
  ,
  updateTicker: (td) => {
    const st = StateStore.getState();
    const t = { ...st.ticker };
    if(td){ if(td.c!==undefined) t.price = Number(td.c||0); if(td.p!==undefined) t.change = Number(td.p||0); if(td.P!==undefined) t.changePercent = Number(td.P||0); if(td.h!==undefined) t.high = Number(td.h||0); if(td.l!==undefined) t.low = Number(td.l||0); if(td.v!==undefined || td.q!==undefined) t.volume = Number(td.v||td.q||0); }
    t.version = (t.version||0)+1;
    StateStore.setState({ ticker: t });
  },
  updatePairPrice: (symbol, priceData) => {
    try{
      const st = StateStore.getState();
      const idx = st.marketList.pairs.findIndex(p=> String(p.symbol||p.name||'')===String(symbol));
      if(idx!==-1){
        const next = { ...st.marketList };
        const arr = next.pairs.slice();
        const item = { ...arr[idx] };
        if(priceData && priceData.c!==undefined) item.price = Number(priceData.c);
        if(priceData && priceData.p!==undefined) item.change = Number(priceData.p);
        if(priceData && priceData.P!==undefined) item.changePercent = Number(priceData.P);
        if(priceData && (priceData.v!==undefined || priceData.q!==undefined)) item.volume = Number(priceData.v||priceData.q);
        arr[idx] = item;
        next.pairs = arr;
        next.filteredPairs = applyMarketFilters(arr, next.searchText, next.sortBy, next.sortDesc, next.filter);
        next.version = (next.version||0)+1;
        StateStore.setState({ marketList: next });
      }
    }catch(_){ }
  },
  setMarketPairs: (pairs) => {
    const st = StateStore.getState();
    const list = Array.isArray(pairs)? pairs : [];
    const pairsArr = list.map(x=> ({ symbol:String(x.symbol||x.name||''), price:Number(x.price||0), change:Number(x.change||0), changePercent:Number(x.changePercent||x.change||0), volume:Number(x.volume||x.vol||0), high:Number(x.high||0), low:Number(x.low||0) }));
    const filtered = applyMarketFilters(pairsArr, st.marketList.searchText, st.marketList.sortBy, st.marketList.sortDesc, st.marketList.filter);
    StateStore.setState({ marketList: { ...st.marketList, pairs: pairsArr, filteredPairs: filtered, version: (st.marketList.version||0)+1 } });
  },
  updateMarketSearch: (text) => {
    const st = StateStore.getState();
    const searchText = String(text||'');
    const filtered = applyMarketFilters(st.marketList.pairs, searchText, st.marketList.sortBy, st.marketList.sortDesc, st.marketList.filter);
    StateStore.setState({ marketList: { ...st.marketList, searchText, filteredPairs: filtered, currentPage: 1, version: (st.marketList.version||0)+1 } });
  },
  updateMarketSort: (sortBy, sortDesc) => {
    const st = StateStore.getState();
    const sb = String(sortBy||'volume');
    const sd = !!sortDesc;
    const filtered = applyMarketFilters(st.marketList.pairs, st.marketList.searchText, sb, sd, st.marketList.filter);
    StateStore.setState({ marketList: { ...st.marketList, sortBy: sb, sortDesc: sd, filteredPairs: filtered, version: (st.marketList.version||0)+1 } });
  },
  updateMarketFilter: (filter) => {
    const st = StateStore.getState();
    const ft = String(filter||'all');
    const filtered = applyMarketFilters(st.marketList.pairs, st.marketList.searchText, st.marketList.sortBy, st.marketList.sortDesc, ft);
    StateStore.setState({ marketList: { ...st.marketList, filter: ft, currentPage: 1, filteredPairs: filtered, version: (st.marketList.version||0)+1 } });
  },
  updateMarketPage: (page) => {
    const st = StateStore.getState();
    const pg = Math.max(1, parseInt(page||1,10)||1);
    StateStore.setState({ marketList: { ...st.marketList, currentPage: pg, version: (st.marketList.version||0)+1 } });
  },
  updateLayoutRatios: (newRatios) => {
    const st = StateStore.getState();
    const nextUI = { ...st.ui, layoutRatios: { ...st.ui.layoutRatios, ...newRatios }, layoutVersion: (st.ui.layoutVersion||0)+1 };
    const nextUser = { ...st.user, layoutRatios: nextUI.layoutRatios, preferenceVersion: (st.user.preferenceVersion||0)+1 };
    StateStore.setState({ ui: nextUI, user: nextUser });
    try{ const prefs = { ...nextUser }; delete prefs.preferenceVersion; localStorage.setItem('trading-preferences', JSON.stringify(prefs)); }catch(_){ }
  },
  toggleFullscreen: () => {
    const st = StateStore.getState();
    StateStore.setState({ ui: { ...st.ui, fullscreen: !st.ui.fullscreen, layoutVersion: (st.ui.layoutVersion||0)+1 } });
  },
  toggleCenterMax: () => {
    const st = StateStore.getState();
    let ui = { ...st.ui, centerMax: !st.ui.centerMax, layoutVersion: (st.ui.layoutVersion||0)+1 };
    if(ui.centerMax){ ui = { ...ui, previousLayout: { ...st.ui.layoutRatios }, layoutRatios: { left: 0, center: 1, right: 0, mainHeight: st.ui.layoutRatios.mainHeight } }; }
    else { if(ui.previousLayout) ui = { ...ui, layoutRatios: { ...ui.previousLayout } }; }
    StateStore.setState({ ui });
  }
  ,
  toggleHeatmap: () => {
    const st = StateStore.getState();
    const hm = { ...st.ui.heatmap, enabled: !st.ui.heatmap.enabled, version: (st.ui.heatmap.version||0)+1 };
    StateStore.setState({ ui: { ...st.ui, heatmap: hm } });
  },
  updateHeatmapIntensity: (val) => {
    const st = StateStore.getState();
    const v = Math.max(0, Math.min(1, Number(val||0)));
    const hm = { ...st.ui.heatmap, intensity: v, version: (st.ui.heatmap.version||0)+1 };
    StateStore.setState({ ui: { ...st.ui, heatmap: hm } });
  },
  setSymbolMeta: (meta) => {
    const st = StateStore.getState();
    const sm = { ...(st.trading.symbolMeta||{}), ...(meta||{}) };
    StateStore.setState({ trading:{ ...st.trading, symbolMeta: sm, symbolMetaVersion: (st.trading.symbolMetaVersion||0)+1 } });
  }
}))
if (typeof window !== 'undefined') { window.StateStore = StateStore }

// Depth input normalization and method overrides to avoid ASI or closure issues
(function(){
  function __normalizeDepthInput(input){
    try{
      if(Array.isArray(input)){
        if(input.length===0) return [];
        if(Array.isArray(input[0])) return input.map(it=> [ String(it[0]), Number(it[1]) ] ).filter(it=> it[0] && !isNaN(it[1]));
        if(typeof input[0]==='object' && input[0]!==null){ return input.map(it=> [ String(it.price??it[0]), Number(it.quantity??it.amount??it.qty??it[1]) ] ).filter(it=> it[0] && !isNaN(it[1])); }
        return [];
      }
      if(input && typeof input==='object') return Object.entries(input).map(([k,v])=> [ String(k), Number(v) ] ).filter(it=> it[0] && !isNaN(it[1]));
      return [];
    }catch(_){ return [] }
  }

  function __setDepthSnapshot(bidsInput, asksInput){
    try{
      const state = StateStore.getState();
      const bidsArr = __normalizeDepthInput(bidsInput).map(([p,q])=> [ Number(p), Number(q) ]);
      const asksArr = __normalizeDepthInput(asksInput).map(([p,q])=> [ Number(p), Number(q) ]);
      const bidsItems = bidsArr.map(([p,q])=> ({ price:p, quantity:q, total:0 }));
      const asksItems = asksArr.map(([p,q])=> ({ price:p, quantity:q, total:0 }));
      const newBids = calculateCumulative(bidsItems, true);
      const newAsks = calculateCumulative(asksItems, false);
      const newHeatmap = calculateHeatmapData(newBids, newAsks);
      StateStore.setState({ trading:{ ...state.trading, depth:{ bidsMap: Object.create(null), asksMap: Object.create(null), bids: newBids, asks: newAsks, heatmap: newHeatmap, version: (state.trading.depth.version||0)+1, lastUpdate: Date.now() } } });
    }catch(e){ console.log('setDepthSnapshot error:', e && e.message || e) }
  }

  function __applyDepthUpdates(bidsInput, asksInput){
    try{
      const state = StateStore.getState();
      let bidsArr = [];
      let asksArr = [];
      if(Array.isArray(bidsInput) || Array.isArray(asksInput)){
        bidsArr = __normalizeDepthInput(bidsInput).map(([p,q])=> [ Number(p), Number(q) ]);
        asksArr = __normalizeDepthInput(asksInput).map(([p,q])=> [ Number(p), Number(q) ]);
      } else if(bidsInput && typeof bidsInput==='object'){
        const obj = bidsInput;
        const b = obj.bids || obj.b || [];
        const a = obj.asks || obj.a || [];
        bidsArr = __normalizeDepthInput(b).map(([p,q])=> [ Number(p), Number(q) ]);
        asksArr = __normalizeDepthInput(a).map(([p,q])=> [ Number(p), Number(q) ]);
      }
      const baseBidsItems = (state.trading.depth.bids||[]).map(x=> ({ price:Number(x.price), quantity:Number(x.quantity), total:0 }));
      const baseAsksItems = (state.trading.depth.asks||[]).map(x=> ({ price:Number(x.price), quantity:Number(x.quantity), total:0 }));
      bidsArr.forEach(([p,q])=>{ const idx = baseBidsItems.findIndex(it=> Number(it.price)===Number(p)); if(q===0) { if(idx>=0) baseBidsItems.splice(idx,1) } else { const item = { price:Number(p), quantity:Number(q), total:0 }; if(idx>=0) baseBidsItems[idx]=item; else baseBidsItems.push(item); } });
      asksArr.forEach(([p,q])=>{ const idx = baseAsksItems.findIndex(it=> Number(it.price)===Number(p)); if(q===0) { if(idx>=0) baseAsksItems.splice(idx,1) } else { const item = { price:Number(p), quantity:Number(q), total:0 }; if(idx>=0) baseAsksItems[idx]=item; else baseAsksItems.push(item); } });
      const newBids = calculateCumulative(baseBidsItems, true);
      const newAsks = calculateCumulative(baseAsksItems, false);
      const newHeatmap = calculateHeatmapData(newBids, newAsks);
      StateStore.setState({ trading:{ ...state.trading, depth:{ bidsMap: Object.create(null), asksMap: Object.create(null), bids: newBids, asks: newAsks, heatmap: newHeatmap, version: (state.trading.depth.version||0)+1, lastUpdate: Date.now() } } });
    }catch(e){ console.log('applyDepthUpdates error:', e && e.message || e) }
  }

  try{ StateStore.setState({ setDepthSnapshot: __setDepthSnapshot, applyDepthUpdates: __applyDepthUpdates }) }catch(_){ }
})();

(function(){
  const Sim = {
    isSimulationActive: false,
    simulationInterval: null,
    shouldStartSimulation(){ try{ const isOffline = !navigator.onLine; const isPreview = !window.isSecureContext && !String(window.location.origin||'').includes('localhost'); const isTradingPage = String(window.location.pathname||'').includes('trading') || !!document.querySelector('.trading-view, #trading-view'); return (isOffline || isPreview || isTradingPage) && !this.isSimulationActive }catch(_){ return false } },
    startIfNeeded(){ try{ if(this.shouldStartSimulation()){ this.startAutoSeeding(); this.startPeriodicSimulation(); this.isSimulationActive = true } }catch(_){ } },
    startAutoSeeding(){ try{ if(typeof window.__startDepthSim==='function'){ window.__startDepthSim(); } else { this.seedInitialData() } }catch(_){ } },
    startPeriodicSimulation(){ try{ if(this.simulationInterval) clearInterval(this.simulationInterval); this.simulationInterval = setInterval(()=>{ try{ if(this.isSimulationActive) this.updateSimulationData() }catch(_){ } }, 3000) }catch(_){ } },
    seedInitialData(){ try{ const bids=[ { price:50000.00, quantity:1.5, total:0 }, { price:49950.00, quantity:2.1, total:0 }, { price:49900.00, quantity:0.8, total:0 }, { price:49850.00, quantity:1.2, total:0 }, { price:49800.00, quantity:0.9, total:0 } ]; const asks=[ { price:50050.00, quantity:1.2, total:0 }, { price:50100.00, quantity:2.3, total:0 }, { price:50150.00, quantity:1.7, total:0 }, { price:50200.00, quantity:1.1, total:0 }, { price:50250.00, quantity:0.7, total:0 } ]; const s=StateStore.getState(); if(s && s.setDepthSnapshot){ const bPairs = bids.map(x=> [x.price, x.quantity]); const aPairs = asks.map(x=> [x.price, x.quantity]); s.setDepthSnapshot(bPairs, aPairs) } }catch(_){ } },
    updateSimulationData(){ try{ const st = StateStore.getState(); const depth = st && st.trading && st.trading.depth; if(!depth || !Array.isArray(depth.bids) || !Array.isArray(depth.asks) || !depth.bids.length || !depth.asks.length) return; const rand = ()=> (Math.random()-0.5); const updB = depth.bids.map(it=> [ Number(it.price) + rand()*5, Math.max(0.1, Number(it.quantity) + rand()*0.3) ] ); const updA = depth.asks.map(it=> [ Number(it.price) + rand()*5, Math.max(0.1, Number(it.quantity) + rand()*0.3) ] ); const s=StateStore.getState(); s && s.applyDepthUpdates && s.applyDepthUpdates(updB, updA) }catch(_){ } },
    stopSimulation(){ try{ if(this.simulationInterval){ clearInterval(this.simulationInterval); this.simulationInterval=null } this.isSimulationActive=false }catch(_){ } },
    getStatus(){ try{ return { isActive:this.isSimulationActive, hasInterval: !!this.simulationInterval, isOnline: navigator.onLine, isSecureContext: !!window.isSecureContext, isLocalhost: String(window.location.origin||'').includes('localhost') } }catch(_){ return { isActive:false, hasInterval:false, isOnline:false, isSecureContext:false, isLocalhost:false } } }
  };
  window.SimulationController = Sim;
  const init = ()=>{ try{ setTimeout(()=>{ try{ Sim.startIfNeeded() }catch(_){ } }, 2000) }catch(_){ } };
  if(document.readyState==='loading'){ try{ document.addEventListener('DOMContentLoaded', init) }catch(_){ } } else { init() }
})();

function calculateCumulative(items, isBids){
  if(!items || !items.length) return []
  items.sort((a,b)=> isBids ? b.price - a.price : a.price - b.price)
  let tot=0
  return items.map(it=>{ tot += Number(it.quantity)||0; return { price: it.price, quantity: it.quantity, total: tot } })
}

function calculateHeatmapData(bids, asks){
  try{
    const b = Array.isArray(bids)? bids : []
    const a = Array.isArray(asks)? asks : []
    if(!b.length && !a.length) return {}
    const all = b.concat(a)
    const vols = all.map(l=> Number(l.quantity||0))
    const maxV = Math.max.apply(null, vols)
    const minV = Math.min.apply(null, vols)
    const span = (maxV - minV) || 1
    const out = {}
    all.forEach(l=>{ const hv = (Number(l.quantity||0) - minV) / span; out[l.price] = { value: hv, intensity: Math.floor(hv*100) } })
    return out
  }catch(_){ return {} }
}

function toDepthPairs(input){
  try{
    if(Array.isArray(input)){
      if(input.length===0) return []
      if(Array.isArray(input[0])){
        return input.map(it=> [ Number(it[0]), Number(it[1]) ] ).filter(it=> !isNaN(it[0]) && !isNaN(it[1]))
      }
      if(typeof input[0]==='object' && input[0]!==null){
        return input.map(it=>{
          const p = (it.price!==undefined)? it.price : Array.isArray(it)? it[0] : undefined
          const q = (it.quantity!==undefined)? it.quantity : (it.amount!==undefined? it.amount : (it.qty!==undefined? it.qty : Array.isArray(it)? it[1] : undefined))
        
          return [ Number(p), Number(q) ]
        }).filter(it=> !isNaN(it[0]) && !isNaN(it[1]))
      }
      return []
    }
    if(input && typeof input==='object'){
      return Object.entries(input).map(([p,q])=> [ Number(p), Number(q) ] ).filter(it=> !isNaN(it[0]) && !isNaN(it[1]))
    }
    return []
  }catch(_){ return [] }
}

function subscribeDepth(callback){
  let prev=-1
  return StateStore.subscribe(s=> s.trading.depth.version, (v)=>{
    if(v!==prev){ prev=v; const d=StateStore.getState().trading.depth; callback(d.bids, d.asks) }
  })
}

function getIntervalMs(interval){
  try{
    const iv=String(interval||'1m'); const u=iv.slice(-1); const v=parseInt(iv.slice(0,-1),10)||1
    if(u==='m') return v*60000
    if(u==='h') return v*3600000
    if(u==='d') return v*86400000
    if(u==='w') return v*7*86400000
    return 60000
  }catch(_){ return 60000 }
}

function subscribeKline(callback){
  let prev=-1
  return StateStore.subscribe(s=> s.trading.klineVersion, (v)=>{ if(v!==prev){ prev=v; callback(StateStore.getState().trading.kline) } })
}

function subscribeTrades(callback){
  let prev=-1
  return StateStore.subscribe(s=> s.trading.tradesVersion, (v)=>{ if(v!==prev){ prev=v; callback(StateStore.getState().trading.trades) } })
}

function applyMarketFilters(pairs, searchText, sortBy, sortDesc, filter){
  let arr = Array.isArray(pairs)? pairs.slice() : []
  const term = String(searchText||'').toLowerCase()
  if(term){ arr = arr.filter(p=> String(p.symbol||'').toLowerCase().includes(term)) }
  if(filter==='gainers'){ arr = arr.filter(p=> Number(p.changePercent||0) > 0) }
  if(filter==='losers'){ arr = arr.filter(p=> Number(p.changePercent||0) < 0) }
  arr.sort((a,b)=>{
    let av = a[sortBy]; let bv = b[sortBy]
    if(sortBy==='symbol'){ av = String(av||'').toLowerCase(); bv = String(bv||'').toLowerCase() }
    if(av<bv) return sortDesc? 1 : -1
    if(av>bv) return sortDesc? -1 : 1
    return 0
  })
  return arr
}

function updatePairPrice(symbol, priceData){
  try{
    const st = StateStore.getState();
    const idx = st.marketList.pairs.findIndex(p=> String(p.symbol)===String(symbol));
    if(idx!==-1){
      const next = { ...st.marketList };
      const arr = next.pairs.slice();
      const item = { ...arr[idx] };
      if(priceData && priceData.c!==undefined) item.price = Number(priceData.c);
      if(priceData && priceData.p!==undefined) item.change = Number(priceData.p);
      if(priceData && priceData.P!==undefined) item.changePercent = Number(priceData.P);
      if(priceData && (priceData.v!==undefined || priceData.q!==undefined)) item.volume = Number(priceData.v||priceData.q);
      arr[idx] = item;
      next.pairs = arr;
      next.filteredPairs = applyMarketFilters(arr, next.searchText, next.sortBy, next.sortDesc, next.filter);
      next.version = (next.version||0)+1;
      StateStore.setState({ marketList: next });
    }
  }catch(_){ }
}

function subscribeTicker(callback){
  let prev=-1
  return StateStore.subscribe(s=> s.ticker.version, (v)=>{ if(v!==prev){ prev=v; callback(StateStore.getState().ticker) } })
}

function subscribeMarketList(callback){
  let prev=-1
  return StateStore.subscribe(s=> s.marketList.version, (v)=>{ if(v!==prev){ prev=v; callback(StateStore.getState().marketList) } })
}

function subscribeHeatmap(callback){ let prev=-1; return StateStore.subscribe(s=> s.ui.heatmap.version, (v)=>{ if(v!==prev){ prev=v; callback(StateStore.getState().ui.heatmap) } }) }

function batchUpdatePairPrices(arr){ try{ if(!Array.isArray(arr)) return; arr.forEach(d=>{ if(d && d.s){ try{ StateStore.getState().updatePairPrice(String(d.s), d) }catch(_){ } } }) }catch(_){ }
}

function subscribeUserPreferences(callback){ let prev=-1; return StateStore.subscribe(s=> s.user.preferenceVersion, (v)=>{ if(v!==prev){ prev=v; callback(StateStore.getState().user) } }) }

function subscribeLayout(callback){ let prev=-1; return StateStore.subscribe(s=> s.ui.layoutVersion, (v)=>{ if(v!==prev){ prev=v; callback(StateStore.getState().ui) } }) }

window.StateStore = StateStore
window.subscribeDepth = subscribeDepth
window.subscribeKline = subscribeKline
window.subscribeTrades = subscribeTrades
window.subscribeTicker = subscribeTicker
window.subscribeMarketList = subscribeMarketList
window.batchUpdatePairPrices = batchUpdatePairPrices
window.subscribeUserPreferences = subscribeUserPreferences
window.subscribeLayout = subscribeLayout
window.subscribeHeatmap = subscribeHeatmap
window.setSymbolMeta = function(meta){ try{ StateStore.getState().setSymbolMeta(meta) }catch(_){ } }
class RequestManager{ constructor(){ this.controllers=new Map() } createController(key){ this.cancelController(key); const c=new AbortController(); this.controllers.set(key,c); return c } cancelController(key){ const c=this.controllers.get(key); if(c){ try{ c.abort() }catch(_){ } this.controllers.delete(key) } } cancelAll(){ this.controllers.forEach(c=>{ try{ c.abort() }catch(_){ } }); this.controllers.clear() } }
const requestManager = new RequestManager()
window.requestManager = requestManager
