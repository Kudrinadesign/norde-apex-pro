// Norde Apex Pro prototype — interactions for both pages.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Mobile drawer */
const drawer = $('#drawer');
if (drawer) {
  const toggle = open => { drawer.classList.toggle('is-open', open); drawer.setAttribute('aria-hidden', String(!open)); document.body.style.overflow = open ? 'hidden' : ''; };
  $$('[data-drawer-open]').forEach(b => b.addEventListener('click', () => toggle(true)));
  $$('[data-drawer-close]').forEach(b => b.addEventListener('click', () => toggle(false)));
  $$('nav a', drawer).forEach(a => a.addEventListener('click', () => toggle(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });
}

/* Hero carousel: crossfade, per-slide progress, pause, swipe, keys */
const hero = $('[data-hero]');
if (hero) {
  const slides = $$('.hero__slide', hero), bars = $$('.hero__bar', hero), count = $('[data-hero-count]', hero);
  const pauseBtn = $('[data-pause]', hero);
  const DUR = 6000, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let i = 0, t = 0, last = performance.now(), paused = reduce, hover = false;
  const go = n => {
    i = (n + slides.length) % slides.length; t = 0;
    slides.forEach((s, k) => s.classList.toggle('is-active', k === i));
    bars.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.classList.toggle('is-done', k < i); $('span', b).style.width = k < i ? '100%' : '0%'; });
    count.textContent = `0${i + 1} / 0${slides.length}`;
  };
  const setPaused = v => {
    paused = v;
    pauseBtn.setAttribute('aria-label', v ? 'Play slideshow' : 'Pause slideshow');
    $('use', pauseBtn).setAttribute('href', v ? '#i-play' : '#i-pause');
  };
  const tick = now => {
    const dt = now - last; last = now;
    if (!paused && !hover && !document.hidden) {
      t += dt;
      $('span', bars[i]).style.width = Math.min(100, t / DUR * 100) + '%';
      if (t >= DUR) go(i + 1);
    }
    requestAnimationFrame(tick);
  };
  bars.forEach((b, k) => b.addEventListener('click', () => go(k)));
  pauseBtn.addEventListener('click', () => setPaused(!paused));
  hero.addEventListener('mouseenter', () => hover = true);
  hero.addEventListener('mouseleave', () => hover = false);
  let x0 = null;
  hero.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', e => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
  });
  hero.tabIndex = 0;
  hero.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); });
  setPaused(paused); go(0); requestAnimationFrame(tick);
}

