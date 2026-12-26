/* Full-screen sections (home and products pages). Each .panel follows a zero-height .at marker that carries its id. */
(function(){
  /* sections: hold, open, and colour the nav */
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav=document.querySelector('.nav'), root=document.documentElement;
  var panels=[].slice.call(document.querySelectorAll('.panel')), marks=[].slice.call(document.querySelectorAll('.at')), queued=false;
  if(!still) root.classList.add('js');
  ['.fall li','.tile','.place','.plan span','.steps li'].forEach(function(q){ [].forEach.call(document.querySelectorAll(q),function(e,i){ e.style.setProperty('--i',i); }); });
  function frame(){
    queued=false;
    var vh=innerHeight, cur=0;
    marks.forEach(function(m,i){
      var y=m.getBoundingClientRect().top, open=Math.max(0,Math.min(1,(1-y/vh)/.86));
      if(i&&!still){ panels[i].style.setProperty('--open',open.toFixed(4)); panels[i].style.opacity=y>vh-2?0:1; }
      if(y<vh*.45) panels[i].classList.add('in');
      if(y<36) cur=i;
    });
    [].forEach.call(nav.querySelectorAll('ul a[href^="#"]'),function(a){ a.getAttribute('href')==='#'+marks[cur].id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'); });
    var c=getComputedStyle(panels[cur]);
    nav.style.setProperty('--nbg',c.backgroundColor); nav.style.setProperty('--nink',c.color);
  }
  function ask(){ if(!queued){ queued=true; requestAnimationFrame(frame); } }
  /* a section taller than the screen scrolls to its end before it holds */
  function fit(){ panels.forEach(function(p){ p.style.setProperty('--h',p.offsetHeight+'px'); }); ask(); }
  if('ResizeObserver' in window){ var ro=new ResizeObserver(fit); panels.forEach(function(p){ ro.observe(p); }); }
  addEventListener('scroll',ask,{passive:true}); addEventListener('resize',fit); fit(); frame();
  /* never rest half open: when scrolling stops mid-change, finish it in the direction of travel. A nudge under
     60px goes back, so reaching the end of a long section does not throw the reader out of it */
  var last=scrollY, down=true;
  addEventListener('scroll',function(){ if(scrollY!==last){ down=scrollY>last; last=scrollY; } },{passive:true});
  addEventListener('scrollend',function(e){
    if(still||e.target!==document) return;
    var vh=innerHeight;
    marks.forEach(function(m,i){
      var y=m.getBoundingClientRect().top;
      if(!i||y<2||y>vh-2) return;
      var on=down?vh-y>60:y<60;
      scrollTo({top:scrollY+(on?y:y-vh),behavior:'smooth'});
    });
  });
  /* Tab can reach a control in a held section that is covered: bring that section back */
  document.addEventListener('focusin',function(e){
    var p=e.target.closest('.panel'); if(still||!p||!e.target.matches(':focus-visible')) return;
    var i=panels.indexOf(p), at=marks[i].getBoundingClientRect().top+scrollY, inside=e.target.getBoundingClientRect().top-p.getBoundingClientRect().top;
    var y=at+Math.max(0,Math.min(inside-innerHeight/2,p.offsetHeight-innerHeight));
    if(Math.abs(y-scrollY)>innerHeight*.3) scrollTo({top:y});
  });
})();
