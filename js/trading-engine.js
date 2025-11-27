class TradingEngine {
  static getInstance(){ if(!window.__qm_trading) window.__qm_trading = new TradingEngine(); return window.__qm_trading; }
  constructor(){
    this.positions = new Map();
    this.openOrders = [];
    this.trades = [];
    this.autoTrade = false;
    this.config = { maxPositions: 20, maxRiskPct: 0.1, defaultQty: 0.01, slippagePct: 0.0005 };
    this.bc = null;
    try { this.bc = new BroadcastChannel('qm-trading'); if (this.bc) this.bc.onmessage = (e)=>{}; } catch(_){}
    window.addEventListener('marketDataUpdate', (e)=>{ try { this._onMarket(e.detail||{}); } catch(_){} });
    window.addEventListener('signalUpdate', (e)=>{ try { if (this.autoTrade) this._onSignal(e.detail||{}); } catch(_){} });
    try {
      const p = JSON.parse(localStorage.getItem('trading_positions')||'null');
      if (p && typeof p==='object') { Object.keys(p).forEach(k=>this.positions.set(k,p[k])); }
      const t = JSON.parse(localStorage.getItem('trading_trades')||'null');
      if (Array.isArray(t)) this.trades = t;
    } catch(_){}
    this._dispatch();
  }
  _price(symbol, md){
    try { const d = md && (md.prices||md[symbol]||{}); const p = d.last||d.close||d.price; if (typeof p==='number') return p; } catch(_){}
    const base = symbol && symbol.includes('BTC') ? 45000 : symbol && symbol.includes('ETH') ? 3000 : 20;
    return base * (1 + (Math.random()-0.5)*0.01);
  }
  _onMarket(md){
    const now = Date.now();
    const fillable = [];
    for (const o of this.openOrders){
      const px = this._price(o.symbol, md);
      if ((o.side==='buy' && px<=o.price) || (o.side==='sell' && px>=o.price)) fillable.push({ order:o, px });
    }
    for (const f of fillable){ this._fillLimit(f.order, f.px, now); }
    if (fillable.length) this._persist();
  }
  _onSignal(sig){
    const symbol = sig.symbol || sig.pair || 'BTC/USDT';
    const action = (sig.action||sig.type||'').toLowerCase();
    const qty = sig.size || this.config.defaultQty;
    if (action.includes('buy')) this.placeMarketOrder(symbol,'buy',qty);
    else if (action.includes('sell')) this.placeMarketOrder(symbol,'sell',qty);
  }
  placeMarketOrder(symbol, side, qty){
    const px = this._price(symbol, window.__market||{});
    const slip = px * this.config.slippagePct;
    const exec = side==='buy' ? px+slip : px-slip;
    this._applyFill({ id:'mkt_'+Date.now()+Math.random().toString(36).slice(2), symbol, side, qty, price:exec, type:'market', ts:Date.now() });
    this._persist();
    return true;
  }
  placeLimitOrder(symbol, side, qty, price){
    const o = { id:'lmt_'+Date.now()+Math.random().toString(36).slice(2), symbol, side, qty, price, type:'limit', status:'open', ts:Date.now() };
    this.openOrders.push(o);
    this._dispatch();
    return o.id;
  }
  cancelOrder(id){
    const i = this.openOrders.findIndex(o=>o.id===id);
    if (i!==-1){ this.openOrders.splice(i,1); this._dispatch(); return true; }
    return false;
  }
  _fillLimit(o, px, ts){
    o.status='filled'; o.fillTs=ts; o.fillPrice=px;
    this._applyFill({ id:o.id, symbol:o.symbol, side:o.side, qty:o.qty, price:px, type:'limit', ts:ts });
    const i = this.openOrders.findIndex(x=>x.id===o.id);
    if (i!==-1) this.openOrders.splice(i,1);
  }
  _applyFill(exec){
    const pos = this.positions.get(exec.symbol) || { qty:0, avg:0, realized:0 };
    if (exec.side==='buy'){
      const newQty = pos.qty + exec.qty;
      const newAvg = (pos.avg*pos.qty + exec.price*exec.qty)/(newQty||1e-9);
      this.positions.set(exec.symbol, { qty:newQty, avg:newAvg, realized:pos.realized });
    } else {
      const sellQty = exec.qty;
      const qtyAfter = pos.qty - sellQty;
      const realized = pos.realized + (exec.price - pos.avg) * Math.min(sellQty, pos.qty);
      this.positions.set(exec.symbol, { qty:qtyAfter, avg: qtyAfter>0 ? pos.avg : 0, realized });
    }
    this.trades.unshift({ id:exec.id, symbol:exec.symbol, side:exec.side, price:exec.price, qty:exec.qty, ts:new Date(exec.ts), type:exec.type });
    this.recordAudit({ ts:exec.ts, type:'fill', id:exec.id, symbol:exec.symbol, side:exec.side, price:exec.price, qty:exec.qty });
    this._dispatch();
  }
  snapshot(){
    const positions = Array.from(this.positions.entries()).map(([symbol,p])=>({ symbol, qty:p.qty, avg:p.avg, realized:p.realized }));
    const trades = this.trades.slice(0,100);
    const perf = this._performance();
    return { positions, trades, perf, openOrders:this.openOrders.slice(0,50) };
  }
  _performance(){
    let realized = 0, wins=0, total=0;
    for (const p of this.positions.values()) realized += p.realized||0;
    for (const t of this.trades){ if (t.side==='sell') { total++; const pos = 0; if ((t.price - 0)>0) wins++; } }
    const winRate = total? (wins*100/total):0;
    return { realized, winRate };
  }
  setAutoTrade(on){ this.autoTrade = !!on; this._dispatch(); }
  _persist(){
    try {
      const obj = {}; this.positions.forEach((v,k)=>{ obj[k]=v; });
      localStorage.setItem('trading_positions', JSON.stringify(obj));
      localStorage.setItem('trading_trades', JSON.stringify(this.trades));
      const logs = JSON.parse(localStorage.getItem('audit_logs')||'[]'); localStorage.setItem('audit_logs', JSON.stringify(logs.slice(0,500)));
    } catch(_){}
    this._dispatch();
  }
  _dispatch(){ try { const snap = this.snapshot(); window.dispatchEvent(new CustomEvent('trading:update', { detail: snap })); if (this.bc) this.bc.postMessage({ type:'update', payload:snap }); } catch(_){} }
  recordAudit(entry){ try { const logs = JSON.parse(localStorage.getItem('audit_logs')||'[]'); logs.unshift(entry); localStorage.setItem('audit_logs', JSON.stringify(logs.slice(0,1000))); } catch(_){} }
}

window.TradingEngine = TradingEngine