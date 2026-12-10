/* TJM — Cart page (runs after main.js; reads/writes the shared mini cart) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const cart = window.TJM && window.TJM.cart;
  if (!cart) return;
  const money = (n) => '$' + n.toLocaleString('en-AU', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = (id) => `<svg class="icon"><use href="#${id}"/></svg>`;

  /* Mockup: first visit shows a sample cart so the page isn't empty */
  if (localStorage.getItem('tjm-cart') === null) {
    cart.add([
      { sku: '070ST13N87R', name: 'TJM OUTBACK BULL BAR BLACK STEEL', price: 2900, img: 'assets/img/products/pdp/outback-hilux-1.webp', url: 'product.html', meta: 'Toyota HiLux 9th Gen · Fitted in store', fitted: true, qty: 1 },
      { sku: '033LIGHTRND230G2', name: 'TJM SEEKER SERIES 230 DRIVING LIGHT GEN 2 INC HARNESS (PAIR)', price: 749, img: 'assets/img/products/pdp/seeker-230.webp', qty: 1 },
    ], { open: false, silent: true });
  }

  const MORE = [
    { sku: '033LIGHTRND180G2', name: 'TJM SEEKER SERIES 180 DRIVING LIGHT GEN 2 (PAIR)', price: 529, img: 'assets/img/products/pdp/seeker-180.webp' },
    { sku: '035TJMDL8.5', name: 'TJM DRIVING LIGHT 8.5" (PAIR)', price: 659, img: 'assets/img/products/pdp/driving-light-85.webp' },
    { sku: '076WLKIT65M', name: 'TJM FRONT TO REAR PARKER/INDICATOR WIRING LOOM', price: 80, img: 'assets/img/products/pdp/loom-front-rear.webp' },
  ];
  const SUG = [...cart.suggest, ...MORE];
  const PROMOS = { TJM10: 0.1 };
  let promo = null, undo = null, undoT;

  const lines = $('[data-c-lines]'), full = $('[data-c-full]'), empty = $('[data-c-empty]'), undoEl = $('[data-c-undo]');

  const lineHTML = (i) => `<div class="cline" role="row" data-sku="${esc(i.sku)}">
      <div class="cline__prod" role="cell">
        <a href="${esc(i.url || 'product.html')}" class="cline__img"><img src="${esc(i.img)}" alt="" width="120" height="120"></a>
        <div class="cline__info">
          <a href="${esc(i.url || 'product.html')}" class="cline__name">${esc(i.name)}</a>
          <span class="cline__sku">SKU: ${esc(i.sku)}</span>
          ${i.meta ? `<span class="cline__meta">${esc(i.meta)}</span>` : ''}
          <div class="cline__acts"><button type="button" data-c-save>${icon('i-heart')}Save for later</button><button type="button" data-c-rm>${icon('i-trash')}Remove</button></div>
        </div>
      </div>
      <div class="cline__each" role="cell"><span class="cline__lbl">Price</span>${money(i.price)}</div>
      <div class="cline__qty" role="cell"><div class="qty"><button type="button" aria-label="Decrease quantity" data-c-dec ${i.qty <= 1 ? 'disabled' : ''}>${icon('i-minus')}</button><input type="number" min="1" max="9" value="${i.qty}" aria-label="Quantity for ${esc(i.name)}" data-c-q><button type="button" aria-label="Increase quantity" data-c-inc ${i.qty >= 9 ? 'disabled' : ''}>${icon('i-plus')}</button></div></div>
      <div class="cline__tot" role="cell"><span class="cline__lbl">Total</span><b>${money(i.price * i.qty)}</b></div>
    </div>`;

  const sugHTML = (s) => `<article class="pcard"><div class="pcard__top"><span></span><button class="wish" aria-label="Save ${esc(s.name)}">${icon('i-heart')}</button></div>
      <a href="product.html" class="pcard__media"><img src="${esc(s.img)}" alt="" loading="lazy" width="600" height="600"></a>
      <div class="pcard__body"><h3><a href="product.html">${esc(s.name)}</a></h3><span class="sku">SKU: ${esc(s.sku)}</span>
      <div class="pcard__foot"><span class="price"><b>${money(s.price)}</b></span><button type="button" class="padd" data-c-add="${esc(s.sku)}" aria-label="Add ${esc(s.name)} to cart">${icon('i-plus')}</button></div></div></article>`;

  const render = (items) => {
    const n = items.reduce((s, i) => s + i.qty, 0);
    const sub = items.reduce((s, i) => s + i.qty * i.price, 0);
    const disc = promo ? Math.round(sub * PROMOS[promo] * 100) / 100 : 0;
    const tot = sub - disc;
    $('[data-c-count]').textContent = n ? `(${n})` : '';
    full.hidden = !items.length; empty.hidden = !!items.length;
    lines.innerHTML = items.map(lineHTML).join('');
    $('[data-c-fitted]').hidden = !items.some((i) => i.fitted);
    $('[data-c-fit-row]').hidden = !items.some((i) => i.fitted);
    $('[data-c-items]').textContent = `(${n} item${n === 1 ? '' : 's'})`;
    $('[data-c-sub]').textContent = money(sub);
    $('[data-c-disc-row]').hidden = !disc;
    $('[data-c-disc]').textContent = `−${money(disc)}`;
    $('[data-c-total]').textContent = money(tot);
    $('[data-c-gst]').textContent = `Includes ${money(Math.round(tot / 11 * 100) / 100)} GST`;
    $('[data-c-four]').textContent = money(Math.round(tot / 4 * 100) / 100);
    const sug = SUG.filter((s) => !items.some((i) => i.sku === s.sku)).slice(0, 4);
    $('[data-c-sug]').innerHTML = sug.map(sugHTML).join('');
    $('[data-c-sug]').closest('section').hidden = !sug.length;
  };
  cart.on(render);

  const showUndo = (r) => {
    undo = r; clearTimeout(undoT);
    undoEl.innerHTML = `<span>Removed <b>${esc(r.it.name)}</b></span><button type="button" data-c-undo-btn>Undo</button>`;
    undoEl.hidden = false;
    undoT = setTimeout(() => { undoEl.hidden = true; undo = null; }, 8000);
  };

  document.addEventListener('click', (e) => {
    const line = e.target.closest('.cline');
    if (line) {
      const sku = line.dataset.sku, it = cart.items.find((i) => i.sku === sku);
      if (e.target.closest('[data-c-inc]')) cart.setQty(sku, it.qty + 1);
      else if (e.target.closest('[data-c-dec]')) cart.setQty(sku, it.qty - 1);
      else if (e.target.closest('[data-c-rm]')) showUndo(cart.remove(sku));
      else if (e.target.closest('[data-c-save]')) { showUndo(cart.remove(sku)); window.TJM.notify('Saved to your wish list'); }
      return;
    }
    if (e.target.closest('[data-c-undo-btn]') && undo) { cart.restore(undo); undo = null; undoEl.hidden = true; return; }
    const add = e.target.closest('[data-c-add]');
    if (add) { const s = SUG.find((x) => x.sku === add.dataset.cAdd); cart.add([{ ...s, qty: 1 }]); }
    const w = e.target.closest('[data-c-sug] .wish');
    if (w) w.setAttribute('aria-pressed', w.classList.toggle('on'));
  });
  document.addEventListener('change', (e) => {
    const q = e.target.closest('[data-c-q]'); if (!q) return;
    cart.setQty(q.closest('.cline').dataset.sku, parseInt(q.value, 10) || 1);
  });

  /* Promo code (mockup: TJM10 = 10% off) */
  const pf = $('[data-promo]'), pin = $('[data-promo-input]'), pmsg = $('[data-promo-msg]');
  pf.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = pin.value.trim().toUpperCase();
    if (!code) { pmsg.textContent = 'Enter a code.'; pf.className = 'promo is-err'; return; }
    if (PROMOS[code]) { promo = code; pmsg.textContent = `Code ${code} applied: ${PROMOS[code] * 100}% off.`; pf.className = 'promo is-ok'; }
    else { promo = null; pmsg.textContent = `"${code}" isn't a valid code.`; pf.className = 'promo is-err'; }
    render(cart.items);
  });
})();
