;(function(){
  try {
    if (document.querySelector('.global-nav')) return
    var style = document.createElement('style')
    style.textContent =
      '.global-nav{position:sticky;top:0;z-index:9999;background:#0f172a;color:#e5e7eb;border-bottom:1px solid #1f2937}'+
      '.global-nav .wrap{max-width:1200px;margin:0 auto;padding:10px 12px;display:flex;align-items:center;justify-content:space-between}'+
      '.global-nav .links{display:flex;gap:12px;align-items:center;flex-wrap:wrap}'+
      '.global-nav a{color:#e5e7eb;text-decoration:none;padding:6px 10px;border-radius:6px;border:1px solid transparent;font-size:13px}'+
      '.global-nav a:hover{background:#111827;border-color:#1f2937}'+
      '.global-nav a.active{background:#2563eb;border-color:#2563eb}'+
      '.global-nav .right{display:flex;gap:8px;align-items:center}'+
      '.global-nav .brand{font-weight:700;font-size:14px;color:#93c5fd}'+
      '.global-nav .btn-back{background:#1f2937;color:#e5e7eb;border:1px solid #374151;padding:6px 10px;border-radius:6px;cursor:pointer;font-size:13px}'+
      '.global-nav .btn-back:hover{background:#2563eb;border-color:#2563eb}'+
      '.industry-nav{position:sticky;top:42px;z-index:9998;background:#111827;color:#e5e7eb;border-bottom:1px solid #1f2937}'+
      '.industry-nav .wrap{max-width:1200px;margin:0 auto;padding:8px 12px;display:flex;gap:8px;flex-wrap:wrap}'+
      '.industry-nav a{color:#cbd5e1;text-decoration:none;padding:4px 8px;border-radius:6px;border:1px solid transparent;font-size:12px}'+
      '.industry-nav a:hover{background:#0f172a;border-color:#1f2937}'+
      '.industry-nav a.active{background:#334155;border-color:#334155}';
    document.head.appendChild(style)
    var hdr = document.createElement('header')
    hdr.className = 'global-nav'
    var links = [
      { t:'首页', h:'/' },
      { t:'自建策略', h:'/create.html' },
      { t:'可视化构建', h:'/strategy-creation.html' },
      { t:'我的策略', h:'/strategies.html' },
      { t:'交易信号', h:'/signals.html' },
      { t:'行情', h:'/market.html' },
      { t:'资产', h:'/assets.html' },
      { t:'管理后台', h:'/admin' }
    ]
    var cur = location.pathname || '/'
    var nav = '<div class="wrap"><div class="links">'+
      '<a href="/" class="brand">Coin AI</a>'+
      links.map(function(x){ var a = x.h; var act = (a === '/' ? cur==='/' : cur.toLowerCase().indexOf(a.toLowerCase())===0) ? ' active' : ''; return '<a href="'+a+'" class="link'+act+'">'+x.t+'</a>' }).join('')+
      '</div><div class="right"><button class="btn-back" id="global-nav-back">返回</button></div></div>'
    hdr.innerHTML = nav
    document.body.insertBefore(hdr, document.body.firstChild)
    try{ var backBtn = hdr.querySelector('#global-nav-back'); if(backBtn){ backBtn.addEventListener('click', function(){ try{ if (history.length>1) history.back(); else location.href='/'; }catch(_){ location.href='/' } }); } }catch(_){}
    var mkMap = [
      {t:'DeFi',q:'defi'},
      {t:'Layer2',q:'layer2'},
      {t:'AI',q:'ai'},
      {t:'GameFi',q:'gamefi'},
      {t:'Meme',q:'meme'},
      {t:'L1',q:'l1'},
      {t:'L2',q:'l2'},
      {t:'Stablecoin',q:'stable'},
      {t:'DEX',q:'dex'},
      {t:'CEX',q:'cex'}
    ]
    var stCats = [
      {t:'趋势',q:'趋势'},
      {t:'均值回归',q:'均值回归'},
      {t:'突破',q:'突破'},
      {t:'动量',q:'动量'},
      {t:'风控',q:'风控'},
      {t:'AI',q:'ai'},
      {t:'网格',q:'网格'},
      {t:'套利',q:'套利'}
    ]
    var showMk = (cur.toLowerCase().indexOf('/market')===0)
    var showSt = (cur.toLowerCase().indexOf('/strategies')===0)
    if (showMk || showSt) {
      var sec = document.createElement('div')
      sec.className = 'industry-nav'
      if (showMk) {
        sec.innerHTML = '<div class="wrap">'+mkMap.map(function(x){ var u = '/market.html?sector='+encodeURIComponent(x.q); var act = (location.search.toLowerCase().indexOf('sector='+x.q.toLowerCase())>=0) ? ' active' : ''; return '<a href="'+u+'" class="link'+act+'">'+x.t+'</a>' }).join('')+'</div>'
      } else {
        sec.innerHTML = '<div class="wrap">'+stCats.map(function(x){ var u = '/strategies.html?category='+encodeURIComponent(x.q); var s = (new URLSearchParams(location.search)).get('category')||''; var act = (s && s.toLowerCase()===x.q.toLowerCase()) ? ' active' : ''; return '<a href="'+u+'" class="link'+act+'">'+x.t+'</a>' }).join('')+'</div>'
      }
      document.body.insertBefore(sec, hdr.nextSibling)
    }
  } catch (_) {}
})();
