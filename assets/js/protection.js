/* TJM — Protection page interactions (runs after main.js) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Sub-category bar: jump links, active state, stuck shadow */
  const pnav = $('[data-pnav]');
  if (pnav) {
    const links = $$('.pnav__list a', pnav);
    const setOn = (a) => links.forEach((l) => l.classList.toggle('on', l === a));
    links.forEach((a) => a.addEventListener('click', () => setOn(a)));
    const ids = ['range', 'deals', 'more'];
    const byId = Object.fromEntries(ids.map((id) => [id, links.find((l) => l.getAttribute('href') === `#${id}`)]));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting && byId[e.target.id] && !links.some((l) => l.classList.contains('on') && l.getAttribute('href') === `#${e.target.id}`)) setOn(byId[e.target.id]);
      }), { rootMargin: '-45% 0px -50% 0px' });
      ids.forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    }
    const onScroll = () => pnav.classList.toggle('stuck', pnav.getBoundingClientRect().top <= parseFloat(getComputedStyle(pnav).top) + 1);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* Video: load YouTube only when asked */
  const vid = $('[data-vid]');
  if (vid) {
    const play = () => {
      if (vid.classList.contains('playing')) return;
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${vid.dataset.vid}?autoplay=1&rel=0`;
      f.title = 'Why choose TJM';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      vid.appendChild(f); vid.classList.add('playing');
    };
    vid.addEventListener('click', play);
  }

  /* FAQ: one open at a time */
  const faqs = $$('.faq details');
  faqs.forEach((d) => d.addEventListener('toggle', () => { if (d.open) faqs.forEach((o) => o !== d && (o.open = false)); }));
})();
