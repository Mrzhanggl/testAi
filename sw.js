const CACHE_NAME = 'qm-cache-v2';
const CORE = [
  '/',
  '/index.html',
  '/styles.css',
  '/no-sidebar.css',
  '/ui-optimization.css',
  '/responsive.css',
  '/js/optimization-manager.js',
  '/js/i18n.js'
  , '/icons/icon-192.svg', '/icons/icon-512.svg'
  ];

const NO_CACHE_PATHS = [
  '/market.html',
  '/trade.html',
  '/admin.html',
  '/admin',
  '/create.html',
  '/app.js',
  '/js/chart-manager.js',
  '/js/libs/klinecharts.min.js',
  '/js/ws-market.js',
  '/js/market-main.js',
  '/js/market-data.js'
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(CORE)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) return caches.delete(k);
        })
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);

  // Intercept extension calls to t3.ziniao.com and satisfy CORS/preflight with a stub
  if (url.host.includes('t3.ziniao.com')) {
    if (req.method === 'OPTIONS') {
      e.respondWith(new Response('', { status: 204, headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, x-user-terminal-type'
      }}));
      return;
    }
    e.respondWith(new Response(JSON.stringify({ success: true, black: false }), { status: 200, headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, x-user-terminal-type'
    }}));
    return;
  }

  if (url.pathname.startsWith('/proxy/')) {
    if (req.method === 'OPTIONS') {
      e.respondWith(new Response('', { status: 204, headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, x-user-terminal-type, x-requested-with, authorization'
      }}));
      return;
    }
    e.respondWith((async () => {
      try {
        const parts = url.pathname.split('/');
        const host = parts[2] || '';
        const path = '/' + parts.slice(3).join('/');
        const target = `https://${host}${path}${url.search || ''}`;
        const hdrs = new Headers(req.headers);
        hdrs.delete('x-user-terminal-type');
        hdrs.delete('x-requested-with');
        const init = {
          method: req.method,
          headers: hdrs,
          body: ['GET','HEAD'].includes(req.method) ? undefined : await req.clone().arrayBuffer(),
          mode: 'cors'
        };
        const resp = await fetch(target, init);
        const body = await resp.text();
        const outHeaders = new Headers(resp.headers);
        outHeaders.set('Access-Control-Allow-Origin', '*');
        outHeaders.set('Access-Control-Allow-Headers', 'Content-Type, x-user-terminal-type, x-requested-with, authorization');
        return new Response(body, { status: resp.status, statusText: resp.statusText, headers: outHeaders });
      } catch (err) {
        return new Response(JSON.stringify({ success:false, error:String(err) }), { status: 502, headers: { 'Content-Type':'application/json','Access-Control-Allow-Origin':'*' } });
      }
    })());
    return;
  }

  if (url.pathname === '/favicon.ico') {
    e.respondWith((async ()=>{
      try {
        const icoBase64 = 'AAABAAEAEBAAAAEAIABoBAAAFgAAACgAAAAQAAAAEAAAAAEAIACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA//8AAP//AAD//wAA';
        const bytes = Uint8Array.from(atob(icoBase64), c => c.charCodeAt(0));
        const blob = new Blob([bytes], { type: 'image/x-icon' });
        const headers = new Headers({ 'Content-Type':'image/x-icon', 'X-Content-Type-Options':'nosniff' });
        return new Response(blob, { status:200, headers });
      } catch (err) {
        try { const fallback = await fetch(req); return fallback } catch (_) { return new Response('', { status: 204 }) }
      }
    })());
    return;
  }

  // Mock historical data for stability
  if (url.pathname.startsWith('/api/historical') || url.pathname.startsWith('/api/v1/market/historical')) {
    e.respondWith((async () => {
      try {
        let pair = url.searchParams.get('pair');
        let type = url.searchParams.get('type') || 'spot';
        let interval = url.searchParams.get('interval') || '1h';
        let limit = parseInt(url.searchParams.get('limit') || '100', 10);

        if (!pair || url.pathname.startsWith('/api/v1/market/historical')) {
          // Try to read JSON body for POST
          try {
            const body = await req.clone().json();
            pair = pair || body.symbol;
            interval = body.interval || interval;
            limit = body.limit || limit;
          } catch (_) {}
        }

        const step = interval==='1d'? 86400000 : interval==='4h'? 14400000 : interval==='1h'? 3600000 : interval==='15m'? 900000 : interval==='5m'? 300000 : 60000;
        const now = Date.now();
        const base = 50000; // target range 48000-52000
        const data = [];
        let p = base;
        const cnt = Math.min(limit || 100, 100);
        for (let i = cnt - 1; i >= 0; i--) {
          const ts = now - i * step;
          const o = p;
          const h = o * (1 + Math.random() * 0.02);
          const l = o * (1 - Math.random() * 0.02);
          const c = l + Math.random() * (h - l);
          const v = 500 + Math.floor(Math.random() * 1500);
          data.push({ timestamp: ts, open: o, high: h, low: l, close: c, volume: v });
          p = c;
        }

        const meta = { pair: pair || 'ETHUSDT', type, interval, funding: type==='contract' ? 0.01 : 0 };
        const resp = { success: true, data, meta };
        return new Response(JSON.stringify(resp), { status: 200, headers: { 'Content-Type': 'application/json' } });
      } catch (err) {
        const resp = { success: false, error: String(err || 'mock failed'), data: [] };
        return new Response(JSON.stringify(resp), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
    })());
    return;
  }

  // Bypass cache for dynamic paths
  if (req.method === 'GET') {
    const bypass =
      NO_CACHE_PATHS.includes(url.pathname) ||
      url.pathname.startsWith('/js/market-') ||
      url.pathname.startsWith('/js/trade-') ||
      url.pathname.startsWith('/js/api-service') ||
      url.pathname.startsWith('/js/chart-') ||
      url.pathname.startsWith('/app');

    if (bypass) {
      e.respondWith((async ()=>{
        const resp = await fetch(req)
        const hs = new Headers(resp.headers)
        hs.set('X-Content-Type-Options','nosniff')
        return new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers: hs })
      })());
      return;
    }

    e.respondWith(
      caches.match(req).then(
        (r) =>
          r ||
          fetch(req)
            .then((resp) => {
              const hs = new Headers(resp.headers)
              hs.set('X-Content-Type-Options','nosniff')
              const wrapped = new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers: hs })
              const copy = wrapped.clone();
              caches.open(CACHE_NAME).then((c) => c.put(req, copy));
              return wrapped;
            })
            .catch(() => caches.match('/index.html'))
      )
    );
  }
});
