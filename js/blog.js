(function(){
  /* ---------- Hub: live search across article cards ----------
     Matches word prefixes (so "index" finds "indexation"), expands common SEO
     abbreviations (gbp, cwv, ssr...), searches titles, keywords, section headings and FAQs,
     ranks the best matches first and restores the original order when the box is empty. */
  var q=document.getElementById('tb-q');
  if(q){
    var grid=document.querySelector('.tb-grid');
    var cards=[].slice.call(document.querySelectorAll('.tb-card[data-search]')),
        count=document.getElementById('tb-count'),
        empty=document.getElementById('tb-empty'),
        clear=document.getElementById('tb-clear'),
        spot=document.getElementById('tb-spot'),
        cats=document.getElementById('tb-cats'),
        band=document.querySelector('[data-band]'),
        live=document.getElementById('tb-live'),
        liveT=document.getElementById('tb-live-t'),
        results=document.getElementById('tb-results');
    var SYN={
      'gbp':['google business profile'],'gmb':['google business profile'],'cwv':['core web vitals'],'lcp':['core web vitals','lcp'],
      'ssr':['server-side rendering','ssr'],'csr':['client-side rendering','csr'],'woo':['woocommerce'],'ecom':['ecommerce'],
      'sku':['product','catalog'],'sku\'s':['product','catalog'],'ai':['ai'],'llm':['llm','ai'],'gsc':['search console'],
      'nap':['nap','citations'],'maps':['map pack','local'],'algo':['algorithm','update'],'updates':['update'],
      'penalty':['spam','scaled content'],'audit':['audit'],'schema':['schema','structured data','json-ld'],'jsonld':['json-ld','schema']
    };
    var norm=function(t){return t.toLowerCase().replace(/[\u2018\u2019]/g,"'").replace(/e[\s\-]commerce/g,'ecommerce').replace(/[^a-z0-9.\-'\s]/g,' ')};
    cards.forEach(function(c){
      c._t=norm(c.getAttribute('data-title')||'');
      c._k=norm(c.getAttribute('data-keys')||'');
      c._s=norm(c.getAttribute('data-search')||'');
      c._i=cards.indexOf(c);
    });
    var wordHit=function(hay,t){
      /* t at a word boundary: start of string or after a non-alphanumeric char */
      var i=-1;
      while((i=hay.indexOf(t,i+1))>-1){
        if(i===0||/[^a-z0-9]/.test(hay.charAt(i-1)))return true;
      }
      return false;
    };
    var termScore=function(c,term){
      var alts=[term].concat(SYN[term]||[]),best=0;
      alts.forEach(function(a){
        var s=0;
        if(wordHit(c._t,a))s=Math.max(s,6);
        if(wordHit(c._k,a))s=Math.max(s,4);
        if(wordHit(c._s,a))s=Math.max(s,2);
        /* longer fragments may match inside a word, e.g. "commerce" in "ecommerce" */
        if(!s&&a.length>=5&&c._s.indexOf(a)>-1)s=1;
        if(s>best)best=s;
      });
      return best;
    };
    var run=function(){
      var raw=q.value,terms=norm(raw).split(/\s+/).filter(Boolean),n=0;
      var scored=cards.map(function(c){
        var total=0,ok=true;
        terms.forEach(function(t){var sc=termScore(c,t);if(!sc)ok=false;total+=sc});
        /* whole phrase in the title or keywords is the strongest signal */
        if(ok&&terms.length>1){var ph=terms.join(' ');if(c._t.indexOf(ph)>-1)total+=8;else if(c._k.indexOf(ph)>-1)total+=5}
        return {c:c,ok:ok,score:total};
      });
      scored.forEach(function(r){r.c.hidden=!r.ok;if(r.ok)n++});
      var order=scored.filter(function(r){return r.ok}).sort(function(a,b){return terms.length?(b.score-a.score||a.c._i-b.c._i):(a.c._i-b.c._i)});
      var anchor=spot&&spot.parentNode===grid?spot:null;
      order.forEach(function(r){grid.insertBefore(r.c,anchor)});
      if(spot)spot.hidden=terms.length>0;
      /* while searching, pull the results up under the search box instead of leaving them below the topic tiles */
      if(cats)cats.hidden=terms.length>0;
      if(band)band.hidden=terms.length>0;
      if(live){
        live.hidden=!terms.length;
        if(terms.length)liveT.textContent=n?(n+(n===1?' article matches':' articles match')+' \u201c'+raw.trim()+'\u201d.'):'No article matches \u201c'+raw.trim()+'\u201d.';
      }
      count.textContent=terms.length?('Showing '+n+' of '+cards.length+' articles for \u201c'+raw.trim()+'\u201d'):('Showing '+n+' of '+cards.length+' articles');
      empty.hidden=n>0;clear.hidden=!q.value;
      var s=empty.querySelector('strong');if(s)s.textContent=q.value?'\u201c'+q.value.trim()+'\u201d':'this search';
      try{var u=new URL(location.href);if(terms.length)u.searchParams.set('q',raw.trim());else u.searchParams.delete('q');history.replaceState(null,'',u)}catch(e){}
    };
    q.addEventListener('input',run);
    q.closest('form').addEventListener('submit',function(e){e.preventDefault();run();if(results)results.scrollIntoView({behavior:'smooth',block:'start'})});
    clear.addEventListener('click',function(){q.value='';run();q.focus()});
    var rs=document.getElementById('tb-reset');if(rs)rs.addEventListener('click',function(){q.value='';run();q.focus()});
    [].forEach.call(document.querySelectorAll('.tb-sugg button'),function(b){b.addEventListener('click',function(){q.value=b.getAttribute('data-q');run();if(results)results.scrollIntoView({behavior:'smooth',block:'start'})})});
    document.addEventListener('keydown',function(e){
      if(e.key==='/'&&document.activeElement!==q&&!/input|textarea/i.test(document.activeElement.tagName)){e.preventDefault();q.focus()}
      if(e.key==='Escape'&&document.activeElement===q&&q.value){q.value='';run()}
    });
    var p=new URLSearchParams(location.search).get('q');if(p)q.value=p;
    run();
  }
  /* ---------- Article: copy link ---------- */
  var cp=document.getElementById('tb-copy');
  if(cp){
    cp.addEventListener('click',function(){
      var done=function(){var o=cp.innerHTML;cp.innerHTML='<span class="ok">Copied</span>';setTimeout(function(){cp.innerHTML=o},1600)};
      if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(location.href.split('#')[0]).then(done,function(){})}
      else{var t=document.createElement('textarea');t.value=location.href.split('#')[0];document.body.appendChild(t);t.select();try{document.execCommand('copy');done()}catch(e){}t.remove()}
    });
  }
})();
