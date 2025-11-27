document.addEventListener('DOMContentLoaded', function(){
  try{
    var cm = window.ChartManager && ChartManager.getInstance();
    var params = new URLSearchParams(window.location.search||'');
    var pairRaw = params.get('pair') || 'ETH/USDT';
    var type = params.get('type') || 'spot';
    var intervalSel = document.getElementById('kline-interval');
    var interval = (intervalSel && intervalSel.value) || '1h';

    var norm = String(pairRaw).replace(/\//g,'').replace(/\s+/g,'').toUpperCase();
    var title = document.getElementById('trade-title');
    if(title){ title.textContent = pairRaw + ' ' + (type==='contract'?'合约':'现货') }
    var tabSpot = document.getElementById('tab-spot');
    var tabContract = document.getElementById('tab-contract');
    if(tabSpot && tabContract){ tabSpot.classList.toggle('active', type==='spot'); tabContract.classList.toggle('active', type==='contract') }

    if(cm){
      try{ if(!cm.kline) { cm.initKline('kline-container') } }catch(_){ }
      try{ if(!cm.time) { cm.initTime('time-container') } }catch(_){ }
      try{ cm.load(norm, interval) }catch(_){ }
    }
  }catch(_){ }
});