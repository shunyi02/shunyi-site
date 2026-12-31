/* The home page film: one picture, fixed behind the whole page, that never leaves the screen. An opening plays by
   itself (projector, hall, 3-2-1, the name), then scrolling runs everything else. The pictures are 3D renders in
   assets/film, a folder of numbered frames for each scene.

   Every .reel in index.html is an empty, tall box: scrolling through it runs its scene. Its settings:
     data-clip   folder in assets/film            data-frames  how many frames it has
     data-sub    captions: "from-to:text", 0 to 1 through the scene. Text that starts with # is a title
     data-link   how the scene before turns into this one. "same": this scene starts on the very picture the last
                 one ended on, so it only brightens. "dark": the light goes out, then this scene lights up
     data-start  the frame that stands for the start of the scene with "reduce motion"
     data-hall   "in": starts in the seats and moves into the screen. "out": the way back, with data-credits
   Between two reels the last frame stays, dark and out of focus, and the text (.part) moves over it. A .part with
   data-fade lets it go fully black.

   Like an old film it draws 12 pictures a second, and nothing at all while the picture stands still behind text.
   With "reduce motion" there is no opening, no flicker, and each scene is two still pictures. */
(function(){
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches, root=document.documentElement;
  var $=function(i){ return document.getElementById(i); }, DIR='assets/film/';
  var cv=$('film'), g=cv.getContext('2d'), cap=$('cap'), W=0, H=0, D=1;
  var F=document.createElement('canvas'), f=F.getContext('2d'), FW=1280, FH=720; F.width=FW; F.height=FH;
  var S1=document.createElement('canvas'), S2=document.createElement('canvas'); S1.width=80; S1.height=45; S2.width=320; S2.height=180;
  var NP=10;                                                       /* projector frames: one fifth of a turn */
  var SCR={x:.34133,y:.31677,w:.31734,h:.31733};                   /* where the screen sits in the hall picture */
  var OPEN=7.4, CUT=3.3;                                           /* seconds: whole opening, cut to the hall */
  var DIM=.8;                                                      /* how dark the picture is behind text */
  var opening=false, ready=false, moving=false, t0=0, tick=0, last=-1, raf=0, held='', text='';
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
    var d=el.dataset;
    return {el:el,clip:d.clip,n:+d.frames||0,hall:d.hall,link:d.link,start:+d.start||0,frames:null,
      credits:(d.credits||'').split('|').filter(Boolean).map(function(c){ return c.split(':'); }),
      subs:(d.sub||'').split('|').filter(Boolean).map(function(s){ var a=s.indexOf(':'), r=s.slice(0,a).split('-'); return [+r[0],+r[1],s.slice(a+1)]; })};
  });
  var first=reels[0], fades=[].slice.call(document.querySelectorAll('[data-fade]')), hOff=pic('hall-off'), hOn=pic('hall-on'), pOff, proj=[];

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
  /* the name, then the scene fading in over it. mix: 0 name, 1 scene. v: place in the scene */
  function scene(r,mix,v){
    film(function(){
      if(mix<1) words('NG SHUN YI','Digital Systems Engineer, Singapore',1-mix);
      if(mix>0&&r.frames){ var c=frame(r,Math.round(v*(r.n-1))); if(c){ f.globalAlpha=mix; f.drawImage(c,-6,-6,FW+12,FH+12); f.globalAlpha=1; } }
    });
  }
  /* the end of the credits, then "To be continued" */
  function roll(r,p){
    film(function(){
      var gap=170, y=FH*1.08-p/.66*(r.credits.length*gap+FH*1.1), end=ez((p-.64)/.14);
      f.textAlign='center'; f.textBaseline='middle';
      r.credits.forEach(function(c,i){
        f.fillStyle='#a9a9a9'; f.font='400 30px Outfit,sans-serif'; if('letterSpacing' in f) f.letterSpacing='0px'; f.fillText(c[0],FW/2,y+i*gap);
        f.fillStyle='#f3f3f3'; f.font='500 58px Outfit,sans-serif'; f.fillText(c[1],FW/2,y+i*gap+56,FW*.86); });
      if(end>0) words('To be continued','',end);
    });
  }

  /* ---- the room ---- */
  function projector(t){
    var z=1.02+.1*ez(t/CUT), on=t<.9?0:t<1.02?.55:t<1.14?.15:cl((t-1.14)/.25), cx=W<H?.6:.5;
    function cover(i){ var s=Math.max(W/i.naturalWidth,H/i.naturalHeight)*z, w=i.naturalWidth*s, h=i.naturalHeight*s; g.drawImage(i,cl(W/2-w*cx,W-w,0),cl(H/2-h*.4,H-h,0),w,h); }
    g.globalAlpha=ez(t/.7); if(has(pOff)) cover(pOff);
    if(on>0){ var p=proj[Math.floor(t*11)%NP]; g.globalAlpha=on*R(.95,1); if(has(p)) cover(p); }
    g.globalAlpha=1; white(ez((t-CUT+.45)/.45));
  }
  function white(w){ if(w>0){ g.fillStyle='rgba(235,235,235,'+w*.9+')'; g.fillRect(0,0,W,H); } }
  /* e: 0 in the seats, 1 the screen fills the window. house: wall lamps. lamp: projector. lum: how bright the film is */
  function hall(e,house,lamp,lum){
    var iw=1600, ih=900, end=Math.min(W/16,H/9)*16;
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
  function full(al){ var w=Math.min(W/16,H/9)*16, h=w*9/16, b={x:(W-w)/2,y:(H-h)/2,w:w,h:h}; g.globalAlpha=al===undefined?1:al; g.drawImage(F,b.x,b.y,b.w,b.h); g.globalAlpha=1; return b; }
  /* put the picture out of focus and in the dark, to read text on. It then fills the window, whatever its shape */
  function blur(src,k){
    if(k<=0) return;
    var a=S1.getContext('2d'), b=S2.getContext('2d'), s=src===F?Math.max(W/FW,H/FH):0, w=s?FW*s:W, h=s?FH*s:H;
    a.drawImage(src,0,0,80,45); b.imageSmoothingQuality='high'; b.drawImage(S1,0,0,320,180);
    g.imageSmoothingQuality='high'; g.globalAlpha=k; g.drawImage(S2,(W-w)/2,(H-h)/2,w,h); g.globalAlpha=1; dark(DIM*k);
  }
  function dark(k){ if(k>0){ g.fillStyle='rgba(5,5,5,'+cl(k)+')'; g.fillRect(0,0,W,H); } }
  function caption(s,b){
    if(text!==s){ text=s; var big=s.charAt(0)==='#'; if(s){ cap.textContent=big?s.slice(1):s; cap.classList.toggle('big',big); } cap.classList.toggle('on',!!s); }
    if(b) cap.style.top=(H-(b.y+b.h)>90?b.y+b.h+18:b.y+b.h*(cap.classList.contains('big')?.76:.86))+'px';
  }

  /* one scene at p, 0 to 1 through its reel. Returns where the film is in the window */
  function play(r,p,say){
    var b, v, mix=1;
    if(r.hall==='out'){
      if(still) p=1; roll(r,p); var up=ez((p-.52)/.36);
      return hall(1-ez((p-.1)/.5),.2+1.3*up,1-.45*up,.5);
    }
    if(r.hall){
      if(still) p=p<.3?0:p<.65?.42:1;
      mix=ez((p-.33)/.08); v=cl((p-.42)/.52); scene(r,mix,v); b=hall(ez(p/.25),.2,1,.5);
    } else { v=cl(p/.96); if(still) v=p<.35?r.start/(r.n-1):1; scene(r,1,v); b=full(); }
    if(say){ var t=''; if(mix>.6) r.subs.forEach(function(s){ if(v>=s[0]&&v<=s[1]) t=s[2]; }); caption(t,b); }
    return b;
  }
  /* returns true while something on the picture moves by itself */
  function paint(now){
    if(!W) return; tick++;
    if(opening){
      var t=(now-t0)/1000;
      if(t>=OPEN) finish();
      else {
        clear(); held='';
        if(t<CUT){ projector(t); return true; }
        var k=(t-CUT-1)/.95, count=k>=0&&k<2.999;           /* lamps go down, then 3, 2, 1, then the name */
        if(count) film(function(){ leader(k); }); else if(k>=0) scene(first,0,0);
        hall(0,.95-.75*ez((t-CUT)/1.2),k<0?0:cl((k+.02)*8),k<0?0:count?1:.5); white(1-ez((t-CUT)/.35)); return true;
      }
    }
    var vh=innerHeight, tops=reels.map(function(r){ return r.el.getBoundingClientRect().top; }), i=0;
    while(i<reels.length-1&&tops[i+1]<=0) i++;
    var r=reels[i], n=reels[i+1], over=-tops[i]-(r.el.offsetHeight-vh);     /* how far past the end of this scene */
    if(i===0) root.classList.toggle('moved',-tops[0]>vh*.25);
    if(over<=0){ clear(); held=''; play(r,cl(-tops[i]/Math.max(1,r.el.offsetHeight-vh)),true); return !still; }
    caption('');
    var dim=ez(over/vh/.6), q=n?cl(1-tops[i+1]/vh):0, off=0;
    fades.forEach(function(e){ /* only the text after this scene */ var a=e.getBoundingClientRect(); if(a.top<vh&&a.top>tops[i]) off=Math.max(off,ez((1-a.top/vh)/.9)); });
    var key=[i,dim,q,off,W,H].join(); if(key===held) return false;
    var l=r.n?r.frames&&r.frames[r.n-1]:hOn; held=has(l)?key:'';            /* draw again once the frame is here */
    clear();
    if(n&&n.link==='same'&&q>.3){ play(n,0); blur(F,1-ez((q-.3)/.6)); return !still; }
    if(n&&n.link!=='same'&&q>.5){ if(n.hall==='out') play(n,0); else { scene(n,1,0); full(ez((q-.5)/.45)); } return !still; }
    play(r,1); blur(r.hall==='out'?cv:F,dim); dark(Math.max(off,n&&n.link!=='same'?ez(q/.48):0));
    return !still&&dim<1;
  }
  function clear(){ g.setTransform(D,0,0,D,0,0); g.globalAlpha=1; g.fillStyle='#050505'; g.fillRect(0,0,W,H); }

  function draw(n){ last=n; var m=!!paint(n)||opening; if(m!==moving){ moving=m; hush(); } }
  function loop(n){
    raf=0; if(document.hidden) return;
    if(n-last>(opening&&(n-t0)/1000<CUT?40:80)) draw(n);
    if(moving) raf=requestAnimationFrame(loop);
  }
  function wake(){ if(ready&&!raf) raf=requestAnimationFrame(loop); }
  function load(r){ if(r.frames||!r.n) return; r.frames=[];
    /* the last frame first (it stays behind the text), then every eighth, so a fast scroller sees the whole scene early */
    function get(i){ if(!r.frames[i]) (r.frames[i]=pic(r.clip+'/'+i)).onload=function(){ if(still||!i||i===r.n-1){ held=''; if(ready&&!opening) draw(performance.now()); } }; }
    get(r.n-1); [8,4,2,1].forEach(function(s){ for(var i=0;i<r.n;i+=s) get(i); });
  }
  function size(){ W=cv.clientWidth; H=cv.clientHeight; D=Math.min(1.5,devicePixelRatio||1); cv.width=W*D; cv.height=H*D; held=''; if(ready) draw(performance.now()); }

  /* ---- the opening ---- */
  function mark(on){ opening=on; root.classList.toggle('opening',on); }
  function finish(){ if(opening){ mark(false); wake(); dispatchEvent(new Event('filmready')); } }
  function begin(){
    if(!pOff){ pOff=pic('proj-off'); for(var i=0;i<NP;i++) proj.push(pic('proj-'+i)); }
    scrollTo({top:0,behavior:'instant'}); root.classList.remove('moved'); caption('');
    mark(true); t0=performance.now()+1e7;                    /* black until the projector pictures are here */
    var go=function(){ if(opening){ t0=performance.now(); wake(); } };
    Promise.race([Promise.all([pOff].concat(proj).map(function(i){ return i.decode().catch(function(){}); })),new Promise(function(r){ setTimeout(r,4000); })]).then(go);
  }
  $('skip').addEventListener('click',finish);
  window.Film={begin:begin};                               /* for the play button (tour.js) */
  $('go').addEventListener('click',function(){ scrollTo({top:(first.el.offsetHeight-innerHeight)*.42,behavior:still?'auto':'smooth'}); });
  var ran=0;
  addEventListener('scroll',function(){ if(!ready) return; if(opening&&scrollY>8) finish(); var n=performance.now(); if(!opening&&n-ran>15){ ran=n; draw(n); } wake(); },{passive:true});
  addEventListener('scrollend',function(){ if(ready&&!opening) draw(performance.now()); });
  document.addEventListener('visibilitychange',function(){ hush(); wake(); });
  if('ResizeObserver' in window) new ResizeObserver(size).observe(cv); else { addEventListener('resize',size); size(); }
  /* a scene's frames load a screen or two before it is needed, or its text is */
  var near=new IntersectionObserver(function(l){ l.forEach(function(x){ if(x.isIntersecting) reels.forEach(function(r,i){
    var e=x.target; if(r.el===e||(r.el.compareDocumentPosition(e)&4&&(!reels[i+1]||reels[i+1].el.compareDocumentPosition(e)&2))) load(r); }); }); },{rootMargin:'130% 0px'});

  /* ---- the projector sound: made in code, off until asked for ---- */
  var ac=null, vol=null, snd=false;
  function hush(){ if(vol) vol.gain.setTargetAtTime(snd&&!document.hidden?(moving?.4:.13):0,ac.currentTime,.15); }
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
    ready=true; size(); root.classList.add('ready');
    if(!still&&!seenIt&&scrollY<8&&(!location.hash||location.hash==='#top')) begin();
    wake(); [].forEach.call(document.querySelectorAll('.reel,.part'),function(e){ near.observe(e); });
  });
})();
