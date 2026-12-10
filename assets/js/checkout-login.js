/* TJM — Checkout sign-in / guest step. Standalone: reads the cart from localStorage. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const money = (n) => '$' + n.toLocaleString('en-AU', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const toast = $('[data-toast]');
  let tt;
  const notify = (m) => { $('span', toast).textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 3200); };

  /* Order summary */
  let items = [];
  try { items = JSON.parse(localStorage.getItem('tjm-cart')) || []; } catch (e) { items = []; }
  const n = items.reduce((s, i) => s + i.qty, 0), sub = items.reduce((s, i) => s + i.qty * i.price, 0);
  const list = $('[data-sum-list]');
  list.innerHTML = items.length
    ? items.map((i) => `<li><span class="cosum__img"><img src="${esc(i.img)}" alt="" width="64" height="64">${i.qty > 1 ? `<em>${i.qty}</em>` : ''}</span><span><span class="cosum__name">${esc(i.name)}</span>${i.meta ? `<span class="cosum__meta">${esc(i.meta)}</span>` : `<span class="cosum__meta">Qty ${i.qty}</span>`}</span><b class="cosum__price">${money(i.price * i.qty)}</b></li>`).join('')
    : '<li class="cosum__empty">Your cart is empty. <a href="protection.html">Shop protection</a></li>';
  $('[data-sum-sub]').textContent = money(sub);
  $('[data-sum-total]').textContent = $('[data-sum-total-top]').textContent = money(sub);
  $('[data-sum-count]').textContent = `(${n} item${n === 1 ? '' : 's'})`;
  const fitted = items.some((i) => i.fitted);
  $('[data-sum-fit]').hidden = $('[data-sum-fitnote]').hidden = !fitted;
  const tg = $('[data-sum-toggle]');
  tg.addEventListener('click', () => { const o = tg.closest('.cosum').classList.toggle('open'); tg.setAttribute('aria-expanded', o); });

  /* Validation */
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const setErr = (input, msg) => { const f = input.closest('.field'); f.classList.toggle('is-err', !!msg); $('.field__err', f).textContent = msg || ''; input.setAttribute('aria-invalid', !!msg); return !msg; };
  const checkEmail = (i) => setErr(i, !i.value.trim() ? 'Enter your email address.' : !EMAIL.test(i.value.trim()) ? 'Enter a valid email, like you@example.com.' : '');
  $$('input[type="email"]').forEach((i) => {
    i.addEventListener('blur', () => { if (i.value) checkEmail(i); });
    i.addEventListener('input', () => { if (i.closest('.field').classList.contains('is-err')) checkEmail(i); });
  });
  const busy = (btn, label) => { btn.classList.add('is-busy'); $('span', btn).textContent = label; };

  /* Guest */
  const gf = $('[data-guest]');
  gf.addEventListener('submit', (e) => {
    e.preventDefault();
    const em = $('#g-email');
    if (!checkEmail(em)) { em.focus(); return; }
    try { sessionStorage.setItem('tjm-checkout-email', em.value.trim()); } catch (err) { /* ignore */ }
    const b = $('.cform__go', gf); busy(b, 'Continuing…');
    try { sessionStorage.setItem('tjm-checkout-user', 'guest'); } catch (err) { /* ignore */ }
    setTimeout(() => { location.href = 'checkout.html'; }, 500);
  });

  /* Sign in */
  const sf = $('[data-signin]'), pw = $('#s-pass'), msg = $('[data-signin-msg]');
  pw.addEventListener('input', () => { if (pw.closest('.field').classList.contains('is-err')) setErr(pw, pw.value ? '' : 'Enter your password.'); });
  sf.addEventListener('submit', (e) => {
    e.preventDefault();
    const em = $('#s-email');
    const ok = [checkEmail(em), setErr(pw, pw.value ? '' : 'Enter your password.')];
    if (ok.includes(false)) { (ok[0] ? pw : em).focus(); return; }
    const b = $('.cform__go', sf); busy(b, 'Signing in…');
    /* Mockup: any email + password signs in as a member with saved addresses */
    try { sessionStorage.setItem('tjm-checkout-user', 'member'); sessionStorage.setItem('tjm-checkout-email', em.value.trim()); } catch (err) { /* ignore */ }
    setTimeout(() => { location.href = 'checkout.html'; }, 500);
  });

  /* Show / hide password */
  const eye = $('[data-eye]');
  eye.addEventListener('click', () => {
    const show = pw.type === 'password'; pw.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', show); eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    $('use', eye).setAttribute('href', show ? '#i-eye-off' : '#i-eye');
  });
})();
