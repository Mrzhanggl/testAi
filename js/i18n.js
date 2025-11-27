class I18NManager {
  static getInstance(){ if(!window.__qm_i18n) window.__qm_i18n=new I18NManager(); return window.__qm_i18n; }
  constructor(){ this.lang=localStorage.getItem('lang')||'zh'; this.dict={}; this.loading=false; this.init(); }
  async init(){ await this.load(this.lang); this.apply(); this.bindToggle(); }
  async load(lang){ if(this.loading) return; this.loading=true; try{ const r=await fetch(`i18n/${lang}.json`,{ cache:'reload' }); if(r.ok){ this.dict=await r.json(); this.lang=lang; localStorage.setItem('lang',lang); } }catch(_){ } this.loading=false; }
  t(key){ return this.dict[key]||key; }
  apply(){ try{ document.querySelectorAll('[data-i18n]').forEach(el=>{ const k=el.getAttribute('data-i18n'); const v=this.t(k); if(el.tagName==='INPUT'&&el.placeholder){ el.placeholder=v; } else { el.textContent=v; } }); }catch(_){} }
  bindToggle(){ const btn=document.getElementById('global-lang-toggle'); if(btn){ btn.addEventListener('click', async ()=>{ const next=this.lang==='zh'?'en':'zh'; btn.disabled=true; await this.load(next); this.apply(); btn.disabled=false; }); } }
}

window.I18NManager=I18NManager