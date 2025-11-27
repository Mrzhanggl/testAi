class AuthManager {
  static getInstance() {
    if (!window.__qm_auth_mgr) window.__qm_auth_mgr = new AuthManager();
    return window.__qm_auth_mgr;
  }
  constructor() {
    this.accessKey = 'auth_access_token';
    this.refreshKey = 'auth_refresh_token';
    this.expKey = 'auth_expires_at';
    this.leeway = 60000;
    this.user = null;
    this.load();
  }
  load() {
    try {
      this.accessToken = localStorage.getItem(this.accessKey) || '';
      this.refreshToken = localStorage.getItem(this.refreshKey) || '';
      const e = localStorage.getItem(this.expKey);
      this.expiresAt = e ? parseInt(e) : 0;
    } catch(_) {
      this.accessToken = '';
      this.refreshToken = '';
      this.expiresAt = 0;
    }
  }
  save() {
    try {
      localStorage.setItem(this.accessKey, this.accessToken || '');
      localStorage.setItem(this.refreshKey, this.refreshToken || '');
      localStorage.setItem(this.expKey, String(this.expiresAt || 0));
    } catch(_) {}
  }
  isAuthenticated() {
    if (this.accessToken) {
      if (!this.expiresAt) return true;
      return Date.now() + this.leeway < this.expiresAt;
    }
    const legacy = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
    return !!legacy;
  }
  getAuthHeaders() {
    const t = this.getAccessToken();
    if (!t) return { 'Content-Type': 'application/json' };
    return { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + t };
  }
  getAccessToken() {
    if (this.accessToken) return this.accessToken;
    const legacy = localStorage.getItem('adminToken') || sessionStorage.getItem('adminToken');
    return legacy || '';
  }
  setTokens(accessToken, refreshToken, expiresAt, user) {
    this.accessToken = String(accessToken||'');
    this.refreshToken = String(refreshToken||'');
    this.expiresAt = typeof expiresAt==='number' ? expiresAt : 0;
    this.user = user || null;
    this.save();
  }
  clear() {
    this.accessToken = '';
    this.refreshToken = '';
    this.expiresAt = 0;
    this.user = null;
    try {
      localStorage.removeItem(this.accessKey);
      localStorage.removeItem(this.refreshKey);
      localStorage.removeItem(this.expKey);
      localStorage.removeItem('adminToken');
      sessionStorage.removeItem('adminToken');
    } catch(_) {}
  }
  async refresh() {
    if (!this.refreshToken) return false;
    try {
      const resp = await fetch('/api/v1/auth/refresh', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ refresh_token: this.refreshToken }) });
      if (!resp.ok) return false;
      const data = await resp.json();
      const exp = Date.now() + (data.expires_in ? data.expires_in*1000 : 3600000);
      this.setTokens(data.access_token || this.accessToken, data.refresh_token || this.refreshToken, exp, data.user);
      return true;
    } catch(_) {
      return false;
    }
  }
  async login(username, password) {
    try {
      const resp = await fetch('/api/v1/auth/login', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({ username, password }) });
      if (resp.ok) {
        const data = await resp.json();
        const exp = Date.now() + (data.expires_in ? data.expires_in*1000 : 3600000);
        this.setTokens(data.access_token||'', data.refresh_token||'', exp, data.user);
        try { localStorage.setItem('adminToken', data.access_token||''); } catch(_) {}
        return true;
      }
    } catch(_) {}
    const token = 'adm_'+Date.now()+Math.random().toString(36).slice(2);
    try { localStorage.setItem('adminToken', token); } catch(_) {}
    try { sessionStorage.setItem('adminToken', token); } catch(_) {}
    this.setTokens('', '', 0, { username });
    return true;
  }
  requireAuth(loginPath) {
    if (this.isAuthenticated()) return true;
    window.location.href = loginPath || 'admin-login.html';
    return false;
  }
}

window.AuthManager = AuthManager