/* Bundle dropdown: updates title, price and the CTA sum */
const dd = $('[data-dropdown]');
if (dd) {
  const field = $('.dropdown__field', dd);
  const addBtn = $('[data-add]');
  const isMobile = () => matchMedia('(max-width: 767px)').matches;
  let price = '399.99';
  const setCta = () => { addBtn.textContent = isMobile() ? `Add to cart for $${price}` : 'Add to cart'; };
  const open = v => { dd.classList.toggle('is-open', v); field.setAttribute('aria-expanded', String(v)); };
  field.addEventListener('click', () => open(!dd.classList.contains('is-open')));
  document.addEventListener('click', e => { if (!dd.contains(e.target)) open(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
  $$('.option[data-price]', dd).forEach(o => o.addEventListener('click', () => {
    $$('.option', dd).forEach(x => x.getAttribute('aria-disabled') || x.setAttribute('aria-selected', 'false'));
    o.setAttribute('aria-selected', 'true');
    price = o.dataset.price;
    $('[data-value]', dd).textContent = o.dataset.name;
    $('[data-title]').textContent = o.dataset.title;
    $('[data-price]').textContent = '$' + price;
    setCta(); open(false); field.focus();
  }));
  $('[data-notify]', dd)?.addEventListener('click', e => { e.preventDefault(); e.target.textContent = 'We’ll email you'; });
  addBtn.addEventListener('click', () => {
    const c = $('[data-cart-count]'); c.textContent = +c.textContent + 1;
    const t = addBtn.textContent; addBtn.textContent = 'Added'; addBtn.disabled = true;
    setTimeout(() => { addBtn.disabled = false; setCta(); }, 1200);
  });
  setCta(); addEventListener('resize', setCta);
}

/* Horizontal tracks (Elevate): step one photo at a time, wrap at the ends */
$$('[data-track-next], [data-track-prev]').forEach(b => b.addEventListener('click', () => {
  const t = document.getElementById(b.dataset.trackNext || b.dataset.trackPrev);
  const dir = b.dataset.trackNext ? 1 : -1;
  const pad = parseFloat(getComputedStyle(t).paddingLeft) || 0;
  const offs = [...t.children].map(c => c.offsetLeft - t.offsetLeft - pad);
  const max = t.scrollWidth - t.clientWidth, cur = t.scrollLeft;
  let target;
  if (dir > 0) target = cur >= max - 4 ? 0 : (offs.find(o => o > cur + 4) ?? max);
  else target = cur <= 4 ? max : ([...offs].reverse().find(o => o < cur - 4) ?? 0);
  t.scrollTo({ left: Math.min(target, max), behavior: 'smooth' });
}));

/* Tech slider: accordion + arrows keep image and counter in sync */
const tech = $('[data-tech]');
if (tech) {
  const items = $$('.acc__item', tech), imgs = $$('.tech__media img', tech), count = $('[data-tech-count]', tech);
  let i = 0;
  const go = n => {
    i = (n + items.length) % items.length;
    items.forEach((it, k) => { it.classList.toggle('is-open', k === i); $('.acc__btn', it).setAttribute('aria-expanded', String(k === i)); });
    imgs.forEach((im, k) => im.classList.toggle('is-active', k === i));
    count.textContent = `${i + 1} / ${items.length}`;
  };
  items.forEach((it, k) => $('.acc__btn', it).addEventListener('click', () => go(k)));
  $('[data-tech-next]', tech).addEventListener('click', () => go(i + 1));
  $('[data-tech-prev]', tech).addEventListener('click', () => go(i - 1));
}

/* LED patterns */
const media = $('.light__media');
$$('.pattern').forEach(p => p.addEventListener('click', () => {
  $$('.pattern').forEach(x => x.setAttribute('aria-pressed', String(x === p)));
  media.dataset.mode = p.dataset.mode;
}));

/* Pro results mobile progress */
const steps = $('[data-steps]');
if (steps) {
  const bars = $$('.steps__bars i'), cnt = $('[data-steps-count]');
  steps.addEventListener('scroll', () => {
    const w = steps.firstElementChild.getBoundingClientRect().width + 8;
    const n = Math.min(bars.length - 1, Math.round(steps.scrollLeft / w));
    bars.forEach((b, k) => b.classList.toggle('is-active', k === n));
    cnt.textContent = `0${n + 1} / 0${bars.length}`;
  }, { passive: true });
}

/* Capability bars */
$$('[data-bars] .bar').forEach(b => {
  const v = +b.dataset.v, t = document.createElement('span');
  t.className = 'bar__track'; t.setAttribute('role', 'img'); t.setAttribute('aria-label', `${v} out of 10`);
  t.innerHTML = Array.from({ length: 10 }, (_, k) => `<i class="${k < v ? '' : 'off'}"></i>`).join('');
  b.append(t);
});

/* Footer subscribe */
$$('[data-subscribe]').forEach(f => f.addEventListener('submit', e => {
  e.preventDefault(); const i = $('input', f); i.value = ''; i.placeholder = 'Thanks, you’re subscribed';
}));

/* ---------- Contact Us ---------- */
const form = $('[data-request]');
if (form) {
  const rules = {
    name: v => v.trim().length > 1 || 'Enter your name',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter an email like name@mail.com',
    serial: v => v.trim().length === 13 || (v.trim() ? `13 characters, you entered ${v.trim().length}. It’s on the bottom of the base` : 'Enter the serial number. It’s on the bottom of the base'),
    message: v => v.trim().length > 4 || 'Tell us what happened',
  };
  const summary = $('.summary', form), list = $('[data-summary-list]', form);
  const check = name => {
    const el = form.elements[name], field = el.closest('.field'), res = rules[name](el.value);
    field.classList.toggle('has-error', res !== true);
    el.setAttribute('aria-invalid', String(res !== true));
    $('.err', field).textContent = res === true ? '' : res;
    return res === true ? null : { name, label: $('label', field).textContent, msg: res };
  };
  Object.keys(rules).forEach(n => form.elements[n].addEventListener('blur', () => { if (form.elements[n].value) check(n); }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const errs = Object.keys(rules).map(check).filter(Boolean);
    if (errs.length) {
      $('strong', summary).textContent = `Check ${errs.length} field${errs.length > 1 ? 's' : ''} before sending`;
      list.innerHTML = errs.map(x => `<a href="#f-${x.name}">${x.label}: ${x.msg}</a>`).join('');
      summary.classList.add('is-visible'); summary.focus();
      return;
    }
    summary.classList.remove('is-visible');
    const btn = $('[type=submit]', form); btn.textContent = 'Sending…'; btn.disabled = true;
    setTimeout(() => {
      const name = form.elements.name.value.trim().split(' ')[0];
      $('[data-success-name]').textContent = name;
      $('[data-ticket]').textContent = 'NRD-T-' + (20000 + Math.floor(Math.random() * 9999));
      form.hidden = true; $('.form-title').hidden = true;
      const s = $('.success'); s.classList.add('is-visible'); s.focus();
    }, 900);
  });
  $('[data-attach]')?.addEventListener('change', e => {
    const f = e.target.files[0]; if (f) $('[data-attach-label]').textContent = `Attached: ${f.name}`;
  });
  $('[data-new-request]')?.addEventListener('click', () => {
    form.reset(); form.hidden = false; $('.form-title').hidden = false; $('.success').classList.remove('is-visible');
    const btn = $('[type=submit]', form); btn.textContent = 'Send request'; btn.disabled = false;
  });
}

/* Store filter */
const stores = $('[data-stores]');
if (stores) {
  const q = $('[data-store-q]'), demo = $('[data-store-demo]'), empty = $('.empty');
  const apply = () => {
    const term = q.value.trim().toLowerCase();
    const cityOk = !term || 'berlin 10115 10178 mitte kreuzberg neukölln friedrichshain'.includes(term) || term.startsWith('10');
    let shown = 0;
    $$('li', stores).forEach(li => {
      const ok = cityOk && (!demo.checked || li.dataset.demo === '1');
      li.hidden = !ok; if (ok) shown++;
      const pin = document.querySelector(`.pin[data-store="${li.dataset.id}"]`); if (pin) pin.style.opacity = ok ? 1 : .2;
    });
    empty.classList.toggle('is-visible', !shown);
  };
  q.addEventListener('input', apply); demo.addEventListener('change', apply);
  $('[data-show-all]')?.addEventListener('click', e => { e.preventDefault(); e.target.textContent = 'Showing 4 of 12 in this prototype'; });
}

/* Map zoom (visual only) */
const map = $('.map');
if (map) {
  let z = 1; const layer = $('.map__layer', map);
  $$('[data-zoom]', map).forEach(b => b.addEventListener('click', () => {
    z = Math.min(1.6, Math.max(1, z + (+b.dataset.zoom) * 0.2)); layer.style.transform = `scale(${z})`;
  }));
}
