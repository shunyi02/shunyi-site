/* The home page film. An opening plays by itself (projector, hall, 3-2-1, the name on the screen), then the
   visitor's scrolling runs everything else: into the screen, and through one filmed scene ("reel") before each
   section. The pictures are 3D renders in assets/film: a folder of numbered frames for each reel.

   Every .reel in index.html is a tall box with a full-screen .stage inside. Its settings:
     data-clip    folder in assets/film          data-frames  how many frames it has
     data-title   words shown before the scene   data-sub     captions: "from-to:text", 0 to 1 through the scene
   The first reel also holds the hall (data-hall="in"); the last one leaves it (data-hall="out").

   Like an old film it draws 12 pictures a second, only for the stage on screen. With "reduce motion" there is no
   opening, no flicker, and each scene is two still pictures: its start and its end. */
(function(){
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches, root=document.documentElement;
  var $=function(i){ return document.getElementById(i); }, DIR='assets/film/';
  var F=document.createElement('canvas'), f=F.getContext('2d'), FW=1280, FH=720; F.width=FW; F.height=FH;
  var NP=10;                                                       /* projector frames: one fifth of a turn */
  var SCR={x:.34133,y:.31677,w:.31734,h:.31733};                   /* where the screen sits in the hall picture */
  var OPEN=7.4, CUT=3.3;                                           /* seconds: whole opening, cut to the hall */
  var opening=false, ready=false, t0=0, tick=0, last=-1, raf=0, line='';
  function R(a,b){ return a+Math.random()*(b-a); }
  function cl(v,a,b){ return Math.max(a||0,Math.min(b===undefined?1:b,v)); }
  function ez(u){ u=cl(u); return u*u*(3-2*u); }
  function pic(n){ var i=new Image(); i.src=DIR+n+'.webp'; return i; }
  function has(i){ return i&&i.complete&&i.naturalWidth; }

  var noise=[0,1,2,3].map(function(){
    var c=document.createElement('canvas'); c.width=c.height=300; var x=c.getContext('2d'), m=x.createImageData(300,300);
    for(var i=0;i<m.data.length;i+=4){ m.data[i]=m.data[i+1]=m.data[i+2]=Math.random()*255; m.data[i+3]=Math.random()*52; }
    x.putImageData(m,0,0); return c; });

  var reels=[].map.call(document.querySelectorAll('.reel'),function(el){
    var cv=el.querySelector('canvas'), d=el.dataset;
    return {el:el,cv:cv,g:cv.getContext('2d'),sub:el.querySelector('.sub'),clip:d.clip,n:+d.frames||0,title:d.title,hall:d.hall,frames:null,on:false,W:0,H:0,D:1,
      subs:(d.sub||'').split('|').filter(Boolean).map(function(s){ var a=s.indexOf(':'), r=s.slice(0,a).split('-'); return [+r[0],+r[1],s.slice(a+1)]; })};
  });
  var first=reels[0], hOff=pic('hall-off'), hOn=pic('hall-on'), pOff, proj=[];

  /* ---- what is on the film ---- */
  function words(a,b,al){
    f.save(); f.globalAlpha=al; f.textAlign='center'; f.textBaseline='middle'; f.fillStyle='#f3f3f3'; f.shadowColor='rgba(255,255,255,.75)';
    [26,0].forEach(function(s){ f.shadowBlur=s;
      f.font='600 150px Outfit,sans-serif'; if('letterSpacing' in f) f.letterSpacing='-5px'; f.fillText(a,FW/2,FH*(b?.46:.5),FW*.86);
      if(b){ f.font='400 38px Outfit,sans-serif'; if('letterSpacing' in f) f.letterSpacing='0px'; f.fillText(b,FW/2,FH*.64); } });
    f.restore();
  }
  function leader(k){
    var n=3-Math.floor(k), a=(k%1)*Math.PI*2, x=FW/2, y=FH/2;
    f.fillStyle='#a9a9a9'; f.fillRect(0,0,FW,FH); f.fillStyle='#858585'; f.beginPath(); f.moveTo(x,y); f.arc(x,y,FW,-Math.PI/2,-Math.PI/2+a); f.fill();
    f.strokeStyle='rgba(15,15,15,.85)'; f.lineWidth=3; f.beginPath(); f.moveTo(0,y); f.lineTo(FW,y); f.moveTo(x,0); f.lineTo(x,FH); f.stroke();
    [290,255].forEach(function(r){ f.beginPath(); f.arc(x,y,r,0,7); f.stroke(); });
    f.fillStyle='#0c0c0c'; f.font='600 330px Outfit,sans-serif'; f.textAlign='center'; f.textBaseline='middle'; f.fillText(Math.max(1,n),x,y+16);
  }
  /* the frame asked for, or the nearest one that has loaded */
  function frame(r,i){ for(var d=0;d<r.n;d++){ if(has(r.frames[i-d])) return r.frames[i-d]; if(has(r.frames[i+d])) return r.frames[i+d]; } }
  function film(draw){
    f.setTransform(1,0,0,1,0,0); f.globalAlpha=1; f.fillStyle='#070707'; f.fillRect(0,0,FW,FH);
    f.save(); if(!still) f.translate(R(-1.2,1.2),R(-1.8,1.8)); draw(); f.restore();
    var v=f.createRadialGradient(FW/2,FH/2,FH*.42,FW/2,FH/2,FW*.62); v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,'rgba(0,0,0,.6)'); f.fillStyle=v; f.fillRect(0,0,FW,FH);
    var n=noise[still?0:tick%4], ox=still?0:R(0,300)|0, oy=still?0:R(0,300)|0;
    for(var a=-ox;a<FW;a+=300) for(var b=-oy;b<FH;b+=300) f.drawImage(n,a,b);
    if(still) return;
    f.strokeStyle='rgba(255,255,255,.2)'; f.lineWidth=1.2;
    if(Math.random()<.3){ var l=R(0,FW); f.beginPath(); f.moveTo(l,0); f.lineTo(l+R(-3,3),FH); f.stroke(); }
    for(var i=0;i<3;i++){ f.fillStyle=Math.random()<.6?'rgba(0,0,0,.55)':'rgba(255,255,255,.5)'; f.beginPath(); f.ellipse(R(0,FW),R(0,FH),R(1,3.5),R(.6,2),R(0,3),0,7); f.fill(); }
  }
  /* title, then the scene fading in over it. mix: 0 title, 1 scene. v: place in the scene */
  function scene(r,a,b,mix,v){
    film(function(){
      if(mix<1) words(a,b,1-mix);
      if(mix>0&&r.frames){ var c=frame(r,Math.round(v*(r.n-1))); if(c){ f.globalAlpha=mix; f.drawImage(c,-6,-6,FW+12,FH+12); f.globalAlpha=1; } }
    });
  }

  /* ---- the room ---- */
  function projector(r,t){
    var g=r.g, W=r.W, H=r.H, z=1.02+.1*ez(t/CUT), on=t<.9?0:t<1.02?.55:t<1.14?.15:cl((t-1.14)/.25), cx=W<H?.6:.5;
    function cover(i){ var s=Math.max(W/i.naturalWidth,H/i.naturalHeight)*z, w=i.naturalWidth*s, h=i.naturalHeight*s; g.drawImage(i,cl(W/2-w*cx,W-w,0),cl(H/2-h*.4,H-h,0),w,h); }
    g.globalAlpha=ez(t/.7); if(has(pOff)) cover(pOff);
    if(on>0){ var p=proj[Math.floor(t*11)%NP]; g.globalAlpha=on*R(.95,1); if(has(p)) cover(p); }
    g.globalAlpha=1; white(g,W,H,ez((t-CUT+.45)/.45));
  }
  function white(g,W,H,w){ if(w>0){ g.fillStyle='rgba(235,235,235,'+w*.9+')'; g.fillRect(0,0,W,H); } }
  /* e: 0 in the seats, 1 the screen fills the window. house: wall lamps. lamp: projector. lum: how bright the film is */
  function hall(r,e,house,lamp,lum){
    var g=r.g, W=r.W, H=r.H, iw=1600, ih=900, end=Math.min(W/16,H/9)*16;
    var s0=Math.min(Math.max(W/iw,H/ih),.88*W/(SCR.w*iw)), s1=end/(SCR.w*iw), s=Math.exp(Math.log(s0)+(Math.log(s1)-Math.log(s0))*e);
    var cx=(SCR.x+SCR.w/2)*iw, cy=(SCR.y+SCR.h/2)*ih, y0=ih*s0>=H?cl(H*.44,H-(ih-cy)*s0,cy*s0):H*.45;
    var x=W/2-cx*s, y=y0+(H/2-y0)*ez(e)-cy*s, w=iw*s, h=ih*s, o=e<1?2.2*s:0;
    if(e<1&&has(hOff)&&has(hOn)){
      g.globalAlpha=cl(house); g.drawImage(hOff,x,y,w,h);
      g.globalCompositeOperation='lighter'; if(house>1){ g.globalAlpha=cl(house-1); g.drawImage(hOff,x,y,w,h); }
      g.globalAlpha=cl(lamp*(.42+.58*lum)*(still?1:R(.95,1))); g.drawImage(hOn,x,y,w,h);
      g.globalCompositeOperation='source-over'; g.globalAlpha=1;
      if(h<H+2) [[y,y+h*.2],[y+h,y+h*.8]].forEach(function(k){ var q=g.createLinearGradient(0,k[0],0,k[1]); q.addColorStop(0,'#050505'); q.addColorStop(1,'rgba(5,5,5,0)'); g.fillStyle=q; g.fillRect(0,Math.min(k[0],k[1])-1,W,h*.2+2); });
    }
    var b={x:x+SCR.x*w-o,y:y+SCR.y*h-o,w:SCR.w*w+2*o,h:SCR.h*h+2*o};
    g.fillStyle='#050505'; g.fillRect(b.x,b.y,b.w,b.h);
    if(lamp>0){ g.globalAlpha=lamp; g.drawImage(F,b.x,b.y,b.w,b.h); g.globalAlpha=1; }
    return b;
  }
  function caption(r,s,b){
    if(r.text!==s){ r.text=s; if(s) r.sub.textContent=s; r.sub.classList.toggle('on',!!s); }
    if(b) r.sub.style.top=(r.H-(b.y+b.h)>90?b.y+b.h+18:b.y+b.h*.86)+'px';
  }

  function paint(r,now){
    var g=r.g, W=r.W, H=r.H; if(!W) return; tick++;
    g.setTransform(r.D,0,0,r.D,0,0); g.globalAlpha=1; g.fillStyle='#050505'; g.fillRect(0,0,W,H);
    if(r===first&&opening){
      var t=(now-t0)/1000; if(t>=OPEN) finish();
      else if(t<CUT) return projector(r,t);
      else {
        var k=(t-CUT-1)/.95, count=k>=0&&k<2.999;           /* lamps go down, then 3, 2, 1, then the name */
        if(count) film(function(){ leader(k); }); else if(k>=0) scene(r,r.title,r.el.dataset.role,0,0);
        hall(r,0,.95-.75*ez((t-CUT)/1.2),k<0?0:cl((k+.02)*8),k<0?0:count?1:.5);
        return white(g,W,H,1-ez((t-CUT)/.35));
      }
    }
    var box=r.el.getBoundingClientRect(), p=cl(-box.top/Math.max(1,box.height-H)), b;   /* 0 to 1 through this reel */
    if(r.hall==='out'){
      var e=still?0:1-ez(p/.62), up=ez((p-.3)/.5);
      scene(r,r.title,'',0,0); b=hall(r,e,.2+1.3*up,1-.45*up,.5); return;
    }
    var a=r.hall?[.26,.37,.46,.9]:[0,.06,.18,.94];           /* title holds, scene fades in, scene runs, scene holds */
    if(still) p=p<.3?(r.hall?0:.5*a[1]):p<.65?a[2]:1;
    var mix=ez((p-a[1])/(a[2]-a[1])), v=cl((p-a[2])/(a[3]-a[2]));
    scene(r,r.title,r.el.dataset.role||'',mix,v);
    b=hall(r,r.hall?ez(p/a[0]):1,.2,1,.5);
    var say=''; if(mix>.6) r.subs.forEach(function(s){ if(v>=s[0]&&v<=s[1]) say=s[2]; });
    caption(r,say,b);
    if(r===first) root.classList.toggle('moved',p>.05);
  }

  function live(){ return reels.filter(function(r){ return r.on; }); }
  function loop(now){
    raf=0; var l=live(); if(!l.length||document.hidden) return;
    if(now-last>(opening&&(now-t0)/1000<CUT?40:80)){ last=now; l.forEach(function(r){ paint(r,now); }); }
    if(!still||opening) raf=requestAnimationFrame(loop);
  }
  function wake(){ if(ready&&!raf) raf=requestAnimationFrame(loop); }
  function now(){ var n=performance.now(); last=n; live().forEach(function(r){ paint(r,n); }); }
  function load(r){ if(r.frames||!r.n) return; r.frames=[];
    /* every eighth frame first, so a fast scroller sees the whole scene early */
    [8,4,2,1].forEach(function(s){ for(var i=0;i<r.n;i+=s) if(!r.frames[i]) (r.frames[i]=pic(r.clip+'/'+i)).onload=function(){ if(still&&r.on) paint(r,performance.now()); }; });
  }
  function size(r){ r.W=r.cv.clientWidth; r.H=r.cv.clientHeight; r.D=Math.min(1.5,devicePixelRatio||1); r.cv.width=r.W*r.D; r.cv.height=r.H*r.D; if(ready&&r.on) paint(r,performance.now()); }

  /* ---- the opening ---- */
  function mark(on){ opening=on; root.classList.toggle('opening',on); $('skip').setAttribute('aria-label',on?'Skip the opening':'Play the opening again'); $('skip').title=on?'Skip':'Play again'; }
  function finish(){ if(opening){ mark(false); wake(); } }
  function begin(){
    if(!pOff){ pOff=pic('proj-off'); for(var i=0;i<NP;i++) proj.push(pic('proj-'+i)); }
    scrollTo({top:0,behavior:'instant'}); root.classList.remove('moved'); caption(first,'');
    mark(true); t0=performance.now()+1e7;                    /* black until the projector pictures are here */
    var go=function(){ if(opening){ t0=performance.now(); wake(); } };
    Promise.race([Promise.all([pOff].concat(proj).map(function(i){ return i.decode().catch(function(){}); })),new Promise(function(r){ setTimeout(r,4000); })]).then(go);
  }
  $('skip').addEventListener('click',function(){ if(opening) finish(); else if(!still) begin(); });
  if(still) $('skip').remove();
  $('go').addEventListener('click',function(){ scrollTo({top:(first.el.offsetHeight-innerHeight)*.47,behavior:still?'auto':'smooth'}); });
  var ran=0;
  addEventListener('scroll',function(){ if(!ready) return; if(opening&&scrollY>8) finish(); var n=performance.now(); if(!opening&&n-ran>15){ ran=n; now(); } },{passive:true});
  document.addEventListener('visibilitychange',function(){ hush(); wake(); });
  if('ResizeObserver' in window){ var ro=new ResizeObserver(function(l){ l.forEach(function(x){ reels.forEach(function(r){ if(r.cv===x.target) size(r); }); }); }); reels.forEach(function(r){ ro.observe(r.cv); }); }
  else { addEventListener('resize',function(){ reels.forEach(size); }); reels.forEach(size); }
  var seen=new IntersectionObserver(function(l){ l.forEach(function(x){ reels.forEach(function(r){ if(r.el===x.target) r.on=x.isIntersecting; }); }); hush(); if(still&&ready) now(); wake(); });
  var near=new IntersectionObserver(function(l){ l.forEach(function(x){ if(x.isIntersecting) reels.forEach(function(r){ if(r.el===x.target){ near.unobserve(r.el); load(r); } }); }); },{rootMargin:'120% 0px'});
  reels.forEach(function(r){ seen.observe(r.el); });

  /* ---- the projector sound: made in code, off until asked for ---- */
  var ac=null, vol=null, snd=false;
  function hush(){ if(vol) vol.gain.setTargetAtTime(snd&&live().length&&!document.hidden?.4:0,ac.currentTime,.15); }
  $('snd').addEventListener('click',function(){
    snd=!snd; this.setAttribute('aria-pressed',snd); this.title=snd?'Sound on':'Sound off';
    try{
      if(!ac){
        ac=new (window.AudioContext||window.webkitAudioContext)(); var r=ac.sampleRate, b=ac.createBuffer(1,r*2,r), d=b.getChannelData(0), T=r/18|0, am=1;
        for(var i=0;i<d.length;i++){ var q=i%T, s=q/r; if(!q) am=R(.75,1.1); d[i]=(Math.random()*2-1)*(am*(.3*Math.exp(-s*170)+.14*Math.exp(-Math.abs(s-.021)*260))+.03)+.05*Math.sin(i/r*Math.PI*100); }
        var src=ac.createBufferSource(), lo=ac.createBiquadFilter(); src.buffer=b; src.loop=true; lo.type='lowpass'; lo.frequency.value=3200;
        vol=ac.createGain(); vol.gain.value=0; src.connect(lo); lo.connect(vol); vol.connect(ac.destination); src.start();
      }
      ac.resume(); hush();
    }catch(e){}
  });

  /* ---- start: the opening plays once a visit, and only from the top of the page ---- */
  var font=document.fonts?document.fonts.load('600 150px Outfit').catch(function(){}):0, seenIt=false;
  try{ seenIt=sessionStorage.film; sessionStorage.film=1; }catch(e){}
  Promise.race([Promise.all([hOff.decode(),hOn.decode(),font]).catch(function(){}),new Promise(function(r){ setTimeout(r,4000); })]).then(function(){
    ready=true; reels.forEach(size); root.classList.add('ready');
    if(!still&&!seenIt&&scrollY<8&&(!location.hash||location.hash==='#top')) begin(); else now();
    wake(); reels.forEach(function(r){ near.observe(r.el); });
  });
})();
