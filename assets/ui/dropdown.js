/* Caviar dropdown: opens every native <select> on the site in the house list style
   (same look as the product-page dropdown). The <select> keeps its closed look and stays the form value.
   Touch devices keep the system picker. Selects already enhanced (.sel.cx) are skipped. */
(()=>{
if(window.__cvDD)return;window.__cvDD=1;
if(matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches)return;
const css=`.dd-pop{position:fixed;z-index:1000;margin:0;padding:6px;list-style:none;font-family:var(--f,inherit);font-weight:300;text-transform:none;background:rgba(22,23,28,.94);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);border:1px solid var(--line,rgba(247,247,247,.14));border-radius:24px;box-shadow:0 24px 60px rgba(0,0,0,.55),0 2px 8px rgba(0,0,0,.35);opacity:0;visibility:hidden;transform:translateY(-8px) scale(.98);transform-origin:50% 0;transition:opacity .25s,transform .4s cubic-bezier(.22,.61,.36,1),visibility 0s .4s;outline:none;max-height:min(60vh,520px);overflow:auto;scrollbar-width:thin}
.dd-pop.up{transform-origin:50% 100%;transform:translateY(8px) scale(.98)}
.dd-pop.on{opacity:1;visibility:visible;transform:none;transition-delay:0s}
.dd-pop li{position:relative;display:flex;align-items:center;justify-content:space-between;gap:18px;min-height:42px;padding:0 16px;border-radius:18px;font-size:14px;letter-spacing:.04em;line-height:1.3;color:var(--soft,#b9b8b8);white-space:nowrap;cursor:pointer;opacity:0;transform:translateY(-4px);transition:background-color .25s,color .25s,opacity .3s,transform .4s cubic-bezier(.22,.61,.36,1)}
.dd-pop.on li{opacity:1;transform:none;transition-delay:0s,0s,calc(var(--i) * 40ms + 60ms),calc(var(--i) * 40ms + 60ms)}
.dd-pop li.act{background:rgba(255,255,255,.07);color:var(--ink,#f7f7f7)}
.dd-pop li[aria-selected=true]{color:var(--ink,#f7f7f7)}
.dd-pop li[aria-disabled=true]{opacity:.35!important;cursor:default}
.dd-pop li::after{content:"";flex:none;width:6px;height:6px;border-radius:50%;background:var(--accent,#bba57f);opacity:0;transform:scale(.4);transition:opacity .3s,transform .3s}
.dd-pop li[aria-selected=true]::after{opacity:1;transform:none}
select.dd-m:focus-visible,select.dd-m:focus{outline:none}
@media(prefers-reduced-motion:reduce){.dd-pop,.dd-pop li{transition:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.append(st);
const ul=document.createElement('ul');ul.className='dd-pop';ul.setAttribute('role','listbox');ul.id='dd-pop';
let cur=null,act=0;
const ok=s=>s&&s.tagName==='SELECT'&&!s.multiple&&!(s.size>1)&&!s.disabled&&!s.closest('.sel.cx');
const L=()=>[...ul.children];
const setAct=i=>{const l=L();if(!l.length)return;act=Math.max(0,Math.min(l.length-1,i));l.forEach((li,k)=>li.classList.toggle('act',k===act));const li=l[act];li.scrollIntoView({block:'nearest'});cur&&cur.setAttribute('aria-activedescendant',li.id)};
const place=()=>{const r=cur.getBoundingClientRect(),w=Math.max(r.width,ul.scrollWidth);ul.style.minWidth=r.width+'px';
 const h=ul.offsetHeight,below=innerHeight-r.bottom,up=below<h+16&&r.top>below;ul.classList.toggle('up',up);
 ul.style.top=(up?r.top-h-8:r.bottom+8)+'px';ul.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+'px'};
const open=s=>{if(cur)close();cur=s;
 ul.innerHTML=[...s.options].map((o,i)=>`<li role="option" id="dd-o${i}" style="--i:${i}" aria-selected="${o.selected}"${o.disabled?' aria-disabled="true"':''}>${o.text.replace(/[&<]/g,c=>c==='&'?'&amp;':'&lt;')}</li>`).join('');
 if(!ul.isConnected)document.body.append(ul);ul.classList.remove('on');place();
 requestAnimationFrame(()=>ul.classList.add('on'));
 s.setAttribute('aria-expanded','true');s.setAttribute('aria-controls',ul.id);setAct(Math.max(0,s.selectedIndex));s.focus({preventScroll:true})};
const close=()=>{if(!cur)return;cur.setAttribute('aria-expanded','false');cur.removeAttribute('aria-activedescendant');cur=null;ul.classList.remove('on')};
const choose=i=>{const s=cur,o=s.options[i];if(!o||o.disabled)return;if(s.selectedIndex!==i){s.selectedIndex=i;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}close();s.focus({preventScroll:true})};
document.addEventListener('mousedown',e=>{const s=e.target.closest&&e.target.closest('select');
 if(ok(s)&&e.button===0){e.preventDefault();s.classList.add('dd-m');cur===s?close():open(s);return}
 if(cur&&!ul.contains(e.target))close()},true);
document.addEventListener('keydown',e=>{const s=e.target;if(s&&s.classList&&e.key==='Tab')s.classList.remove('dd-m');
 if(cur&&s===cur){const k=e.key;
  if(k==='ArrowDown'){e.preventDefault();setAct(act+1)}else if(k==='ArrowUp'){e.preventDefault();setAct(act-1)}
  else if(k==='Home'){e.preventDefault();setAct(0)}else if(k==='End'){e.preventDefault();setAct(1e4)}
  else if(k==='Enter'||k===' '){e.preventDefault();choose(act)}else if(k==='Escape'){e.preventDefault();close()}else if(k==='Tab')close();return}
 if(ok(s)&&(e.key===' '||e.key==='Enter'||((e.key==='ArrowDown'||e.key==='ArrowUp')&&e.altKey))){e.preventDefault();open(s)}},true);
ul.addEventListener('mousedown',e=>e.preventDefault());
ul.addEventListener('mousemove',e=>{const li=e.target.closest('li');if(li)setAct(L().indexOf(li))});
ul.addEventListener('click',e=>{const li=e.target.closest('li');if(li)choose(L().indexOf(li))});
addEventListener('scroll',e=>{if(cur&&!ul.contains(e.target))close()},true);
addEventListener('resize',close);
document.addEventListener('focusout',e=>{if(cur&&e.target===cur)setTimeout(()=>{if(cur&&document.activeElement!==cur)close()},0)});
})();
