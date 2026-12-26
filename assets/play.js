/* The play/pause button for anything that steps through a list by itself. The button is its own progress bar:
   it fills in `ms`, then next() runs and it starts again. It waits, half filled, while hold() is true, the tab is
   hidden or the loading screen is up. Returns stop(), for when the visitor picks something themselves. */
function Autoplay(btn,ms,hold,next,changed){
  var label=btn.querySelector('.lbl'), on=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fill=btn.querySelector('.fill').animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:ms,fill:'both'});
  fill.pause();
  fill.onfinish=function(){ next(); fill.currentTime=0; sync(); };
  function sync(){
    var go=on&&!document.hidden&&!hold()&&!document.documentElement.classList.contains('loading');
    if(go!==(fill.playState==='running')) go?fill.play():fill.pause();
  }
  function set(v){ on=v; label.textContent=on?'Pause':'Play'; btn.classList.toggle('off',!on); if(changed) changed(on); sync(); }
  btn.addEventListener('click',function(){ set(!on); });
  setInterval(sync,150);
  set(on);
  return function(){ set(false); fill.currentTime=0; };
}
