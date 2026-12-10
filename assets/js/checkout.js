/* TJM — Checkout (vehicle → fitting → details → delivery → payment). Standalone: reads `tjm-cart`. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const money = (n) => '$' + n.toLocaleString('en-AU', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = (id) => `<svg class="icon"><use href="#${id}"/></svg>`;
  const ss = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } } };

  /* ---------- Data ---------- */
  const VEH = {
    Toyota: { HiLux: ['9th Gen · 08/25-on', '8th Gen · 07/15-07/25'], Prado: ['250 Series · 2024-on', '150 Series · 2009-2024', '90 Series · 06/96-02/03'], 'LandCruiser 300': ['300 Series · 2021-on'], 'LandCruiser 70': ['70 Series · 2023-on', '76/78/79 Series · 2007-2023'], Fortuner: ['AN160 · 2015-on'] },
    Ford: { Ranger: ['Next-Gen · 2022-on', 'PX3 · 2018-2022'], Everest: ['Next-Gen · 2022-on'], 'F-150': ['14th Gen · 2023-on'] },
    Isuzu: { 'D-Max': ['3rd Gen · 2020-on', '2nd Gen · 2012-2020'], 'MU-X': ['2nd Gen · 2021-on'] },
    Mitsubishi: { Triton: ['MV · 2024-on', 'MR · 2019-2024'], Pajero: ['NX · 2014-2021'] },
    Nissan: { Navara: ['D23 NP300 · 2015-on'], Patrol: ['Y62 · 2013-on'] },
  };
  /* Real TJM stores (from the live store locator); distance measured from the shopper (mock: Coopers Plains, QLD) */
  const HOME = [-27.4698, 153.0251]; /* shopper location (mock: Brisbane CBD); live site would use the delivery postcode or geolocation */
  const STORES = [
    { id: 'coopers-plains', name: 'TJM Coopers Plains', street: 'Unit 1, 711 Boundary Road', suburb: 'Coopers Plains', state: 'QLD', post: '4108', phone: '(07) 3277 8255', lat: -27.571388, lng: 153.048157 },
    { id: 'underwood', name: 'TJM Underwood', street: '3341 Pacific Highway', suburb: 'Slacks Creek', state: 'QLD', post: '4127', phone: '(07) 3209 3448', lat: -27.6164524, lng: 153.1234595 },
    { id: 'capalaba', name: 'TJM Capalaba', street: '5 Green Street', suburb: 'Wynnum', state: 'QLD', post: '4178', phone: '07 3709 7529', lat: -27.4419495, lng: 153.167905 },
    { id: 'ipswich', name: 'TJM Ipswich', street: '74 Brisbane Rd', suburb: 'Ebbw Vale', state: 'QLD', post: '4303', phone: '07 3490 6910', lat: -27.5991194, lng: 152.8285432 },
    { id: 'brendale', name: 'TJM Brendale', street: '1 Hinkler Court', suburb: 'Brendale', state: 'QLD', post: '4500', phone: '(07) 3490 6900', lat: -27.3156518, lng: 152.989199 },
    { id: 'gold-coast', name: 'TJM Gold Coast', street: '2 Spencer Road', suburb: 'Gold Coast', state: 'QLD', post: '4211', phone: '(07) 5596 3472', lat: -27.9976196, lng: 153.3410262 },
    { id: 'caboolture', name: 'TJM Caboolture', street: '59 Learjet Drive', suburb: 'Caboolture', state: 'QLD', post: '4510', phone: '(07) 5499 1400', lat: -27.0816868, lng: 152.9766309 },
    { id: 'toowoomba', name: 'TJM Toowoomba', street: '25 Carrington Road', suburb: 'Torrington', state: 'QLD', post: '4350', phone: '1300 786 570', lat: -27.5468796, lng: 151.8969782 },
  ];
  const km = (s) => { const R = 6371, r = Math.PI / 180, dLa = (s.lat - HOME[0]) * r, dLo = (s.lng - HOME[1]) * r; const a = Math.sin(dLa / 2) ** 2 + Math.cos(HOME[0] * r) * Math.cos(s.lat * r) * Math.sin(dLo / 2) ** 2; return Math.round(2 * R * Math.asin(Math.sqrt(a)) * 10) / 10; };
  STORES.forEach((s) => { s.km = km(s); s.url = `https://www.tjm.com.au/${s.id}/`; });
  STORES.sort((a, b) => a.km - b.km);
  const PROMOS = { TJM10: 0.1 };

  /* ---------- Cart ---------- */
  let items = null;
  try { items = JSON.parse(localStorage.getItem('tjm-cart')); } catch (e) { items = null; }
  if (items === null) { /* mockup: sample cart when opened directly */
    items = [
      { sku: '070ST13N87R', name: 'TJM OUTBACK BULL BAR BLACK STEEL', price: 2900, img: 'assets/img/products/pdp/outback-hilux-1.webp', url: 'product.html', meta: 'Toyota HiLux 9th Gen · Fitted in store', fitted: true, qty: 1 },
      { sku: '033LIGHTRND230G2', name: 'TJM SEEKER SERIES 230 DRIVING LIGHT GEN 2 INC HARNESS (PAIR)', price: 749, img: 'assets/img/products/pdp/seeker-230.webp', qty: 1 },
    ];
    try { localStorage.setItem('tjm-cart', JSON.stringify(items)); } catch (e) { /* ignore */ }
  }
  const fitted = items.filter((i) => i.fitted), deliver = items.filter((i) => !i.fitted);
  const sumOf = (l) => l.reduce((s, i) => s + i.qty * i.price, 0);

  /* ---------- State ---------- */
  const user = ss.get('tjm-checkout-user') || 'member';
  /* Mockup: every step starts pre-filled, and Continue always opens the next step (no blocking validation) */
  const SAMPLE = { first: 'Alex', last: 'Morgan', street: '12 Sample Street', street2: '', city: 'Coopers Plains', state: 'QLD', post: '4108', phone: '0400 000 000' };
  let addresses = user === 'member' ? [
    { first: 'Alex', last: 'Morgan', street: '12 Sample Street', street2: '', city: 'Coopers Plains', state: 'QLD', post: '4108', phone: '0400 000 000' },
    { first: 'Alex', last: 'Morgan', street: 'Unit 4, 88 Example Road', street2: '', city: 'Brisbane City', state: 'QLD', post: '4000', phone: '0400 000 000' },
  ] : [];
  const st = { vehicle: null, store: STORES[0], addr: addresses[0] || null, ship: null, promo: null };

  /* ---------- Steps ---------- */
  const steps = $$('[data-step]');
  const S = (name) => steps.find((s) => s.dataset.step === name);
  const skip = { vehicle: !fitted.length, fitting: !fitted.length, ship: !deliver.length };
  steps.forEach((s) => { s.hidden = !!skip[s.dataset.step]; });
  const live = () => steps.filter((s) => !s.hidden);
  live().forEach((s, k) => { $('.step__n', s).textContent = k + 1; });

  /* Tabs (like the live checkout): one step visible at a time; finished steps can be reopened */
  const tabs = $('[data-tabs]');
  const tabName = (s) => $('.step__hd h2', s).textContent;
  const renderTabs = (cur) => {
    tabs.innerHTML = live().map((s, k) => {
      const on = s === cur, ok = s.classList.contains('is-done') && !on, avail = on || ok;
      return `<button type="button" role="tab" class="cktab${on ? ' on' : ''}${ok ? ' done' : ''}" aria-selected="${on}" ${avail ? '' : 'disabled'} data-tab="${s.dataset.step}"><span class="cktab__n">${ok ? icon('i-check') : k + 1}</span><span class="cktab__l">${esc(tabName(s))}</span></button>`;
    }).join('');
  };
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b && !b.disabled) open(S(b.dataset.tab)); });
  /* Recap of finished steps at the top of the open tab */
  const renderRecap = (cur) => {
    const bd = $('.step__bd', cur);
    let r = $('.recap', bd);
    if (!r) { r = document.createElement('dl'); r.className = 'recap'; bd.prepend(r); }
    const prev = live().slice(0, live().indexOf(cur)).filter((s) => s.classList.contains('is-done'));
    r.hidden = !prev.length;
    r.innerHTML = prev.map((s) => `<div><dt>${esc(tabName(s))}</dt><dd>${$('[data-sum]', s).innerHTML}</dd><button type="button" data-recap="${s.dataset.step}">Change</button></div>`).join('');
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-recap]'); if (b) open(S(b.dataset.recap)); });

  const open = (step, scroll = true) => {
    live().forEach((s) => { s.classList.toggle('is-open', s === step); });
    renderTabs(step); renderRecap(step);
    if (step.dataset.step === 'ship') renderShip();
    if (step.dataset.step === 'pay') renderPay();
    if (scroll) { const y = tabs.getBoundingClientRect().top + scrollY - 16; if (y < scrollY) scrollTo({ top: y, behavior: 'smooth' }); }
  };
  const done = (step, summary) => { step.classList.add('is-done'); $('[data-sum]', step).innerHTML = summary; };
  const advance = (step) => {
    const l = live();
    open(l[l.indexOf(step) + 1] || S('pay'));
  };
  const stepErr = (step, msg) => { const e = $('[data-err]', step); if (e) { e.textContent = msg || ''; e.style.display = msg ? 'block' : 'none'; } };
  $$('[data-edit]').forEach((b) => b.addEventListener('click', () => open(b.closest('[data-step]'))));

  /* ---------- 1. Vehicle ---------- */
  const vm = $('#v-make'), vmo = $('#v-model'), vs = $('#v-series');
  const opts = (sel, list, ph) => { sel.innerHTML = `<option value="">${ph}</option>` + list.map((v) => `<option>${esc(v)}</option>`).join(''); sel.disabled = !list.length; };
  opts(vm, Object.keys(VEH), 'Select make'); vm.disabled = false;
  const onMake = () => { opts(vmo, vm.value ? Object.keys(VEH[vm.value]) : [], 'Select model'); opts(vs, [], 'Select series'); warnFit(); };
  const onModel = () => { opts(vs, vmo.value ? VEH[vm.value][vmo.value] : [], 'Select series'); if (vs.options.length === 2) vs.selectedIndex = 1; warnFit(); };
  vm.addEventListener('change', onMake); vmo.addEventListener('change', onModel); vs.addEventListener('change', warnFit);
  function warnFit() {
    const w = $('[data-vwarn]'); stepErr(S('vehicle'));
    if (!vs.value) { w.hidden = true; return; }
    const bad = fitted.filter((i) => i.meta && !(i.meta.startsWith(`${vm.value} ${vmo.value}`) && i.meta.includes(vs.value.split(' · ')[0])));
    w.hidden = false;
    w.className = 'vwarn ' + (bad.length ? 'is-bad' : 'is-ok');
    w.innerHTML = bad.length
      ? `${icon('i-target')}<p><b>Check fitment.</b> ${bad.map((i) => esc(i.name)).join(', ')} is listed for ${esc(bad[0].meta.split(' · ')[0])}. You can still continue: our team will confirm fitment before booking.</p>`
      : `${icon('i-check')}<p><b>Great, it fits.</b> Everything in your cart suits your ${esc(vm.value)} ${esc(vmo.value)}.</p>`;
  }
  let garage = null;
  try { garage = JSON.parse(localStorage.getItem('tjm-garage')); } catch (e) { /* ignore */ }
  if (!(garage && VEH[garage.make] && VEH[garage.make][garage.model])) garage = { make: 'Toyota', model: 'HiLux' };
  vm.value = garage.make; onMake(); vmo.value = garage.model; onModel(); if (!vs.value) vs.selectedIndex = 1; warnFit();

  $('[data-next]', S('vehicle')).addEventListener('click', () => {
    st.vehicle = { make: vm.value, model: vmo.value, series: vs.value };
    done(S('vehicle'), vm.value ? [vm.value + (vmo.value ? ' ' + vmo.value : ''), vs.value].filter(Boolean).map(esc).join(' · ') : 'Vehicle to be confirmed by store');
    advance(S('vehicle'));
  });

  /* ---------- 2. Fitting ---------- */
  const thumbs = (list, tag) => list.map((i) => `<li><span class="ckitems__img"><img src="${esc(i.img)}" alt="" width="72" height="72"></span><span class="ckitems__txt"><b>${esc(i.name)}</b><small>SKU: ${esc(i.sku)}${i.qty > 1 ? ` · Qty ${i.qty}` : ''}</small></span><span class="ckitems__tag">${tag}</span></li>`).join('');
  $('[data-fit-items]').innerHTML = thumbs(fitted, `${icon('i-wrench')}Fitted in store`);
  $('[data-ship-items]').innerHTML = thumbs(deliver, `${icon('i-truck')}Delivery`);
  $('[data-fit-hrs]').textContent = `Approx. ${fitted.reduce((h, i) => h + (/BULL BAR/i.test(i.name) ? 4 : 1) * i.qty, 0)} hours`;

  const storeCard = (s) => `<div class="store__main">
      <span class="store__ico">${icon('i-pin')}</span>
      <div class="store__txt"><small>${s === STORES[0] ? 'Nearest store' : 'Selected store'} · ${s.km} km</small><b>${esc(s.name)}</b><span>${esc(s.street)}, ${esc(s.suburb)} ${s.state} ${s.post}</span>
        <span class="store__links"><a href="tel:${esc(s.phone.replace(/[^\d+]/g, ''))}">${icon('i-phone')}${esc(s.phone)}</a><a href="${esc(s.url)}" target="_blank" rel="noopener">${icon('i-clock')}Opening hours ${icon('i-ne')}</a></span></div>
    </div><button type="button" class="store__chg" data-store-chg aria-expanded="false">Change store</button>`;
  const renderStore = () => { $('[data-store]').innerHTML = storeCard(st.store); };
  const renderStores = () => {
    const q = $('[data-st-q]').value.trim().toLowerCase();
    const list = STORES.filter((s) => !q || `${s.name} ${s.suburb} ${s.post}`.toLowerCase().includes(q));
    $('[data-st-list]').innerHTML = list.length ? list.map((s) => `<li><label class="sopt"><input type="radio" name="store" value="${s.id}" ${s === st.store ? 'checked' : ''}><span class="opt__dot"></span><span class="sopt__txt"><b>${esc(s.name)}</b><small>${esc(s.street)}, ${esc(s.suburb)} ${s.post}</small></span><em>${s.km} km</em></label></li>`).join('') : '<li class="stores__none">No stores match. Try a suburb or postcode.</li>';
  };
  renderStore();
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-store-chg]'); if (!b) return;
    const p = $('[data-stores]'); p.hidden = !p.hidden; b.setAttribute('aria-expanded', !p.hidden); b.textContent = p.hidden ? 'Change store' : 'Close';
    if (!p.hidden) { renderStores(); $('[data-st-q]').focus(); }
  });
  $('[data-st-q]').addEventListener('input', renderStores);
  $('[data-st-list]').addEventListener('change', (e) => {
    st.store = STORES.find((s) => s.id === e.target.value); renderStore();
    $('[data-stores]').hidden = true;
  });
  $('[data-next]', S('fitting')).addEventListener('click', () => {
    $('[data-stores]').hidden = true; renderStore();
    done(S('fitting'), `${esc(st.store.name)} · ${st.store.km} km`);
    advance(S('fitting'));
  });

  /* ---------- 3. Details ---------- */
  const email = $('[data-email]');
  email.value = ss.get('tjm-checkout-email') || 'alex@example.com';
  const setErr = (input, msg) => { const f = input.closest('.field'); f.classList.toggle('is-err', !!msg); const e = $('.field__err', f); if (e) e.textContent = msg || ''; input.setAttribute('aria-invalid', !!msg); return !msg; };
  const addrLine = (a) => `${esc(a.street)}${a.street2 ? ', ' + esc(a.street2) : ''}, ${esc(a.city)} ${esc(a.state)} ${esc(a.post)}`;
  if (!deliver.length) $('[data-addr-title]').textContent = 'Your details';

  const tpl = $('#addr-form'), dlg = $('[data-adlg]');
  const makeForm = (inline) => {
    const f = tpl.content.firstElementChild.cloneNode(true);
    if (inline) { $('[data-aform-acts]', f).remove(); }
    if (user !== 'member') $('[data-save-wrap]', f).remove();
    $$('input, select', f).forEach((i) => i.addEventListener(i.tagName === 'SELECT' ? 'change' : 'input', () => { if (i.closest('.field').classList.contains('is-err')) checkField(i); }));
    return f;
  };
  const checkField = (i) => {
    const v = i.value.trim();
    if (i.name === 'street2' || i.name === 'save') return true;
    if (!v) return setErr(i, 'Required.');
    if (i.name === 'post' && !/^\d{4}$/.test(v)) return setErr(i, 'Enter a 4-digit postcode.');
    if (i.name === 'phone' && v.replace(/\D/g, '').length < 8) return setErr(i, 'Enter a valid phone number.');
    return setErr(i, '');
  };
  const readForm = (f) => {
    const fields = $$('input:not([type=checkbox]), select', f);
    const a = {}; fields.forEach((i) => { a[i.name] = i.value.trim() || (i.name === 'street2' ? '' : SAMPLE[i.name]); }); return a;
  };
  const renderAddrs = () => {
    const box = $('[data-addrs]'), inline = $('[data-addr-inline]');
    box.innerHTML = addresses.map((a, k) => `<label class="addr"><input type="radio" name="addr" value="${k}" ${a === st.addr ? 'checked' : ''}><span class="opt__dot"></span><span class="addr__txt"><b>${esc(a.first)} ${esc(a.last)}</b><span>${addrLine(a)}</span><small>${esc(a.phone)}</small></span></label>`).join('');
    $('[data-addr-new]').hidden = !addresses.length;
    inline.innerHTML = '';
    if (!addresses.length) { const f = makeForm(true); $$('input:not([type=checkbox]), select', f).forEach((i) => { i.value = SAMPLE[i.name] || ''; }); inline.appendChild(f); }
  };
  renderAddrs();
  $('[data-addrs]').addEventListener('change', (e) => { st.addr = addresses[+e.target.value]; stepErr(S('info')); });
  $('[data-addr-new]').addEventListener('click', () => {
    const slot = $('[data-adlg-slot]'); slot.innerHTML = ''; const f = makeForm(false); slot.appendChild(f);
    f.addEventListener('submit', (e) => { e.preventDefault(); const a = readForm(f); if (!a) return; addresses.push(a); st.addr = a; renderAddrs(); dlg.close(); });
    dlg.showModal(); setTimeout(() => $('input', f).focus(), 50);
  });
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-adlg-close]')) dlg.close(); });

  $('[data-next]', S('info')).addEventListener('click', () => {
    const inl = $('[data-addr-inline] form');
    let a = st.addr || SAMPLE;
    if (inl) { a = readForm(inl); addresses.push(a); st.addr = a; renderAddrs(); }
    if (!email.value.trim()) email.value = 'alex@example.com';
    st.addr = a; ss.set('tjm-checkout-email', email.value.trim());
    done(S('info'), `${esc(email.value.trim())}<br>${esc(a.first)} ${esc(a.last)}, ${addrLine(a)}`);
    advance(S('info'));
  });

  /* ---------- 4. Delivery ---------- */
  const shipOpts = () => [
    { id: 'std', name: 'Standard delivery', note: '3–7 business days', price: 12 },
    { id: 'exp', name: 'Express delivery', note: '1–3 business days', price: 24 },
    { id: 'cc', name: `Click & collect · ${st.store.name}`, note: fitted.length ? 'Collect on your fitting day' : 'Ready in 2–4 business days', price: 0 },
  ];
  function renderShip() {
    const o = shipOpts(); if (!st.ship) st.ship = o[0]; else st.ship = o.find((x) => x.id === st.ship.id);
    $('[data-ship-opts]').innerHTML = o.map((x) => `<label class="opt"><input type="radio" name="ship" value="${x.id}" ${x.id === st.ship.id ? 'checked' : ''}><span class="opt__dot"></span><span class="opt__txt"><b>${esc(x.name)}</b><small>${x.note}${x.id !== 'cc' && st.addr ? ` · to ${esc(st.addr.city)} ${esc(st.addr.post)}` : ''}</small></span><em class="opt__price">${x.price ? money(x.price) : 'Free'}</em></label>`).join('');
  }
  $('[data-ship-opts]').addEventListener('change', (e) => { st.ship = shipOpts().find((x) => x.id === e.target.value); summary(); });
  $('[data-next]', S('ship')).addEventListener('click', () => {
    done(S('ship'), `${esc(st.ship.name)} · ${st.ship.price ? money(st.ship.price) : 'Free'}`);
    summary(); advance(S('ship'));
  });

  /* ---------- Totals ---------- */
  const totals = () => {
    const sub = sumOf(items), disc = st.promo ? Math.round(sub * PROMOS[st.promo] * 100) / 100 : 0, ship = st.ship ? st.ship.price : 0;
    const nowRaw = sumOf(deliver) + ship, now = Math.max(0, nowRaw - disc), later = sumOf(fitted) - Math.max(0, disc - nowRaw);
    return { sub, disc, ship, total: sub - disc + ship, now, later };
  };

  /* ---------- 5. Payment ---------- */
  function renderPay() {
    const t = totals(), box = $('[data-paytoday]'), nothing = t.now === 0;
    box.innerHTML = nothing
      ? `${icon('i-wrench')}<div><b>Nothing to pay today</b><p>Your order is for fitted items only. You'll pay ${money(t.later)} plus fitting in store, after ${esc(st.store.name)} confirms your booking.</p></div>`
      : `<div class="paytoday__amt"><small>Pay today</small><b>${money(t.now)}</b></div><p>${fitted.length ? `Delivered items${st.ship && st.ship.price ? ' and delivery' : ''}. Your fitted items (${money(t.later)}) are paid in store.` : 'Your order total, including delivery.'}</p>`;
    box.classList.toggle('is-zero', nothing);
    $('[data-pay-opts]').hidden = nothing;
    $('[data-afterpay]').textContent = t.now ? `4 payments of ${money(Math.round(t.now / 4 * 100) / 100)}` : '';
    $('[data-place] span').textContent = nothing ? 'Place order & book fitting' : `Pay ${money(t.now)} & place order`;
  }
  const card = $('[data-card]');
  $('[data-pay-opts]').addEventListener('change', () => { card.hidden = $('input[name=pay]:checked').value !== 'card'; });
  const cc = (k) => $(`[data-cc="${k}"]`);
  cc('num').addEventListener('input', (e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 16); e.target.value = d.replace(/(.{4})/g, '$1 ').trim(); });
  cc('exp').addEventListener('input', (e) => { const d = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d; });
  cc('cvc').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); });
  $('[data-place]').addEventListener('click', () => {
    const t = totals();
    if (!st.addr) st.addr = addresses[0] || SAMPLE;
    if (!st.ship) st.ship = shipOpts()[0];
    const b = $('[data-place]'); b.classList.add('is-busy'); $('span', b).textContent = 'Placing order…';
    setTimeout(() => placed(t), 900);
  });
  $('[data-terms]').addEventListener('change', () => { $('[data-terms-wrap]').classList.remove('is-err'); stepErr(S('pay')); });

  const placed = () => {
    const no = 'TJM' + String(Math.floor(100000 + Math.random() * 900000));
    $('[data-done-name]').textContent = st.addr ? st.addr.first : 'there';
    $('[data-done-no]').textContent = no;
    $('[data-done-email]').textContent = email.value.trim();
    $('[data-done-store]').textContent = st.store.name;
    $('[data-done-ship]').textContent = deliver.length ? (st.ship.id === 'cc' ? `Collect your delivered items from ${st.store.name}.` : `${st.ship.name} (${st.ship.note.toLowerCase()}) to ${st.addr.city}.`) : 'Nothing to deliver: everything is fitted in store.';
    const lis = $$('.ckdone__next li');
    lis[0].hidden = !fitted.length; lis[2].hidden = !fitted.length;
    $('[data-ck]').hidden = true; const d = $('[data-done]'); d.hidden = false; d.focus();
    /* thank-you view: no order summary, the confirmation takes the full width */
    $('.ck__sum').remove();
    const coIn = d.closest('.co__in'); if (coIn) coIn.classList.add('is-done');
    scrollTo({ top: 0, behavior: 'smooth' });
    try { localStorage.setItem('tjm-cart', '[]'); } catch (e) { /* ignore */ }
  };

  /* ---------- Summary ---------- */
  const n = items.reduce((s, i) => s + i.qty, 0);
  $('[data-sum-list]').innerHTML = items.map((i) => `<li><span class="cosum__img"><img src="${esc(i.img)}" alt="" width="64" height="64"></span><span><span class="cosum__name">${esc(i.name)}</span><span class="cosum__meta">Qty ${i.qty}</span><span class="cosum__meta cosum__how">${i.fitted ? `${icon('i-wrench')}Fitted in store` : `${icon('i-truck')}Delivery`}</span></span><b class="cosum__price">${money(i.price * i.qty)}</b></li>`).join('');
  $('[data-sum-count]').textContent = `(${n} item${n === 1 ? '' : 's'})`;
  $('[data-sum-fit]').hidden = !fitted.length;
  if (!deliver.length) $('[data-sum-ship]').closest('div').hidden = true;
  function summary() {
    const t = totals();
    $('[data-sum-sub]').textContent = money(t.sub);
    $('[data-disc-row]').hidden = !t.disc; $('[data-disc]').textContent = `−${money(t.disc)}`;
    const sh = $('[data-sum-ship]');
    if (st.ship) { sh.textContent = t.ship ? money(t.ship) : 'Free'; sh.classList.remove('mute'); }
    $('[data-sum-total]').textContent = $('[data-sum-total-top]').textContent = money(t.total);
    $('[data-split]').hidden = !fitted.length;
    $('[data-pay-now]').textContent = money(t.now); $('[data-pay-later]').textContent = money(t.later);
    if (S('pay').classList.contains('is-open')) renderPay();
  }
  summary();
  const tg = $('[data-sum-toggle]');
  tg.addEventListener('click', () => { const o = tg.closest('.cosum').classList.toggle('open'); tg.setAttribute('aria-expanded', o); });
  const pf = $('[data-promo]'), pmsg = $('[data-promo-msg]');
  pf.addEventListener('submit', (e) => {
    e.preventDefault(); const code = $('input', pf).value.trim().toUpperCase();
    if (PROMOS[code]) { st.promo = code; pmsg.textContent = `${code} applied: ${PROMOS[code] * 100}% off.`; pf.className = 'ckpromo is-ok'; }
    else { st.promo = null; pmsg.textContent = code ? `"${code}" isn't a valid code.` : 'Enter a code.'; pf.className = 'ckpromo is-err'; }
    summary();
  });

  /* ---------- Who ---------- */
  if (user === 'member') $('[data-who]').remove();
  else $('[data-who]').innerHTML = `${icon('i-user')}Checking out as a guest · <a href="checkout-login.html">Sign in</a>`;

  if (!items.length) {
    $('[data-ck]').innerHTML = '<div class="ckempty"><h2 class="display">Your cart is empty.</h2><p>Add something to your cart to check out.</p><a href="protection.html" class="btn"><span>Shop protection</span><i>' + icon('i-arrow') + '</i></a></div>';
    $('.ck__sum').hidden = true; return;
  }
  open(live()[0], false);
})();
