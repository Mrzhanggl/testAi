class WSMockServer{
  constructor(){ this.clients=new Set(); this.mockDataInterval=null; this.init() }
  init(){ if(!this.shouldEnable()) return; this.interceptWebSocket(); this.startMockDataStream() }
  shouldEnable(){ try{ var p=new URLSearchParams(window.location.search||''); if(p.has('wsMock')) return true; if(window.ENV==='development') return true }catch(_){ } return false }
  interceptWebSocket(){ var OriginalWS = window.WebSocket; var self=this; window.WebSocket = function(url, protocols){ try{ if(String(url||'').includes('/ws/market')){ return new WSMockClient(url, self) } }catch(_){ } return new OriginalWS(url, protocols) }; Object.assign(window.WebSocket, OriginalWS); window.WebSocket.prototype = OriginalWS.prototype }
  startMockDataStream(){ try{ if(this.mockDataInterval) clearInterval(this.mockDataInterval); var self=this; this.mockDataInterval=setInterval(function(){ self.broadcastMockData() }, 1000) }catch(_){ } }
  broadcastMockData(){ try{ var t={ type:'ticker', symbol:'BTCUSDT', price:(50000+Math.random()*1000).toFixed(2), change_24h:(Math.random()*10-5).toFixed(2), change_percent_24h:(Math.random()*5-2.5).toFixed(2), volume_24h:(25000000+Math.random()*5000000).toFixed(2), timestamp: Date.now() }; this.clients.forEach(function(c){ try{ if(c.readyState===1) c.send(JSON.stringify(t)) }catch(_){ } }) }catch(_){ } }
  registerClient(c){ try{ this.clients.add(c) }catch(_){ } }
  unregisterClient(c){ try{ this.clients.delete(c) }catch(_){ } }
  stop(){ try{ if(this.mockDataInterval){ clearInterval(this.mockDataInterval); this.mockDataInterval=null } this.clients.clear() }catch(_){ } }
}
class WSMockClient{
  constructor(url, server){ this.url=url; this.server=server; this.readyState=0; this.onopen=null; this.onclose=null; this.onerror=null; this.onmessage=null; this.bufferedAmount=0; this.connect() }
  connect(){ var self=this; setTimeout(function(){ self.readyState=1; if(self.server) self.server.registerClient(self); if(typeof self.onopen==='function'){ try{ self.onopen({ type:'open' }) }catch(_){ } } }, 100) }
  send(data){ if(this.readyState!==1) throw new Error('WebSocket is not connected'); try{ var msg=JSON.parse(String(data||'')); if(msg && msg.action==='subscribe'){ } }catch(_){ }
  }
  close(code, reason){ var self=this; if(this.readyState===1){ this.readyState=2; if(this.server) this.server.unregisterClient(this); setTimeout(function(){ self.readyState=3; if(typeof self.onclose==='function'){ try{ self.onclose({ code:code||1000, reason:String(reason||''), wasClean:true }) }catch(_){ } } }, 100) } }
  receiveMessage(data){ if(this.readyState===1 && typeof this.onmessage==='function'){ try{ this.onmessage({ data: JSON.stringify(data) }) }catch(_){ } } }
}
window.wsMockServer = new WSMockServer();
if(window.ENV==='development'){ try{ window.wsMockControl = { stop: function(){ try{ window.wsMockServer && window.wsMockServer.stop() }catch(_){ } }, restart: function(){ try{ window.wsMockServer && window.wsMockServer.stop(); window.wsMockServer = new WSMockServer() }catch(_){ } }, getStats: function(){ try{ return { clientCount: window.wsMockServer.clients.size, isRunning: !!window.wsMockServer.mockDataInterval } }catch(_){ return { clientCount:0, isRunning:false } } } } }catch(_){ } }
