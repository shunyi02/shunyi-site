/* The loading screen: dots gather into the page's own heading, exactly where it stands, then the screen slides
   away and the real heading is underneath. Home shows it every time, products only when it is
   the first page of a visit (the script in each <head> decides). It waits for the
   font, 2.5 seconds at most, and any click, key, scroll or touch skips it. */
(function(){
  var root=document.documentElement, load=document.querySelector('.load'), done=false;
  if(!root.classList.contains('loading')){ load.remove(); return; }
  /* a reload halfway down would put the reader back there: start from the top, where the heading is */
  function up(){ if(!done) scrollTo({top:0,behavior:'instant'}); }
  up(); addEventListener('load',up);
  var picture=Dots(load.firstElementChild,function(W,H,t){
    var h=document.querySelector('h1'), cs=getComputedStyle(h);
    return [[[1,function(){ return [t.R(0,W),t.R(0,H)]; }]],[[1,t.shape(function(g){
      g.font=cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily; g.letterSpacing=cs.letterSpacing; g.fillStyle='#fff';
      var rise=g.measureText('H').fontBoundingBoxAscent, walk=document.createTreeWalker(h,NodeFilter.SHOW_TEXT), r=document.createRange();
      while(walk.nextNode()){ r.selectNodeContents(walk.currentNode); var b=r.getBoundingClientRect(); if(b.width) g.fillText(walk.currentNode.data,b.left,b.top+scrollY+rise,b.width+1); }
    },0,0,W,H),1]]];
  });
  var skips=['pointerdown','keydown','wheel','touchstart'];
  function end(){
    if(done) return; up(); done=true;
    skips.forEach(function(e){ removeEventListener(e,end); });
    load.classList.add('out'); root.classList.remove('loading'); root.classList.add('loaded');
    load.animate([{clipPath:'inset(0)'},{clipPath:'inset(0 0 0 100%)'}],{duration:750,easing:'cubic-bezier(.7,0,.2,1)',fill:'forwards'}).onfinish=function(){ load.remove(); };
  }
  skips.forEach(function(e){ addEventListener(e,end,{passive:true}); });
  var font=document.fonts?document.fonts.load('600 100px Outfit'):Promise.resolve(), wait=new Promise(function(r){ setTimeout(r,2500); });
  function gather(){ picture(1); setTimeout(end,1500); }
  Promise.race([font,wait]).then(gather,gather);
})();
