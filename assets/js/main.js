/* TJM — homepage interactions (vanilla JS, no dependencies) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const pad = (n) => String(n).padStart(2, '0');

  /* Toast */
  const toast = $('[data-toast]');
  let tt;
  const notify = (m) => { $('span', toast).textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2600); };

  /* Products — rendered from data (swap for the Magento product feed).
     First four rows: live data from the TJM site. The rest: sample pricing/SKUs, replace before launch. */
  const PRODUCTS = [
    { cat: 'lighting', name: 'TJM MERIDIAN DRIVING LIGHTS 7" KIT', sku: 'SAMPLE-0001', price: 899, img: 'meridian-7', badge: 'New' },
    { cat: 'lighting', name: 'TJM SEEKER SERIES 180 DRIVING LIGHT GEN 2 (PAIR)', sku: 'SAMPLE-0002', price: 449, rrp: 549, img: 'seeker-180' },
    { cat: 'air', name: 'TJM PRO SERIES TWIN AIR COMPRESSOR', sku: 'SAMPLE-0003', price: 799, img: 'compressor-twin' },
    { cat: 'recovery', name: 'TJM 11T SNATCH STRAP KIT', sku: 'SAMPLE-0004', price: 189, rrp: 229, img: 'snatch-kit' },
    { cat: 'camping', name: 'TJM ALLORA ALUMINIUM ROOF TOP TENT', sku: 'SAMPLE-0005', price: 2999, img: 'allora-rtt' },
    { cat: 'recovery', name: 'TJM RECOVERY KINETIC ROPE 13000KG', sku: 'SAMPLE-0006', price: 269, img: 'kinetic-rope' },
    { cat: 'air', name: 'TJM PORTABLE AIR COMPRESSOR', sku: 'SAMPLE-0007', price: 449, rrp: 499, img: 'compressor-portable' },
    { cat: 'lighting', name: 'TJM SEEKER SERIES 180 SPOT BEAM (SINGLE)', sku: 'SAMPLE-0008', price: 249, img: 'seeker-180', badge: 'New' },
    { cat: 'interior', name: 'AKC-NISSAN PATROL (1996) NEW W/O LOGO CARGO MAT', sku: '303121000022', price: 5, rrp: 29, badge: 'Last chance', src: 'assets/img/cat/interior.webp' },
    { cat: 'interior', name: 'AKC- L/CRUISER 100 SERIES WAGON W SEAT(1999) (AUS)', sku: '303130000033', price: 5, rrp: 29, badge: 'Last chance', src: 'assets/img/cat/interior.webp' },
    { cat: 'interior', name: 'DEEP DISH CAR MATS FOR MAZDA BT-50 DUAL CAB', sku: 'MZB001-3D', price: 259, src: 'assets/img/cat/interior.webp' },
    { cat: 'interior', name: 'DEEP DISH CAR MATS FOR TOYOTA LANDCRUISER', sku: 'TYL001-3D', price: 259, src: 'assets/img/cat/interior.webp' },
  ];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n) => '$' + n.toLocaleString('en-AU');
  const prodGrid = $('[data-products]');
  if (prodGrid) prodGrid.innerHTML = PRODUCTS.map((p) => {
    const sale = p.rrp && p.rrp > p.price;
    const badge = p.badge ? `<span class="pbadge${p.badge === 'Last chance' ? ' pbadge--last' : ''}">${esc(p.badge)}</span>` : '<span></span>';
    const src = p.src || (p.img && `assets/img/products/${p.img}.webp`);
    const media = src
      ? `<img${p.src ? ' class="is-cat"' : ''} src="${src}" alt="${esc(p.name)}" loading="lazy" width="280" height="280">`
      : `<img class="is-ph" src="assets/img/logo.svg" alt="" loading="lazy" width="162" height="90">`;
    const price = sale
      ? `<span class="price price--sale"><b>${money(p.price)}</b><s>${money(p.rrp)}</s><em>${money(p.rrp - p.price)} off RRP</em></span>`
      : `<span class="price"><b>${money(p.price)}</b></span>`;
    return `<article class="pcard" data-cat="${p.cat}">
      <div class="pcard__top">${badge}<button class="wish" aria-label="Save"><svg class="icon"><use href="#i-heart"/></svg></button></div>
      <a href="product.html" class="pcard__media">${media}</a>
      <div class="pcard__body"><h3><a href="product.html">${esc(p.name)}</a></h3><span class="sku">SKU: ${esc(p.sku)}</span>
        <div class="pcard__foot">${price}</div></div>
    </article>`;
  }).join('');

  /* Featured stack */
  const FEATURED = [
    { cat: 'Lighting', name: 'Meridian 7"', sub: 'LED driving light kit', tags: ['LED', 'Combo beam', 'IP68'], img: 'meridian-7', price: 899,
      desc: 'Precision-built 7" driving lights with a combination beam that throws long and wide. Sealed, shock-rated and road legal.' },
    { cat: 'Air & tyre', name: 'Pro Series Twin', sub: 'Twin-motor air compressor', tags: ['Twin motor', '12V', '100% duty'], img: 'compressor-twin', price: 799,
      desc: 'Fast tyre inflation and air-locker ready output. Built to run all day without cooling breaks.' },
    { cat: 'Camping', name: 'Allora', sub: 'Aluminium roof top tent', tags: ['Hard shell', '2 person', 'Gas strut'], img: 'allora-rtt', price: 2999,
      desc: 'Aluminium hard-shell tent that opens in under a minute. Mattress, lighting and ventilation included.' },
    { cat: 'Recovery', name: '11T Snatch Kit', sub: 'Complete recovery kit', tags: ['11,000 kg', 'Rated', 'Kit bag'], img: 'snatch-kit', price: 189, rrp: 229,
      desc: 'Snatch strap, rated shackles, dampener and gloves packed in one bag. Everything for a safe first recovery.' },
    { cat: 'Lighting', name: 'Seeker 180', sub: 'Gen 2 driving light pair', tags: ['LED', 'Spot', 'Pair'], img: 'seeker-180', price: 449, rrp: 549,
      desc: 'Compact 180 mm LED driving lights with a focused spot beam for long, straight country roads.' },
    { cat: 'Camping', name: 'Windorah', sub: 'Soft-shell roof top tent', tags: ['Canvas', 'Annex ready', 'Ladder'], img: 'windorah-rtt', price: 2499,
      desc: 'Heavy-duty canvas tent with a fold-out floor, telescopic ladder and room to stretch out after a long day.' },
  ];
  const fst = $('[data-fstack]');
  if (fst) {
    const N = FEATURED.length, pad2 = (n) => String(n).padStart(2, '0');
    fst.innerHTML = FEATURED.map((p, i) => `<article class="fsc" aria-roledescription="slide" aria-label="${i + 1} of ${N}">
      <a href="product.html" class="fsc__media" tabindex="-1"><img src="assets/img/products/${p.img}.webp" alt="${esc(p.name)} ${esc(p.sub)}" loading="lazy"></a>
      <div class="fsc__info">
        <span class="fsc__cat">${esc(p.cat)}</span>
        <h3 class="fsc__name">${esc(p.name)}</h3>
        <p class="fsc__sub">${esc(p.sub)}</p>
        <ul class="fsc__tags">${p.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <p class="fsc__desc">${esc(p.desc)}</p>
        <div class="fsc__foot">
          <a href="product.html" class="btn btn--ink"><span>Explore</span><i><svg class="icon"><use href="#i-arrow"/></svg></i></a>
          <span class="fsc__price"><b>${money(p.price)}</b>${p.rrp ? `<s>${money(p.rrp)}</s>` : ''}</span>
        </div>
        <span class="fsc__num" aria-hidden="true">${i + 1}</span>
      </div>
    </article>`).join('');
    const cards = $$('.fsc', fst), cnt = $('[data-fstack-count]'), bar = $('[data-fstack-bar]');
    let cur = 0, busy = false;
    const lay = () => cards.forEach((c, i) => {
      const pos = (i - cur + N) % N;
      c.dataset.pos = Math.min(pos, 3);
      $$('a', c).forEach((a, k) => (a.tabIndex = pos === 0 && !a.classList.contains('fsc__media') ? 0 : -1));
      c.setAttribute('aria-hidden', pos !== 0);
    });
    const ui = () => { cnt.textContent = `${pad2(cur + 1)} / ${pad2(N)}`; bar.style.width = ((cur + 1) / N) * 100 + '%'; };
    const go = (dir) => {
      if (busy) return; busy = true;
      if (dir > 0) {
        const out = cards[cur];
        out.classList.add('is-out');
        cur = (cur + 1) % N; ui();
        cards.forEach((c) => c !== out && (c.dataset.pos = Math.min((cards.indexOf(c) - cur + N) % N, 3)));
        setTimeout(() => { out.classList.add('no-tr'); out.classList.remove('is-out'); lay(); out.offsetWidth; out.classList.remove('no-tr'); busy = false; }, RM ? 0 : 520);
      } else {
        cur = (cur - 1 + N) % N; ui();
        const inn = cards[cur];
        inn.classList.add('no-tr', 'is-out'); inn.offsetWidth;
        inn.classList.remove('no-tr', 'is-out'); lay();
        setTimeout(() => (busy = false), RM ? 0 : 520);
      }
    };
    lay(); ui();
    $('[data-fstack-next]').addEventListener('click', () => go(1));
    $('[data-fstack-prev]').addEventListener('click', () => go(-1));
    fst.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
    fst.addEventListener('click', (e) => { const c = e.target.closest('.fsc'); if (c && c.dataset.pos !== '0') { e.preventDefault(); go(1); } });
    let sx = null;
    fst.addEventListener('pointerdown', (e) => (sx = e.clientX));
    fst.addEventListener('pointerup', (e) => { if (sx === null) return; const d = e.clientX - sx; sx = null; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); });
  }

  /* Announcement */
  const msgs = $$('.announce__msg');
  if (!RM) { let i = 0; setInterval(() => { msgs[i].classList.remove('on'); i = (i + 1) % msgs.length; msgs[i].classList.add('on'); }, 4200); }

  /* Header: solid after scroll, tucks away on scroll down */
  const sBtn = $('[data-search-toggle]'), sPanel = $('[data-search]');
  const header = $('[data-header]');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    const lightTop = document.body.hasAttribute('data-light-top') || sPanel.classList.contains('open'); /* light hero pages, or an open search, keep the white header */
    header.classList.toggle('solid', y > 40 || lightTop);
    header.classList.toggle('at-top', lightTop && y <= 40);
    const open = header.matches(':hover, :focus-within') || sPanel.classList.contains('open');
    header.classList.toggle('hide', y > 500 && y > lastY + 4 && !open);
    if (y < lastY - 4) header.classList.remove('hide');
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Search */
  sBtn.addEventListener('click', () => { const o = sPanel.classList.toggle('open'); sBtn.setAttribute('aria-expanded', o); header.classList.add('solid'); onScroll(); if (o) $('input', sPanel).focus(); });

  /* Placeholder links (pages outside the prototype) should not jump to the top */
  document.addEventListener('click', (e) => { const l = e.target.closest('a[href="#"]'); if (l) e.preventDefault(); });

  /* Search hint: types "Search protection", erases, then "Search bull bars", "Search suspension"… */
  const sHint = $('span', sBtn), sInput = $('input', sPanel);
  if (sHint) {
    const WORDS = ['protection', 'bull bars', 'suspension', 'canopies', 'driving lights', 'winches', 'snorkels', 'rooftop tents'];
    sHint.innerHTML = '<b class="hsearch__w"></b><i class="hsearch__caret" aria-hidden="true"></i>';
    const w = $('.hsearch__w', sHint);
    const setText = (t) => { w.textContent = t; if (sInput) sInput.placeholder = `Search ${t || WORDS[0]}`; };
    const paused = () => document.hidden || sPanel.classList.contains('open');
    if (RM) { /* no typing for reduced motion: swap whole words */
      let i = 0; setText(WORDS[0]);
      setInterval(() => { if (!paused()) setText(WORDS[(i = (i + 1) % WORDS.length)]); }, 2600);
    } else {
      let wi = 0, ci = 0, del = false;
      const tick = () => {
        if (paused()) { if (sInput) sInput.placeholder = `Search ${WORDS[wi]}`; setTimeout(tick, 500); return; }
        const word = WORDS[wi];
        if (!del) {
          ci++; setText(word.slice(0, ci));
          if (ci === word.length) { del = true; setTimeout(tick, 1700); return; }
          setTimeout(tick, 75 + Math.random() * 45);
        } else {
          ci--; setText(word.slice(0, ci));
          if (ci === 0) { del = false; wi = (wi + 1) % WORDS.length; setTimeout(tick, 350); return; }
          setTimeout(tick, 35);
        }
      };
      setTimeout(tick, 900);
    }
  }


  /* Search suggestions: categories on the left, matching products on the right (like the live site) */
  const sForm = $('form', sPanel), sTags = $('.search__tags', sPanel);
  if (sForm && sInput) {
    const OB = 'TJM OUTBACK BULL BAR BLACK STEEL';
    const ob = (sku, fit, price) => ({ name: OB, fit, sku, price, img: `assets/img/products/outback/${sku.toLowerCase()}.webp` });
    const SP = [
      ob('070ST13N87R', 'Toyota HiLux', 2900), ob('070SB13A87J', 'Toyota HiLux', 1700), ob('070ST13N88P', 'Toyota Prado 250', 2900),
      ob('070SB13N21Y', 'Ford Ranger', 2900), ob('070SB13A82D', 'Toyota LandCruiser 300', 3401), ob('070ST13N10T', 'Nissan Navara', 2900),
      ob('070ST13A50T', 'Mitsubishi Triton', 2900), ob('070SB13N46I', 'Mazda BT-50', 2900), ob('070SB13N83X', 'Volkswagen Amarok', 2900),
      ob('070ST13N57X', 'Suzuki Jimny', 1650), ob('070SB13A13Y', 'Nissan Patrol Y62', 2900), ob('070ST13N90A', 'Toyota Tundra', 2900),
      ob('070SB13L88I', 'Toyota Prado', 2301), ob('070SB13N52U', 'Mitsubishi Pajero', 2301), ob('070SB13N87N', 'Toyota Fortuner', 2900),
      { name: 'TJM VENTURER BULL BAR BLACK STEEL', sku: '070ST24N69G', price: 1500, img: 'assets/img/products/venturer-bullbar.webp' },
      { name: 'TJM ROCK SLIDER STEEL TEX BLACK', sku: '735STRSA69G', price: 999, img: 'assets/img/products/rock-slider.webp' },
      { name: 'TJM REAR PROTECTION STEP TOWBAR BLACK STEEL 63MM TUBE', sku: '081SBRBA10S', price: 999, img: 'assets/img/products/rear-step-towbar.webp' },
      { name: 'TJM SEEKER SERIES 180 DRIVING LIGHT GEN 2 (PAIR)', sku: '033LIGHTRND180G2', price: 529, img: 'assets/img/products/pdp/seeker-180.webp' },
      { name: 'TJM SEEKER SERIES 230 DRIVING LIGHT GEN 2 INC HARNESS (PAIR)', sku: '033LIGHTRND230G2', price: 749, img: 'assets/img/products/pdp/seeker-230.webp' },
      { name: 'TJM DRIVING LIGHT 8.5" (PAIR)', sku: '035TJMDL8', price: 659, img: 'assets/img/products/pdp/driving-light-85.webp' },
      { name: 'TJM MERIDIAN DRIVING LIGHTS 7" KIT', sku: '033MERIDIAN7K', price: 899, img: 'assets/img/products/meridian-7.webp' },
      { name: 'TJM TORQ WINCH 9500LB WITH YELLOW SYNTHETIC ROPE', sku: '947TJMTQ95DAB', price: 1199, img: 'assets/img/products/pdp/torq-yellow.webp' },
      { name: 'TJM TORQ WINCH 9500LB WITH BLACK SYNTHETIC ROPE', sku: '947TQBK95DAB', price: 1199, img: 'assets/img/products/pdp/torq-black.webp' },
      { name: 'TJM FRONT TO REAR PARKER/INDICATOR WIRING LOOM', sku: '076WLKIT65M', price: 80, img: 'assets/img/products/pdp/loom-front-rear.webp' },
      { name: 'TJM PARKER/INDICATOR WIRING LOOM', sku: '076WLKIT082', price: 150, img: 'assets/img/products/pdp/loom-parker.webp' },
      { name: 'TJM PRO SERIES TWIN AIR COMPRESSOR', sku: '160TJMCOMPTWIN', price: 799, img: 'assets/img/products/compressor-twin.webp' },
      { name: 'TJM PORTABLE AIR COMPRESSOR', sku: '160TJMCOMPPORT', price: 449, img: 'assets/img/products/compressor-portable.webp' },
      { name: 'TJM 11T SNATCH STRAP KIT', sku: '211SNATCHKIT11', price: 189, img: 'assets/img/products/snatch-kit.webp' },
      { name: 'TJM RECOVERY KINETIC ROPE 13000KG', sku: '211KINROPE13', price: 269, img: 'assets/img/products/kinetic-rope.webp' },
      { name: 'TJM ALLORA ALUMINIUM ROOF TOP TENT', sku: '350ALLORA', price: 2999, img: 'assets/img/products/allora-rtt.webp' },
      { name: 'TJM WINDORAH SOFT SHELL ROOF TOP TENT', sku: '350WINDORAH', price: 2499, img: 'assets/img/products/windorah-rtt.webp' },
    ];
    /* category + sub-category terms, read from the mega menu so they stay in step with it */
    const TERMS = [];
    $$('[data-mega-cats] [data-subs]').forEach((a) => {
      const cat = $('span', a).textContent.trim();
      TERMS.push({ t: cat, href: a.getAttribute('href') || 'protection.html', cat: true });
      a.dataset.subs.split('|').forEach((s) => TERMS.push({ t: s.replace(/&amp;/g, '&'), href: 'outback.html', in: cat }));
    });
    ['Bull Bar Kits', 'Bull Bar Electrical Parts', 'Bull Bar Fitting'].forEach((t) => TERMS.push({ t, href: 'outback.html', in: 'Protection' }));

    const box = document.createElement('div');
    box.className = 'sres'; box.hidden = true; box.setAttribute('aria-live', 'polite');
    sTags.after(box);
    const words = (q) => q.toLowerCase().split(/\s+/).filter(Boolean);
    const mark = (text, ws) => {
      const re = new RegExp(`(${ws.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
      return text.split(re).map((part, i) => (i % 2 ? `<b>${esc(part)}</b>` : esc(part))).join('');
    };
    const render = () => {
      const q = sInput.value.trim(), ws = words(q);
      const on = q.length >= 2;
      box.hidden = !on; sTags.hidden = on;
      if (!on) return;
      const has = (s) => ws.every((w) => s.toLowerCase().includes(w));
      const terms = TERMS.filter((x) => has(x.t))
        .sort((a, b) => (b.t.toLowerCase().startsWith(ws[0]) - a.t.toLowerCase().startsWith(ws[0])) || (b.cat ? 1 : 0) - (a.cat ? 1 : 0) || a.t.length - b.t.length)
        .filter((x, i, arr) => arr.findIndex((y) => y.t.toLowerCase() === x.t.toLowerCase()) === i).slice(0, 7);
      const prods = SP.filter((p) => has(`${p.name} ${p.fit || ''} ${p.sku}`));
      if (!terms.length && !prods.length) {
        box.innerHTML = `<p class="sres__none">No results for “${esc(q)}”. Try <button type="button" data-q="bull bar">bull bar</button>, <button type="button" data-q="winch">winch</button> or <button type="button" data-q="driving light">driving light</button>.</p>`;
        return;
      }
      box.innerHTML = `
        <div class="sres__terms">
          <span class="sres__lbl">Suggestions</span>
          ${terms.length ? `<ul>${terms.map((x) => `<li><a href="${x.href}"><span>${mark(x.t, ws)}</span>${x.in ? `<small>in ${esc(x.in)}</small>` : ''}</a></li>`).join('')}</ul>` : '<p class="sres__empty">No category matches</p>'}
        </div>
        <div class="sres__prods">
          <span class="sres__lbl">Products <em>${prods.length}</em></span>
          ${prods.length ? `<ul>${prods.slice(0, 6).map((p) => `<li><a href="product.html" class="sres__p">
            <img src="${p.img}" alt="" loading="lazy" width="96" height="72">
            <span class="sres__name"><span>${mark(p.name, ws)}</span>${p.fit ? `<small>Fits ${mark(p.fit, ws)}</small>` : ''}</span>
            <span class="sres__meta"><b>${money(p.price)}</b><span>${mark(p.sku, ws)}</span></span>
          </a></li>`).join('')}</ul>
          <a href="outback.html" class="sres__all">View all ${prods.length} result${prods.length === 1 ? '' : 's'} for “${esc(q)}” <svg class="icon"><use href="#i-arrow"/></svg></a>` : '<p class="sres__empty">No products match. Try a shorter word.</p>'}
        </div>`;
    };
    sInput.addEventListener('input', render);
    box.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) { sInput.value = b.dataset.q; render(); sInput.focus(); } });
    sForm.removeAttribute('onsubmit');
    sForm.addEventListener('submit', (e) => { e.preventDefault(); if (sInput.value.trim()) location.href = 'outback.html'; });
    /* trending tags fill the box instead of leaving the page straight away */
    $$('a', sTags).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); sInput.value = a.textContent.trim(); render(); sInput.focus(); }));
  }

  /* Drawer */
  const drawer = $('[data-drawer]');
  const setDrawer = (o) => { drawer.classList.toggle('open', o); drawer.setAttribute('aria-hidden', !o); document.body.style.overflow = o ? 'hidden' : ''; };
  $('[data-drawer-open]').addEventListener('click', () => setDrawer(true));
  $$('[data-drawer-close]').forEach((b) => b.addEventListener('click', () => setDrawer(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { setDrawer(false); sPanel.classList.remove('open'); onScroll(); } });

  /* Hero slider — heading, description, button */
  const slides = $$('[data-slide]'), hbars = $$('[data-hbar]');
  if (slides.length) {
    const hero = $('[data-hero]');
    let si = 0, paused = false, t0 = performance.now();
    const DUR = 7000;
    const go = (n) => {
      n = (n + slides.length) % slides.length;
      if (n === si) return;
      hero.classList.add('go');
      slides.forEach((s) => s.classList.remove('prev'));
      slides[si].classList.replace('on', 'prev');
      slides[n].classList.add('on');
      hbars[si].classList.remove('on'); hbars[si].querySelector('i').style.width = '';
      hbars[n].classList.add('on');
      si = n; t0 = performance.now();
    };
    hbars.forEach((b, k) => b.addEventListener('click', () => go(k)));
    $('[data-hprev]').addEventListener('click', () => go(si - 1));
    $('[data-hnext]').addEventListener('click', () => go(si + 1));
    hero.addEventListener('mouseenter', () => { paused = true; });
    hero.addEventListener('mouseleave', () => { paused = false; t0 = performance.now() - parseFloat(hbars[si].dataset.p || 0) * DUR; });
    if (!RM) {
      const tick = (now) => {
        if (!paused) {
          const pr = Math.min((now - t0) / DUR, 1);
          hbars[si].dataset.p = pr; hbars[si].querySelector('i').style.width = pr * 100 + '%';
          if (pr >= 1) go(si + 1);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }

  /* Mega menu: two-pane category preview */
  const megaImg = $('[data-mega-img]');
  const showCat = (a) => {
    $$('[data-mega-cats] a').forEach((x) => x.classList.toggle('on', x === a));
    const name = a.textContent.trim();
    $('[data-mega-title]').textContent = name;
    $('[data-mega-subs]').innerHTML = a.dataset.subs.split('|').map((s) => `<li><a href="outback.html">${s}</a></li>`).join('');
    $('[data-mega-all]').firstChild.textContent = `Shop all ${name} `;
    $('[data-mega-all]').href = a.getAttribute('href') || 'protection.html';
    megaImg.classList.add('swap');
    setTimeout(() => { megaImg.src = `assets/img/cat/${a.dataset.img}.webp`; megaImg.classList.remove('swap'); }, 160);
  };
  /* Mega: small hint under the category label */
  const megaLbl = $('.mega__catlbl'); if (megaLbl) megaLbl.insertAdjacentHTML('afterend', '<span class="mega__hint">Hover a category to see its range</span>');
  /* Mega: "Shop all" sits under the category image on the right */
  const megaAll = $('[data-mega-all]'), megaShot = $('.mega__shot'); if (megaAll && megaShot) megaShot.appendChild(megaAll);
  $$('[data-mega-cats] a').forEach((a) => { a.addEventListener('mouseenter', () => showCat(a)); a.addEventListener('focus', () => showCat(a)); });
  showCat($('[data-mega-cats] a'));

  /* Vehicle selector + garage */
  const VEHICLES = {
    BYD: ['Shark 6'], Ford: ['Everest', 'F-150', 'Ranger', 'Ranger Raptor'], GWM: ['Tank 300'], Isuzu: ['D-Max', 'MU-X'],
    Mazda: ['BT-50'], Mitsubishi: ['Pajero', 'Triton'], Nissan: ['Navara', 'Patrol'], Suzuki: ['Jimny'],
    Toyota: ['Fortuner', 'HiLux', 'LandCruiser 300', 'LandCruiser 70', 'Prado', 'Tundra'], Volkswagen: ['Amarok'],
  };
  const YEARS = Array.from({ length: 17 }, (_, i) => 2026 - i);
  const mk = $('#f-make'), md = $('#f-model'), yr = $('#f-year');
  if (mk) {
  const fill = (sel, list, ph) => { sel.innerHTML = `<option value="">${ph}</option>` + list.map((v) => `<option>${v}</option>`).join(''); sel.disabled = !list.length; };
  fill(mk, Object.keys(VEHICLES), 'Select make');
  mk.addEventListener('change', () => { fill(md, VEHICLES[mk.value] || [], 'Select model'); fill(yr, [], 'Select year'); });
  md.addEventListener('change', () => fill(yr, md.value ? YEARS : [], 'Select year'));
  /* Custom dropdown panels for make / model / year (desktop pointer only; touch keeps the native picker) */
  if (!matchMedia('(pointer: coarse)').matches) {
    const flow = [mk, md, yr];
    const META = { 'f-make': ['Choose your make', 'mk'], 'f-model': ['Choose your model', 'md'], 'f-year': ['Choose the year', 'yr'] };
    let openSel = null, act = -1;
    const close = () => {
      if (!openSel) return;
      const f = openSel.closest('.vfield'); f.classList.remove('open'); f.querySelector('.vdrop').remove();
      openSel.setAttribute('aria-expanded', 'false'); openSel = null;
    };
    const setAct = (drop, i) => {
      const opts = $$('.vdrop__opt', drop); if (!opts.length) return;
      act = (i + opts.length) % opts.length;
      opts.forEach((o, k) => o.classList.toggle('act', k === act));
      opts[act].scrollIntoView({ block: 'nearest' });
    };
    const pick = (sel, v) => {
      sel.value = v; sel.dispatchEvent(new Event('change', { bubbles: true }));
      close();
      const next = flow[flow.indexOf(sel) + 1];
      if (next && !next.disabled) { next.focus(); open(next); } else $('.vbar__go').focus();
    };
    const open = (sel) => {
      if (sel.disabled) return;
      close();
      const [title, kind] = META[sel.id];
      const opts = [...sel.options].filter((o) => o.value);
      const drop = document.createElement('div');
      drop.className = `vdrop vdrop--${kind}`;
      drop.setAttribute('role', 'listbox');
      drop.innerHTML = `<div class="vdrop__head"><span>${title}</span><em>${opts.length} options</em></div>
        <div class="vdrop__list">${opts.map((o) => `<button type="button" class="vdrop__opt${o.value === sel.value ? ' sel' : ''}" role="option" data-v="${esc(o.value)}" tabindex="-1"><span>${esc(o.text)}</span><svg class="icon"><use href="#i-check"/></svg></button>`).join('')}</div>`;
      drop.addEventListener('mousedown', (e) => e.preventDefault());
      drop.addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('.vdrop__opt'); if (b) pick(sel, b.dataset.v); });
      drop.addEventListener('mousemove', (e) => { const b = e.target.closest('.vdrop__opt'); if (b) setAct(drop, $$('.vdrop__opt', drop).indexOf(b)); });
      const f = sel.closest('.vfield'); f.appendChild(drop); f.classList.add('open');
      sel.setAttribute('aria-expanded', 'true'); openSel = sel;
      setAct(drop, Math.max(0, opts.findIndex((o) => o.value === sel.value)));
    };
    flow.forEach((sel) => {
      sel.setAttribute('aria-haspopup', 'listbox'); sel.setAttribute('aria-expanded', 'false');
      sel.addEventListener('mousedown', (e) => e.preventDefault());
      sel.closest('.vfield').addEventListener('click', (e) => {
        if (e.target.closest('.vdrop')) return;
        e.preventDefault(); sel.focus();
        openSel === sel ? close() : open(sel);
      });
      sel.addEventListener('keydown', (e) => {
        const drop = openSel === sel && sel.closest('.vfield').querySelector('.vdrop');
        if (!drop) {
          if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)) { e.preventDefault(); open(sel); }
          return;
        }
        const cols = getComputedStyle($('.vdrop__list', drop)).gridTemplateColumns.split(' ').length;
        const opts = $$('.vdrop__opt', drop);
        if (e.key === 'ArrowDown') { e.preventDefault(); setAct(drop, act + cols); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(drop, act - cols); }
        else if (e.key === 'ArrowRight' && cols > 1) { e.preventDefault(); setAct(drop, act + 1); }
        else if (e.key === 'ArrowLeft' && cols > 1) { e.preventDefault(); setAct(drop, act - 1); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (opts[act]) pick(sel, opts[act].dataset.v); }
        else if (e.key === 'Escape' || e.key === 'Tab') close();
        else if (e.key.length === 1) {
          const i = opts.findIndex((o) => o.textContent.trim().toLowerCase().startsWith(e.key.toLowerCase()));
          if (i > -1) { e.preventDefault(); setAct(drop, i); }
        }
      });
      sel.addEventListener('blur', () => setTimeout(() => { if (openSel === sel && document.activeElement !== sel) close(); }, 0));
    });
    document.addEventListener('click', (e) => { if (openSel && !e.target.closest('.vfield')) close(); });
  }

  $$('[data-quick]').forEach((b) => b.addEventListener('click', () => {
    const [m, n] = b.dataset.quick.split('|');
    mk.value = m; fill(md, VEHICLES[m] || [], 'Select model'); md.value = n; fill(yr, YEARS, 'Select year');
    $$('[data-quick]').forEach((x) => x.classList.toggle('on', x === b));
    if (typeof finderUI === 'function') finderUI();
    yr.focus();
  }));
  [mk, md].forEach((s) => s.addEventListener('change', () => $$('[data-quick]').forEach((x) => x.classList.toggle('on', x.dataset.quick === `${mk.value}|${md.value}`))));

  const KEY = 'tjm-garage';
  const applyGarage = (v) => {
    const label = v ? `${v.year} ${v.make} ${v.model}` : null;
    $('[data-garage]')?.classList.toggle('set', !!v);
    $$('[data-garage-label]').forEach((el) => { el.textContent = label || (el.closest('.gbar') ? 'No vehicle added' : 'Add your vehicle'); });
    const s = $('[data-finder-saved]'); s.classList.toggle('on', !!v); s.textContent = v ? `● Saved to My Garage — ${label}` : '';
    if (v) { fill(md, VEHICLES[v.make] || [], 'Select model'); fill(yr, YEARS, 'Select year'); mk.value = v.make; md.value = v.model; yr.value = v.year; }
  };
  let garage = null;
  try { garage = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* ignore */ }
  applyGarage(garage);

  /* Finder states: done / next step, live summary in the button, clear */
  const vfields = [mk, md, yr].map((s) => s.closest('.vfield'));
  const goBtn = $('[data-finder] .vbar__go > span');
  const sum = document.createElement('small'); sum.className = 'vbar__sum'; goBtn.appendChild(sum);
  const clr = document.createElement('button'); clr.type = 'button'; clr.className = 'vfind__clear'; clr.textContent = 'Clear vehicle';
  const quick = $('.vfind__quick'); if (quick) quick.appendChild(clr);
  const finderUI = () => {
    const vals = [mk.value, md.value, yr.value];
    const next = vals.findIndex((v) => !v);
    vfields.forEach((f, k) => { f.classList.toggle('is-done', !!vals[k]); f.classList.toggle('is-next', k === next); });
    const picked = [yr.value, mk.value, md.value].filter(Boolean).join(' ');
    sum.textContent = picked; goBtn.classList.toggle('has-sum', !!picked);
    clr.hidden = !mk.value;
  };
  [mk, md, yr].forEach((s) => s.addEventListener('change', finderUI));
  clr.addEventListener('click', () => {
    mk.value = ''; fill(md, [], 'Select model'); fill(yr, [], 'Select year');
    $$('[data-quick]').forEach((x) => x.classList.remove('on'));
    try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
    garage = null; applyGarage(null); finderUI(); mk.focus();
  });
  finderUI();
  $('[data-finder]').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!mk.value || !md.value || !yr.value) { (mk.value ? (md.value ? yr : md) : mk).focus(); return; }
    garage = { make: mk.value, model: md.value, year: yr.value };
    try { localStorage.setItem(KEY, JSON.stringify(garage)); } catch (err) { /* ignore */ }
    applyGarage(garage); finderUI();
    notify(`${garage.year} ${garage.make} ${garage.model} added to My Garage`);
  });
  }

  /* Header dropdowns: account, preferred store, quick quote (like the live site) */
  {
    const acts = $('.header__actions');
    const tAcc = $('.ibtn[aria-label="Account"]', acts), tLoc = $('.ibtn[aria-label="Store locator"]', acts), tQuo = $('.hbtn', acts);
    const pops = [];
    const closeAll = (except) => pops.forEach((p) => { if (p !== except) { p.pop.hidden = true; p.btn.setAttribute('aria-expanded', 'false'); p.btn.classList.remove('is-open'); } });
    const make = (btn, id, cls, html) => {
      if (!btn) return null;
      const wrap = document.createElement('div'); wrap.className = 'hdd';
      btn.before(wrap); wrap.appendChild(btn);
      const pop = document.createElement('div');
      pop.className = `hpop ${cls}`; pop.id = id; pop.hidden = true; pop.innerHTML = html;
      wrap.appendChild(pop);
      btn.setAttribute('aria-haspopup', 'true'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', id);
      const rec = { btn, pop };
      pops.push(rec);
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const open = pop.hidden;
        closeAll(rec);
        pop.hidden = !open; btn.setAttribute('aria-expanded', open); btn.classList.toggle('is-open', open);
        if (open) { const f = $('input, select', pop); if (f && !matchMedia('(pointer: coarse)').matches) f.focus(); }
      });
      return pop;
    };
    document.addEventListener('click', (e) => { if (!e.composedPath().some((n) => n.classList && n.classList.contains('hdd'))) closeAll(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') closeAll(); });
    addEventListener('scroll', () => { if (header.classList.contains('hide')) closeAll(); }, { passive: true });

    /* Account */
    make(tAcc, 'hpop-acc', 'hpop--acc', `
      <p class="hacc__title">Welcome to TJM</p>
      <p class="hacc__sub">Sign in to track orders, save your vehicle and check out faster.</p>
      <a href="checkout-login.html" class="hacc__btn">Sign in</a>
      <a href="checkout-login.html" class="hacc__btn hacc__btn--line">Create an account</a>
      <div class="hacc__links">
        <a href="#"><svg class="icon"><use href="#i-bag"/></svg>Track an order</a>
        <a href="checkout-login.html"><svg class="icon"><use href="#i-lock"/></svg>Forgot password</a>
      </div>`);

    /* Preferred store */
    const STORES = [
      { name: 'TJM Coopers Plains', street: 'Unit 1, 711 Boundary Road', suburb: 'Coopers Plains', post: 4108, phone: '(07) 3277 8255' },
      { name: 'TJM Underwood', street: '3341 Pacific Highway', suburb: 'Slacks Creek', post: 4127, phone: '(07) 3209 3448' },
      { name: 'TJM Capalaba', street: '5 Green Street', suburb: 'Wynnum', post: 4178, phone: '07 3709 7529' },
      { name: 'TJM Ipswich', street: '74 Brisbane Rd', suburb: 'Ebbw Vale', post: 4303, phone: '07 3490 6910' },
      { name: 'TJM Brendale', street: '1 Hinkler Court', suburb: 'Brendale', post: 4500, phone: '(07) 3490 6900' },
      { name: 'TJM Gold Coast', street: '2 Spencer Road', suburb: 'Gold Coast', post: 4211, phone: '(07) 5596 3472' },
      { name: 'TJM Caboolture', street: '59 Learjet Drive', suburb: 'Caboolture', post: 4510, phone: '(07) 5499 1400' },
      { name: 'TJM Toowoomba', street: '25 Carrington Road', suburb: 'Torrington', post: 4350, phone: '1300 786 570' },
    ];
    const SKEY = 'tjm-store';
    let mine = null;
    try { mine = localStorage.getItem(SKEY); } catch (e) { /* ignore */ }
    const loc = make(tLoc, 'hpop-loc', 'hpop--loc', `
      <p class="hpop__title">Change my preferred store</p>
      <p class="hpop__mine" data-store-mine hidden></p>
      <label class="hpop__search"><svg class="icon"><use href="#i-search"/></svg><span class="sr-only">Postcode</span><input type="text" inputmode="numeric" maxlength="4" placeholder="Enter a postcode" autocomplete="postal-code"></label>
      <ul class="hpop__stores" data-store-list></ul>`);
    if (loc) {
      const inp = $('input', loc), list = $('[data-store-list]', loc), mineEl = $('[data-store-mine]', loc);
      const showMine = () => {
        mineEl.hidden = !mine;
        if (mine) mineEl.innerHTML = `<svg class="icon"><use href="#i-pin"/></svg>My store: <b>${esc(mine)}</b>`;
        tLoc.classList.toggle('has-store', !!mine);
      };
      const renderStores = () => {
        const q = inp.value.replace(/\D/g, '');
        if (q.length < 4) { list.innerHTML = ''; return; }
        const near = STORES.slice().sort((a, b) => Math.abs(a.post - q) - Math.abs(b.post - q)).slice(0, 3);
        list.innerHTML = `<li class="hpop__lbl">Stores near ${esc(q)}</li>` + near.map((s) => `<li class="hstore${s.name === mine ? ' is-mine' : ''}">
          <b>${esc(s.name)}</b><span>${esc(s.street)}, ${esc(s.suburb)} QLD ${s.post}</span>
          <span class="hstore__row"><a href="tel:${s.phone.replace(/[^\d]/g, '')}">${esc(s.phone)}</a>
          <button type="button" data-set-store="${esc(s.name)}">${s.name === mine ? 'My store' : 'Set as my store'}</button></span></li>`).join('');
      };
      inp.addEventListener('input', renderStores);
      list.addEventListener('click', (e) => {
        const b = e.target.closest('[data-set-store]'); if (!b) return;
        mine = b.dataset.setStore;
        try { localStorage.setItem(SKEY, mine); } catch (err) { /* ignore */ }
        showMine(); renderStores();
        notify(`${mine} is now your preferred store`);
      });
      showMine();
    }

    /* Store links (#stores) open the preferred-store dropdown in the header */
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href="#stores"], a[href="index.html#stores"]');
      if (!a || !tLoc) return;
      e.preventDefault();
      header.classList.remove('hide');
      if (!tLoc.classList.contains('is-open')) setTimeout(() => { tLoc.click(); const i = $('#hpop-loc input'); if (i) i.focus({ preventScroll: true }); }, 60);
    });

    /* Quick quote: pick a vehicle first */
    const quo = make(tQuo, 'hpop-quo', 'hpop--quo', `
      <div class="hpop__head"><p class="hpop__title">Select your vehicle</p><button type="button" class="hpop__x" aria-label="Close"><svg class="icon"><use href="#i-close"/></svg></button></div>
      <form class="hpop__form" novalidate>
        <label class="hsel"><span class="sr-only">Make</span><select name="make"><option value="">Make *</option>${Object.keys(VEHICLES).map((m) => `<option>${m}</option>`).join('')}</select><svg class="icon"><use href="#i-chev"/></svg></label>
        <label class="hsel"><span class="sr-only">Model</span><select name="model" disabled><option value="">Model *</option></select><svg class="icon"><use href="#i-chev"/></svg></label>
        <label class="hsel"><span class="sr-only">Series</span><select name="series" disabled><option value="">Series</option></select><svg class="icon"><use href="#i-chev"/></svg></label>
        <button type="submit" class="hpop__go" disabled>Get a quote</button>
      </form>`);
    if (quo) {
      const f = $('form', quo), sMk = f.make, sMd = f.model, sSe = f.series, go = $('.hpop__go', quo);
      const opts = (sel, list, ph) => { sel.innerHTML = `<option value="">${ph}</option>` + list.map((v) => `<option>${v}</option>`).join(''); sel.disabled = !list.length; };
      const sync = () => { go.disabled = !(sMk.value && sMd.value); };
      sMk.addEventListener('change', () => { opts(sMd, VEHICLES[sMk.value] || [], 'Model *'); opts(sSe, [], 'Series'); sync(); });
      sMd.addEventListener('change', () => { opts(sSe, sMd.value ? YEARS.map(String) : [], 'Series'); sync(); });
      $('.hpop__x', quo).addEventListener('click', () => closeAll());
      /* start from the saved vehicle, if there is one */
      try {
        const g = JSON.parse(localStorage.getItem('tjm-garage'));
        if (g && VEHICLES[g.make]) { sMk.value = g.make; opts(sMd, VEHICLES[g.make], 'Model *'); sMd.value = g.model; opts(sSe, YEARS.map(String), 'Series'); sSe.value = String(g.year); sync(); }
      } catch (e) { /* ignore */ }
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        if (go.disabled) return;
        try { localStorage.setItem('tjm-quote-vehicle', JSON.stringify({ make: sMk.value, model: sMd.value, series: sSe.value })); } catch (err) { /* ignore */ }
        closeAll();
        location.href = $('#quote') ? '#quote' : 'index.html#quote';
      });
    }
  }

  /* Anatomy: numbered hotspots, detail panel, auto-advance until the visitor interacts */
  const fig = $('[data-fig]');
  if (fig) {
    const sec = fig.closest('.anatomy'), hs = $$('[data-hs]'), parts = $$('[data-part]'), panels = $$('[data-panel]'), cur = $('[data-anat-cur]');
    const N = hs.length, DUR = 6000;
    let at = 0, timer = null, auto = !RM, inView = false;
    const setPart = (i) => {
      at = (i + N) % N;
      hs.forEach((h, k) => h.classList.toggle('on', k === at));
      parts.forEach((p, k) => { p.classList.toggle('on', k === at); p.setAttribute('aria-selected', k === at); });
      panels.forEach((p, k) => { p.hidden = k !== at; p.classList.toggle('on', k === at); });
      cur.textContent = String(at + 1).padStart(2, '0');
      fig.style.setProperty('--fx', hs[at].style.getPropertyValue('--x'));
      fig.style.setProperty('--fy', hs[at].style.getPropertyValue('--y'));
      fig.classList.add('focus');
      if (auto && inView) { const b = $('i', parts[at]); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; }
    };
    const stopAuto = () => { auto = false; clearInterval(timer); sec.classList.remove('auto'); };
    const run = () => { clearInterval(timer); if (auto && inView) { sec.classList.add('auto'); sec.style.setProperty('--adur', DUR + 'ms'); timer = setInterval(() => setPart(at + 1), DUR); setPart(at); } else sec.classList.remove('auto'); };
    const pick = (i) => { stopAuto(); setPart(i); };
    hs.forEach((h, i) => { h.addEventListener('click', () => pick(i)); if (fine) h.addEventListener('mouseenter', () => pick(i)); });
    parts.forEach((p, i) => p.addEventListener('click', () => pick(i)));
    $('[data-anat-prev]').addEventListener('click', () => pick(at - 1));
    $('[data-anat-next]').addEventListener('click', () => pick(at + 1));
    $('.aparts').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pick(at + (e.key === 'ArrowRight' ? 1 : -1)); parts[at].focus(); } });
    sec.addEventListener('focusin', (e) => { if (e.target.closest('.apanel')) stopAuto(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(([en]) => { inView = en.isIntersecting; run(); }, { threshold: 0.35 }).observe(fig);
    setPart(0);
  }

  /* Builds reel: drag, arrows, progress */
  const reel = $('[data-reel]'), bar = $('[data-reel-bar]'), cnt = $('[data-reel-count]');
  if (reel) {
  const cards = $$('.bcard', reel);
  const stepW = () => cards[0].offsetWidth + 20;
  const updReel = () => {
    const max = reel.scrollWidth - reel.clientWidth;
    const p = max > 0 ? reel.scrollLeft / max : 0;
    const w = Math.max(reel.clientWidth / reel.scrollWidth, .1) * 100;
    bar.style.width = w + '%'; bar.style.left = p * (100 - w) + '%';
    cnt.textContent = `${pad(Math.min(cards.length, Math.round(reel.scrollLeft / stepW()) + 1))} / ${pad(cards.length)}`;
  };
  reel.addEventListener('scroll', updReel, { passive: true }); addEventListener('resize', updReel); updReel();
  $('[data-reel-prev]').addEventListener('click', () => reel.scrollBy({ left: -stepW(), behavior: 'smooth' }));
  $('[data-reel-next]').addEventListener('click', () => reel.scrollBy({ left: stepW(), behavior: 'smooth' }));
  if (fine) {
    let down = false, sx = 0, sl = 0, moved = false;
    reel.addEventListener('mousedown', (e) => { down = true; moved = false; sx = e.pageX; sl = reel.scrollLeft; });
    addEventListener('mousemove', (e) => { if (!down) return; const d = e.pageX - sx; if (Math.abs(d) > 5) { moved = true; reel.classList.add('drag'); } reel.scrollLeft = sl - d; });
    addEventListener('mouseup', () => {
      if (!down) return; down = false;
      if (moved) { reel.classList.remove('drag'); const i = Math.round(reel.scrollLeft / stepW()); reel.scrollTo({ left: i * stepW(), behavior: 'smooth' }); }
    });
  }

  }

  /* Product filters, cart, wishlist */
  $$('[data-f]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-f]').forEach((x) => x.classList.toggle('on', x === b));
    $$('.pcard').forEach((c) => (c.hidden = b.dataset.f !== 'all' && c.dataset.cat !== b.dataset.f));
  }));
  $$('.wish').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.classList.toggle('on'))));

  /* ---------- Mini cart (slide-in drawer, persisted in localStorage) ---------- */
  const cart = (() => {
    const KEYC = 'tjm-cart';
    const SVG = {
      close: '<svg class="icon" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></svg>',
      minus: '<svg class="icon" viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
      plus: '<svg class="icon" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
      trash: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>',
      lock: '<svg class="icon" viewBox="0 0 24 24"><rect x="4.5" y="10.5" width="15" height="10"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/></svg>',
      phone: '<svg class="icon" viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z"/></svg>',
      wrench: '<svg class="icon" viewBox="0 0 24 24"><path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 1.3-1.3a4 4 0 0 1-5-5L3 9.4 9.4 3l1.3 1.3a4 4 0 0 1 4 2Z"/></svg>',
      bag: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 7h16l-1 14H5L4 7Z"/><path d="M9 10V5a3 3 0 0 1 6 0v5"/></svg>',
      arrow: '<svg class="icon" viewBox="0 0 24 24"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    };
    /* Suggested add-ons shown in the drawer (swap for Magento cross-sells) */
    const SUGGEST = [
      { sku: '033LIGHTRND230G2', name: 'TJM SEEKER SERIES 230 DRIVING LIGHT GEN 2 INC HARNESS (PAIR)', price: 749, img: 'assets/img/products/pdp/seeker-230.webp' },
      { sku: '947TQBK95DAB', name: 'TJM TORQ WINCH 9500LB WITH BLACK SYNTHETIC ROPE', price: 1199, img: 'assets/img/products/pdp/torq-black.webp' },
      { sku: '076WLKIT082', name: 'TJM PARKER/INDICATOR WIRING LOOM', price: 150, img: 'assets/img/products/pdp/loom-parker.webp' },
    ];
    let items = [];
    try { items = JSON.parse(localStorage.getItem(KEYC)) || []; } catch (e) { items = []; }
    let removed = null;
    const subs = [];
    const cartPage = document.body.hasAttribute('data-cart-page');
    const save = () => { try { localStorage.setItem(KEYC, JSON.stringify(items)); } catch (e) { /* ignore */ } };
    const count = () => items.reduce((s, i) => s + i.qty, 0);
    const sub = () => items.reduce((s, i) => s + i.qty * i.price, 0);

    const el = document.createElement('div');
    el.className = 'mcart'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<div class="mcart__scrim" data-mc-close></div>
      <aside class="mcart__panel" role="dialog" aria-modal="true" aria-labelledby="mc-title" tabindex="-1">
        <div class="mcart__help">${SVG.phone}<span>Questions? Call <a href="tel:+61738659999">07 3865 9999</a></span></div>
        <div class="mcart__head"><h2 id="mc-title">Your cart <em data-mc-count></em></h2><button type="button" class="mcart__x" aria-label="Close cart" data-mc-close>${SVG.close}</button></div>
        <div class="mcart__body" data-mc-body></div>
        <div class="mcart__foot" data-mc-foot></div>
      </aside>`;
    document.body.appendChild(el);
    const body = $('[data-mc-body]', el), foot = $('[data-mc-foot]', el), panel = $('.mcart__panel', el);
    let lastFocus = null;

    const lineHTML = (i, k) => `<li class="mline" data-k="${k}">
        <a href="${esc(i.url || 'product.html')}" class="mline__img"><img src="${esc(i.img)}" alt="" width="88" height="88"></a>
        <div class="mline__info">
          <a href="${esc(i.url || 'product.html')}" class="mline__name">${esc(i.name)}</a>
          <span class="mline__sku">SKU: ${esc(i.sku)}</span>
          ${i.meta ? `<span class="mline__meta">${esc(i.meta)}</span>` : ''}
          <div class="mline__row">
            <div class="mqty"><button type="button" aria-label="Decrease quantity" data-mc-dec ${i.qty <= 1 ? 'disabled' : ''}>${SVG.minus}</button><span aria-live="polite">${i.qty}</span><button type="button" aria-label="Increase quantity" data-mc-inc ${i.qty >= 9 ? 'disabled' : ''}>${SVG.plus}</button></div>
            <b class="mline__price">${money(i.price * i.qty)}</b>
          </div>
        </div>
        <button type="button" class="mline__rm" aria-label="Remove ${esc(i.name)}" data-mc-rm>${SVG.trash}</button>
      </li>`;

    const render = () => {
      const n = count();
      $$('[data-cart]').forEach((c) => { c.textContent = n; });
      subs.forEach((f) => f(items));
      $('[data-mc-count]', el).textContent = n ? `(${n})` : '';
      const undo = removed ? `<div class="mundo"><span>Removed <b>${esc(removed.item.name)}</b></span><button type="button" data-mc-undo>Undo</button></div>` : '';
      if (!items.length) {
        body.innerHTML = `${undo}<div class="mempty"><span class="mempty__ico">${SVG.bag}</span><b class="display">Your cart is empty.</b><p>Find gear that fits your 4x4, or get a Quick Quote from a specialist.</p>
          <a href="protection.html" class="btn btn--sm"><span>Shop protection</span><i>${SVG.arrow}</i></a><a href="index.html#vehicle" class="mempty__link">Shop by vehicle</a></div>`;
        foot.innerHTML = ''; foot.hidden = true; return;
      }
      const fitted = items.some((i) => i.fitted);
      const sug = SUGGEST.filter((s) => !items.some((i) => i.sku === s.sku)).slice(0, 2);
      body.innerHTML = `${undo}
        ${fitted ? `<div class="mnote">${SVG.wrench}<span><b>Fitted in store.</b> Pay a deposit now. Your store will contact you to book fitting and confirm a fitted price.</span></div>` : ''}
        <ul class="mlist">${items.map(lineHTML).join('')}</ul>
        ${sug.length ? `<div class="msug"><span class="msug__lbl">Complete your build</span>${sug.map((s) => `<div class="msug__item"><img src="${esc(s.img)}" alt="" width="56" height="56"><span class="msug__txt"><b>${esc(s.name)}</b><em>${money(s.price)}</em></span><button type="button" class="msug__add" data-mc-sug="${esc(s.sku)}" aria-label="Add ${esc(s.name)}">${SVG.plus}</button></div>`).join('')}</div>` : ''}`;
      foot.hidden = false;
      foot.innerHTML = `<div class="mfoot__sub"><span>Subtotal <small>(${n} item${n === 1 ? '' : 's'})</small></span><b>${money(sub())}</b></div>
        <p class="mfoot__note">Freight and fitting are calculated at checkout.</p>
        <a href="checkout-login.html" class="btn mfoot__checkout"><span>Secure checkout</span><i>${SVG.lock}</i></a>
        <a href="cart.html" class="mfoot__view">View shopping cart</a>
        <div class="mfoot__pay"><img src="assets/img/pay/afterpay.webp" alt="Afterpay" width="56" height="35"><img src="assets/img/pay/zip.webp" alt="Zip" width="56" height="35"><img src="assets/img/pay/visa.webp" alt="Visa" width="56" height="35"><img src="assets/img/pay/mastercard.webp" alt="Mastercard" width="56" height="35"><img src="assets/img/pay/applepay.webp" alt="Apple Pay" width="56" height="35"></div>`;
    };

    const open = () => {
      lastFocus = document.activeElement;
      el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      setTimeout(() => panel.focus(), 50);
    };
    const close = () => {
      if (!el.classList.contains('open')) return;
      el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      removed = null; render();
      if (lastFocus) lastFocus.focus();
    };
    const add = (list, opts = {}) => {
      list.forEach((it) => {
        const ex = items.find((i) => i.sku === it.sku);
        if (ex) ex.qty = Math.min(9, ex.qty + (it.qty || 1));
        else items.push({ ...it, qty: Math.min(9, it.qty || 1) });
      });
      removed = null; save(); render();
      $$('.ibtn--cart').forEach((b) => b.animate && b.animate([{ transform: 'scale(1.2)' }, { transform: 'none' }], { duration: 400 }));
      if (opts.open !== false && !cartPage) open();
      else if (cartPage && !opts.silent) notify(`${list.length > 1 ? list.length + ' items' : 'Item'} added to cart`);
    };

    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-mc-close]')) { close(); return; }
      if (e.target.closest('[data-mc-undo]') && removed) { items.splice(removed.k, 0, removed.item); removed = null; save(); render(); return; }
      const sg = e.target.closest('[data-mc-sug]');
      if (sg) { const s = SUGGEST.find((x) => x.sku === sg.dataset.mcSug); add([{ ...s, qty: 1 }], { open: false }); return; }
      const line = e.target.closest('.mline'); if (!line) return;
      const k = +line.dataset.k, it = items[k];
      if (e.target.closest('[data-mc-inc]')) it.qty = Math.min(9, it.qty + 1);
      else if (e.target.closest('[data-mc-dec]')) it.qty = Math.max(1, it.qty - 1);
      else if (e.target.closest('[data-mc-rm]')) { removed = { k, item: it }; items.splice(k, 1); }
      else return;
      save(); render();
    });
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') { /* keep focus inside the drawer */
        const f = $$('a[href], button:not([disabled])', panel); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    $$('.ibtn--cart').forEach((b) => { b.setAttribute('aria-haspopup', 'dialog'); b.addEventListener('click', (e) => { e.preventDefault(); if (cartPage) { scrollTo({ top: 0, behavior: 'smooth' }); return; } render(); open(); }); });
    addEventListener('storage', (e) => { if (e.key === KEYC) { try { items = JSON.parse(e.newValue) || []; } catch (err) { items = []; } render(); } });
    render();
    const find = (sku) => items.findIndex((i) => i.sku === sku);
    const setQty = (sku, q) => { const k = find(sku); if (k < 0) return; items[k].qty = Math.max(1, Math.min(9, q)); save(); render(); };
    const remove = (sku) => { const k = find(sku); if (k < 0) return null; const it = items.splice(k, 1)[0]; save(); render(); return { k, it }; };
    const restore = (r) => { if (!r) return; items.splice(r.k, 0, r.it); save(); render(); };
    const on = (f) => { subs.push(f); f(items); };
    return { add, open, close, on, setQty, remove, restore, suggest: SUGGEST, get items() { return items; } };
  })();
  window.TJM = { notify, cart };

  /* Reveal on scroll */
  if ('IntersectionObserver' in window && !RM) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
    $$('.rv').forEach((el) => io.observe(el));
  } else $$('.rv').forEach((el) => el.classList.add('in'));

})();
