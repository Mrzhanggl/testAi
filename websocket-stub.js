// Stubbed MultiExchangeWebSocket for preview/production without Vite TS modules
export class MultiExchangeWebSocket {
  constructor(opts = {}) { this.opts = opts; this._connected = false }
  connect() { this._connected = true }
  close() { this._connected = false }
  get connected() { return !!this._connected }
}
export default MultiExchangeWebSocket;