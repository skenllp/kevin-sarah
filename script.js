(() => {
  'use strict';

  /* ---------- CONFIG ---------- */
  const CONFIG = {
    SHARE: { title: 'Kevin & Sarah | Betrothal & Reception Invitation', text: 'You are invited to the Betrothal Ceremony and Reception of Kevin & Sarah on 17 January 2027.' }
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement, body = document.body;
  const main = $('main'), opening = $('#opening'), ov = $('#openingVideo'), overlay = $('#openingOverlay'), hero = $('#hero');
  const bgMusic = $('#bgMusic'), musicToggle = $('#musicToggle');
  let openingDone = false, started = false, timers = [];

  /* ---------- BACKGROUND MUSIC ---------- */
  let musicPlaying = false;
  function toggleMusic() {
    if (musicPlaying) {
      bgMusic.pause();
      musicToggle.classList.remove('is-playing');
      musicPlaying = false;
    } else {
      bgMusic.play().then(() => {
        musicToggle.classList.add('is-playing');
        musicPlaying = true;
      }).catch(() => {});
    }
  }
  musicToggle.addEventListener('click', toggleMusic);

  // Auto-play music after opening (requires user interaction first)
  function tryAutoplayMusic() {
    bgMusic.play().then(() => {
      musicToggle.classList.add('is-playing');
      musicPlaying = true;
    }).catch(() => {
      // Browser blocked autoplay - user must click the toggle
    });
  }

  /* ---------- HERO: split names into letters with staggered delays ---------- */
  const names = $$('[data-split]');
  names.forEach((el, n) => {
    const txt = el.textContent; el.textContent = '';
    [...txt].forEach((c, i) => {
      const s = document.createElement('span');
      s.className = 'ch'; s.textContent = c;
      s.style.setProperty('--d', ((n ? 1.1 : 0.4) + i * (n ? 0.06 : 0.07)).toFixed(2) + 's');
      el.appendChild(s);
    });
  });
  const hs = (sel, d) => { const e = $(sel); if (e) e.style.setProperty('--d', d + 's'); };
  hs('.hero__grace', 0.1); hs('.hero__amp', 0.95); hs('.hero__label', 2.1); hs('.hero__date', 2.3); hs('.hero__theme', 2.5);
  root.classList.add('js');
  if (main) main.inert = true; // keyboard focus stays on the opening until it ends

  /* ---------- OPENING ---------- */
  function finishOpening() {
    if (openingDone) return;
    openingDone = true;
    timers.forEach(clearTimeout); timers = [];
    window.scrollTo(0, 0);
    // The hero sits beneath the opening: names begin to rise while it dissolves, so there is never a blank frame.
    requestAnimationFrame(() => hero.classList.add('go'));
    if (window.RosePetals) RosePetals.start(); // petals begin at the hero and keep falling down the whole page
    const done = () => {
      opening.style.display = 'none';
      body.classList.remove('locked');
      if (main) { main.inert = false; main.focus({ preventScroll: true }); }
      try { ov.pause(); } catch (_) {}
      onScroll();
    };
    if (reduced) { done(); return; }
    opening.classList.add('is-out');
    setTimeout(done, 1500);
  }

  function startOpening() {
    if (started) return;
    started = true;
    overlay.classList.add('is-out');
    let p;
    try { p = ov.play(); } catch (_) { finishOpening(); return; }
    (p || Promise.resolve()).then(() => {
      // watchdogs: stalled video, or never-ending video
      timers.push(setTimeout(() => { if (ov.currentTime < 0.2) finishOpening(); }, 6000));
      timers.push(setTimeout(finishOpening, ((ov.duration || 8) * 1000) + 3000));
      // Try to start music after user interaction
      tryAutoplayMusic();
    }).catch(finishOpening);
  }

  // dissolve into the hero before the doors finish, as in the reference
  ov.addEventListener('timeupdate', () => { if (started && ov.duration && ov.currentTime >= ov.duration - 1.3) finishOpening(); });
  ov.addEventListener('ended', finishOpening);
  ov.addEventListener('error', () => { if (started) finishOpening(); });
  $('#openBtn').addEventListener('click', startOpening);
  $('#skipBtn').addEventListener('click', () => { started = true; finishOpening(); });

  $('#replayBtn').addEventListener('click', () => {
    openingDone = false; started = false;
    window.scrollTo(0, 0);
    body.classList.add('locked');
    if (main) main.inert = true;
    try { ov.pause(); ov.currentTime = 0; } catch (_) {}
    hero.classList.remove('go');
    if (window.RosePetals) RosePetals.clear();
    overlay.classList.remove('is-out');
    opening.style.display = '';
    opening.classList.remove('is-out');
    $('#openBtn').focus({ preventScroll: true });
  });

  /* ---------- SCROLL REVEALS ---------- */
  const revealEls = $$('[data-reveal],[data-line],[data-photo]');
  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in'));
  }

  /* ---------- SCROLL MOTION: gentle parallax, hero drift, couple-photo zoom (transform-only) ---------- */
  const par = $$('[data-parallax]'), photoImg = $('.photo__img'), photoBox = $('.photo__frame');
  const heroImg = $('.hero__img'), heroContent = $('.hero__content');
  let ticking = false;
  function onScroll() {
    ticking = false;
    if (reduced || !openingDone) return;
    const vh = innerHeight;
    par.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const t = (vh - r.top) / (vh + r.height); // 0 → 1 as the section crosses the viewport
      el.style.setProperty('--py', ((t - 0.5) * 8).toFixed(2) + '%');
    });
    if (photoBox) {
      const r = photoBox.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const t = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
        photoImg.style.setProperty('--pz', (1.03 + t * 0.09).toFixed(3));
      }
    }
    const y = Math.min(scrollY, vh);
    if (y < vh) {
      heroImg.style.setProperty('--hy', (y * 0.05).toFixed(1) + 'px');
      const f = Math.max(0, (y / vh - 0.3) / 0.7);
      heroContent.style.setProperty('--cy', (-36 * f).toFixed(1) + 'px');
      heroContent.style.setProperty('--co', (1 - 0.8 * f).toFixed(2));
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);

  /* ---------- BETROTHAL VIDEO: plays when visible, pauses offscreen, tap to toggle ---------- */
  const vids = $$('video[data-autovideo]');
  if ('IntersectionObserver' in window) {
    const vio = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting && !document.hidden) e.target.play().catch(() => {}); else e.target.pause();
    }), { threshold: 0.3, rootMargin: '80px 0px' });
    vids.forEach(v => vio.observe(v));
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) vids.forEach(v => v.pause()); });
  vids.forEach(v => v.addEventListener('click', () => (v.paused ? v.play().catch(() => {}) : v.pause())));

  /* ---------- SHARE / BACK TO TOP ---------- */
  $('#shareBtn').addEventListener('click', async () => {
    const out = $('#shareStatus'), url = location.href.split('#')[0];
    try {
      if (navigator.share) { await navigator.share({ ...CONFIG.SHARE, url }); return; }
      await navigator.clipboard.writeText(url); out.textContent = 'Invitation link copied.';
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      const t = document.createElement('textarea'); t.value = url; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); out.textContent = 'Invitation link copied.'; } catch (_) { out.textContent = 'Copy this link: ' + url; }
      t.remove();
    }
  });
  $('#toTop').addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });
})();
