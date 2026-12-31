/* The play button: scrolls through the whole home page like a film, about two minutes. Scenes run at a steady
   speed, text sections stop for reading, the jobs open one by one, the credits roll, and it ends at Contact.
   A scroll, tap or key pauses it; pressing play goes on from wherever the page is. At the end it is a replay
   button, opening included. Removed with "reduce motion". */
(function(){
  var btn=document.getElementById('tour'), big=document.getElementById('bigplay'), root=document.documentElement;
  if(!btn) return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ btn.remove(); big.remove(); return; }
  var blocks=[].slice.call(document.querySelectorAll('.reel,.part')), last=blocks[blocks.length-1];
  var jobs=[].slice.call(document.querySelectorAll('.jobs details')), ring=btn.querySelector('.ring');
  var SCENE={work:16,awards:8,'lobby-walk':19,desk:20,'':10};             /* seconds for each scene, by its data-clip */
  var READ={work:4.5,hackathons:3.5,products:1.5,delivery:6};      /* seconds to stop at the top of a section */
  var PAN={hackathons:9,products:5,background:8};                  /* seconds to move one screen down in it */
  var on=false, again=false, raf=0, before=0, seg=null, todo=null, at=0, lock=null;

  function top(el){ return el.getBoundingClientRect().top+scrollY; }
  function end(el){ return top(el)+Math.max(0,el.offsetHeight-innerHeight); }
  function ease(u){ return u*u*(3-2*u); }
  function line(u){ return u; }

  /* what is left of one block, as steps: {to: where, s: seconds, how: easing}. No "to" means stand still */
  function steps(el){
    var out=[], y=scrollY, a=top(el), b=end(el), id=el.id;
    if(el.classList.contains('reel')){
      if(y<a-2) out.push({to:function(){ return top(el); },s:2.6*Math.min(1,(a-y)/innerHeight)+.1,how:ease});
      out.push({to:function(){ return end(el); },s:SCENE[el.dataset.clip]*(b-Math.max(a,y))/Math.max(1,b-a),how:line});
      return out;
    }
    if(id==='background'){                                         /* the credits never stop: straight on to the next scene */
      var next=blocks[blocks.indexOf(el)+1]; return [{to:function(){ return top(next); },s:PAN[id]*(top(next)-y)/innerHeight,how:line}];
    }
    if(y<a-2) out.push({to:function(){ return top(el); },s:2,how:ease});
    if(el===last) return out;
    if(id==='work'){
      jobs.slice(Math.max(0,jobs.findIndex(function(d){ return d.open; }))).forEach(function(d,i){
        if(i) out.push({go:function(){ d.open=true; },s:.6});
        out.push({to:function(){ return Math.max(Math.min(top(el),end(el)),Math.min(end(el),top(d)+d.offsetHeight-innerHeight*.82)); },s:.8,how:ease},{s:READ.work});
      });
      return out;
    }
    out.push({s:READ[id]||4});
    if(b>Math.max(a,y)+4) out.push({to:function(){ return end(el); },s:(PAN[id]||9)*(b-Math.max(a,y))/innerHeight,how:line},{s:1.5});
    return out;
  }
  function next(){
    while(!todo.length){
      while(at<blocks.length-1&&scrollY>=end(blocks[at])-2) at++;  /* skip what the page is already past */
      if(blocks[at]===last&&scrollY>=top(last)-3||at>=blocks.length) return null;
      todo=steps(blocks[at]); if(blocks[at]!==last) at++;
    }
    var s=todo.shift(); if(s.go) s.go(); s.t=0; s.from=scrollY; return s;
  }
  function run(now){
    raf=0; if(!on) return;
    var dt=Math.min(60,now-before)/1000; before=now;
    if(seg.want!==undefined&&Math.abs(scrollY-seg.want)>60) return stop();   /* someone dragged the scroll bar */
    seg.t+=dt; var u=seg.s>0?Math.min(1,seg.t/seg.s):1;
    if(seg.to){ var y=seg.from+(seg.to()-seg.from)*seg.how(u); scrollTo({top:y,behavior:'instant'}); seg.want=scrollY; }
    if(u>=1&&!(seg=next())){ stop(); return; }
    raf=requestAnimationFrame(run);
  }
  function done(){ return scrollY>=Math.min(top(last),root.scrollHeight-innerHeight)-4; }
  function show(){
    var fin=!on&&done(); btn.dataset.is=on?'pause':fin?'again':'play';
    btn.title=on?'Pause':fin?'Play again':'Play'; btn.setAttribute('aria-label',on?'Pause the film':fin?'Play the film again':'Play the whole page as a film');
    ring.style.strokeDashoffset=100-100*Math.min(1,scrollY/Math.max(1,top(last)));
  }
  function start(){
    if(on) return; on=true; at=0; todo=[]; root.classList.add('touring'); seg=next();
    if(!seg) return stop();
    before=performance.now(); raf=requestAnimationFrame(run); show();
    /* keep a phone's screen awake while it plays */
    try{ navigator.wakeLock.request('screen').then(function(l){ if(on) lock=l; else l.release(); },function(){}); }catch(e){}
  }
  function stop(){ on=again=false; cancelAnimationFrame(raf); raf=0; root.classList.remove('touring'); if(lock){ lock.release(); lock=null; } show(); }

  function press(){
    if(on) return stop();
    if(done()&&window.Film){ again=true; jobs.forEach(function(d,i){ d.open=!i; }); window.Film.begin(); return; }
    start();
  }
  btn.addEventListener('click',press); big.addEventListener('click',press);
  addEventListener('filmready',function(){ if(again){ again=false; if(scrollY<8) start(); } });   /* the opening has ended */
  function mine(e){ return e.target.closest&&e.target.closest('#tour,#bigplay,#snd'); }
  ['wheel','touchstart','pointerdown','keydown'].forEach(function(n){ addEventListener(n,function(e){ if((on||again)&&!mine(e)&&!(again&&e.target.closest&&e.target.closest('#skip'))) stop(); },{passive:true}); });
  document.addEventListener('visibilitychange',function(){ if(document.hidden&&on) stop(); });
  addEventListener('scroll',show,{passive:true}); addEventListener('resize',show); show();
})();
