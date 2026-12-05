/* Toptal UI layer: mobile menu built from the page's own nav links (no duplicate markup to maintain). */
(function(){
  var h=document.querySelector('header.pf-top,header.top');
  var nav=h&&h.querySelector('nav');
  if(!nav)return;
  var wrap=h.querySelector('.pf-wrap,.wrap')||h;
  var cta=wrap.querySelector('.pf-btn,.btn-primary,.hire-btn');
  if(cta)cta.classList.add('nav-cta');
  var btn=document.createElement('button');
  btn.type='button';btn.className='nav-toggle';btn.setAttribute('aria-expanded','false');
  btn.setAttribute('aria-controls','mnav');btn.setAttribute('aria-label','Menu');
  btn.innerHTML='<svg class="b" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg><svg class="x" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  wrap.appendChild(btn);
  var panel=document.createElement('div');panel.id='mnav';panel.className='mnav';panel.hidden=true;
  function add(a,cls){var l=document.createElement('a');l.href=a.getAttribute('href');l.textContent=a.textContent.trim();if(cls)l.className=cls;panel.appendChild(l);}
  Array.prototype.forEach.call(nav.children,function(el){
    if(el.classList.contains('sd')){
      var t=el.querySelector('.sd-t');
      if(t){var g=document.createElement('span');g.className='mg';g.textContent=t.textContent.trim();panel.appendChild(g);}
      Array.prototype.forEach.call(el.querySelectorAll('.sd-m a'),function(a){add(a,'ms');});
    }else if(el.tagName==='A'){add(el);}
  });
  if(cta){var c=document.createElement('a');c.href=cta.getAttribute('href');c.target='_blank';c.rel='noopener';c.className='mcta';c.textContent=cta.textContent.trim()||'Hire me';panel.appendChild(c);}
  if(getComputedStyle(h).position==='static')h.style.position='relative';
  h.appendChild(panel);
  function set(o){btn.setAttribute('aria-expanded',o?'true':'false');panel.hidden=!o;}
  btn.addEventListener('click',function(){set(panel.hidden);});
  panel.addEventListener('click',function(e){if(e.target.tagName==='A')set(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden){set(false);btn.focus();}});
  window.addEventListener('resize',function(){if(window.innerWidth>1000)set(false);});
})();
