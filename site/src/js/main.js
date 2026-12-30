// 日の出パートナーズ：画面の動きと操作。ライブラリは使わない（約4KB）。
// JSが動かなくても全ページ読めるように、ここは「付け足し」だけを行う。
const doc = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- スクロールに連動するもの（1つのrAFにまとめる） ---------- */
const hd = $('.hd');
const tones = $$('[data-tone]').filter((el) => el !== hd);
const hero = $('.hero');
const dw = $('.dw-sky');
const stLines = $$('[data-st]').map((el) => ({ el, lines: $$('.st-l', el) }));
const subLinks = $$('.sub-l a[href^="#"]').map((a) => ({ a, t: document.getElementById(a.hash.slice(1)) })).filter((x) => x.t);
let lastY = scrollY, ticking = false;

function frame() {
  ticking = false;
  const y = scrollY, vh = innerHeight, hh = hd.offsetHeight;
  // ヘッダー：下にある面の明暗に合わせて色を切り替え、下スクロールで退避
  let tone = 'dark';
  for (const el of tones) { const r = el.getBoundingClientRect(); if (r.top <= hh / 2 && r.bottom > hh / 2) tone = el.dataset.tone; }
  hd.dataset.tone = tone;
  hd.classList.toggle('is-stuck', y > 8);
  const menuOpen = doc.classList.contains('menu-open');
  if (!menuOpen) {
    if (y > lastY + 4 && y > vh * 0.6) doc.classList.add('hd-off');
    else if (y < lastY - 4 || y <= vh * 0.6) doc.classList.remove('hd-off');
  }
  lastY = y;
  if (!reduce) {
    if (hero) hero.style.setProperty('--hp', clamp(y / hero.offsetHeight).toFixed(3));
    if (dw) { const r = dw.getBoundingClientRect(); dw.style.setProperty('--p', clamp((vh - r.top) / (r.height + vh * 0.25)).toFixed(3)); }
    for (const { lines } of stLines) for (const l of lines) { const r = l.getBoundingClientRect(); l.style.setProperty('--o', (0.22 + 0.78 * clamp((vh * 0.86 - r.top) / (vh * 0.3))).toFixed(3)); }
  }
  let on = null;
  for (const x of subLinks) if (x.t.getBoundingClientRect().top <= hh + 96) on = x;
  for (const x of subLinks) x.a.classList.toggle('is-on', x === on);
}
const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);
frame();

