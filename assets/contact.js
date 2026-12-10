/* Contact card: the email address never appears in the page. It is kept reversed in two parts
   (data-a, data-b) and joined only when someone clicks, so bots reading the HTML find no address.
   Send email opens the visitor's email app; Copy address puts it on the clipboard, or shows it in
   the card when the clipboard is blocked. */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* a small "+1" that floats up from the button, like a game reward */
  function pop(b,text){
    if(reduce) return;
    var p=document.createElement('span'); p.className='plus'; p.setAttribute('aria-hidden','true'); p.textContent=text;
    p.style.left=b.offsetLeft+b.offsetWidth/2+'px'; p.style.top=b.offsetTop+'px';
    b.parentNode.appendChild(p); setTimeout(function(){ p.remove(); },900);
  }
  function addr(b){
    var r=function(t){return t.split('').reverse().join('')};
    return r(b.getAttribute('data-a'))+'@'+r(b.getAttribute('data-b'));
  }
  [].forEach.call(document.querySelectorAll('.mail[data-a]'),function(b){
    b.addEventListener('click',function(){ pop(b,'+1 Message'); location.href='mailto:'+addr(b); });
  });
  [].forEach.call(document.querySelectorAll('.copy[data-a]'),function(b){
    var label=b.textContent;
    b.addEventListener('click',function(){
      var a=addr(b);
      function done(){ pop(b,'+1 Copied'); b.textContent='Copied'; setTimeout(function(){ b.textContent=label; },1600); }
      function show(){ var v=b.closest('.link-card').querySelector('.v'); if(v) v.textContent=a; }
      try{ navigator.clipboard.writeText(a).then(done,show); }catch(e){ show(); }
    });
  });
})();
