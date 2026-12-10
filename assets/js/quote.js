/* TJM Quick Quote: Your vehicle → Parts to fit → Details → Confirmation (same flow as the live site) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Make → model → series (series optional, like the live form) */
  const VEH = {
    BYD: { 'Shark 6': ['2024-on'] },
    Ford: { 'F-150': ['14th Gen · 2023-on'], Everest: ['Next-Gen · 2022-on'], Ranger: ['Next-Gen · 2022-on', 'PX3 · 2018-2022'], 'Ranger Raptor': ['Next-Gen · 2022-on'] },
    GWM: { Cannon: ['2020-on'], 'Tank 300': ['2023-on'] },
    Isuzu: { 'D-Max': ['3rd Gen · 2020-on', '2nd Gen · 2012-2020'], 'MU-X': ['2nd Gen · 2021-on'] },
    Mazda: { 'BT-50': ['TF · 2020-on'] },
    Mitsubishi: { Pajero: ['NX · 2014-2021'], 'Pajero Sport': ['QF · 2015-on'], Triton: ['MV · 2024-on', 'MR · 2019-2024'] },
    Nissan: { Navara: ['D23 NP300 · 2015-on'], Patrol: ['Y62 · 2013-on'] },
    Suzuki: { Jimny: ['GJ · 2018-on'] },
    Toyota: { Fortuner: ['AN160 · 2015-on'], HiLux: ['9th Gen · 08/25-on', '8th Gen · 07/15-07/25'], 'LandCruiser 300': ['300 Series · 2021-on'], 'LandCruiser 70': ['70 Series · 2023-on', '76/78/79 Series · 2007-2023'], Prado: ['250 Series · 2024-on', '150 Series · 2009-2024'], Tundra: ['2022-on'] },
    Volkswagen: { Amarok: ['2nd Gen · 2023-on', '1st Gen · 2011-2022'] },
  };
  const PARTS = [
    ['Bull Bars', 'cat/protection.webp'], ['Rear Protection', 'products/rear-step-towbar.webp', 'center'], ['Side Protection', 'products/rock-slider.webp', 'center'],
    ['Suspension', 'cat/suspension.webp'], ['Canopies', 'cat/canopies.webp'], ['Air and Tyre', 'cat/air-tyre.webp'],
    ['Driving Lights', 'cat/lighting.webp'], ['Snorkels', 'cat/snorkels.webp'], ['Towbar', 'cat/towing.webp'],
    ['Storage', 'cat/storage.webp'], ['Trays and Tubs', 'cat/trays.webp'], ['Roof Racks', 'roofrack.webp', '76% 50%'],
    ['Rooftop Tents', 'cat/camping.webp'], ['Battery Solutions', 'cat/power.webp'],
  ];
  const STORES = [
    { name: 'TJM Coopers Plains', addr: 'Unit 1, 711 Boundary Road, Coopers Plains QLD 4108', phone: '(07) 3277 8255' },
    { name: 'TJM Underwood', addr: '3341 Pacific Highway, Slacks Creek QLD 4127', phone: '(07) 3209 3448' },
    { name: 'TJM Capalaba', addr: '5 Green Street, Wynnum QLD 4178', phone: '07 3709 7529' },
    { name: 'TJM Ipswich', addr: '74 Brisbane Rd, Ebbw Vale QLD 4303', phone: '07 3490 6910' },
    { name: 'TJM Brendale', addr: '1 Hinkler Court, Brendale QLD 4500', phone: '(07) 3490 6900' },
    { name: 'TJM Gold Coast', addr: '2 Spencer Road, Gold Coast QLD 4211', phone: '(07) 5596 3472' },
    { name: 'TJM Caboolture', addr: '59 Learjet Drive, Caboolture QLD 4510', phone: '(07) 5499 1400' },
    { name: 'TJM Toowoomba', addr: '25 Carrington Road, Torrington QLD 4350', phone: '1300 786 570' },
  ];
  const picked = () => PARTS.map((p) => p[0]).filter((n) => st.parts.has(n));
  const ORDER = ['vehicle', 'parts', 'details', 'done'];
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };

  const st = { step: 'vehicle', veh: null, parts: new Set() };

  /* ---------- Stepper + navigation ---------- */
  const nav = $('[data-nav]'), next = $('[data-next]'), back = $('[data-back]');
  const vehLabel = (v) => [v.make, v.model, v.series].filter(Boolean).join(' ');
  const go = (step, push = true) => {
    st.step = step;
    ORDER.forEach((s) => { $(`[data-step="${s}"]`).hidden = s !== step; });
    const i = ORDER.indexOf(step);
    $$('[data-steps] li').forEach((li, k) => {
      li.classList.toggle('is-done', k < i || step === 'done');
      li.classList.toggle('is-on', k === i && step !== 'done');
      const b = $('button', li); b.disabled = !(k < i && step !== 'done');
      if (k === i) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    nav.hidden = step === 'vehicle' || step === 'done';
    renderSums(); syncNext();
    if (push) history.pushState({ step }, '', `#${step}`);
    const top = $('.qqp__title').getBoundingClientRect().top + scrollY - 20;
    if (scrollY > top) scrollTo({ top, behavior: RM ? 'auto' : 'smooth' });
  };
  $$('[data-steps] li').forEach((li) => $('button', li).addEventListener('click', () => go(li.dataset.s)));
  addEventListener('popstate', (e) => {
    const s = (e.state && e.state.step) || 'vehicle';
    if (st.step === 'done') { history.replaceState({ step: 'done' }, '', '#done'); return; }
    if (s === 'parts' && !st.veh) return go('vehicle', false);
    if ((s === 'details' || s === 'done') && !st.parts.size) return go(st.veh ? 'parts' : 'vehicle', false);
    go(s, false);
  });

  /* ---------- 1. Vehicle ---------- */
  const fMk = $('#q-make'), fMd = $('#q-model'), fSe = $('#q-series'), vGo = $('[data-veh-go]');
  const opts = (sel, list, ph) => { sel.innerHTML = `<option value="">${ph}</option>` + list.map((v) => `<option>${esc(v)}</option>`).join(''); sel.disabled = !list.length; };
  opts(fMk, Object.keys(VEH), 'Make *');
  const vSync = () => { vGo.disabled = !(fMk.value && fMd.value); };
  fMk.addEventListener('change', () => { opts(fMd, fMk.value ? Object.keys(VEH[fMk.value]) : [], 'Model *'); opts(fSe, [], 'Series'); vSync(); });
  fMd.addEventListener('change', () => { opts(fSe, fMd.value ? VEH[fMk.value][fMd.value] : [], 'Series'); vSync(); });
  const setVeh = (v) => {
    if (!v || !VEH[v.make]) return false;
    fMk.value = v.make; fMk.dispatchEvent(new Event('change'));
    if (!VEH[v.make][v.model]) return false;
    fMd.value = v.model; fMd.dispatchEvent(new Event('change'));
    if (v.series && VEH[v.make][v.model].includes(v.series)) fSe.value = v.series;
    vSync(); return true;
  };
  $('[data-veh]').addEventListener('submit', (e) => {
    e.preventDefault(); if (vGo.disabled) return;
    st.veh = { make: fMk.value, model: fMd.value, series: fSe.value };
    try { localStorage.setItem('tjm-quote-vehicle', JSON.stringify(st.veh)); } catch (err) { /* ignore */ }
    go('parts');
  });

  /* ---------- Summary bars (vehicle / selected parts, each with Edit) ---------- */
  const renderSums = () => {
    $$('[data-sum-veh]').forEach((el) => {
      el.innerHTML = st.veh ? `<span class="qsum__ico"><svg class="icon"><use href="#i-car"/></svg></span><span class="qsum__txt">${esc(vehLabel(st.veh))}</span><button type="button" class="qsum__edit" data-edit="vehicle">Edit</button>` : '';
    });
    $$('[data-sum-parts]').forEach((el) => {
      const list = picked();
      el.innerHTML = list.length ? `<span class="qsum__ico"><svg class="icon"><use href="#i-wheel"/></svg></span><span class="qsum__txt"><b>Selected parts:</b> ${esc(list.join(', '))}</span><button type="button" class="qsum__edit" data-edit="parts">Edit</button>` : '';
    });
  };
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-edit]'); if (b) go(b.dataset.edit); });

  /* ---------- 2. Parts ---------- */
  const partsEl = $('[data-parts]'), partsErr = $('[data-parts-err]');
  partsEl.innerHTML = PARTS.map(([name, img, photo]) => `<li><label class="qpart${photo ? ' qpart--photo' : ''}"><input type="checkbox" value="${esc(name)}"><span class="qpart__img"><img src="assets/img/${img}" alt="" loading="lazy"${photo ? ` style="object-position:${photo}"` : ''}></span><span class="qpart__tick"><svg class="icon"><use href="#i-check"/></svg></span><span class="qpart__name">${esc(name)}</span></label></li>`).join('');
  partsEl.addEventListener('change', (e) => {
    const c = e.target; if (!c.matches('input')) return;
    c.checked ? st.parts.add(c.value) : st.parts.delete(c.value);
    partsErr.classList.remove('is-on'); renderSums(); syncNext();
  });

  /* ---------- 3. Details ---------- */
  const form = $('[data-details]'), store = $('#d-store');
  const mine = (() => { try { return localStorage.getItem('tjm-store'); } catch (e) { return null; } })();
  store.innerHTML = '<option value="">Please Select</option>' + STORES.map((s) => `<option${s.name === mine ? ' selected' : ''}>${esc(s.name)}</option>`).join('');
  if (!mine) store.value = STORES[0].name;
  const mapBtn = $('[data-map-toggle]'), map = $('[data-map]'), mapList = $('[data-map-list]');
  const renderMap = () => {
    mapList.innerHTML = STORES.map((s) => `<li class="qmap__store${s.name === store.value ? ' is-on' : ''}"><span><b>${esc(s.name)}</b><small>${esc(s.addr)}</small><a href="tel:${s.phone.replace(/[^\d]/g, '')}">${esc(s.phone)}</a></span><button type="button" data-pick="${esc(s.name)}">${s.name === store.value ? 'Selected' : 'Select'}</button></li>`).join('');
  };
  mapBtn.addEventListener('click', () => { const o = map.hidden; map.hidden = !o; mapBtn.setAttribute('aria-expanded', String(o)); if (o) renderMap(); });
  mapList.addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]'); if (!b) return;
    store.value = b.dataset.pick; store.closest('.field').classList.remove('is-err'); renderMap();
  });
  store.addEventListener('change', () => { if (!map.hidden) renderMap(); });

  const RULES = {
    first: (v) => v.trim().length > 0,
    last: (v) => v.trim().length > 0,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    phone: (v) => { const d = v.replace(/[^\d]/g, ''); return d.length >= 8 && d.length <= 12; },
    rego: (v) => v.trim().length > 0,
    state: (v) => !!v,
    store: (v) => !!v,
  };
  const check = (el) => { const ok = RULES[el.name] ? RULES[el.name](el.value) : true; el.closest('.field').classList.toggle('is-err', !ok); return ok; };
  Object.keys(RULES).forEach((n) => {
    const el = form.elements[n];
    el.addEventListener('blur', () => { if (el.value) check(el); });
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('is-err')) check(el); });
    el.addEventListener('change', () => { if (el.closest('.field').classList.contains('is-err')) check(el); });
  });
  /* remember the shopper between quotes, like checkout does */
  const saved = read('tjm-quote-details');
  if (saved) ['first', 'last', 'email', 'phone', 'state'].forEach((k) => { if (saved[k]) form.elements[k].value = saved[k]; });

  /* ---------- Next / Back ---------- */
  const syncNext = () => {
    next.disabled = st.step === 'parts' && !st.parts.size;
    $('span', next).textContent = st.step === 'details' ? 'Submit' : 'Next';
  };
  back.addEventListener('click', () => go(ORDER[Math.max(0, ORDER.indexOf(st.step) - 1)]));
  next.addEventListener('click', () => {
    if (st.step === 'parts') { if (!st.parts.size) { partsErr.classList.add('is-on'); return; } go('details'); return; }
    if (st.step === 'details') {
      const bad = Object.keys(RULES).map((n) => form.elements[n]).filter((el) => !check(el));
      if (bad.length) { bad[0].focus(); return; }
      const d = Object.fromEntries(new FormData(form));
      try { localStorage.setItem('tjm-quote-details', JSON.stringify({ first: d.first, last: d.last, email: d.email, phone: d.phone, state: d.state })); localStorage.setItem('tjm-store', d.store); } catch (e) { /* ignore */ }
      $('[data-done-name]').textContent = d.first.trim();
      $('[data-done-store]').textContent = d.store;
      $('[data-done-how]').textContent = d.contact === 'Email' ? `by email at ${d.email.trim()}` : `on ${d.phone.trim()}`;
      if (d.time && d.time !== 'Anytime') $('[data-done-how]').textContent += ` (${d.time.toLowerCase()})`;
      $('[data-done-veh]').textContent = vehLabel(st.veh);
      $('[data-done-parts]').textContent = picked().join(', ');
      $('[data-done-ref]').textContent = 'QQ' + String(Math.floor(100000 + Math.random() * 900000));
      go('done'); $('[data-step="done"]').focus({ preventScroll: true });
    }
  });

  /* ---------- Start: header dropdown / garage hand the vehicle over ---------- */
  const fromHeader = read('tjm-quote-vehicle');
  const garage = read('tjm-garage');
  const startVeh = fromHeader || (garage && { make: garage.make, model: garage.model });
  if (startVeh) setVeh(startVeh);
  if (fromHeader && setVeh(fromHeader) && /[?&]step=parts/.test(location.search)) {
    st.veh = { make: fMk.value, model: fMd.value, series: fSe.value };
    history.replaceState({ step: 'vehicle' }, '', location.pathname + '#vehicle');
    go('parts');
  } else {
    history.replaceState({ step: 'vehicle' }, '', location.pathname + location.search + '#vehicle');
    go('vehicle', false);
  }
})();
