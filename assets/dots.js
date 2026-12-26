/* A picture made of dots that rearranges itself into the next picture.
   Dots(canvas, paint) returns show(i). paint(W,H,tools) returns the pictures; each is a list of parts:
   [share of the dots, point maker, bright?]. It is painted again whenever the canvas changes size.
   Drawing stops once the dots have settled, and wakes on a new picture or the mouse.
   With "reduce motion" the dots are placed straight away and never move. */
function Dots(cv,paint){
  var still=matchMedia('(prefers-reduced-motion: reduce)').matches, ctx=cv.getContext('2d');
  var dots=[], pics=[], W=0, H=0, cur=0, awake=0, looping=false, before=0, px=-999, py=-999;
  function R(a,b){ return a+Math.random()*(b-a); }
  var tools={
    R:R,
    disc:function(x,y,q){ return function(){ var a=R(0,6.283), d=q*(Math.random()<.45?1:Math.sqrt(Math.random())); return [x+Math.cos(a)*d,y+Math.sin(a)*d]; }; },
    line:function(x,y,u,v){ return function(){ var k=Math.random(); return [x+(u-x)*k+R(-1.5,1.5),y+(v-y)*k+R(-1.5,1.5)]; }; },
    box:function(x,y,w,h){ return function(){
      if(Math.random()<.5) return [R(x,x+w),R(y,y+h)];
      var k=R(0,2*(w+h)); return k<w?[x+k,y]:k<2*w?[x+k-w,y+h]:k<2*w+h?[x,y+k-2*w]:[x+w,y+k-2*w-h]; }; },
    /* a person with six agents circling them: centre, ring radii, size */
    team:function(x,y,rx,ry,u){
      var out=[[6,tools.disc(x,y-u*.13,u*.1),1],[9,function(){ var a=R(Math.PI,2*Math.PI), d=Math.random()<.4?1:Math.sqrt(Math.random()); return [x+Math.cos(a)*u*.19*d,y+u*.2+Math.sin(a)*u*.18*d]; },1]], q=u*.15;
      for(var i=0;i<6;i++){ var a=i*Math.PI/3; out.push([4,tools.box(x+Math.cos(a)*rx-q/2,y+Math.sin(a)*ry-q/2,q,q)]); }
      out.push([5,function(){ var a=R(0,6.283); return [x+Math.cos(a)*rx,y+Math.sin(a)*ry]; }]);
      return out;
    },
    /* the light parts of anything drawn on a canvas: text or an image */
    shape:function(draw,x,y,w,h){
      var c=document.createElement('canvas'), pts=[]; c.width=w=Math.max(1,w|0); c.height=h=Math.max(1,h|0);
      var g=c.getContext('2d'); draw(g,w,h);
      var a=g.getImageData(0,0,w,h).data;
      for(var j=0;j<h;j+=2) for(var i=0;i<w;i+=2){ var o=(j*w+i)*4; if(a[o+3]>128&&a[o]+a[o+1]+a[o+2]>250) pts.push([i,j]); }
      if(!pts.length) return tools.disc(x+w/2,y+h/2,Math.min(w,h)/2);
      return function(){ var p=pts[Math.random()*pts.length|0]; return [x+p[0]+R(0,2),y+p[1]+R(0,2)]; };
    }
  };
  function fill(parts){
    var sum=parts.reduce(function(a,q){ return a+q[0]; },0), out=[];
    parts.forEach(function(q){ for(var n=Math.round(q[0]/sum*dots.length);n>0;n--){ var c=q[1](); c.push(!!q[2]); out.push(c); } });
    while(out.length<dots.length) out.push(out[0].slice());
    for(var i=out.length-1;i>0;i--){ var j=Math.random()*(i+1)|0, h=out[i]; out[i]=out[j]; out[j]=h; }
    return out;
  }
  function build(){
    W=cv.clientWidth; H=cv.clientHeight; if(!W||!H) return;
    var dpr=Math.min(2,devicePixelRatio||1);
    cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    var n=W<700?3000:6500;
    while(dots.length<n) dots.push({x:R(0,W),y:R(0,H),k:R(.045,.14),s:R(1.2,2.4)}); dots.length=n;
    pics=paint(W,H,tools).map(fill);
    wake();
  }
  function wake(){
    if(!pics.length) return;
    awake=performance.now()+4500; if(looping) return;
    looping=true; before=performance.now(); requestAnimationFrame(draw);
  }
  function draw(t){
    var dt=Math.min(20,(t-before)/16.7), push=Math.min(3,dt)*.12, to=pics[Math.min(cur,pics.length-1)]; before=t;
    ctx.clearRect(0,0,W,H); ctx.fillStyle=getComputedStyle(cv).color;
    for(var bright=0;bright<2;bright++){
      ctx.globalAlpha=bright?1:.72;
      for(var i=0;i<dots.length;i++){
        var d=dots[i], g=to[i], s=d.s+bright*.5; if(!!g[2]!==!!bright) continue;
        if(still){ d.x=g[0]; d.y=g[1]; }
        else {
          var e=1-Math.pow(1-d.k,dt), dx=d.x-px, dy=d.y-py, m=dx*dx+dy*dy;
          d.x+=(g[0]+Math.sin(t/900+i)*2-d.x)*e; d.y+=(g[1]+Math.cos(t/1100+i)*2-d.y)*e;
          if(m<8100&&m>1){ m=Math.sqrt(m); d.x+=dx/m*(90-m)*push; d.y+=dy/m*(90-m)*push; }
        }
        ctx.fillRect(d.x,d.y,s,s);
      }
    }
    if(!still&&t<awake) requestAnimationFrame(draw); else looping=false;
  }
  if(!still){
    cv.parentNode.addEventListener('pointermove',function(e){ if(e.pointerType==='mouse'){ var r=cv.getBoundingClientRect(); px=e.clientX-r.left; py=e.clientY-r.top; wake(); } });
    cv.parentNode.addEventListener('pointerleave',function(){ px=py=-999; });
  }
  if('ResizeObserver' in window) new ResizeObserver(build).observe(cv); else build();
  if(document.fonts) document.fonts.ready.then(build); /* text and measured pictures need the real font */
  addEventListener('load',build);                      /* and image pictures need the image */
  return function(i){ if(i!==cur){ cur=i; wake(); } };
}
