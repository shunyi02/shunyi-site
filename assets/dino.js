/* The footer dino: dribbles a ball along its track while the footer is on screen (CSS). Clicking it makes it
   run to the hoop at the right end and dunk, then rest there; clicking again sends it running back. So the
   click still stops the moving dino, as before. Hovering it also pauses it (styles.css). */
(function(){
  var dino=document.querySelector('.dino'), track=document.querySelector('.dino-track');
  if(!dino||!track) return;
  var ball=dino.querySelector('.ball'), net=track.querySelector('.hoop .net'), busy=false;
  var RUN=4.5; // seconds for one length of the track, the dino-x keyframes in styles.css
  function hoopX(){ return track.clientWidth-70; } // must match the turn point in dino-x

  function rest(x){
    track.classList.add('rest'); track.classList.remove('dunking');
    dino.style.transform='translateX('+x+'px)';
    dino.setAttribute('aria-pressed','true'); dino.setAttribute('aria-label','Let the dino run');
  }
  function run(){
    // pick the running loop up at the hoop end, where the dino turns to head back left
    dino.style.transform=''; track.classList.remove('rest');
    dino.style.animationDelay='-'+RUN+'s';
    dino.setAttribute('aria-pressed','false'); dino.setAttribute('aria-label','Make the dino dunk and rest');
  }
  function dunk(){
    var x0=dino.getBoundingClientRect().left-track.getBoundingClientRect().left, x1=hoopX();
    var dash=Math.max(.15,Math.abs(x1-x0)/(x1/RUN)), jump=.6, total=(dash+jump)*1000, at=dash/(dash+jump);
    busy=true; track.classList.add('dunking');
    var a=dino.animate([
      {transform:'translateX('+x0+'px)'},
      {transform:'translateX('+x1+'px)',offset:at},
      {transform:'translate('+x1+'px,-22px)',offset:at+(1-at)*.45},
      {transform:'translateX('+x1+'px)'}
    ],{duration:total,easing:'linear',fill:'forwards'});
    // the ball goes up with the jump, over the rim, then drops through the net
    ball.animate([{transform:'translateY(0)'},{transform:'translateY(-24px)',offset:.45},{transform:'translateY(0)'}],
      {duration:jump*1000,delay:dash*1000,easing:'ease-in-out'});
    if(net) net.animate([{transform:'scaleY(1)'},{transform:'scaleY(.55)'},{transform:'scaleY(1)'}],
      {duration:300,delay:(dash+jump*.45)*1000});
    a.onfinish=function(){ rest(x1); a.cancel(); busy=false; };
  }
  dino.addEventListener('click',function(){
    if(busy) return;
    if(track.classList.contains('rest')) run(); else dunk();
  });
  if(!('IntersectionObserver' in window)){ track.classList.add('on'); return; }
  new IntersectionObserver(function(es){ track.classList.toggle('on',es[0].isIntersecting); }).observe(track);
})();
