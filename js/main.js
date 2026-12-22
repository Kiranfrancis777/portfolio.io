(function(){
  var doc=document.documentElement,$=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
  var hasGsap=!!(window.gsap&&window.ScrollTrigger);
  if(fine)doc.classList.add('fine');
  var pre=$('#pre');
  function hidePre(){if(pre){pre.classList.add('done');setTimeout(function(){pre.style.display='none'},1100)}}

  /* ---------- always-on, library-free features ---------- */
  /* project details */
  $$('.panel').forEach(function(p){
    var b=$('.more',p),lab=$('span',b);
    b.addEventListener('click',function(e){
      e.stopPropagation();
      var open=p.classList.toggle('open');b.setAttribute('aria-expanded',open);lab.textContent=open?'Close':'Details';
      if(window.ScrollTrigger)setTimeout(function(){ScrollTrigger.refresh()},700)
    })
  });
  /* square-root animation */
  (function(){
    var box=$('.sqrt');if(!box)return;
    var bits=$$('.bit',box),root=$('.root',box),eq=$('.eq',box),n=0;
    function show(){for(var k=0;k<4;k++){var on=(n>>(3-k))&1;bits[k].textContent=on;bits[k].classList.toggle('on',!!on)}
      var r=Math.floor(Math.sqrt(n));root.textContent=r;eq.textContent='N = '+n+' → ⌊√N⌋ = '+r+' · all 16 inputs'}
    show();
    if(reduce){$$('.anim svg').forEach(function(v){if(v.pauseAnimations)v.pauseAnimations()});return}
    setInterval(function(){if(box.offsetParent!==null){n=(n+1)%16;show()}},900)
  })();
  /* scroll progress */
  var prog=$('#prog');
  function onScroll(){var h=doc.scrollHeight-innerHeight;prog.style.transform='scaleX('+(h>0?scrollY/h:0)+')'}
  addEventListener('scroll',onScroll,{passive:true});onScroll();

  if(!hasGsap){hidePre();return}   /* content stays fully visible without the animation libraries */
  doc.classList.add('js-on');
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- helpers ---------- */
  function split(el){
    var out=[];
    (function walk(n){
      [].slice.call(n.childNodes).forEach(function(c){
        if(c.nodeType===3){
          var f=document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function(word){
            if(!word)return;
            if(/^\s+$/.test(word)){f.appendChild(document.createTextNode(' '));return}
            var w=document.createElement('span');w.className='w';
            word.split('').forEach(function(ch){var s=document.createElement('span');s.className='ch';s.textContent=ch;s.setAttribute('aria-hidden','true');w.appendChild(s);out.push(s)});
            f.appendChild(w)
          });
          c.parentNode.replaceChild(f,c)
        }else if(c.nodeType===1&&c.tagName!=='BR')walk(c)
      })
    })(el);
    return out
  }

  /* ---------- smooth scroll ---------- */
  var lenis=null;
  if(window.Lenis&&!reduce){
    lenis=new Lenis({lerp:.085,wheelMultiplier:.95});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0)
  }
  $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){
    var t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();
    lenis?lenis.scrollTo(t,{offset:0,duration:1.4}):t.scrollIntoView({behavior:reduce?'auto':'smooth'})
  })});

  /* ---------- magnetic ---------- */
  $$('.mag').forEach(function(el){
    var qx=gsap.quickTo(el,'x',{duration:.5,ease:'power3'}),qy=gsap.quickTo(el,'y',{duration:.5,ease:'power3'});
    el.addEventListener('mousemove',function(e){var r=el.getBoundingClientRect();qx((e.clientX-r.left-r.width/2)*.4);qy((e.clientY-r.top-r.height/2)*.4)});
    el.addEventListener('mouseleave',function(){qx(0);qy(0)})
  });

  /* ---------- hero ---------- */
  var heroP=0,layerEls=$$('#layers li'),nameCh=split($('#name'));
  ScrollTrigger.create({trigger:'#top',start:'top top',end:'bottom bottom',onUpdate:function(s){heroP=s.progress}});
  var vb=$$('#vctl button');
  function vOn(v){vb.forEach(function(b){b.classList.toggle('on',b.dataset.v===v)})}
  var chip=window.KFChip&&KFChip($('#gl'),function(){return heroP},function(i){layerEls.forEach(function(l,k){l.classList.toggle('on',k===i)})},function(){vOn('')});
  if(!chip){doc.classList.add('no-gl');$('#vctl').style.display='none'}
  else vb.forEach(function(b){b.addEventListener('click',function(){chip.view(b.dataset.v);vOn(b.dataset.v)})});
  layerEls[0].classList.add('on');
  if(!reduce&&fine){
    addEventListener('mousemove',function(e){
      if(scrollY>innerHeight*1.2)return;
      nameCh.forEach(function(c){
        var r=c.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),d=Math.sqrt(dx*dx+dy*dy),f=Math.max(0,1-d/260);
        c.style.transform='translateY('+(-f*34)+'px) scale('+(1+f*.12)+')';c.style.color=f>.15?'#7fd8ff':''
      })
    },{passive:true})
  }
  gsap.to('.hero-txt',{scrollTrigger:{trigger:'#top',start:'top top',end:'30% top',scrub:true},opacity:.0,y:-80});
  gsap.to('.hint',{scrollTrigger:{trigger:'#top',start:'top top',end:'8% top',scrub:true},opacity:0});

  /* ---------- marquees ---------- */
  var mrows=[{el:$('#marq1 .mt'),dir:-1,base:60},{el:$('.mq2 .r1'),dir:-1,base:40},{el:$('.mq2 .r2'),dir:1,base:40}].filter(function(m){return m.el});
  mrows.forEach(function(m){m.x=0;m.w=m.el.scrollWidth/2});
  addEventListener('resize',function(){mrows.forEach(function(m){m.w=m.el.scrollWidth/2})});
  if(!reduce){
    var vel=0;
    gsap.ticker.add(function(t,dt){
      var v=lenis?lenis.velocity:0;vel+=(v-vel)*.1;
      mrows.forEach(function(m){
        m.x+=m.dir*(m.base+Math.abs(vel)*24)*(dt/1000);
        if(m.x<-m.w)m.x+=m.w;if(m.x>0)m.x-=m.w;
        m.el.style.transform='translate3d('+m.x+'px,0,0) skewX('+Math.max(-6,Math.min(6,vel*-.5))+'deg)'
      })
    })
  }

  /* ---------- reveals ---------- */
  ScrollTrigger.batch('.rv',{start:'top 88%',once:true,onEnter:function(b){gsap.to(b,{opacity:1,y:0,duration:1,ease:'power3.out',stagger:.1})}});
  $$('.sech').forEach(function(h){var ch=split(h);gsap.from(ch,{yPercent:110,opacity:0,duration:1,ease:'power4.out',stagger:.025,scrollTrigger:{trigger:h,start:'top 85%',once:true}})});
  $$('.sech .ch').forEach(function(c){c.style.display='inline-block'});

  /* ---------- education stack ---------- */
  var sc=$$('.scard');
  sc.forEach(function(c,i){
    if(i===sc.length-1)return;
    gsap.to(c,{scale:.92,opacity:.4,ease:'none',scrollTrigger:{trigger:sc[i+1],start:'top 85%',end:'top 22%',scrub:true}})
  });

  /* ---------- experience ---------- */
  ScrollTrigger.create({trigger:'.exp',start:'top 70%',once:true,onEnter:function(){
    gsap.to('#ringC',{strokeDashoffset:326.7*(1-8/12),duration:2,ease:'power3.out'});
    var o={v:0};gsap.to(o,{v:8,duration:1.6,ease:'power2.out',onUpdate:function(){$('#mo').textContent=Math.round(o.v)}})
  }});
  gsap.to('#expLine',{scaleY:1,ease:'none',scrollTrigger:{trigger:'.line',start:'top 70%',end:'bottom 60%',scrub:true}});

  /* ---------- projects: horizontal pin on desktop ---------- */
  var mm=gsap.matchMedia();
  mm.add('(min-width:901px)',function(){
    var track=$('#track');
    var dist=function(){return Math.max(0,track.scrollWidth-innerWidth+parseFloat(getComputedStyle(track).paddingLeft))};
    var tween=gsap.to(track,{x:function(){return -dist()},ease:'none',scrollTrigger:{trigger:'#projects',start:'top top',end:function(){return '+='+dist()},pin:'.pin',scrub:.8,invalidateOnRefresh:true,anticipatePin:1}});
    $$('.panel').forEach(function(p){
      gsap.fromTo(p,{rotateY:-14,scale:.94},{rotateY:0,scale:1,ease:'none',scrollTrigger:{trigger:p,containerAnimation:tween,start:'left 98%',end:'left 55%',scrub:true}})
    });
    return function(){gsap.set(track,{clearProps:'all'});gsap.set('.panel',{clearProps:'all'})}
  });
  mm.add('(max-width:900px)',function(){
    $$('.panel').forEach(function(p){gsap.from(p,{y:60,opacity:0,duration:.9,ease:'power3.out',scrollTrigger:{trigger:p,start:'top 88%',once:true}})})
  });

  /* ---------- tilt + glare cards ---------- */
  if(fine&&!reduce)$$('.tilt').forEach(function(c){
    var rx=gsap.quickTo(c,'rotateX',{duration:.5,ease:'power3'}),ry=gsap.quickTo(c,'rotateY',{duration:.5,ease:'power3'});
    c.addEventListener('mousemove',function(e){
      var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      ry((x-.5)*14);rx((.5-y)*14);c.style.setProperty('--gx',x*100+'%');c.style.setProperty('--gy',y*100+'%')
    });
    c.addEventListener('mouseleave',function(){rx(0);ry(0)})
  });

  /* ---------- contact headline wave ---------- */
  var cch=split($('#cbig'));
  if(!reduce&&fine)addEventListener('mousemove',function(e){
    var r0=$('#cbig').getBoundingClientRect();if(r0.bottom<0||r0.top>innerHeight)return;
    cch.forEach(function(c){
      var r=c.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),f=Math.max(0,1-Math.sqrt(dx*dx+dy*dy)/220);
      c.style.transform='translateY('+(-f*26)+'px) rotate('+(dx>0?-1:1)*f*6+'deg)';c.style.color=f>.2?'#7fd8ff':''
    })
  },{passive:true});
  gsap.from(cch,{yPercent:60,opacity:0,duration:1,stagger:.02,ease:'power3.out',scrollTrigger:{trigger:'#cbig',start:'top 85%',once:true}});

  /* ---------- side dots ---------- */
  var ids=['top','education','experience','projects','skills','credentials','contact'],dots=$('#dots');
  ids.forEach(function(id){
    var a=document.createElement('a');a.href='#'+id;a.dataset.id=id;dots.appendChild(a);
    ScrollTrigger.create({trigger:'#'+id,start:'top 55%',end:'bottom 55%',onToggle:function(s){if(s.isActive)$$('a',dots).forEach(function(d){d.classList.toggle('on',d.dataset.id===id)})}})
  });
  $$('a',dots).forEach(function(a){a.addEventListener('click',function(e){
    e.preventDefault();var t=$('#'+a.dataset.id);lenis?lenis.scrollTo(t,{duration:1.4}):t.scrollIntoView({behavior:'smooth'})
  })});

  /* ---------- intro ---------- */
  var cnt=$('#preN'),bar=$('#preB'),o={v:0},ready=false;
  (document.fonts&&document.fonts.ready?Promise.race([document.fonts.ready,new Promise(function(r){setTimeout(r,2500)})]):Promise.resolve()).then(function(){ready=true});
  gsap.set(nameCh,{yPercent:110});
  gsap.to(o,{v:100,duration:reduce?.2:1.6,ease:'power2.inOut',onUpdate:function(){cnt.textContent=Math.round(o.v);bar.style.width=o.v+'%'},onComplete:function(){
    (function wait(){if(!ready)return setTimeout(wait,60);hidePre();
      gsap.to(nameCh,{yPercent:0,duration:1.3,ease:'power4.out',stagger:.045,delay:.35,onComplete:function(){gsap.set(nameCh,{clearProps:'transform'})}});
      ScrollTrigger.refresh()
    })()
  }});
  addEventListener('load',function(){ScrollTrigger.refresh()});
})();