/* ---------- 画面に入ったら現れる ---------- */
const rv = $$('[data-rv]');
if (reduce || !('IntersectionObserver' in window)) rv.forEach((el) => el.classList.add('is-in'));
else {
  const io = new IntersectionObserver((entries) => {
    let i = 0;
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.style.setProperty('--dl', `${Math.min(i++, 6) * 70}ms`);
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  rv.forEach((el) => io.observe(el));
}

/* ---------- 冒頭の演出は同じ訪問で1回だけ ---------- */
if (hero) { try { sessionStorage.setItem('hp-seen', '1'); } catch (e) {} }

/* ---------- スマホのメニュー ---------- */
const menuBtn = $('.hd-menu'), drawer = $('#drawer');
if (menuBtn && drawer) {
  const label = $('.hd-menu-t', menuBtn);
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', String(open));
    label.textContent = open ? '閉じる' : 'メニュー';
    doc.classList.toggle('menu-open', open);
    document.body.classList.toggle('is-locked', open);
    if (open) { drawer.hidden = false; doc.classList.remove('hd-off'); requestAnimationFrame(() => drawer.classList.add('is-open')); }
    else { drawer.classList.remove('is-open'); setTimeout(() => { if (!doc.classList.contains('menu-open')) drawer.hidden = true; }, 460); }
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  drawer.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => {
    if (!doc.classList.contains('menu-open')) return;
    if (e.key === 'Escape') { setMenu(false); menuBtn.focus(); }
    if (e.key === 'Tab') {
      const f = [menuBtn, ...$$('a', drawer)], first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  matchMedia('(min-width:901px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });
}

/* ---------- サービスを探す ---------- */
const finder = $('[data-finder]');
if (finder) {
  finder.hidden = false;
  const input = $('input', finder), status = $('[data-status]', finder), keys = $$('[data-key]', finder);
  const items = $$('[data-results] > li'), empty = $('[data-empty]');
  const norm = (s) => s.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  const apply = () => {
    const raw = input.value.trim(), q = norm(raw);
    let n = 0;
    for (const li of items) { const hit = !q || norm(li.dataset.text).includes(q); li.hidden = !hit; if (hit) { n++; li.classList.add('is-in'); } }
    for (const k of keys) k.setAttribute('aria-pressed', String(norm(k.dataset.key) === q));
    empty.hidden = n > 0;
    status.textContent = q ? `「${raw}」に関連する ${n} / ${items.length} 領域を表示しています。` : status.dataset.all;
  };
  input.addEventListener('input', apply);
  for (const k of keys) k.addEventListener('click', () => { input.value = k.getAttribute('aria-pressed') === 'true' ? '' : k.dataset.key; apply(); });
  for (const c of $$('[data-clear]')) c.addEventListener('click', () => { input.value = ''; apply(); input.focus(); });
}

/* ---------- メンバーを専門領域で絞り込む ---------- */
const flt = $('[data-filter]');
if (flt) {
  flt.hidden = false;
  const btns = $$('[data-f]', flt), count = $('[data-count]', flt), cards = $$('[data-members] > article');
  const apply = (f) => {
    if (!btns.some((b) => b.dataset.f === f)) f = 'all';
    let n = 0;
    for (const c of cards) { const hit = f === 'all' || c.dataset.s.split(' ').includes(f); c.hidden = !hit; if (hit) { n++; c.classList.add('is-in'); } }
    for (const b of btns) b.setAttribute('aria-pressed', String(b.dataset.f === f));
    count.textContent = `${n}名を表示`;
  };
  for (const b of btns) b.addEventListener('click', () => apply(b.dataset.f));
  const e = new URLSearchParams(location.search).get('expertise');
  if (e) { apply(e); if (!location.hash) $('#member-roster').scrollIntoView(); }
}

/* ---------- お問い合わせメールの下書き ---------- */
const composer = $('[data-composer]');
if (composer) {
  composer.hidden = false;
  const select = $('select', composer), link = $('[data-compose]', composer), sel = $('[data-selected]', composer);
  const email = $('#email-address').textContent.trim();
  const update = () => {
    const theme = select.value ? select.options[select.selectedIndex].textContent : '未定・その他のご相談';
    const subject = `【お問い合わせ】${theme}`;
    const body = `日の出パートナーズ ご担当者様\r\n\r\n相談テーマ：${theme}\r\n\r\n会社名：\r\nお名前：\r\nご相談内容：\r\n`;
    link.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    sel.textContent = select.value ? `相談テーマ：${theme}` : sel.dataset.none;
  };
  const t = new URLSearchParams(location.search).get('topic');
  if (t && [...select.options].some((o) => o.value === t)) select.value = t;
  select.addEventListener('change', update);
  update();
  const copy = $('[data-copy]'), cs = $('[data-copy-status]');
  if (copy) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(email); cs.textContent = 'メールアドレスをコピーしました。'; }
      catch (e) { cs.textContent = `メールアドレスを選択してコピーしてください：${email}`; }
    });
  }
}

/* ---------- 冒頭の光がポインターにわずかに応える（マウスのある画面だけ） ---------- */
if (hero && !reduce && matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const dawn = $('.dawn', hero);
  let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
  const step = () => {
    cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
    dawn.style.setProperty('--px', cx.toFixed(4)); dawn.style.setProperty('--py', cy.toFixed(4));
    if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001) requestAnimationFrame(step); else run = false;
  };
  hero.addEventListener('pointermove', (e) => {
    tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5;
    if (!run) { run = true; requestAnimationFrame(step); }
  });
}
