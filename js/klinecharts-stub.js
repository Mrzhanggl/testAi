window.klinecharts = window.klinecharts || {
  init: function(domId){
    var el = document.getElementById(domId);
    var cvs = document.createElement('canvas');
    cvs.width = el.clientWidth; cvs.height = el.clientHeight; el.innerHTML=''; el.appendChild(cvs);
    var ctx = cvs.getContext('2d');
    var data = [];
    function draw(){
      ctx.clearRect(0,0,cvs.width,cvs.height);
      if (!data.length) return;
      var xs = data.map(d=>d.timestamp), ys = data.map(d=>d.close || d.value || 0);
      var min = Math.min.apply(null, ys), max = Math.max.apply(null, ys);
      var tmin = Math.min.apply(null, xs), tmax = Math.max.apply(null, xs);
      ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 1.5; ctx.beginPath();
      for (var i=0;i<ys.length;i++){
        var x = (cvs.width-20)*( (xs[i]-tmin) / (tmax-tmin||1) ) + 10;
        var y = (cvs.height-20)*( 1 - (ys[i]-min)/(max-min||1) ) + 10;
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();
    }
    return {
      applyNewData: function(arr){ data = Array.isArray(arr)?arr.slice():[]; draw(); },
      updateData: function(d){ if (data.length) { data[data.length-1] = d; draw(); } },
      createTechnicalIndicator: function(){},
    };
  }
};