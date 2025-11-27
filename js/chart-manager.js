class ChartManager {
  static getInstance(){ if(!window.__qm_chart_mgr) window.__qm_chart_mgr = new ChartManager(); return window.__qm_chart_mgr; }
  constructor(){
    this.current = { symbol:'BTC/USDT', interval:'1h' };
    this.kline = null;
    this.depth = null;
    this.time = null;
    this.data = [];
    this.api = null;
    try { this.api = window.apiService || (window.APIService ? new APIService() : null); } catch(_){}
    this.type = 'candlestick';
    this.indicators = new Set();
    this.drawTool = 'none';
    this.drawing = null;
    this.wsOnly = false;
    window.addEventListener('marketDataUpdate', (e)=>{ try { this._onTick(e.detail||{}); } catch(_){} });
  }
  ensureLib(){ return !!window.klinecharts; }
  initKline(domId){ if (!this.ensureLib()) return null; try { this.kline = klinecharts.init(domId); this.kline?.createTechnicalIndicator('MA', false); this.kline?.createTechnicalIndicator('MACD', true); this.kline?.createTechnicalIndicator('VOL', true); this._applyTheme(); this.drawing = new ProfessionalDrawingManager(this.kline, this, domId); this.drawing.init(); return this.kline; } catch(_) { return null; } }
  initTime(domId){ if (!this.ensureLib()) return null; try { this.time = klinecharts.init(domId); this._applyTimeTheme(); return this.time; } catch(_) { return null; } }
  _applyTheme(){ try{ if(!this.kline||!this.kline.setStyles) return; this.kline.setStyles({ candle:{ type:'candle_solid', upColor:'#22c55e', downColor:'#ef4444', upBorderColor:'#22c55e', downBorderColor:'#ef4444', upWickColor:'#22c55e', downWickColor:'#ef4444' }, grid:{ horizontal:{ color:'#1f2937' }, vertical:{ color:'#1f2937' } }, crosshair:{ horizontal:{ color:'#64748b' }, vertical:{ color:'#64748b' } }, background:{ color:'#0b0f1a' }, tooltip:{ text:{ color:'#e5e7eb' }, background:'#111827' }, animation:{ enabled:true, duration:300 }, technicalIndicator:{ VOL:{ upColor:'#22c55e', downColor:'#ef4444' } } }); }catch(_){ }}
  _applyTimeTheme(){ try{ if(!this.time||!this.time.setStyles) return; this.time.setStyles({ area:{ line:{ color:'#2563eb', width:2 }, gradient:[{ offset:0, color:'#2563eb33' },{ offset:1, color:'#2563eb00' }] }, grid:{ horizontal:{ color:'#1f2937' }, vertical:{ color:'#1f2937' } }, background:{ color:'#0b0f1a' } }); }catch(_){ }}
  initDepth(domId){ if (!this.ensureLib()) return null; try { this.depth = klinecharts.init(domId); return this.depth; } catch(_) { return null; } }
  async load(symbol, interval){
    this.current = { symbol, interval };
    if (this.wsOnly) {
      this.data = [];
      try { if (this.kline) { this.kline.applyNewData(this.data); this._applyTheme(); } } catch(_){ }
      try { if (this.time) this.time.applyNewData([]); } catch(_){ }
      this._applyIndicators();
      return;
    }
    let rows = [];
    try {
      const resp = this.api ? await this.api.getHistoricalData(symbol, interval, 500) : null;
      rows = (resp && (resp.data||resp.candles||resp.klines)) || [];
    } catch(_){ rows = []; }
    const klRaw = rows.map(r=>({ timestamp: this._ts((r.timestamp||r.time||r.t)), open: Number(r.open||r.o||r[1]||0), high: Number(r.high||r.h||r[2]||0), low: Number(r.low||r.l||r[3]||0), close: Number(r.close||r.c||r[4]||0), volume: Number(r.volume||r.v||r[5]||0) }));
    const kl = this._sanitizeData(klRaw);
    this.data = kl.length? kl : this._sanitizeData(this._mock(symbol));
    try { if (this.kline) { this.kline.applyNewData(this.data); this._applyTheme(); } } catch(_){ }
    try {
      const sec = this._secondaryInterval(interval);
      const r2 = this.api ? await this.api.getHistoricalData(symbol, sec, 500) : null;
      const rows2 = (r2 && (r2.data||r2.candles||r2.klines)) || [];
      const d2Raw = rows2.map(r=>({ timestamp: this._ts((r.timestamp||r.time||r.t)), value: Number(r.close||r.c||r[4]||0) }));
      const d2 = this._sanitizeSeries(d2Raw);
      if (this.time) this.time.applyNewData(d2.length? d2 : this._sanitizeSeries(this.data.map(d=>({ timestamp:d.timestamp, value:d.close }))));
    } catch(_){ if (this.time) this.time.applyNewData(this.data.map(d=>({ timestamp:d.timestamp, value:d.close })) ); }
    try { if (this.depth) this.depth.applyNewData(this._mockDepth()); } catch(_){ }
    this._applyIndicators();
  }
  _ts(x){ try{ let n=Number(x); if(!n||isNaN(n)) return Date.now(); if(n<1e12) n = n*1000; return n; }catch(_){ return Date.now(); } }
  _sanitizeData(arr){ try{ const out = (arr||[]).filter(d=> Number.isFinite(d.timestamp) && d.timestamp>0 ); out.sort((a,b)=> a.timestamp - b.timestamp); return out; }catch(_){ return []; } }
  _sanitizeSeries(arr){ try{ const out = (arr||[]).filter(d=> Number.isFinite(d.timestamp) && d.timestamp>0 ); out.sort((a,b)=> a.timestamp - b.timestamp); return out; }catch(_){ return []; } }
  _secondaryInterval(iv){ if (iv==='1h') return '15m'; if (iv==='4h') return '1h'; if (iv==='1d') return '4h'; if (iv==='15m') return '5m'; if (iv==='5m') return '1m'; return '15m'; }
  setType(t){
    this.type = String(t||'candlestick');
    try {
      const kc = document.getElementById('kline-container');
      const tc = document.getElementById('time-container');
      if (this.type === 'line' || this.type === 'area') {
        if (kc) kc.style.display = 'none';
        if (tc) tc.style.display = 'block';
        const d = this._sanitizeSeries(this.data.map(x=>({ timestamp:x.timestamp, value:x.close })));
        this.time && this.time.applyNewData(d);
        if (this.time && this.time.setStyles && this.type === 'area') {
          this.time.setStyles({ area: { line: { color: '#2563eb' }, gradient: [{ offset:0, color:'#2563eb22' }, { offset:1, color:'#2563eb00' }] } });
        }
      } else {
        if (kc) kc.style.display = 'block';
        if (tc) tc.style.display = 'block';
        this.kline && this.kline.applyNewData(this.data);
        if (this.kline && this.kline.setStyles) {
          if (this.type === 'ohlc') this.kline.setStyles({ candle: { type: 'ohlc' } });
          else this.kline.setStyles({ candle: { type: 'candle_solid' } });
        }
      }
    } catch(_){}
  }
  toggleIndicator(name, on){ if(on) this.indicators.add(name); else this.indicators.delete(name); this._applyIndicators(); }
  setIndicatorParams(name, params){ try{ const nm=String(name||'').toUpperCase(); if(nm==='MA'){ this._maParams = params; } else if(nm==='RSI'){ this._rsiParams = params; } else if(nm==='BOLL'){ this._bollParams = params; } else if(nm==='EMA'){ this._emaParams = params; } else if(nm==='WMA'){ this._wmaParams = params; } else if(nm==='VWAP'){ this._vwapParams = params; } else if(nm==='SAR'){ this._sarParams = params; } this._applyIndicators(true); }catch(_){} }
  removeIndicator(name){ try{ const nm=String(name||'').toUpperCase(); this.indicators.delete(nm); if(nm==='MA') this._maParams=null; if(nm==='RSI') this._rsiParams=null; if(nm==='BOLL') this._bollParams=null; if(nm==='EMA') this._emaParams=null; if(nm==='WMA') this._wmaParams=null; if(nm==='VWAP') this._vwapParams=null; if(nm==='SAR') this._sarParams=null; this._applyIndicators(true); }catch(_){} }
  addIndicator(name, params){ try{ const nm=String(name||'').toUpperCase(); this.indicators.add(nm); if(nm==='MA') this._maParams = params; if(nm==='RSI') this._rsiParams = params; if(nm==='BOLL') this._bollParams = params; if(nm==='EMA') this._emaParams = params; if(nm==='WMA') this._wmaParams = params; if(nm==='VWAP') this._vwapParams = params; if(nm==='SAR') this._sarParams = params; this._applyIndicators(true); }catch(_){} }
  _applyIndicators(){ try{ if(!this.kline) return; const inds=Array.from(this.indicators); if(!inds.length){ this.kline.createTechnicalIndicator('MA', false); this.kline.createTechnicalIndicator('MACD', true); this.kline.createTechnicalIndicator('VOL', true); return; } inds.forEach(n=>{ try{ const overlay = (n!=='MACD'); this.kline.createTechnicalIndicator(n, !overlay? true : false); }catch(_){} }); }catch(_){ } }
  _applyIndicators(force){ try{ if(!this.kline) return; const inds=Array.from(this.indicators); if(!inds.length){ this.kline.createTechnicalIndicator('MA', false); this.kline.createTechnicalIndicator('MACD', true); this.kline.createTechnicalIndicator('VOL', true); return; } if(force){ this.kline.applyNewData(this.data); }
    inds.forEach(nn=>{ try{ const n=String(nn||'').toUpperCase(); if(n==='MA' && this._maParams){ const calc=Array.isArray(this._maParams.periods)? this._maParams.periods : [this._maParams.short||10, this._maParams.mid||20, this._maParams.long||30]; this.kline.createTechnicalIndicator({ name:'MA', calcParams: calc }, false); }
      else if(n==='EMA' && this._emaParams){ const p=Math.max(2, parseInt(this._emaParams.period||20,10)); this.kline.createTechnicalIndicator({ name:'EMA', calcParams:[p] }, false); }
      else if(n==='WMA' && this._wmaParams){ const p=Math.max(2, parseInt(this._wmaParams.period||20,10)); this.kline.createTechnicalIndicator({ name:'WMA', calcParams:[p] }, false); }
      else if(n==='VWAP' && this._vwapParams){ const p=Math.max(2, parseInt(this._vwapParams.period||20,10)); this.kline.createTechnicalIndicator({ name:'VWAP', calcParams:[p] }, false); }
      else if(n==='RSI' && this._rsiParams){ const p=Math.max(5, parseInt(this._rsiParams.period||14,10)); this.kline.createTechnicalIndicator({ name:'RSI', calcParams:[p] }, true); }
      else if(n==='BOLL' && this._bollParams){ const p=parseInt(this._bollParams.period|| (Array.isArray(this._bollParams.periods)? this._bollParams.periods[0] : 20), 10); this.kline.createTechnicalIndicator({ name:'BOLL', calcParams:[p] }, false); const c=this._bollParams.colors||{}; try{ this.kline.setStyles({ technicalIndicator:{ BOLL:{ mid:c.mid, upper:c.up, lower:c.down } } }) }catch(_){ } }
      else if(n==='SAR' && this._sarParams){ const step=parseFloat(this._sarParams.step||0.02), max=parseFloat(this._sarParams.max||0.2); this.kline.createTechnicalIndicator({ name:'SAR', calcParams:[step,max] }, false); }
      else { const overlay=(n!=='MACD'); this.kline.createTechnicalIndicator(n, !overlay? true : false); }
    }catch(_){ } });
  }catch(_){ } }
  subscribeVisibleSync(){ try{ const kc=document.getElementById('kline-container'); const tc=document.getElementById('time-container'); if(!kc||!tc) return; kc.addEventListener('wheel', ()=>{ try{ const r=this.kline && this.kline.getVisibleRange && this.kline.getVisibleRange(); if(r && this.time && this.time.setVisibleRange) this.time.setVisibleRange(r); }catch(_){} }); tc.addEventListener('wheel', ()=>{ try{ const r=this.time && this.time.getVisibleRange && this.time.getVisibleRange(); if(r && this.kline && this.kline.setVisibleRange) this.kline.setVisibleRange(r); }catch(_){} }); }catch(_){} }
  setDrawTool(t){ this.drawTool = String(t||'none'); try{ this.drawing && this.drawing.setActiveTool(this.drawTool); }catch(_){} }
  clearDrawings(){ try{ this.drawing && this.drawing.clearAllDrawings(); }catch(_){} }
  clearData(){ 
    try{ 
      this.data = []; 
      if(this.kline) this.kline.clearData();
      if(this.time) this.time.clearData();
      if(this.depth) this.depth.clearData();
    }catch(_){} 
  }
  resize(){
    try{
      if(this.kline && this.kline.resize) this.kline.resize();
      const kc=document.getElementById('kline-container');
      if(this.drawing && this.drawing.canvas && kc){
        this.drawing.canvas.width = kc.clientWidth;
        this.drawing.canvas.height = kc.clientHeight;
      }
    }catch(_){ }
  }
  updateData(newData){
    try{
      const arr = Array.isArray(newData) ? newData : [newData];
      const kl = this._sanitizeData(arr.map(d=>({ timestamp: this._ts(d.timestamp||d.time||d.t), open: Number(d.open||d.o||0), high: Number(d.high||d.h||0), low: Number(d.low||d.l||0), close: Number(d.close||d.c||0), volume: Number(d.volume||d.v||0) })));
      if(!kl.length) return;
      this.data = kl;
      if(this.kline && this.kline.applyNewData) this.kline.applyNewData(this.data);
      if(this.time && this.time.applyNewData) this.time.applyNewData(this.data.map(d=>({ timestamp:d.timestamp, value:d.close })));
    }catch(_){}
  }
  applyUpdateData(bar){
    try{
      const b = { timestamp: this._ts(bar.timestamp||bar.t), open:Number(bar.open||bar.o||0), high:Number(bar.high||bar.h||0), low:Number(bar.low||bar.l||0), close:Number(bar.close||bar.c||0), volume:Number(bar.volume||bar.v||0) };
      const last = this.data && this.data[this.data.length-1];
      if(!last || b.timestamp>last.timestamp){ this.data = [...(this.data||[]), b].slice(-500); }
      else { this.data[this.data.length-1] = b }
      if(this.kline){ if(this.kline.applyUpdate) this.kline.applyUpdate(b); else if(this.kline.applyNewData) this.kline.applyNewData(this.data) }
      if(this.time){ const v = { timestamp:b.timestamp, value:b.close }; if(this.time.applyUpdate) this.time.applyUpdate(v); else if(this.time.applyNewData) this.time.applyNewData(this.data.map(d=>({ timestamp:d.timestamp, value:d.close })))}
    }catch(_){ }
  }
  resetView(){ try{ if(this.kline && this.kline.applyNewData) this.kline.applyNewData(this.data); }catch(_){ } }
  attachHoverPrice(containerId){
    try{
      const el = document.getElementById(containerId);
      if(!el) return;
      el.addEventListener('dblclick', ()=>{ this.resetView() });
      el.addEventListener('mousemove', ()=>{
        try{ const last = this.data && this.data[this.data.length-1]; const price = last? last.close : 0; window.dispatchEvent(new CustomEvent('chart:hoverPrice', { detail:{ price } })) }catch(_){ }
      })
    }catch(_){ }
  }
  setIndicatorStyles(name, colors){
    try{
      const nm = String(name||'').toUpperCase();
      if(this.kline && this.kline.setStyles){
        if(nm==='BOLL'){
          const mid = colors && (colors.mid||colors.center||colors.m);
          const up = colors && (colors.up||colors.upper||colors.u);
          const down = colors && (colors.down||colors.lower||colors.d);
          this.kline.setStyles({ technicalIndicator: { BOLL: { mid, upper: up, lower: down } } });
        }
      }
    }catch(_){ }
  }
  indicatorStats(){ const closes=this.data.map(d=>d.close), highs=this.data.map(d=>d.high), lows=this.data.map(d=>d.low), vols=this.data.map(d=>d.volume); return { rsi: this._rsi(closes,14).slice(-1)[0]||0, atr: this._atr(highs,lows,closes,14).slice(-1)[0]||0, trend: this._trendPct(closes,10), obv: this._obv(closes,vols).slice(-1)[0]||0 }; }
  indicatorStats(){ const closes=this.data.map(d=>d.close), highs=this.data.map(d=>d.high), lows=this.data.map(d=>d.low), vols=this.data.map(d=>d.volume); return { rsi: this._rsi(closes,14).slice(-1)[0]||0, atr: this._atr(highs,lows,closes,14).slice(-1)[0]||0, trend: this._trendPct(closes,10), obv: this._obv(closes,vols).slice(-1)[0]||0 }; }
  _mock(symbol){
    const base = symbol.includes('BTC')?45000: symbol.includes('ETH')?3000:100;
    const arr = []; let p = base;
    for (let i=0;i<200;i++){ const o=p; const h=o*(1+Math.random()*0.01); const l=o*(1-Math.random()*0.01); const c=l + Math.random()*(h-l); const v=Math.random()*10; arr.push({ timestamp: Date.now()- (200-i)*60000, open:o, high:h, low:l, close:c, volume:v }); p=c; }
    return arr;
  }
  _mockDepth(){
    const bids = []; const asks = []; let p = (this.data[this.data.length-1]||{}).close||100;
    for (let i=0;i<20;i++){ bids.push({ price: p*(1 - i*0.001), volume: Math.random()*5 }); asks.push({ price: p*(1 + i*0.001), volume: Math.random()*5 }); }
    return { bids, asks };
  }
  _onTick(t){
    const cur = String(this.current.symbol||'').replace('/','').toUpperCase();
    const sym = String((t && t.symbol) || this.current.symbol || '').replace('/','').toUpperCase();
    if (!cur || sym !== cur) return;
    const price = Number(t.price||t.last||t.close||0);
    if (!price || !this.data.length) return;
    const last = this.data[this.data.length-1];
    last.close = price;
    last.high = Math.max(last.high, price);
    last.low = Math.min(last.low, price);
    if (this.kline && this.kline.updateData) this.kline.updateData(last);
    else if (this.kline && this.kline.applyUpdate) this.kline.applyUpdate(last);
    if (this.time && this.time.updateData) this.time.updateData({ timestamp:last.timestamp, value:last.close });
    else if (this.time && this.time.applyUpdate) this.time.applyUpdate({ timestamp:last.timestamp, value:last.close });
  }
  attachTradeInteraction(domId){
    const el = document.getElementById(domId);
    if (!el) return;
    el.addEventListener('contextmenu', (ev)=>{
      ev.preventDefault();
      const y = ev.offsetY;
      const h = el.clientHeight;
      const last = this.data[this.data.length-1]||{};
      const price = last.close * (1 + (h/2 - y)/h * 0.02);
      const side = (y < h/2) ? 'sell' : 'buy';
      const order = { type:'market', symbol:this.current.symbol, side, qty: 0.01 };
      try { (window.apiService||new APIService()).placeOrder(order); } catch(_){}
    });
  }
  analyze(){ const closes=this.data.map(d=>d.close); const n=closes.length; if(n<50) return { ok:false }; const maFast=this._sma(closes,10), maSlow=this._sma(closes,30); const last=n-1; const crossUp=maFast[last]>maSlow[last] && maFast[last-1]<=maSlow[last-1]; const crossDown=maFast[last]<maSlow[last] && maFast[last-1]>=maSlow[last-1]; const rsi=this._rsi(closes,14); const rsiLast=rsi[rsi.length-1]||50; const sr=this._supportResistance(closes); const trend=((maFast[last]-maFast[last-10])/maFast[last-10])*100; const signal = crossUp? 'BUY' : crossDown? 'SELL' : (rsiLast<30? 'BUY' : rsiLast>70? 'SELL' : 'NEUTRAL'); return { ok:true, signal, rsi:rsiLast, trend, support:sr.support, resistance:sr.resistance }; }
  _sma(arr, period){ const out=[]; for(let i=0;i<arr.length;i++){ const s=Math.max(0,i-period+1); const sub=arr.slice(s,i+1); const avg=sub.reduce((a,b)=>a+b,0)/sub.length; out.push(avg); } return out; }
  _rsi(arr, period){ const out=[]; let gain=0, loss=0; for(let i=1;i<=period;i++){ const d=arr[i]-arr[i-1]; if(d>=0) gain+=d; else loss-=d; } let rs=gain/(loss||1); out[period]=100-(100/(1+rs)); for(let i=period+1;i<arr.length;i++){ const d=arr[i]-arr[i-1]; const g=d>0?d:0, l=d<0? -d:0; gain = (gain*(period-1)+g)/period; loss = (loss*(period-1)+l)/period; rs=gain/(loss||1); out[i]=100-(100/(1+rs)); } return out; }
  _supportResistance(arr){ const len=arr.length; const slice=arr.slice(len-50); const support=Math.min.apply(null,slice); const resistance=Math.max.apply(null,slice); return { support, resistance }; }
  _atr(highs,lows,closes,period){ const tr=[]; for(let i=1;i<closes.length;i++){ const h=highs[i], l=lows[i], pc=closes[i-1]; tr.push(Math.max(h-l, Math.abs(h-pc), Math.abs(l-pc))); } const out=[]; let sum=0; for(let i=0;i<tr.length;i++){ sum += tr[i]; if(i<period) out.push(sum/(i+1)); else { sum = (out[out.length-1]*(period-1)+tr[i])/period; out.push(sum); } } return out; }
  _trendPct(closes, n){ if(closes.length<n+1) return 0; const last=closes.length-1; return ((closes[last]-closes[last-n])/closes[last-n])*100; }
  _obv(closes, vols){ const out=[]; let obv=0; for(let i=1;i<closes.length;i++){ const dir = closes[i]>closes[i-1]? 1 : closes[i]<closes[i-1]? -1 : 0; obv += dir*(vols[i]||0); out.push(obv); } return out; }
  _atr(highs,lows,closes,period){ const tr=[]; for(let i=1;i<closes.length;i++){ const h=highs[i], l=lows[i], pc=closes[i-1]; tr.push(Math.max(h-l, Math.abs(h-pc), Math.abs(l-pc))); } const out=[]; let sum=0; for(let i=0;i<tr.length;i++){ sum += tr[i]; if(i<period) out.push(sum/(i+1)); else { sum = (out[out.length-1]*(period-1)+tr[i])/period; out.push(sum); } } return out; }
  _trendPct(closes, n){ if(closes.length<n+1) return 0; const last=closes.length-1; return ((closes[last]-closes[last-n])/closes[last-n])*100; }
  _obv(closes, vols){ const out=[]; let obv=0; for(let i=1;i<closes.length;i++){ const dir = closes[i]>closes[i-1]? 1 : closes[i]<closes[i-1]? -1 : 0; obv += dir*(vols[i]||0); out.push(obv); } return out; }
}

