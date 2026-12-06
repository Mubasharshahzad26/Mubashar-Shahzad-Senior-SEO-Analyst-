/* Light consent bar. Remembers the choice in localStorage for 180 days.
   Today the site sets no tracking or ad cookies. If analytics is added later, load it only inside pfConsent.onGrant(...). */
(function(){
var KEY='pf-consent-v1',DAYS=180,bar;
function read(){try{var o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&o.t&&Date.now()-o.t<DAYS*864e5&&(o.v==='granted'||o.v==='denied'))return o.v}catch(e){}return null}
function save(v){try{localStorage.setItem(KEY,JSON.stringify({v:v,t:Date.now()}))}catch(e){}}
var cbs=[];
window.pfConsent={get:read,onGrant:function(fn){if(read()==='granted')fn();else cbs.push(fn)},reopen:function(){show()}};
function decide(v){save(v);if(bar){bar.remove();bar=null}if(v==='granted'){cbs.splice(0).forEach(function(f){try{f()}catch(e){}})}document.dispatchEvent(new CustomEvent('pf-consent',{detail:v}))}
function css(){if(document.getElementById('pf-consent-css'))return;var s=document.createElement('style');s.id='pf-consent-css';
s.textContent='.pf-cb{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:9999;width:min(720px,calc(100% - 24px));background:#0B1B54;color:#fff;border-radius:14px;padding:16px 18px;border:1px solid rgba(255,255,255,.22);box-shadow:0 18px 50px rgba(11,18,32,.45);display:flex;gap:16px;align-items:center;font:500 14.5px/1.5 Figtree,system-ui,sans-serif}'
+'.pf-cb p{margin:0;flex:1;color:#DCE5FF}.pf-cb b{color:#fff}.pf-cb .pf-cbtn{display:flex;gap:8px;flex-shrink:0}'
+'.pf-cb button{font:800 14px/1 Figtree,system-ui,sans-serif;border-radius:8px;padding:11px 16px;cursor:pointer;border:1.5px solid rgba(255,255,255,.35);background:transparent;color:#fff}'
+'.pf-cb button.pf-ok{background:#00CC83;border-color:#00CC83;color:#052E22}.pf-cb button:hover{filter:brightness(1.08)}'
+'.pf-cb button:focus-visible{outline:3px solid #fff;outline-offset:2px}'
+'.pf-clink{background:none;border:0;padding:0;margin-left:10px;color:inherit;text-decoration:underline;cursor:pointer;font:inherit;opacity:.85}'
+'@media(max-width:560px){.pf-cb{flex-direction:column;align-items:stretch;gap:12px;bottom:10px}.pf-cb .pf-cbtn button{flex:1}}';
document.head.appendChild(s)}
function show(){if(bar)return;css();bar=document.createElement('div');bar.className='pf-cb';bar.setAttribute('role','dialog');bar.setAttribute('aria-label','Privacy choice');
bar.innerHTML='<p><b>Privacy:</b> no tracking or ad cookies here (YouTube videos use privacy-enhanced mode). Analytics, if I add it later, runs only after you accept.</p><div class="pf-cbtn"><button type="button" class="pf-no">Decline</button><button type="button" class="pf-ok">Accept</button></div>';
bar.querySelector('.pf-ok').onclick=function(){decide('granted')};bar.querySelector('.pf-no').onclick=function(){decide('denied')};
document.body.appendChild(bar);
var m=document.querySelector('.mbar');if(m&&getComputedStyle(m).display!=='none'&&innerWidth<=820){bar.style.bottom=(m.offsetHeight+10)+'px'}}
function footerLink(){var f=document.querySelector('footer');if(!f||f.querySelector('.pf-clink'))return;var b=document.createElement('button');b.type='button';b.className='pf-clink';b.textContent='Privacy choices';b.onclick=function(){show()};
var t=f.querySelector('.pf-fbase')||f.querySelector('.wrap')||f;t.appendChild(b);css()}
function init(){footerLink();if(!read())show()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
