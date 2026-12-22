/* Reactive 2D chip floorplan background: traces, pads, travelling electrons, cursor glow */
(function(){
  var cv=document.getElementById('bg');if(!cv)return;
  var ctx=cv.getContext('2d'),W=0,H=0,D=1,G=44,off=null,paths=[],els=[],mx=-999,my=-999,sy=0,tsy=0,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  var CY='127,216,255',GD='220,181,109';
  function rnd(a,b){return a+Math.random()*(b-a)}
  function build(){
    D=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*D;cv.height=H*D;
    var PW=W,PH=H*1.5;off=document.createElement('canvas');off.width=PW*D;off.height=PH*D;
    var o=off.getContext('2d');o.scale(D,D);paths=[];
    var cols=Math.floor(PW/G),rows=Math.floor(PH/G);
    o.lineWidth=1;
    for(var i=0;i<Math.floor(cols*rows/26);i++){
      var x=Math.floor(rnd(1,cols-1)),y=Math.floor(rnd(1,rows-1)),pts=[[x*G,y*G]],horiz=Math.random()<.5,n=Math.floor(rnd(2,5));
      for(var k=0;k<n;k++){
        var len=Math.floor(rnd(2,8))*(Math.random()<.5?-1:1);
        if(horiz)x=Math.max(1,Math.min(cols-1,x+len));else y=Math.max(1,Math.min(rows-1,y+len));
        pts.push([x*G,y*G]);horiz=!horiz;
      }
      paths.push(pts);
      o.strokeStyle='rgba('+(Math.random()<.3?GD:CY)+',.11)';o.beginPath();
      pts.forEach(function(p,j){j?o.lineTo(p[0],p[1]):o.moveTo(p[0],p[1])});o.stroke();
      o.fillStyle='rgba('+GD+',.35)';
      [pts[0],pts[pts.length-1]].forEach(function(p){o.fillRect(p[0]-2.5,p[1]-2.5,5,5)});
    }
    /* floorplan blocks */
    for(var b=0;b<7;b++){
      var bw=rnd(3,7)*G,bh=rnd(2,5)*G,bx=Math.floor(rnd(0,cols-7))*G,by=Math.floor(rnd(0,rows-5))*G;
      o.strokeStyle='rgba('+CY+',.09)';o.strokeRect(bx,by,bw,bh);
      o.strokeStyle='rgba('+CY+',.04)';
      for(var q=bx+G;q<bx+bw;q+=G/2){o.beginPath();o.moveTo(q,by);o.lineTo(q,by+bh);o.stroke()}
    }
    els=[];
    var count=reduce?0:Math.min(70,Math.floor(W/20));
    for(var e=0;e<count;e++)els.push(mk());
  }
  function mk(){
    var p=paths[Math.floor(Math.random()*paths.length)]||[[0,0],[10,0]];
    var segs=[],tot=0;
    for(var i=1;i<p.length;i++){var l=Math.abs(p[i][0]-p[i-1][0])+Math.abs(p[i][1]-p[i-1][1]);segs.push(l);tot+=l}
    return {p:p,segs:segs,tot:tot||1,t:Math.random()*tot,v:rnd(35,110),c:Math.random()<.35?GD:CY,s:Math.random()*.6+.6}
  }
  function pos(e){
    var d=e.t%e.tot,i=0;
    while(i<e.segs.length-1&&d>e.segs[i]){d-=e.segs[i];i++}
    var a=e.p[i],b=e.p[i+1],f=e.segs[i]?d/e.segs[i]:0;
    return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]
  }
  var last=performance.now();
  function frame(now){
    var dt=Math.min(.05,(now-last)/1000);last=now;
    sy+=(tsy-sy)*.08;
    ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);
    var offy=-((sy*.22)%(H*.5)),pxm=(mx>-900?(mx/W-.5)*-18:0);
    ctx.drawImage(off,0,0,off.width,off.height,pxm,offy,W,H*1.5);
    ctx.globalCompositeOperation='lighter';
    for(var i=0;i<els.length;i++){
      var e=els[i];e.t+=e.v*dt;var q=pos(e),x=q[0]+pxm,y=q[1]+offy;
      if(y<-20||y>H+20)continue;
      var g=ctx.createRadialGradient(x,y,0,x,y,10*e.s);
      g.addColorStop(0,'rgba('+e.c+',.9)');g.addColorStop(1,'rgba('+e.c+',0)');
      ctx.fillStyle=g;ctx.fillRect(x-12,y-12,24,24);
    }
    ctx.globalCompositeOperation='source-over';
    if(mx>-900){var cg=ctx.createRadialGradient(mx,my,0,mx,my,260);cg.addColorStop(0,'rgba('+CY+',.10)');cg.addColorStop(1,'rgba('+CY+',0)');ctx.fillStyle=cg;ctx.fillRect(mx-260,my-260,520,520)}
    if(!reduce)requestAnimationFrame(frame);
  }
  addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY},{passive:true});
  addEventListener('scroll',function(){tsy=scrollY},{passive:true});
  var rt;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(build,200)});
  build();requestAnimationFrame(frame);
})();
