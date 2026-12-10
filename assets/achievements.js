/* Achievements: small game-style toasts for things a visitor does on the site. Kept in sessionStorage so
   the count carries between pages in one visit; cleared when the tab closes, never sent anywhere. Other scripts unlock one with dispatchEvent(new CustomEvent('achieve',{detail:id})). */
(function(){
  var LIST={
    explorer:['Explorer','Jumped in from a 3D scene'],
    loadout:['Loadout picked','Opened a skill kit'],
    tamer:['Dino tamer','Paused the footer dino'],
    finisher:['Completionist','Made it to the contact section'],
    release:['Release approved','Played an agent run through to live'],
    collector:['Card collector','Flipped every product card'],
    trophy:['Trophy hunter','Opened the trophy room']
  };
  var total=Object.keys(LIST).length, got={}, n=0, timer;
  try{ got=JSON.parse(sessionStorage.getItem('ach'))||{}; n=Object.keys(got).length; }catch(e){}
  var box=document.createElement('div');
  box.className='ach'; box.setAttribute('role','status'); box.setAttribute('aria-live','polite'); box.hidden=true;
  document.body.appendChild(box);

  function unlock(id){
    if(!LIST[id]||got[id]) return;
    got[id]=1; n++;
    try{ sessionStorage.setItem('ach',JSON.stringify(got)); }catch(e){}
    box.innerHTML='';
    var count=document.createElement('span'); count.className='ach-n'; count.textContent=n+'/'+total;
    var body=document.createElement('span'); body.className='ach-b';
    var head=document.createElement('small'); head.textContent='Achievement unlocked';
    var name=document.createElement('b'); name.textContent=LIST[id][0];
    var what=document.createElement('span'); what.textContent=LIST[id][1];
    body.append(head,name,what); box.append(count,body);
    box.hidden=false; box.classList.remove('out');
    clearTimeout(timer);
    timer=setTimeout(function(){ box.classList.add('out'); timer=setTimeout(function(){ box.hidden=true; },300); },4200);
  }
  addEventListener('achieve',function(e){ unlock(e.detail); });

  document.addEventListener('click',function(e){
    if(e.target.closest('.dino')) unlock('tamer');
  });
  var contact=document.getElementById('contact');
  if(contact&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){ if(es[0].isIntersecting){ unlock('finisher'); io.disconnect(); } },{threshold:.35});
    io.observe(contact);
  }
})();
