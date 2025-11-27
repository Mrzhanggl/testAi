class OptimizationManager {
  static getInstance(){ if(!window.__qm_opt_mgr) window.__qm_opt_mgr=new OptimizationManager(); return window.__qm_opt_mgr; }
  constructor(){ this.lazyMap={}; this.loader=null; this.kbBound=false; this.init(); }
  init(){ this.setupLoader(); this.observeLazy('#kline-container', ['js/chart-manager.js','js/trading-engine.js']); this.observeLazy('#kline-container-signals', ['js/chart-manager.js','js/trading-engine.js']); this.observeLazy('#time-container', ['js/chart-manager.js']); this.observeLazy('#depth-container', ['js/chart-manager.js']); this.observeLazy('#time-container-signals', ['js/chart-manager.js']); this.observeLazy('#depth-container-signals', ['js/chart-manager.js']); this.bindShortcuts(); this.prefetch(['i18n/zh.json','i18n/en.json']); }
  setupLoader(){ try{ const l=document.createElement('div'); l.id='global-loader'; l.style.position='fixed'; l.style.left='0'; l.style.top='0'; l.style.right='0'; l.style.bottom='0'; l.style.display='none'; l.style.alignItems='center'; l.style.justifyContent='center'; l.style.background='rgba(0,0,0,0.15)'; l.style.zIndex='9999'; l.innerHTML='<div style="padding:12px 18px; background:#111827; color:#fff; border-radius:10px; font-weight:600;">加载中...</div>'; document.body.appendChild(l); this.loader=l; }catch(_){}
  }
  showLoader(){ if(this.loader) this.loader.style.display='flex'; }
  hideLoader(){ if(this.loader) this.loader.style.display='none'; }
  observeLazy(selector, scripts){ const el=document.querySelector(selector); if(!el) return; const key=String(selector); if(this.lazyMap[key]) return; const io=new IntersectionObserver((entries)=>{ entries.forEach(e=>{ if(e.isIntersecting){ this.lazyMap[key]=true; this.loadScripts(scripts); io.disconnect(); } }); },{ rootMargin:'200px' }); io.observe(el); }
  loadScripts(list){ this.showLoader(); const tasks=list.map(src=>new Promise((res)=>{ const s=document.createElement('script'); s.src=src; s.onload=()=>res(true); s.onerror=()=>res(false); document.body.appendChild(s); })); Promise.all(tasks).then(()=>this.hideLoader()); }
  bindShortcuts(){ if(this.kbBound) return; this.kbBound=true; document.addEventListener('keydown',(e)=>{ const isMac=navigator.platform.toLowerCase().includes('mac'); const mod=isMac?e.metaKey:e.ctrlKey; if(mod&&e.key.toLowerCase()==='n'){ try{ if(location.pathname.endsWith('/strategies.html')){ const b=document.querySelector('[title="新建策略"]')||document.querySelector('.batch-operation-btn'); if(b) b.click(); } else { location.href='create.html'; } }catch(_){} } }); }
  prefetch(urls){ urls.forEach(u=>{ const l=document.createElement('link'); l.rel='prefetch'; l.href=u; document.head.appendChild(l); }); }
}

window.OptimizationManager=OptimizationManager