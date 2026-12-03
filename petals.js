/* Rose petals: a fixed, click-through canvas so petals keep falling over every section, from the hero to the end. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cvs, ctx, W = 0, H = 0, dpr = 1, sprites = [], petals = [], raf = 0, running = false, last = 0, lastY = 0, boost = 0;

  const PALETTE = [
    ['#e0627a', '#a8173a'], ['#c9213f', '#7d0f27'], ['#f08aa0', '#c43357'],
    ['#b3162f', '#6e0a1f'], ['#e8758c', '#b02244'], ['#d43a58', '#8a1230']
  ];

  function makeSprite([light, dark]) {
    const s = 64, c = document.createElement('canvas');
    c.width = c.height = s * 2;
    const g = c.getContext('2d');
    g.translate(s, s);
    g.beginPath();
    g.moveTo(0, -s * 0.92);
    g.bezierCurveTo(s * 0.95, -s * 0.7, s * 0.85, s * 0.55, s * 0.08, s * 0.92);
    g.bezierCurveTo(-s * 0.05, s * 0.98, -s * 0.12, s * 0.9, -s * 0.1, s * 0.82);
    g.bezierCurveTo(-s * 0.9, s * 0.5, -s * 0.95, -s * 0.7, 0, -s * 0.92);
    g.closePath();
    const grad = g.createRadialGradient(-s * 0.2, -s * 0.3, s * 0.05, 0, 0, s);
    grad.addColorStop(0, light); grad.addColorStop(1, dark);
    g.fillStyle = grad; g.fill();
    // soft vein + edge for a velvety look
    g.strokeStyle = 'rgba(255,230,235,.22)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(0, -s * 0.6); g.quadraticCurveTo(s * 0.06, 0, 0, s * 0.7); g.stroke();
    return c;
  }

  function spawn(p, initial) {
    const small = W < 700;
    p.size = (small ? 16 : 20) + Math.random() * (small ? 12 : 16);
    p.x = Math.random() * W;
    p.y = initial ? -Math.random() * H * 1.1 - p.size : -p.size * 2;
    p.vy = 30 + Math.random() * 34;           // px/s
    p.sway = 22 + Math.random() * 40;          // sway amplitude
    p.swayF = 0.5 + Math.random() * 0.9;
    p.phase = Math.random() * Math.PI * 2;
    p.rot = Math.random() * Math.PI * 2;
    p.vr = (Math.random() - 0.5) * 1.6;
    p.flip = Math.random() * Math.PI * 2;
    p.flipF = 1.2 + Math.random() * 2;
    p.alpha = 0.72 + Math.random() * 0.26;
    p.sprite = sprites[(Math.random() * sprites.length) | 0];
    p.t = 0; p.x0 = p.x;
    return p;
  }

  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cvs.width = W * dpr; cvs.height = H * dpr;
    cvs.style.width = W + 'px'; cvs.style.height = H + 'px';
    const n = W < 700 ? 9 : 14;
    while (petals.length < n) petals.push(spawn({}, true));
    petals.length = n;
  }

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    // scrolling gently pushes petals so they feel part of the page
    const y = scrollY, dy = y - lastY; lastY = y;
    boost += (Math.max(-300, Math.min(300, dy * 14)) - boost) * Math.min(1, dt * 4);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const p of petals) {
      p.t += dt;
      p.y += (p.vy - boost * 0.6) * dt;
      p.x = p.x0 + Math.sin(p.t * p.swayF + p.phase) * p.sway;
      p.rot += p.vr * dt;
      p.flip += p.flipF * dt;
      if (p.y > H + p.size * 2 || p.y < -H * 1.5) { spawn(p, false); continue; }
      const sx = Math.max(0.22, Math.abs(Math.cos(p.flip))) * (Math.cos(p.flip) < 0 ? -1 : 1);              // fake 3D tumble
      ctx.globalAlpha = p.alpha * (0.55 + 0.45 * Math.abs(sx));
      ctx.setTransform(dpr * Math.cos(p.rot), dpr * Math.sin(p.rot), -dpr * Math.sin(p.rot) * sx, dpr * Math.cos(p.rot) * sx, p.x * dpr, p.y * dpr);
      const d = p.size;
      ctx.drawImage(p.sprite, -d / 2, -d / 2, d, d);
    }
    ctx.globalAlpha = 1;
  }

  function start() {
    if (running || reduced) return;
    if (!cvs) {
      cvs = document.createElement('canvas');
      cvs.className = 'petals';
      cvs.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cvs);
      ctx = cvs.getContext('2d');
      sprites = PALETTE.map(makeSprite);
      resize();
      addEventListener('resize', resize);
      document.addEventListener('visibilitychange', () => { document.hidden ? stop() : (started && start()); });
    }
    started = true; running = true; last = performance.now(); lastY = scrollY;
    raf = requestAnimationFrame(frame);
  }
  let started = false;
  function stop() { running = false; cancelAnimationFrame(raf); }
  function clear() { stop(); started = false; if (ctx) ctx.clearRect(0, 0, cvs.width, cvs.height); petals.forEach(p => spawn(p, true)); }

  window.RosePetals = { start, stop, clear };
})();