window.ChartManager = ChartManager
class ProfessionalDrawingManager{
  constructor(chart, mgr, domId){ this.chart=chart; this.mgr=mgr; this.domId=domId; this.items={}; this.activeTool='none'; this.canvas=null; this.ctx=null; this.drawing=false; this.start=null; }
  init(){ try{ const wrap=document.getElementById(this.domId); if(!wrap) return; wrap.style.position='relative'; if(!this.canvas){ this.canvas=document.createElement('canvas'); this.canvas.style.position='absolute'; this.canvas.style.left='0'; this.canvas.style.top='0'; this.canvas.style.width='100%'; this.canvas.style.height='100%'; this.canvas.style.pointerEvents='none'; wrap.appendChild(this.canvas); const resize=()=>{ this.canvas.width=wrap.clientWidth; this.canvas.height=wrap.clientHeight; }; resize(); window.addEventListener('resize', resize); this.ctx=this.canvas.getContext('2d'); this.canvas.addEventListener('mousedown',(e)=>this.onDown(e)); this.canvas.addEventListener('mousemove',(e)=>this.onMove(e)); this.canvas.addEventListener('mouseup',(e)=>this.onUp(e)); } this.loadDrawings(this.mgr.current.symbol); }catch(_){ } }
  startDrawing(tool){ this.setActiveTool(tool||'trend'); }
  setActiveTool(t){ this.activeTool=t||'none'; if(this.canvas) this.canvas.style.pointerEvents = this.activeTool!=='none' ? 'auto':'none'; }
  style(){ const c=document.getElementById('draw-color'); const w=document.getElementById('draw-width'); const s=document.getElementById('draw-style'); return { color:(c&&c.value)||'#f59e0b', width:parseInt((w&&w.value)||'2',10), style:(s&&s.value)||'solid' }; }
  key(symbol){ return 'draw_'+String(symbol||'default'); }
  loadDrawings(symbol){ try{ this.items=JSON.parse(localStorage.getItem(this.key(symbol))||'{}')||{}; }catch(_){ this.items={}; } this.render(); }
  saveDrawings(symbol){ try{ localStorage.setItem(this.key(symbol), JSON.stringify(this.items||{})); }catch(_){ } }
  clearAllDrawings(){ this.items={}; this.saveDrawings(this.mgr.current && this.mgr.current.symbol); this.render(); }
  clearLastDrawing(){ try{ const keys=Object.keys(this.items||{}); const last=keys[keys.length-1]; if(last){ delete this.items[last]; this.saveDrawings(this.mgr.current && this.mgr.current.symbol); this.render(); } }catch(_){} }
  onDown(e){ if(!this.canvas||this.activeTool==='none') return; this.drawing=true; this.start={ x:e.offsetX/this.canvas.width, y:e.offsetY/this.canvas.height }; }
  onMove(e){ if(!this.drawing||!this.ctx||!this.canvas) return; this.render(); const st=this.style(); if(st.style==='dashed') this.ctx.setLineDash([6,3]); else this.ctx.setLineDash([]); this.ctx.strokeStyle=st.color; this.ctx.lineWidth=st.width; this.ctx.beginPath(); this.ctx.moveTo(this.start.x*this.canvas.width, this.start.y*this.canvas.height); this.ctx.lineTo(e.offsetX, e.offsetY); this.ctx.stroke(); }
  onUp(e){ if(!this.drawing||!this.canvas) return; this.drawing=false; const end={ x:e.offsetX/this.canvas.width, y:e.offsetY/this.canvas.height }; const id='it_'+Date.now(); const st=this.style(); if(this.activeTool==='trend'){ this.items[id]={ type:'trend', x1:this.start.x, y1:this.start.y, x2:end.x, y2:end.y, style:st }; } else if(this.activeTool==='horizontal'){ this.items[id]={ type:'horizontal', y:end.y, style:st }; } else if(this.activeTool==='rect'){ this.items[id]={ type:'rect', x1:this.start.x, y1:this.start.y, x2:end.x, y2:end.y, style:st }; } else if(this.activeTool==='fibo'){ this.items[id]={ type:'fibo', y1:this.start.y, y2:end.y, style:st }; } this.saveDrawings(this.mgr.current && this.mgr.current.symbol); this.render(); }
  render(){ if(!this.ctx||!this.canvas) return; this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height); Object.values(this.items||{}).forEach(it=>{ const st=it.style||{ color:'#f59e0b', width:2, style:'solid' }; this.ctx.strokeStyle=st.color; this.ctx.lineWidth=st.width; if(st.style==='dashed') this.ctx.setLineDash([6,3]); else this.ctx.setLineDash([]); if(it.type==='trend'){ this.ctx.beginPath(); this.ctx.moveTo(it.x1*this.canvas.width, it.y1*this.canvas.height); this.ctx.lineTo(it.x2*this.canvas.width, it.y2*this.canvas.height); this.ctx.stroke(); } else if(it.type==='horizontal'){ const y=it.y*this.canvas.height; this.ctx.beginPath(); this.ctx.moveTo(0,y); this.ctx.lineTo(this.canvas.width,y); this.ctx.stroke(); } else if(it.type==='rect'){ const x=Math.min(it.x1,it.x2)*this.canvas.width; const y=Math.min(it.y1,it.y2)*this.canvas.height; const w=Math.abs(it.x2-it.x1)*this.canvas.width; const h=Math.abs(it.y2-it.y1)*this.canvas.height; this.ctx.strokeRect(x,y,w,h); } else if(it.type==='fibo'){ const y1=it.y1*this.canvas.height, y2=it.y2*this.canvas.height; const levels=[0,0.236,0.382,0.5,0.618,0.786,1]; levels.forEach(l=>{ const y=y2 + (y1-y2)*l; this.ctx.beginPath(); this.ctx.moveTo(0,y); this.ctx.lineTo(this.canvas.width,y); this.ctx.stroke(); }); } }); }
}
