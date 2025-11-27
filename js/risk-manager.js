class RiskManager {
  static getInstance(){ if(!window.__qm_risk_mgr) window.__qm_risk_mgr=new RiskManager(); return window.__qm_risk_mgr; }
  constructor(){ this.cfg={ maxPositionsPerSymbol:3, maxTotalPositions:20, maxUsagePct:0.5, maxSlippagePct:0.003, dailyLossLimit:0.05, fuse:true }; this._load(); }
  _load(){ try{ const c=JSON.parse(localStorage.getItem('risk_cfg')||'null'); if(c) this.cfg=Object.assign(this.cfg,c); }catch(_){} }
  save(){ try{ localStorage.setItem('risk_cfg', JSON.stringify(this.cfg)); }catch(_){} }
  setConfig(c){ this.cfg=Object.assign(this.cfg,c||{}); this.save(); }
  getConfig(){ return Object.assign({},this.cfg); }
  _currentPrice(symbol){ try{ const md=window.__market||{}; const d=md[symbol]||md.prices||{}; const p=d.last||d.price||d.close; if(typeof p==='number') return p; }catch(_){} try{ const cm=window.ChartManager&&ChartManager.getInstance(); const data=(cm&&cm.data)||[]; const last=data[data.length-1]; if(last&&typeof last.close==='number') return last.close; }catch(_){} return 0; }
  _positions(){ try{ const te=window.TradingEngine&&TradingEngine.getInstance(); const snap=te&&te.snapshot(); return (snap&&snap.positions)||[]; }catch(_){} return []; }
  _balances(){ try{ const ex=window.ExchangeManager&&ExchangeManager.getInstance(); const snap=ex&&ex.snapshot(); return (snap&&snap.balances)||{}; }catch(_){} return {}; }
  _dailyLoss(){ try{ const logs=JSON.parse(localStorage.getItem('audit_logs')||'[]'); const day=24*3600*1000; const now=Date.now(); const recent=logs.filter(x=>x.ts && now-x.ts<day && x.type==='pnl'); const sum=recent.reduce((a,b)=>a+(b.value||0),0); const equity=10000; return equity? (sum/equity) : 0; }catch(_){} return 0; }
  _slippageOk(order){ const cp=this._currentPrice(order.symbol)||0; if(!cp) return true; if(order.type==='limit' && order.price){ const diff=Math.abs(order.price-cp)/cp; return diff<=this.cfg.maxSlippagePct; } return true; }
  _usageOk(order){ const b=this._balances(); const exs=Object.keys(b); const usdt=exs.reduce((s,k)=>s+(b[k]&&b[k].USDT||0),0); const cp=this._currentPrice(order.symbol)||0; const need=(order.qty||0)*cp; if(!usdt||!need) return true; return (need/usdt) <= this.cfg.maxUsagePct; }
  _positionsOk(order){ const pos=this._positions(); const bySym=pos.filter(p=>p.symbol===order.symbol); if(bySym.length>=this.cfg.maxPositionsPerSymbol) return false; if(pos.length>=this.cfg.maxTotalPositions) return false; return true; }
  checkOrder(order){ if(this.cfg.fuse && this._dailyLoss()<=-Math.abs(this.cfg.dailyLossLimit)) return { ok:false, reason:'daily_loss_limit' }; if(!this._slippageOk(order)) return { ok:false, reason:'slippage_exceeded' }; if(!this._usageOk(order)) return { ok:false, reason:'usage_exceeded' }; if(!this._positionsOk(order)) return { ok:false, reason:'positions_limit' }; return { ok:true }; }
}

window.RiskManager=RiskManager