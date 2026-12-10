/* TJM — Product detail page interactions (runs after main.js) */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const money = (n) => '$' + n.toLocaleString('en-AU');
  const notify = (m) => window.TJM && window.TJM.notify(m);
  const BASE = 2900;

  /* ---------- Gallery: swipe track, thumbs, arrows, hover zoom ---------- */
  const track = $('[data-gal-track]');
  if (track) {
    const slides = $$('.gal__slide', track), thumbs = $$('[data-gal-thumb]'), count = $('[data-gal-count]');
    const prev = $('[data-gal-prev]'), next = $('[data-gal-next]');
    let cur = 0;
    const show = (i) => { track.scrollTo({ left: i * track.clientWidth }); };
    const sync = () => {
      cur = Math.round(track.scrollLeft / track.clientWidth);
      thumbs.forEach((t, k) => { t.classList.toggle('on', k === cur); t.setAttribute('aria-selected', k === cur); });
      count.textContent = `${cur + 1} / ${slides.length}`;
      prev.disabled = cur === 0; next.disabled = cur === slides.length - 1;
    };
    track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
    thumbs.forEach((t, k) => t.addEventListener('click', () => show(k)));
    prev.addEventListener('click', () => show(cur - 1));
    next.addEventListener('click', () => show(cur + 1));
    $('[data-gal]').addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') show(Math.min(cur + 1, slides.length - 1)); if (e.key === 'ArrowLeft') show(Math.max(cur - 1, 0)); });
    if (fine) slides.forEach((s) => {
      const img = $('img', s);
      s.addEventListener('mousemove', (e) => { const r = s.getBoundingClientRect(); img.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`; });
      s.addEventListener('click', () => s.classList.toggle('zoom'));
      s.addEventListener('mouseleave', () => s.classList.remove('zoom'));
    });
    sync();
  }

  /* ---------- Fitment check against the saved garage vehicle ---------- */
  const fc = $('[data-fitcheck]');
  let garage = null;
  try { garage = JSON.parse(localStorage.getItem('tjm-garage')); } catch (e) { /* ignore */ }
  if (fc && garage) {
    const fits = garage.make === 'Toyota' && garage.model === 'HiLux';
    fc.classList.add(fits ? 'is-fit' : 'is-nofit');
    $('[data-fit-lbl]', fc).textContent = fits ? 'Fits your vehicle' : 'May not fit your vehicle';
    $('[data-fit-txt]', fc).textContent = fits ? `${garage.year} ${garage.make} ${garage.model}` : `Listed for Toyota HiLux, not your ${garage.make} ${garage.model}`;
    $('use', fc).setAttribute('href', fits ? '#i-check' : '#i-target');
  }

  /* ---------- Quantity + add to cart ---------- */
  const qIn = $('[data-qty-input]');
  const clampQ = (v) => Math.max(1, Math.min(9, v || 1));
  $('[data-qty-dec]').addEventListener('click', () => { qIn.value = clampQ(+qIn.value - 1); });
  $('[data-qty-inc]').addEventListener('click', () => { qIn.value = clampQ(+qIn.value + 1); });
  qIn.addEventListener('change', () => { qIn.value = clampQ(+qIn.value); });
  const BAR = { sku: '070ST13N87R', name: 'TJM OUTBACK BULL BAR BLACK STEEL', price: BASE, img: 'assets/img/products/pdp/outback-hilux-1.webp', url: 'product.html', meta: 'Toyota HiLux 9th Gen · Fitted in store', fitted: true };
  const addToCart = (list) => window.TJM && window.TJM.cart.add(list);
  $$('[data-add]').forEach((b) => b.addEventListener('click', () => addToCart([{ ...BAR, qty: clampQ(+qIn.value) }])));
  const pw = $('[data-pdp-wish]');
  pw.addEventListener('click', () => { pw.setAttribute('aria-pressed', pw.classList.toggle('on')); if (pw.classList.contains('on')) notify('Saved to your wish list'); });

  /* ---------- Complete your build ---------- */
  const boxes = $$('[data-build] input[data-price]'), total = $('[data-build-total]'), cnt = $('[data-build-count]');
  const updBuild = () => {
    const on = boxes.filter((b) => b.checked);
    total.textContent = money(BASE + on.reduce((s, b) => s + +b.dataset.price, 0));
    total.classList.remove('bump'); void total.offsetWidth; total.classList.add('bump');
    cnt.textContent = on.length ? `Bull bar + ${on.length} add-on${on.length > 1 ? 's' : ''}` : 'Bull bar only';
    $('[data-build-add] span').textContent = on.length ? `Add ${on.length + 1} items to cart` : 'Add bull bar to cart';
  };
  boxes.forEach((b) => b.addEventListener('change', updBuild));
  $('[data-build-add]').addEventListener('click', () => addToCart([{ ...BAR, qty: 1 }, ...boxes.filter((b) => b.checked).map((b) => ({ sku: b.dataset.sku, name: b.dataset.name, price: +b.dataset.price, img: b.dataset.img, qty: 1 }))]));
  updBuild(); total.classList.remove('bump');

  /* ---------- Details: jump links open their panel ---------- */
  const acc = $$('[data-acc] details');
  acc.forEach((d) => d.addEventListener('toggle', () => { if (d.open) acc.forEach((o) => o !== d && (o.open = false)); }));
  $$('[data-open]').forEach((a) => a.addEventListener('click', (e) => {
    const d = document.getElementById(a.dataset.open); if (!d) return;
    e.preventDefault(); d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  /* ---------- Sticky add bar once the main button scrolls away ---------- */
  const sbar = $('[data-sbar]'), cta = $('[data-buy-cta]'), footer = $('.footer');
  if (sbar && 'IntersectionObserver' in window) {
    let ctaGone = false, footIn = false;
    const set = () => { const on = ctaGone && !footIn; sbar.classList.toggle('on', on); sbar.setAttribute('aria-hidden', !on); $('button', sbar).tabIndex = on ? 0 : -1; };
    new IntersectionObserver(([e]) => { ctaGone = !e.isIntersecting && e.boundingClientRect.top < 0; set(); }).observe(cta);
    new IntersectionObserver(([e]) => { footIn = e.isIntersecting; set(); }).observe(footer);
  }
})();
