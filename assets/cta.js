/* Caviar CTA motion (shared by every page).
   Pill buttons (.btn, .chip): on hover the fill fades out and a 1px outline draws itself around the pill.
   Action buttons also slide their label left and fade in an arrow on the right.
   Toggles (aria-pressed / aria-selected / aria-current, subnav, tabs) only get the outline, no arrow.
   Buttons added later (rendered cards, "load more") are picked up by a MutationObserver. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const SEL = '.btn,.chip';
  const ARROW = '<svg class="cta-a" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4"/></svg>';
  const css = `
.cta{position:relative;isolation:isolate;transition:background-color .4s,border-color .4s,color .4s}
.cta>.cta-svg{position:absolute;left:-1px;top:-1px;pointer-events:none;overflow:visible;z-index:-1}
.cta>.cta-svg path{fill:none;stroke:currentColor;stroke-width:1;stroke-linecap:square;stroke-linejoin:round;stroke-dasharray:var(--L,0) var(--L,0);stroke-dashoffset:calc(var(--L,0) * -1);transition:stroke-dashoffset .6s cubic-bezier(.22,.61,.36,1)}
.cta-go{column-gap:10px}
.cta-go>.cta-t{position:relative;right:-13px;transition:right .4s,transform .4s}
.cta-go>.cta-a{width:16px;height:16px;flex:none;opacity:0;transition:opacity .4s,transform .4s}
.cta>svg:not(.cta-svg):not(.cta-a){transition:transform .4s}
@media(hover:hover){
 .btn.cta:hover,.btn.ring.cta:hover,.chip.cta-go:hover,.card .chip.cta-go:hover{background:transparent;border-color:transparent;color:var(--ink)}
 .btn.gold.cta:hover{color:var(--accent)}
 .chip.cta-tg:not([aria-pressed=true]):not([aria-current=page]):not([aria-selected=true]):hover{background:transparent;border-color:transparent;color:var(--ink)}
 .cta:hover>.cta-svg path{stroke-dashoffset:calc(var(--L,0) * -2)}
 .cta-go:hover>.cta-t{right:0;transform:translate3d(-4px,1px,0)}
 .cta-go:hover>.cta-a{opacity:1;transform:translate3d(4px,0,0)}
 .cta:hover>svg:not(.cta-svg):not(.cta-a){transform:translateY(2px)}
}
.cta:focus-visible>.cta-svg path{stroke-dashoffset:calc(var(--L,0) * -2)}
@media(prefers-reduced-motion:reduce){.cta>.cta-svg path,.cta-go>.cta-t,.cta-go>.cta-a{transition:none}}`;
  const st = document.createElement('style');
  st.id = 'cta-motion';
  st.textContent = css;
  document.head.appendChild(st);

  const isToggle = el => el.hasAttribute('aria-pressed') || el.hasAttribute('aria-selected') || el.hasAttribute('aria-current') ||
    el.getAttribute('role') === 'tab' || !!el.closest('.subnav,[role=tablist]') || el.classList.contains('fbtn');
  const ro = new ResizeObserver(es => es.forEach(e => draw(e.target)));

  function draw(b) {
    const svg = b.querySelector(':scope>.cta-svg'); if (!svg) return;
    const w = b.offsetWidth, h = b.offsetHeight; if (!w || !h) return;
    const r = Math.min(h / 2, parseFloat(getComputedStyle(b).borderTopLeftRadius) || h / 2) - .5, p = svg.firstChild;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`); svg.style.width = w + 'px'; svg.style.height = h + 'px';
    p.setAttribute('d', `M .5 ${h / 2} L .5 ${r + .5} A ${r} ${r} 0 0 1 ${r + .5} .5 L ${w - r - .5} .5 A ${r} ${r} 0 0 1 ${w - .5} ${r + .5} L ${w - .5} ${h - r - .5} A ${r} ${r} 0 0 1 ${w - r - .5} ${h - .5} L ${r + .5} ${h - .5} A ${r} ${r} 0 0 1 .5 ${h - r - .5} Z`);
    b.style.setProperty('--L', p.getTotalLength().toFixed(2) + 'px');
  }

  function enhance(b) {
    if (b.querySelector(':scope>.cta-svg')) return;
    b.classList.add('cta');
    const ownIcon = [...b.children].some(c => c.tagName.toLowerCase() === 'svg' && !c.classList.contains('cta-a'));
    const go = !isToggle(b) && !ownIcon && b.textContent.trim().length > 0;
    b.classList.toggle('cta-go', go);
    b.classList.toggle('cta-tg', !go);
    if (go) {
      [...b.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).forEach(n => {
        const s = document.createElement('span'); s.className = 'cta-t'; s.textContent = n.textContent.trim(); n.replaceWith(s);
      });
      if (!b.querySelector(':scope>.cta-a')) b.insertAdjacentHTML('beforeend', ARROW);
    }
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'cta-svg'); svg.setAttribute('aria-hidden', 'true');
    svg.appendChild(document.createElementNS(NS, 'path'));
    b.prepend(svg);
    draw(b); ro.observe(b);
  }

  const scan = root => {
    if (root.nodeType !== 1) return;
    if (root.matches(SEL)) enhance(root);
    root.querySelectorAll(SEL).forEach(enhance);
  };
  const start = () => {
    scan(document.body);
    new MutationObserver(ms => ms.forEach(m => {
      m.addedNodes.forEach(scan);
      const host = m.target.nodeType === 1 && m.target.closest(SEL);
      if (host) enhance(host);
    })).observe(document.body, { childList: true, subtree: true });
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
