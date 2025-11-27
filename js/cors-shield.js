;(function(){
  try{
    var TARGET = 't3.ziniao.com';
    function toProxy(u){ try{ var url = new URL(u); return '/proxy/'+url.host+url.pathname+url.search }catch(_){ return '/proxy/t3' } }

    // Patch fetch
    var _fetch = window.fetch;
    window.fetch = function(input, init){
      try{
        var url = (typeof input === 'string') ? input : (input && input.url) || '';
        if (init && init.headers) {
          try{
            var hs = (init.headers instanceof Headers) ? init.headers : new Headers(init.headers);
            hs.delete('x-user-terminal-type'); hs.delete('x-requested-with'); init.headers = hs;
          }catch(_){ }
        }
        if(url.indexOf(TARGET) !== -1){ var prox = toProxy(url); return _fetch.call(this, prox, init) }
      }catch(_){}
      try{
        return _fetch.apply(this, arguments).catch(function(err){
          try{
            var name = String((err && err.name) || '');
            var msg = String((err && err.message) || '');
            if (name === 'AbortError' || msg.indexOf('abort') !== -1) { return null }
          }catch(_){ }
          throw err;
        })
      }catch(e){ return Promise.resolve(null) }
    };

    // Patch XHR
    var XO = XMLHttpRequest.prototype.open; var XS = XMLHttpRequest.prototype.send; var XH = XMLHttpRequest.prototype.setRequestHeader;
    XMLHttpRequest.prototype.open = function(method, url){ try{ var u = (typeof url==='string' && url.indexOf(TARGET)!==-1) ? toProxy(url) : url; return XO.call(this, method, u) }catch(_){ return XO.apply(this, arguments) } };
    XMLHttpRequest.prototype.setRequestHeader = function(k,v){ try{ var key=String(k||'').toLowerCase(); if(key==='x-user-terminal-type'||key==='x-requested-with') return; return XH.apply(this, arguments) }catch(_){ } };
    XMLHttpRequest.prototype.send = function(body){ try{ return XS.apply(this, arguments) }catch(_){ } };

    // Patch sendBeacon
    if (navigator && navigator.sendBeacon) {
      var sb = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = function(url, data){ try{ if(String(url||'').indexOf(TARGET)!==-1){ return true } }catch(_){ } return sb(url, data) };
    }
    try{ window.addEventListener('unhandledrejection', function(e){ try{ var r=e && e.reason; var n=String((r && r.name)||''); var m=String((r && r.message)||''); if(n==='AbortError'||m.indexOf('abort')!==-1){ try{ e.preventDefault() }catch(_){ } } }catch(_){ } }) }catch(_){ }
  }catch(_){ }
})();
