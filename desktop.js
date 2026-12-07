// desktop.js — shared behaviour: window buttons, menus, carousels (< | >), clock
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- window controls ---------- */
  const win = document.getElementById('win'), tab = document.getElementById('tab'), btnMax = document.getElementById('btn-max');
  const setOpen = open => { win.hidden = !open; tab.setAttribute('aria-pressed', String(open)); };
  document.getElementById('btn-min').addEventListener('click', () => { setOpen(false); tab.focus(); });
  document.getElementById('btn-close').addEventListener('click', () => { setOpen(false); tab.focus(); });
  tab.addEventListener('click', () => setOpen(win.hidden));
  btnMax.addEventListener('click', () => {
    const on = win.classList.toggle('max');
    btnMax.setAttribute('aria-pressed', String(on));
  });

  /* ---------- menu bar dropdowns ---------- */
  const menus = [...document.querySelectorAll('.menu')];
  const closeAll = except => menus.forEach(m => {
    if (m === except) return;
    m.querySelector('button').setAttribute('aria-expanded', 'false');
    m.querySelector('.dropdown').hidden = true;
  });
  menus.forEach(m => {
    const b = m.querySelector('button'), d = m.querySelector('.dropdown');
    b.addEventListener('click', e => {
      e.stopPropagation();
      const open = d.hidden; closeAll(m); d.hidden = !open; b.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', () => closeAll());
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const openBtn = document.querySelector('.menu > button[aria-expanded="true"]');
    closeAll(); if (openBtn) openBtn.focus();
  });

  /* ---------- carousels: < | > ---------- */
  document.querySelectorAll('.block').forEach(block => {
    const track = block.querySelector('.track');
    if (!track) return;                      // not a carousel (e.g. skills grid)
    const items = [...track.children];
    const prev = block.querySelector('.prev'), next = block.querySelector('.next');
    const count = block.querySelector('.count'), pager = block.querySelector('.pager');
    const n = items.length;
    let raf = 0;

    const metrics = () => {
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const step = items[0].getBoundingClientRect().width + gap;
      const per = Math.max(1, Math.round((track.clientWidth + gap) / step));
      const i = Math.min(n - 1, Math.max(0, Math.round(track.scrollLeft / step)));
      return { step, per, i };
    };
    const update = () => {
      const { per, i } = metrics();
      pager.hidden = n <= per;
      const last = Math.min(i + per, n);
      count.textContent = per > 1 ? (i + 1) + '–' + last + ' / ' + n : (i + 1) + ' / ' + n;
      prev.disabled = i <= 0;
      next.disabled = i + per >= n;
    };
    const go = dir => {
      const { step, per, i } = metrics();
      const target = Math.max(0, Math.min(n - per, i + dir * per));
      track.scrollTo({ left: target * step, behavior: reduce ? 'auto' : 'smooth' });
    };
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }, { passive: true });
    addEventListener('resize', update);
    update();
  });

  /* ---------- taskbar clock ---------- */
  const clock = document.getElementById('clock');
  const tickClock = () => {
    const t = new Date(); let h = t.getHours(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
    clock.textContent = String(h).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ' ' + ap;
  };
  tickClock(); setInterval(tickClock, 15000);
})();
