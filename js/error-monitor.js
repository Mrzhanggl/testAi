class ErrorMonitor {
  static getInstance() {
    if (!window.__qm_error_monitor) window.__qm_error_monitor = new ErrorMonitor();
    return window.__qm_error_monitor;
  }
  constructor() {
    this.errors = [];
    this.api = [];
    this.metrics = [];
    this.bc = null;
    try { this.bc = new BroadcastChannel('qm-monitor'); } catch(_) {}
    if (this.bc) { this.bc.onmessage = (e) => { this._applyMessage(e.data); }; }
    this._hookGlobal();
    this._initPerf();
  }
  _hookGlobal() {
    const self = this;
    const origOnError = window.onerror;
    window.onerror = function(msg, src, line, col, err) {
      self.recordError({ type:'js', message:String(msg||''), src:String(src||''), line:line||0, col:col||0, stack:(err&&err.stack)||'' });
      if (typeof origOnError === 'function') try { origOnError.apply(this, arguments); } catch(_) {}
      return true;
    };
    const origRej = window.onunhandledrejection;
    window.onunhandledrejection = function(ev) {
      const r = ev && ev.reason;
      self.recordError({ type:'promise', message:String((r&&r.message)||r||''), stack:(r&&r.stack)||'' });
      if (typeof origRej === 'function') try { origRej.apply(this, arguments); } catch(_) {}
      ev && ev.preventDefault && ev.preventDefault();
      return true;
    };
  }
  _initPerf() {
    try {
      const nav = performance.getEntriesByType('navigation')[0];
      if (nav) {
        this.recordMetric({ name:'page_load', duration:nav.duration, data:{ domInteractive:nav.domInteractive, domContentLoaded:nav.domContentLoadedEventEnd-nav.domContentLoadedEventStart, loadEvent:nav.loadEventEnd-nav.loadEventStart } });
      } else {
        const t = performance.timing;
        if (t && t.loadEventEnd && t.navigationStart) this.recordMetric({ name:'page_load', duration:t.loadEventEnd - t.navigationStart, data:{ domInteractive:t.domInteractive - t.navigationStart, domContentLoaded:t.domContentLoadedEventEnd - t.domContentLoadedEventStart, loadEvent:t.loadEventEnd - t.loadEventStart } });
      }
    } catch(_) {}
  }
  _broadcast(msg) {
    if (this.bc) { try { this.bc.postMessage(msg); } catch(_) {} }
  }
  _applyMessage(msg) {
    if (!msg || typeof msg!=='object') return;
    if (msg.type === 'error') this._pushBounded(this.errors, msg.payload, 200);
    else if (msg.type === 'api') this._pushBounded(this.api, msg.payload, 500);
    else if (msg.type === 'metric') this._pushBounded(this.metrics, msg.payload, 500);
    this._dispatch();
  }
  _pushBounded(arr, item, max) {
    arr.unshift(item);
    if (arr.length > max) arr.length = max;
  }
  recordError(err) {
    const payload = Object.assign({ ts:Date.now() }, err||{});
    this._pushBounded(this.errors, payload, 200);
    this._broadcast({ type:'error', payload });
    this._dispatch();
  }
  recordApi(info) {
    const payload = Object.assign({ ts:Date.now() }, info||{});
    this._pushBounded(this.api, payload, 500);
    this._broadcast({ type:'api', payload });
    this._dispatch();
  }
  recordMetric(m) {
    const payload = Object.assign({ ts:Date.now() }, m||{});
    this._pushBounded(this.metrics, payload, 500);
    this._broadcast({ type:'metric', payload });
    this._dispatch();
  }
  snapshot() {
    const apiCount = this.api.length;
    let apiAvg = 0;
    if (apiCount) apiAvg = this.api.reduce((s,a)=>s+(a.duration||0),0)/apiCount;
    return {
      errors: this.errors.slice(0,50),
      apiRecent: this.api.slice(0,50),
      metrics: this.metrics.slice(0,50),
      summary: { errors:this.errors.length, apiCalls:this.api.length, apiAvg:apiAvg }
    };
  }
  _dispatch() {
    try { window.dispatchEvent(new CustomEvent('monitor:update', { detail: this.snapshot() })); } catch(_) {}
  }
}

window.ErrorMonitor = ErrorMonitor