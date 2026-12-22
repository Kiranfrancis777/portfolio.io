/* Three.js exploded-layer chip. Layers separate with scroll progress. */
(function(){
  window.KFChip=function(canvas,getP,onActive,onManual){
    if(!window.THREE)return false;
    var T=THREE,renderer;
    try{renderer=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return false}
    if(!renderer.getContext())return false;
    var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
    var scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,100);cam.position.set(0,0,11.5);
    var ICE=0x7fd8ff,GOLD=0xdcb56d,SZ=[4.6,3.9,3.9,3.9,3.9],mats=[],layers=[],root=new T.Group();scene.add(root);
    function reg(m,base,i){m.userData.base=base;m.userData.li=i;mats.push(m);return m}
    function lineMat(c,o,i){return reg(new T.LineBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}),o,i)}
    function plane(w,d,i,c,o){
      var g=new T.Group(),geo=new T.BoxGeometry(w,.07,d);
      g.add(new T.Mesh(geo,reg(new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false}),o,i)));
      g.add(new T.LineSegments(new T.EdgesGeometry(geo),lineMat(c===GOLD?GOLD:ICE,.85,i)));
      return g
    }
    function segs(arr,c,o,i){
      var geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));
      return new T.LineSegments(geo,lineMat(c,o,i))
    }
    for(var i=0;i<5;i++){
      var g=new T.Group(),w=SZ[i],h=w/2;
      g.add(plane(w,w,i,i===0?0x1b2a3a:(i===4?0x2a2314:0x0e2230),i===4?.22:.14));
      if(i===0){ /* package: fine grid + BGA balls below */
        var a=[];for(var k=-h+.3;k<h;k+=.3){a.push(k,.04,-h,k,.04,h,-h,.04,k,h,.04,k)}
        g.add(segs(a,ICE,.18,i));
        var bga=new T.InstancedMesh(new T.SphereGeometry(.07,8,8),reg(new T.MeshBasicMaterial({color:GOLD,transparent:true,opacity:.8}),.8,i),100),m=new T.Matrix4(),n=0;
        for(var x=0;x<10;x++)for(var z=0;z<10;z++){m.setPosition((x-4.5)*.36,-.1,(z-4.5)*.36);bga.setMatrixAt(n++,m)}
        g.add(bga)
      }
      if(i===1){ /* silicon: concentric die rings + pads */
        var r=[];for(var q=0;q<4;q++){var s=h-.12-q*.2;r.push(-s,.04,-s,s,.04,-s,s,.04,-s,s,.04,s,s,.04,s,-s,.04,s,-s,.04,s,-s,.04,-s)}
        g.add(segs(r,ICE,.45,i));
        var pd=new T.InstancedMesh(new T.BoxGeometry(.09,.04,.09),reg(new T.MeshBasicMaterial({color:GOLD,transparent:true,opacity:.9}),.9,i),64);n=0;m=new T.Matrix4();
        for(var e=0;e<16;e++){var u=-h+.2+e*(w-.4)/15;[[u,-h+.06],[u,h-.06],[-h+.06,u],[h-.06,u]].forEach(function(p){m.setPosition(p[0],.05,p[1]);pd.setMatrixAt(n++,m)})}
        g.add(pd)
      }
      if(i===2){ /* standard cells */
        var cn=11,cm=new T.InstancedMesh(new T.BoxGeometry(.26,.12,.26),reg(new T.MeshBasicMaterial({color:ICE,transparent:true,opacity:.42}),.42,i),cn*cn),mm=new T.Matrix4(),col=new T.Color();n=0;
        for(var x=0;x<cn;x++)for(var z=0;z<cn;z++){var sc=.5+Math.random()*1.1;mm.makeScale(1,sc,1);mm.setPosition((x-(cn-1)/2)*.32,.08*sc,(z-(cn-1)/2)*.32);cm.setMatrixAt(n,mm);col.set(Math.random()<.22?GOLD:ICE);cm.setColorAt(n++,col)}
        g.add(cm)
      }
      if(i===3){ /* metal 1: horizontal routing */
        var hz=[];for(var k=-h+.15;k<h;k+=.14){var a0=-h+.1+Math.random()*.6,b0=h-.1-Math.random()*.6;hz.push(a0,.05,k,b0,.05,k)}
        g.add(segs(hz,ICE,.55,i))
      }
      if(i===4){ /* metal 2: vertical routing + lid label */
        var vt=[];for(var k=-h+.2;k<h;k+=.22){var a1=-h+.1+Math.random()*.7,b1=h-.1-Math.random()*.7;vt.push(k,.05,a1,k,.05,b1)}
        g.add(segs(vt,GOLD,.5,i));
        var c2=document.createElement('canvas');c2.width=c2.height=256;var x2=c2.getContext('2d');
        x2.fillStyle='rgba(8,10,14,.85)';x2.fillRect(70,70,116,116);x2.strokeStyle='#dcb56d';x2.lineWidth=3;x2.strokeRect(70,70,116,116);
        x2.fillStyle='#f1d89c';x2.font='italic 72px Georgia,serif';x2.textAlign='center';x2.textBaseline='middle';x2.fillText('KF',128,132);
        var tex=new T.CanvasTexture(c2),lid=new T.Mesh(new T.PlaneGeometry(1.6,1.6),reg(new T.MeshBasicMaterial({map:tex,transparent:true,opacity:1,depthWrite:false}),1,i));
        lid.rotation.x=-Math.PI/2;lid.position.y=.06;g.add(lid)
      }
      root.add(g);layers.push(g)
    }
    /* electrons */
    var N=150,pp=new Float32Array(N*3),meta=[];
    for(var e2=0;e2<N;e2++){var L=Math.floor(Math.random()*5),sz=SZ[L]/2-.15;meta.push({L:L,ax:Math.random()<.5?0:1,c:(Math.random()*2-1)*sz,t:(Math.random()*2-1)*sz,v:(Math.random()*.9+.5)*(Math.random()<.5?-1:1),sz:sz})}
    var pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));
    var dc=document.createElement('canvas');dc.width=dc.height=64;var dx=dc.getContext('2d'),gr=dx.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.3,'rgba(160,225,255,.7)');gr.addColorStop(1,'rgba(127,216,255,0)');dx.fillStyle=gr;dx.fillRect(0,0,64,64);
    var pts=new T.Points(pg,new T.PointsMaterial({size:.34,map:new T.CanvasTexture(dc),transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffffff}));
    pts.frustumCulled=false;root.add(pts);
    /* ambient dust */
    var dn=260,dp=new Float32Array(dn*3);for(var d=0;d<dn*3;d++)dp[d]=(Math.random()-.5)*(d%3===1?12:20);
    var dg=new T.BufferGeometry();dg.setAttribute('position',new T.BufferAttribute(dp,3));
    var dust=new T.Points(dg,new T.PointsMaterial({size:.04,color:0x9fdcff,transparent:true,opacity:.45,depthWrite:false}));scene.add(dust);

    var mx=0,my=0,sm=0,act=-1,vis=true,t0=performance.now(),prevT=t0;
    var yaw=.6,pitch=.82,tPitch=.82,auto=true,spin=!reduce,drag=false,vYaw=0,px=0,py=0,prevSm=0,HP=Math.PI/2;
    canvas.style.touchAction='pan-y';canvas.style.cursor='grab';
    canvas.addEventListener('pointerdown',function(e){drag=true;px=e.clientX;py=e.clientY;vYaw=0;auto=false;spin=false;try{canvas.setPointerCapture(e.pointerId)}catch(_){}canvas.style.cursor='grabbing';onManual&&onManual('drag')});
    canvas.addEventListener('pointermove',function(e){if(!drag)return;var dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;yaw+=dx*.009;vYaw=dx*.009;tPitch=Math.max(-HP,Math.min(HP,tPitch+dy*.009))});
    function up(){drag=false;canvas.style.cursor='grab'}
    canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
    canvas.addEventListener('dblclick',function(){api.view('auto')});
    var api={view:function(m){
      if(m==='auto'){auto=true;spin=!reduce}
      else if(m==='top'){auto=false;tPitch=HP;spin=!reduce}
      else if(m==='side'){auto=false;tPitch=.04;spin=!reduce}
    }};
    addEventListener('mousemove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
    function size(){var w=canvas.clientWidth||innerWidth,h=canvas.clientHeight||innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(w,h,false);cam.aspect=w/h;
      var mobile=w<900;cam.position.z=mobile?19:11.5;root.position.x=mobile?0:-.9;root.position.y=mobile?-1:.15;cam.updateProjectionMatrix()}
    addEventListener('resize',size);size();
    if('IntersectionObserver' in window)new IntersectionObserver(function(en){vis=en[0].isIntersecting}).observe(canvas);
    function ease(x){return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}
    function frame(now){
      requestAnimationFrame(frame);if(!vis)return;
      var dt=Math.min(.05,(now-prevT)/1000);prevT=now;var time=(now-t0)/1000;
      var p=getP();sm+=(p-sm)*.08;var e=ease(Math.min(1,sm*1.15));
      var gap=.2+e*1.05;
      for(var i=0;i<5;i++)layers[i].position.y=(i-2)*gap;
      yaw+=(sm-prevSm)*Math.PI*.9;prevSm=sm;
      if(!drag){yaw+=vYaw;vYaw*=.94;if(spin)yaw+=dt*.12}
      if(auto)tPitch=.82-sm*.28+my*.18;
      pitch+=(tPitch-pitch)*.1;
      root.rotation.x=pitch;root.rotation.y=yaw+(auto?mx*.5:0);
      /* active layer, top-down with progress */
      var idx=Math.max(0,Math.min(4,Math.floor(sm*5.2)));
      if(idx!==act){act=idx;onActive&&onActive(idx)}
      var slab=4-act;
      for(var m=0;m<mats.length;m++){var mt=mats[m],f=sm<.04?1:(mt.userData.li===slab?1.9:.45);mt.opacity+= (Math.min(1,mt.userData.base*f)-mt.opacity)*.12}
      var pa=pg.attributes.position.array;
      for(var k=0;k<N;k++){var q=meta[k];q.t+=q.v*dt*1.2;if(q.t>q.sz)q.t=-q.sz;if(q.t<-q.sz)q.t=q.sz;
        var y=layers[q.L].position.y+.1;
        if(q.ax){pa[k*3]=q.t;pa[k*3+2]=q.c}else{pa[k*3]=q.c;pa[k*3+2]=q.t}pa[k*3+1]=y}
      pg.attributes.position.needsUpdate=true;
      dust.rotation.y=time*.02;dust.position.y=-sm*2;
      renderer.render(scene,cam)
    }
    requestAnimationFrame(frame);
    return api
  };
})();
