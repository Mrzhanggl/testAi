;(function(){
  function run(){
    var urlParams=new URLSearchParams(location.search||'');
    if(!urlParams.has('testDataSource')) return;
    setTimeout(function(){
      var el=document.getElementById('data-source-status');
      var okEl=!!el && el.style.display!=='none' && !!el.querySelector('.status-indicator');
      console.log('status.display', okEl);
      if(window.dataSourceManager){
        window.dataSourceManager.subscribe('BTCUSDT','depth');
        window.dataSourceManager.subscribe('BTCUSDT','depth');
        var subs=window.activeSubscriptions? Array.from(window.activeSubscriptions): [];
        var uniqSubs=Array.from(new Set(subs));
        console.log('subs.count', subs.length, 'uniq.count', uniqSubs.length);
      }
      var skipREST = urlParams.has('localpush') || urlParams.has('wsdev') || urlParams.has('source');
      console.log('rest.skip', skipREST);
    }, 2000);
  }
  if(typeof window!=='undefined'){ window.addEventListener('load', run) }
})();
