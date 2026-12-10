/* TJM — Product listing page (runs after main.js)
   Product data below is from the live TJM Outback range (names, SKUs, prices, images).
   Vehicle shown per product is taken from each product's description — swap for Magento fitment data. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = (n) => '$' + n.toLocaleString('en-AU');

  const N = 'TJM OUTBACK BULL BAR BLACK STEEL';
  const P = (sku, make, model, price, rrp, variant) => ({ sku, make, model, variant, price, rrp, name: N });
  const ITEMS = [
    P('070ST13N87R', 'Toyota', 'HiLux', 2900),
    P('070SB13A87J', 'Toyota', 'HiLux', 1700, 2601),
    P('070ST13N88P', 'Toyota', 'Prado', 2900, 0, '250 Series'),
    P('070SB13N21Y', 'Ford', 'Ranger', 2900),
    P('070SB13A82D', 'Toyota', 'LandCruiser 300', 3401),
    P('070ST13N10T', 'Nissan', 'Navara', 2900),
    P('070ST13A50T', 'Mitsubishi', 'Triton', 2900),
    P('070SB13N46I', 'Mazda', 'BT-50', 2900),
    P('070SB13N83X', 'Volkswagen', 'Amarok', 2900),
    P('070ST13N57X', 'Suzuki', 'Jimny', 1650),
    P('070SB13N87B', 'Toyota', 'HiLux', 2900),
    P('070ST13N25A', 'Ford', 'Ranger', 2900, 0, 'Super Duty'),
    P('070SB13A13Y', 'Nissan', 'Patrol', 2900, 0, 'Y62'),
    P('070ST13N90A', 'Toyota', 'Tundra', 2900),
    P('070SB13L88I', 'Toyota', 'Prado', 2301),
    P('070SB13N50S', 'Mitsubishi', 'Triton', 2900),
    P('070SB13N10R', 'Nissan', 'Navara', 2301),
    P('070SB13A87K', 'Toyota', 'HiLux', 2900, 0, 'Rogue'),
    P('070ST13N22H', 'Ford', 'F-150', 2900),
    P('070SB13N46H', 'Mazda', 'BT-50', 2900),
    P('070SB13N52U', 'Mitsubishi', 'Pajero', 2301),
    P('070SB13N88O', 'Toyota', 'Prado', 2900),
    P('070SB13N87N', 'Toyota', 'Fortuner', 2900),
    P('070SB13N10S', 'Nissan', 'Navara', 2900),
  ].map((p, i) => ({ ...p, rank: i, sale: p.rrp > p.price }));

  const PRICES = [
    { id: 'u2000', label: 'Under $2,000', test: (p) => p.price < 2000 },
    { id: '2000-2500', label: '$2,000 – $2,500', test: (p) => p.price >= 2000 && p.price < 2500 },
    { id: '2500-3000', label: '$2,500 – $3,000', test: (p) => p.price >= 2500 && p.price < 3000 },
    { id: 'o3000', label: '$3,000 and over', test: (p) => p.price >= 3000 },
  ];
  const PAGE = 12;
  const st = { make: new Set(), price: new Set(), sale: false, sort: 'rec', view: 'grid', shown: PAGE - 1, fit: null }; /* first page: 11 + promo tile = 12 */

  const list = $('[data-list]');
  if (!list) return;

  /* ---------- Filter panel ---------- */
  const box = (group, val, label, count) => `<label class="fopt"><input type="checkbox" data-group="${group}" value="${esc(val)}"><span class="fopt__box"><svg class="icon"><use href="#i-check"/></svg></span><span class="fopt__lbl">${esc(label)}</span><em>${count}</em></label>`;
  const makes = [...new Set(ITEMS.map((p) => p.make))].sort();
  $('[data-fg="make"]').innerHTML = makes.map((m) => box('make', m, m, ITEMS.filter((p) => p.make === m).length)).join('');
  $('[data-fg="price"]').innerHTML = PRICES.map((r) => box('price', r.id, r.label, ITEMS.filter(r.test).length)).join('');
  $('[data-fg="offer"]').innerHTML = box('sale', '1', 'On sale', ITEMS.filter((p) => p.sale).length);

  const fitsVehicle = (p, v) => p.make === v.make && p.model === v.model;
  const filtered = () => {
    let r = ITEMS.filter((p) =>
      (!st.fit || fitsVehicle(p, st.fit)) &&
      (!st.make.size || st.make.has(p.make)) &&
      (!st.price.size || PRICES.some((x) => st.price.has(x.id) && x.test(p))) &&
      (!st.sale || p.sale));
    const by = { rec: (a, b) => a.rank - b.rank, low: (a, b) => a.price - b.price || a.rank - b.rank, high: (a, b) => b.price - a.price || a.rank - b.rank,
      make: (a, b) => `${a.make} ${a.model}`.localeCompare(`${b.make} ${b.model}`) || a.rank - b.rank };
    return r.sort(by[st.sort]);
  };

  /* ---------- Cards ---------- */
  const card = (p) => {
    const veh = `${p.make} ${p.model}${p.variant ? ' ' + p.variant : ''}`;
    const price = p.sale
      ? `<span class="price price--sale"><b>${money(p.price)}</b><s>${money(p.rrp)}</s><em>${money(p.rrp - p.price)} off RRP</em></span>`
      : `<span class="price"><b>${money(p.price)}</b></span>`;
    const url = 'product.html';
    return `<article class="pcard lcard">
      <div class="pcard__top">${p.sale ? '<span class="pbadge">Sale</span>' : '<span></span>'}<button class="wish" aria-label="Save Outback bull bar for ${esc(veh)}" aria-pressed="false"><svg class="icon"><use href="#i-heart"/></svg></button></div>
      <a href="${url}" class="pcard__media"><img src="assets/img/products/outback/${p.sku.toLowerCase()}.webp" alt="TJM Outback bull bar fitted to a ${esc(veh)}" loading="lazy" width="600" height="600"></a>
      <div class="pcard__body">
        <h3><a href="${url}">${esc(p.name)}</a></h3>
        <span class="sku">SKU: ${esc(p.sku)}</span>
        <p class="lcard__desc">All-steel construction designed to thrive in extreme conditions. Genuine TJM Outback bar for the ${esc(veh)}.</p>
        <div class="pcard__foot">${price}</div>
      </div>
    </article>`;
  };
  const promo = `<a href="index.html#quote" class="lpromo">
      <span class="eyebrow eyebrow--ink">Quick Quote</span>
      <b class="display">Not sure which bull bar is right for your vehicle?</b>
      <span class="lpromo__txt">A TJM 4x4 specialist will help you choose.</span>
      <span class="btn btn--ink btn--sm"><span>Get a Quick Quote</span><i><svg class="icon"><use href="#i-arrow"/></svg></i></span>
    </a>`;

  /* ---------- Render ---------- */
  const countEl = $('[data-count]'), chipsEl = $('[data-chips]'), fitEl = $('[data-fit]'), emptyEl = $('[data-empty]');
  const moreWrap = $('[data-more-wrap]'), moreTxt = $('[data-more-txt]'), moreBar = $('[data-more-bar]'), applyEl = $('[data-apply]'), fcount = $('[data-fcount]');
  const vehLabel = (v) => [v.year, v.make, v.model].filter(Boolean).join(' ');

  const counts = () => {
    const base = ITEMS.filter((p) => !st.fit || fitsVehicle(p, st.fit));
    $$('input[data-group]').forEach((i) => {
      const g = i.dataset.group, v = i.value;
      const n = base.filter((p) => (g === 'make' ? p.make === v : g === 'price' ? PRICES.find((x) => x.id === v).test(p) : p.sale)).length;
      const lbl = i.closest('.fopt');
      lbl.querySelector('em').textContent = n;
      lbl.classList.toggle('is-zero', !n && !i.checked);
    });
  };

  const render = (animateFrom = 0) => {
    const r = filtered();
    counts();
    const vis = r.slice(0, st.shown);
    const html = vis.map(card);
    if (vis.length) html.splice(Math.min(7, html.length), 0, promo);
    list.innerHTML = html.join('');
    list.classList.toggle('lgrid--list', st.view === 'list');
    if (!RM) $$('.lcard, .lpromo', list).forEach((c, i) => { if (i >= animateFrom) { c.classList.add('in-anim'); c.style.animationDelay = `${Math.min(i - animateFrom, 11) * 35}ms`; } });

    countEl.innerHTML = `<b>${r.length}</b> Outback bar${r.length === 1 ? '' : 's'}${r.length !== ITEMS.length ? ` <span>of ${ITEMS.length}</span>` : ''}`;
    applyEl.textContent = `Show ${r.length} result${r.length === 1 ? '' : 's'}`;
    emptyEl.hidden = r.length > 0;

    const chips = [
      ...[...st.make].map((m) => ({ g: 'make', v: m, t: m })),
      ...[...st.price].map((id) => ({ g: 'price', v: id, t: PRICES.find((x) => x.id === id).label })),
      ...(st.sale ? [{ g: 'sale', v: '1', t: 'On sale' }] : []),
    ];
    chipsEl.innerHTML = chips.map((c) => `<button type="button" class="lchip" data-rm="${c.g}|${esc(c.v)}">${esc(c.t)}<svg class="icon"><use href="#i-close"/></svg></button>`).join('') +
      (chips.length > 1 ? '<button type="button" class="lchip lchip--clear" data-clear>Clear all</button>' : '');
    chipsEl.hidden = !chips.length;
    fcount.textContent = chips.length ? chips.length : '';

    fitEl.hidden = !st.fit;
    if (st.fit) {
      fitEl.innerHTML = `<span class="lfit__ico"><svg class="icon"><use href="#i-check"/></svg></span>
        <span class="lfit__txt"><small>Fits your vehicle</small><b>${r.length ? `${r.length} Outback bar${r.length === 1 ? '' : 's'} for your` : 'No Outback bars listed for your'} ${esc(vehLabel(st.fit))}</b></span>
        <button type="button" class="lfit__all" data-unfit>Show all Outback bars</button>`;
    }

    const left = r.length - vis.length;
    moreWrap.hidden = !r.length;
    moreTxt.textContent = `Showing ${vis.length} of ${r.length}`;
    moreBar.style.width = (r.length ? (vis.length / r.length) * 100 : 0) + '%';
    $('[data-more]').hidden = left <= 0;
    $('[data-more] span').textContent = `Load ${Math.min(left, PAGE)} more`;
  };

  const sync = () => $$('input[data-group]').forEach((i) => {
    i.checked = i.dataset.group === 'sale' ? st.sale : st[i.dataset.group].has(i.value);
  });
  const update = () => { st.shown = PAGE - 1; sync(); render(); };

  /* ---------- Events ---------- */
  document.addEventListener('change', (e) => {
    const i = e.target.closest('input[data-group]'); if (!i) return;
    if (i.dataset.group === 'sale') st.sale = i.checked;
    else st[i.dataset.group][i.checked ? 'add' : 'delete'](i.value);
    update();
  });
  document.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-rm]');
    if (rm) { const [g, v] = rm.dataset.rm.split('|'); if (g === 'sale') st.sale = false; else st[g].delete(v); update(); return; }
    if (e.target.closest('[data-clear]')) { st.make.clear(); st.price.clear(); st.sale = false; update(); return; }
    if (e.target.closest('[data-unfit]')) { st.fit = null; update(); list.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' }); return; }
    const w = e.target.closest('.lgrid .wish');
    if (w) { w.setAttribute('aria-pressed', w.classList.toggle('on')); if (w.classList.contains('on') && window.TJM) window.TJM.notify('Saved to your wish list'); }
  });
  $('[data-sort]').addEventListener('change', (e) => { st.sort = e.target.value; render(); });
  $$('[data-view]').forEach((b) => b.addEventListener('click', () => {
    st.view = b.dataset.view;
    $$('[data-view]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    render();
  }));
  $('[data-more]').addEventListener('click', () => { const from = list.querySelectorAll('.lcard, .lpromo').length; st.shown += PAGE; render(from); });

  /* Vehicle fit: follows the garage saved by the finder (main.js) */
  const readGarage = () => { try { return JSON.parse(localStorage.getItem('tjm-garage')); } catch (e) { return null; } };
  /* Like the live site: no products until the visitor picks a vehicle or asks to view all */
  const sec = $('#products');
  const ungate = () => { sec.classList.remove('is-gated'); };
  const saved = readGarage();
  if (saved && saved.make && saved.model) st.fit = saved; /* returning visitor: straight to the bars that fit */
  else sec.classList.add('is-gated');
  const finder = $('[data-finder]');
  if (finder) finder.addEventListener('submit', () => setTimeout(() => {
    const g = readGarage(); if (!g) return;
    st.fit = g; ungate(); update();
    sec.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'start' });
  }, 0));
  /* gate: sits right under the finder, like the live site */
  $('[data-gate]').innerHTML = `
    <div class="lgate__peek" aria-hidden="true">${ITEMS.slice(0, 4).map(card).join('')}</div>
    <div class="lgate__box">
    <p class="lgate__msg"><svg class="icon"><use href="#i-target"/></svg><span><a href="#vehicle" data-gate-pick>Select your vehicle above</a> to view the Outback bars that fit</span></p>
    <span class="lgate__or">or</span>
    <button type="button" class="btn btn--ink" data-gate-all><span>View all Outback bars</span><i><svg class="icon"><use href="#i-arrow"/></svg></i></button>
    </div>`;
  $$('.lgate__peek a, .lgate__peek button', sec).forEach((el) => { el.tabIndex = -1; });
  $('[data-gate-all]').addEventListener('click', () => { st.fit = null; ungate(); update(); });
  $('[data-gate-pick]').addEventListener('click', (e) => {
    e.preventDefault();
    $('#vehicle').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' });
    const mk = $('#f-make'); if (mk) setTimeout(() => mk.focus({ preventScroll: true }), RM ? 0 : 450);
  });

  /* Mobile filter drawer */
  const panel = $('[data-filters-panel]');
  const setPanel = (o) => { panel.classList.toggle('open', o); document.body.classList.toggle('filters-open', o); };
  $('[data-filters-open]').addEventListener('click', () => setPanel(true));
  $$('[data-filters-close]').forEach((b) => b.addEventListener('click', () => setPanel(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setPanel(false); });

  /* Range switcher: stuck shadow */
  const pnav = $('[data-pnav]');
  if (pnav) { const f = () => pnav.classList.toggle('stuck', pnav.getBoundingClientRect().top <= parseFloat(getComputedStyle(pnav).top) + 1); addEventListener('scroll', f, { passive: true }); f(); }

  render();
})();
