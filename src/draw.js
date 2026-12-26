// All pictures, drawn in code. Sizes are in pixels; the caller scales.
(function (g) {
  const { LANDS, RARITY, PETS } = g.Data, TAU = Math.PI * 2;
  // Browsers without rounded rectangles (Safari before 16, Chrome before 99)
  const C2 = g.CanvasRenderingContext2D; if (C2 && !C2.prototype.roundRect) C2.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
  const hash = n => { let x = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); x = Math.imul(x ^ x >>> 15, 0x85ebca6b); return ((x ^ x >>> 13) >>> 0) / 4294967296; };
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
  const oval = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), a, 0, TAU); };
  const poly = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };

  /* ---------- the squirrel, facing right, r = size of the head ---------- */
  function squirrel(c, r, { open = 0, tired = 0, t = 0, pull = 0, wingLevel = 0, blink = false } = {}) {
    const fur = '#c46a2c', dark = '#6b3212', cream = '#ffe6c4', wing = ['#f2a65e', '#7fd0ff', '#9be36b', '#ff9ad0', '#ffd84a', '#c79bff'][Math.min(5, Math.floor(wingLevel / 6))], flap = Math.sin(t * 9) * .05 * open;
    c.save(); c.scale(r, r); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = dark; c.lineWidth = .13;
    // tail
    c.save(); c.translate(-1.55, .1); c.rotate(-.5 + Math.sin(t * 6) * .09 + pull * .3 - open * .15); c.fillStyle = fur;
    c.beginPath(); c.moveTo(.35, .2); c.bezierCurveTo(-.6, .7, -2.1, .4, -2.2, -.7); c.bezierCurveTo(-2.25, -1.5, -1.3, -1.6, -1.05, -.95); c.bezierCurveTo(-.75, -.35, -.2, -.45, .4, -.25); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e59a5a'; c.beginPath(); c.moveTo(-.4, .1); c.bezierCurveTo(-1.1, .3, -1.8, 0, -1.8, -.6); c.bezierCurveTo(-1.6, -1, -1.4, -.7, -1.3, -.4); c.bezierCurveTo(-1, 0, -.7, 0, -.4, .1); c.fill(); c.restore();
    if (open > .05) {   // the membrane between arms and legs
      const h = 1.55 * open + flap; c.fillStyle = wing; c.globalAlpha = .96;
      c.beginPath(); c.moveTo(.75, -.35); c.quadraticCurveTo(.35, -h * .55, .55, -h - .2); c.quadraticCurveTo(-.5, -h * .72, -1.6, -h * .92); c.quadraticCurveTo(-1.15, -h * .35, -1.35, -.1); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(.75, .3); c.quadraticCurveTo(.35, h * .5, .6, h * .86); c.quadraticCurveTo(-.5, h * .62, -1.65, h * .8); c.quadraticCurveTo(-1.15, h * .35, -1.35, .15); c.closePath(); c.fill(); c.stroke(); c.globalAlpha = 1;
      c.lineWidth = .3; c.strokeStyle = fur; c.beginPath(); c.moveTo(.6, -.3); c.lineTo(.58, -h - .1); c.moveTo(-1.2, -.2); c.lineTo(-1.6, -h * .88); c.moveTo(.6, .3); c.lineTo(.62, h * .82); c.moveTo(-1.2, .2); c.lineTo(-1.62, h * .76); c.stroke(); c.lineWidth = .13; c.strokeStyle = dark;
    }
    c.fillStyle = fur; oval(c, -.35, .05, 1.3, .68); c.fill(); c.stroke(); c.fillStyle = cream; oval(c, -.2, .32, .92, .34); c.fill();
    if (open <= .05) { c.fillStyle = fur; oval(c, .5, .5, .5, .2, .3); c.fill(); c.stroke(); oval(c, -1.35, .5, .42, .2, -.3); c.fill(); c.stroke(); }
    // scarf
    c.fillStyle = '#e8374a'; c.save(); c.translate(.45, .1); c.rotate(.25); const w = Math.sin(t * 14) * .14; c.beginPath(); c.moveTo(0, -.45); c.quadraticCurveTo(-.9, -.7 + w, -1.7, -.55 - w); c.lineTo(-1.6, -.2 - w); c.quadraticCurveTo(-.8, -.3 + w, 0, -.12); c.closePath(); c.fill(); c.stroke(); oval(c, .08, 0, .26, .62); c.fill(); c.stroke(); c.restore();
    // head
    c.fillStyle = fur; for (const [x, a] of [[.72, -.25], [1.3, .3]]) { c.save(); c.translate(x, -.95); c.rotate(a); poly(c, [[-.27, .3], [0, -.62], [.27, .3]]); c.fill(); c.stroke(); c.restore(); }
    oval(c, 1.05, -.25, .92, .84); c.fill(); c.stroke(); c.fillStyle = cream; oval(c, 1.38, .1, .5, .4); c.fill();
    const shut = blink || tired > .5; c.fillStyle = '#fff'; if (!shut) { oval(c, 1.22, -.42, .33, .37); c.fill(); c.lineWidth = .07; c.stroke(); c.fillStyle = '#231208'; oval(c, 1.32, -.4, .19, .24); c.fill(); c.fillStyle = '#fff'; oval(c, 1.39, -.5, .075, .085); c.fill(); }
    else { c.lineWidth = .1; c.beginPath(); c.arc(1.24, -.45, .24, .2, Math.PI - .2); c.stroke(); }
    c.fillStyle = '#3a1a0c'; oval(c, 1.86, -.08, .13, .1); c.fill(); c.fillStyle = '#ff9d8a'; oval(c, 1.0, .12, .17, .11); c.fill(); c.lineWidth = .08;
    if (tired > .5) { c.fillStyle = '#7a2b22'; oval(c, 1.55, .26, .12, .15); c.fill(); } else { c.beginPath(); c.arc(1.52, .08, .24, .3, 2.1); c.stroke(); }
    c.restore();
  }

  /* ---------- skylings: each is put together from parts, always the same way for the same one ---------- */
  const COLORS = [['#ffe26a', '#a5e06d', '#ffc1dd', '#9be0ff', '#ffd23f', '#c79bff'], ['#ff8f6b', '#e8524a', '#c98a4b', '#e2b36b', '#b04a8a', '#ffd23f'], ['#e0a06a', '#6fbf6a', '#d8773f', '#ff7a3c', '#f0c27a', '#7a62d8'], ['#8fe0ff', '#f5f7ff', '#ffb35c', '#4a9ff0', '#f7c6e6', '#2f6fd0'], ['#e6f2ff', '#c8a98a', '#a7d8ff', '#f4f4ff', '#a6f0d8', '#dfe8ff'], ['#c8f06a', '#b9a4ff', '#ff9d5c', '#7b6ad8', '#e8e2ff', '#5de0d0'], ['#ff6a3c', '#8a7a86', '#e23c3c', '#5a4a58', '#ffb02e', '#d42a5a'], ['#ff9fce', '#fff3e6', '#8fe3c8', '#ffb35c', '#e6a4ff', '#ffc2e2'], ['#fff2a8', '#9fd8ff', '#8fe08a', '#d79bff', '#ffb347', '#7f8cff']];
  const EARS = ['cat', 'round', 'bunny', 'antenna', 'leaf', 'fin', 'horn'], BODY = ['round', 'pear', 'bean', 'puff', 'drop', 'star'];
  function petParts(c, r, id, dark) {
    const P = PETS[id], h = n => hash(id * 97 + n * 13 + 5), col = dark ? '#2b3566' : COLORS[P.land][P.rarity], line = dark ? '#2b3566' : mix(col, '#2a1330', .72), light = dark ? '#2b3566' : mix(col, '#ffffff', .55), body = BODY[Math.floor(h(1) * 6)], ear = EARS[Math.floor(h(2) * 7)], wings = P.rarity > 1 || h(3) < .5;
    c.lineJoin = c.lineCap = 'round'; c.lineWidth = r * .1; c.strokeStyle = line;
    if (wings) for (const d of [-1, 1]) { c.fillStyle = light; c.save(); c.translate(d * r * .72, -r * .05); c.scale(d, 1); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * .5, -r * 1.05, r * 1.15, -r * .75, r * .9, -r * .1); c.bezierCurveTo(r * .95, r * .3, r * .4, r * .45, 0, r * .25); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = col; const tail = h(4); if (tail < .4) { c.beginPath(); c.moveTo(-r * .5, r * .55); c.quadraticCurveTo(-r * 1.3, r * 1.0, -r * 1.15, r * .25); c.lineWidth = r * .22; c.strokeStyle = line; c.stroke(); c.lineWidth = r * .1; }
    for (const d of [-1, 1]) {
      c.save(); c.translate(d * r * .45, -r * .72); c.rotate(d * .28); c.beginPath();
      if (ear === 'cat') { c.moveTo(-r * .28, r * .2); c.lineTo(0, -r * .48); c.lineTo(r * .28, r * .2); } else if (ear === 'round') c.arc(0, -r * .05, r * .28, 0, TAU); else if (ear === 'bunny') c.ellipse(0, -r * .4, r * .18, r * .56, 0, 0, TAU);
      else if (ear === 'leaf') { c.moveTo(0, r * .15); c.quadraticCurveTo(-r * .4, -r * .4, 0, -r * .7); c.quadraticCurveTo(r * .4, -r * .4, 0, r * .15); } else if (ear === 'fin') { c.moveTo(-r * .2, r * .2); c.quadraticCurveTo(d * r * .55, -r * .5, d * r * .1, r * .3); }
      else if (ear === 'horn') { c.moveTo(-r * .16, r * .15); c.quadraticCurveTo(d * r * .1, -r * .3, d * r * .32, -r * .55); c.quadraticCurveTo(d * r * .2, -r * .05, r * .16, r * .15); } else { c.moveTo(0, r * .1); c.lineTo(0, -r * .5); }
      c.closePath(); c.fillStyle = ear === 'horn' ? light : col; if (ear === 'antenna') { c.stroke(); oval(c, 0, -r * .56, r * .14, r * .14); c.fillStyle = light; } c.fill(); c.stroke(); c.restore();
    }
    c.fillStyle = col; c.beginPath();
    if (body === 'pear') { c.moveTo(0, -r * .92); c.bezierCurveTo(r * .75, -r * .9, r * 1.1, r * .9, 0, r * .92); c.bezierCurveTo(-r * 1.1, r * .9, -r * .75, -r * .9, 0, -r * .92); } else if (body === 'bean') c.ellipse(0, 0, r * 1.05, r * .8, .12, 0, TAU);
    else if (body === 'puff') { for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * (.9 + .09 * Math.cos(a * 10)); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(q, 0); } } else if (body === 'drop') { c.moveTo(0, -r * 1.12); c.bezierCurveTo(r * .5, -r * .6, r * .98, -r * .2, r * .92, r * .25); c.bezierCurveTo(r * .8, r * 1.05, -r * .8, r * 1.05, -r * .92, r * .25); c.bezierCurveTo(-r * .98, -r * .2, -r * .5, -r * .6, 0, -r * 1.12); }
    else if (body === 'star') { for (let i = 0; i <= 50; i++) { const a = i / 50 * TAU - Math.PI / 2, q = r * (.88 + .15 * Math.cos(a * 5 + Math.PI / 2 * 5)); i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } } else c.arc(0, 0, r * .92, 0, TAU);
    c.closePath(); c.fill(); if (!dark) { c.save(); c.clip(); c.fillStyle = light; oval(c, 0, r * .62, r * .62, r * .5); c.fill(); if (h(5) < .5) { c.globalAlpha = .55; for (let i = 0; i < 5; i++) { oval(c, (h(10 + i) - .5) * r * 1.6, -r * .3 - h(20 + i) * r * .6, r * .13, r * .13); c.fill(); } c.globalAlpha = 1; } c.restore(); } c.stroke(); if (dark) return;
    const one = h(6) < .12, ey = -r * .1; c.fillStyle = '#fff'; for (const x of one ? [0] : [-.36, .36]) { const q = one ? .4 : .27; c.fillStyle = '#fff'; oval(c, x * r, ey, r * q, r * q * 1.12); c.fill(); c.fillStyle = '#1d1430'; oval(c, x * r + r * .04, ey + r * .03, r * q * .62, r * q * .74); c.fill(); c.fillStyle = '#fff'; oval(c, x * r + r * .1, ey - r * .09, r * q * .24, r * q * .26); c.fill(); }
    c.lineWidth = r * .08; c.strokeStyle = '#1d1430'; c.beginPath(); c.arc(0, r * .2, r * .17, .25, Math.PI - .25); c.stroke(); c.fillStyle = '#ff7f9c88'; for (const d of [-1, 1]) { oval(c, d * r * .62, r * .2, r * .15, r * .1); c.fill(); }
    if (P.rarity > 3) { c.fillStyle = '#ffd23f'; c.strokeStyle = '#9a6410'; c.lineWidth = r * .07; poly(c, [[-.42, -.86], [-.5, -1.36], [-.2, -1.1], [0, -1.5], [.2, -1.1], [.5, -1.36], [.42, -.86]].map(([x, y]) => [x * r, y * r])); c.fill(); c.stroke(); }
  }
  const cache = new Map();
  function petImage(id, golden, dark) {   // drawn once, then copied
    const key = id + (golden ? 'g' : '') + (dark ? 'd' : ''); let e = cache.get(key); if (e) return e;
    e = document.createElement('canvas'); e.width = e.height = 168; const c = e.getContext('2d'); c.translate(84, 90); if (golden) { const q = c.createRadialGradient(0, 0, 20, 0, 0, 82); q.addColorStop(0, '#fff3a0'); q.addColorStop(1, '#ffd23f00'); c.fillStyle = q; c.fillRect(-84, -90, 168, 168); }
    petParts(c, 40, id, dark); if (golden) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#ffce2f77'; c.fillRect(-84, -90, 168, 168); } cache.set(key, e); return e;
  }
  const pet = (c, id, x, y, r, golden) => { const q = r * 2.1; c.drawImage(petImage(id, golden), x - q, y - q * 1.07, q * 2, q * 2); };

  // Anything that looks the same each time is drawn once and then copied: far less work for a slow machine.
  const sheets = new Map();
  function stamp(key, w, h, ox, oy, paint) { let e = sheets.get(key); if (!e) { e = document.createElement('canvas'); e.width = w; e.height = h; const c = e.getContext('2d'); c.translate(ox, oy); paint(c); if (sheets.size > 260) sheets.clear(); sheets.set(key, e); } return e; }

  /* ---------- the world ---------- */
  const ridge = (x, n) => Math.sin(x * .9 + n) * .5 + Math.sin(x * 2.3 + n * 3) * .28 + Math.sin(x * 5.1 + n * 7) * .12;
  function blend(m) { const i = g.Logic.landAt(m), a = LANDS[i], b = LANDS[i + 1]; if (!b) return { a, b: a, t: 0 }; const wide = Math.max(12, (b.from - a.from) * .12), t = Math.max(0, (m - (b.from - wide)) / wide); return { a, b, t: t * t * (3 - 2 * t) }; }

  function prop(c, kind, x, y, s, h) { const b = h > .5 ? .7 : h > .4 ? .45 : h > .3 ? .35 : .2, q = s / 100; c.drawImage(stamp(kind + b, 170, 170, 85, 158, k => propArt(k, kind, 0, 0, 100, b)), x - 85 * q, y - 158 * q, 170 * q, 170 * q); }
  function propArt(c, kind, x, y, s, h) {
    c.save(); c.translate(x, y); c.scale(s * (h > .5 ? 1 : -1), s); c.lineWidth = .06; c.lineJoin = c.lineCap = 'round';
    if (kind === 'tree' || kind === 'fruit') { c.fillStyle = '#7a4a28'; c.fillRect(-.09, -.5, .18, .5); c.fillStyle = kind === 'tree' ? '#3f9a4d' : '#c9582e'; for (const [q, w, r] of [[-.28, -.62, .3], [.28, -.66, .3], [0, -.95, .36]]) { oval(c, q, w, r, r); c.fill(); } c.fillStyle = kind === 'tree' ? '#62bf63' : '#ffb43c'; oval(c, -.08, -1.02, .16, .13); c.fill(); if (kind === 'fruit') { c.fillStyle = '#ffd84a'; for (const [q, w] of [[-.3, -.55], [.22, -.75], [0, -.6]]) { oval(c, q, w, .07, .07); c.fill(); } } }
    else if (kind === 'cactus') { c.strokeStyle = '#3f8f5a'; c.lineWidth = .24; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -1); c.moveTo(0, -.45); c.lineTo(.34, -.45); c.lineTo(.34, -.78); c.moveTo(0, -.3); c.lineTo(-.3, -.3); c.lineTo(-.3, -.6); c.stroke(); }
    else if (kind === 'sail') { c.fillStyle = '#8a4a2a'; poly(c, [[-.5, -.12], [.5, -.12], [.34, .08], [-.34, .08]]); c.fill(); c.fillStyle = h > .3 ? '#ffffff' : '#ffd84a'; poly(c, [[.03, -.18], [.03, -1.15], [.5, -.24]]); c.fill(); c.fillStyle = '#ff6b5a'; poly(c, [[-.04, -.2], [-.04, -.95], [-.4, -.24]]); c.fill(); }
    else if (kind === 'pine') { c.fillStyle = '#5b3b2a'; c.fillRect(-.07, -.3, .14, .3); for (let i = 0; i < 3; i++) { c.fillStyle = '#3d7f86'; poly(c, [[-.46 + i * .1, -.24 - i * .3], [.46 - i * .1, -.24 - i * .3], [0, -.78 - i * .28]]); c.fill(); c.fillStyle = '#ffffff'; poly(c, [[-.18 + i * .04, -.56 - i * .29], [.18 - i * .04, -.56 - i * .29], [0, -.78 - i * .28]]); c.fill(); } }
    else if (kind === 'mush') { c.fillStyle = '#d8cfff'; c.fillRect(-.08, -.6, .16, .6); c.fillStyle = h > .4 ? '#6fe0d0' : '#c77bff'; c.beginPath(); c.arc(0, -.58, .4, Math.PI, 0); c.fill(); c.fillStyle = '#ffffff99'; oval(c, -.14, -.74, .07, .06); c.fill(); oval(c, .16, -.7, .05, .05); c.fill(); }
    else if (kind === 'spike') { c.fillStyle = '#1a0c14'; poly(c, [[-.4, 0], [-.12, -1.05], [.05, -.5], [.2, -.8], [.42, 0]]); c.fill(); c.strokeStyle = '#ff7a2a'; c.lineWidth = .05; c.beginPath(); c.moveTo(-.12, -.9); c.lineTo(-.06, -.5); c.lineTo(-.14, -.2); c.stroke(); }
    else if (kind === 'lolly') { c.strokeStyle = '#ffffff'; c.lineWidth = .1; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -.7); c.stroke(); c.fillStyle = h > .5 ? '#ff6fae' : '#6fd8c8'; oval(c, 0, -.9, .36, .36); c.fill(); c.strokeStyle = '#ffffffcc'; c.lineWidth = .08; c.beginPath(); for (let a = 0; a < 11; a += .3) c.lineTo(Math.cos(a) * a * .028, -.9 + Math.sin(a) * a * .028); c.stroke(); }
    else { c.fillStyle = '#9a94c4'; oval(c, 0, 0, .55, .12); c.fill(); c.fillStyle = '#6f69a0'; oval(c, .03, .01, .4, .07); c.fill(); }
    c.restore();
  }

  // cam: { x (left edge, m), y (bottom edge, m), k (pixels a metre), W, H, u (size of things, m) }
  function world(c, cam, m, t) {
    const { W, H, k, u } = cam, { a, b, t: q } = blend(m), M = (x, y) => mix(x, y, q), gy = H + cam.y * k;   // gy = the ground line on the screen
    const sky = c.createLinearGradient(0, 0, 0, Math.max(60, Math.min(H, gy))); sky.addColorStop(0, M(a.sky[0], b.sky[0])); sky.addColorStop(1, M(a.sky[1], b.sky[1])); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    const night = id => ['night', 'lava', 'stars'].includes(id) ? 1 : 0, dark = night(a.id) * (1 - q) + night(b.id) * q;
    if (dark > .02) { c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const x = ((hash(i) * W * 1.4 - cam.x * .25) % (W * 1.1) + W * 1.1) % (W * 1.1), y = hash(i + 300) * H * .75; c.globalAlpha = dark * (.35 + .5 * Math.abs(Math.sin(t * 1.3 + i))); c.fillRect(x, y, 2 + (i % 3 === 0), 2 + (i % 3 === 0)); } c.globalAlpha = 1; }
    c.fillStyle = dark > .5 ? '#fff6d6' : '#fffbe0'; c.globalAlpha = .9; const R = Math.min(W, H) * .075; oval(c, W * .78, H * .2, R, R); c.fill(); c.globalAlpha = .22; oval(c, W * .78, H * .2, R * 1.6, R * 1.6); c.fill(); c.globalAlpha = 1;
    if (dark < .9) { c.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { const s = Math.min(H, W * .8) * (.05 + hash(i + 40) * .05), x = ((hash(i + 20) * W * 1.6 - cam.x * (.8 + hash(i) * .8) - t * 6) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * .2, y = H * (.08 + hash(i + 60) * .4); c.globalAlpha = .75 * (1 - dark); c.drawImage(stamp('cloud', 200, 110, 100, 72, k => { k.fillStyle = '#fff'; for (const [a, b, p, q] of [[0, 0, 90, 30], [-30, -18, 36, 30], [24, -24, 42, 36]]) { oval(k, a, b, p, q); k.fill(); } }), x - s * 1.67, y - s * 1.2, s * 3.34, s * 1.84); } c.globalAlpha = 1; }
    const sink = Math.min(1, cam.y * k / H) * H * .35;   // the hills sink a little as the camera climbs
    for (const [f, col, h, base, n] of [[1.1, M(a.far, b.far), .2, .32, 1], [2.6, M(a.near, b.near), .13, .16, 5]]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, Math.max(-5, H * (1 - base) - ridge((x + cam.x * f) / (H * .62), n) * H * h + sink)); c.lineTo(W, H); c.closePath(); c.fill(); }
    if (gy > H + 4 * u * k) return gy;
    const wide = W / k, lv = Math.pow(2, Math.floor(Math.log2(u))), fade = Math.log2(u) - Math.floor(Math.log2(u)), gap = 7.5 * lv; // props thin out as the view widens
    for (let i = Math.floor((cam.x - 5 * u) / gap); i * gap < cam.x + wide + 5 * u; i++) { if (i * gap < 14 && i * gap > -22) continue; const z = i * lv, h1 = hash(z * 7 + 3), wx = (i + h1 * .7) * gap; if (h1 < .22 || wx < 0 && h1 < .5) continue; c.globalAlpha = i & 1 ? 1 - fade : 1; const l = LANDS[g.Logic.landAt(Math.max(0, wx))]; prop(c, l.prop, (wx - cam.x) * k, gy + 1, (3.2 + h1 * 2.6) * u * k, hash(z + 11)); } c.globalAlpha = 1;
    c.fillStyle = M(a.ground, b.ground); c.fillRect(0, gy, W, H - gy + 1); c.fillStyle = M(a.dirt, b.dirt); c.fillRect(0, gy + 1.15 * u * k, W, H);
    c.fillStyle = '#ffffff2e'; c.fillRect(0, gy, W, Math.max(2, .2 * u * k));
    const id = a.id; if (id === 'bay') { c.strokeStyle = '#ffffff66'; c.lineWidth = Math.max(1.5, .13 * u * k); c.beginPath(); for (let x = 0; x < W + 10; x += 10) c.lineTo(x, gy + .5 * u * k + Math.sin((x / k + cam.x) / u * 1.6 + t * 2) * .16 * u * k); c.stroke(); }
    else { c.fillStyle = '#00000018'; const s = 3.1 * lv; for (let i = Math.floor(cam.x / s); i * s < cam.x + wide + s; i++) { const h1 = hash(i * lv + 91); c.fillRect((i * s + h1 * s * .6 - cam.x) * k, gy + (.35 + h1 * .5) * u * k, (.5 + h1) * u * k, Math.max(1.5, .13 * u * k)); } }
    return gy;
  }

  /* ---------- things ---------- */
  function coin(c, x, y, r, t) { const w = Math.round(Math.abs(Math.cos(t * 4)) * 9) / 9, q = r / 30; c.drawImage(stamp('coin' + w, 72, 72, 34, 34, k => coinArt(k, 0, 0, 30, w)), x - 34 * q, y - 34 * q, 72 * q, 72 * q); }
  function coinArt(c, x, y, r, w) { c.fillStyle = '#b8780f'; oval(c, x + r * .08, y + r * .08, r * (.25 + .75 * w), r); c.fill(); c.fillStyle = '#ffcf33'; oval(c, x, y, r * (.22 + .72 * w), r * .93); c.fill(); if (w > .4) { c.fillStyle = '#fff2a8'; oval(c, x - r * .22 * w, y - r * .25, r * .16 * w, r * .32, .4); c.fill(); } }
  function ring(c, x, y, r, t) { c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.strokeStyle = ['#ffffff', '#7fe9ff', '#2fb6f0'][i]; c.lineWidth = r * (.16 - i * .025); c.beginPath(); c.ellipse(x, y, r * (.5 - i * .1), r * (1.05 - i * .16), .15, t * 5 + i * 2, t * 5 + i * 2 + 4.6); c.stroke(); } }
  function shroom(c, x, y, r, squash) { if (squash) return shroomArt(c, x, y, r, squash); const q = r / 50; c.drawImage(stamp('shroom', 130, 90, 65, 82, k => shroomArt(k, 0, 0, 50, 0)), x - 65 * q, y - 82 * q, 130 * q, 90 * q); }
  function shroomArt(c, x, y, r, squash) { const q = 1 - squash * .45; c.fillStyle = '#fff1dc'; c.fillRect(x - r * .3, y - r * .7 * q, r * .6, r * .7 * q); c.fillStyle = '#e63a4c'; c.beginPath(); c.ellipse(x, y - r * .62 * q, r * 1.12 * (1 + squash * .25), r * .82 * q, 0, Math.PI, 0); c.closePath(); c.fill(); c.strokeStyle = '#8f1c2c'; c.lineWidth = r * .1; c.stroke(); c.fillStyle = '#fff'; for (const [a, b, s] of [[-.55, -.85, .17], [.1, -1.15, .22], [.62, -.82, .15]]) { oval(c, x + a * r, y + b * r * q, s * r, s * r * .85); c.fill(); } }
  function bubble(c, i, x, y, r, t) { const col = RARITY[PETS[i.pet].rarity].color, b = Math.sin(t * 3 + i.ph) * r * .1; if (PETS[i.pet].rarity > 1 || i.golden) { const q = c.createRadialGradient(x, y + b, r * .6, x, y + b, r * 2.1); q.addColorStop(0, (i.golden ? '#ffd23f' : col) + 'bb'); q.addColorStop(1, col + '00'); c.fillStyle = q; oval(c, x, y + b, r * 2.1, r * 2.1); c.fill(); } c.fillStyle = '#ffffff55'; oval(c, x, y + b, r * 1.25, r * 1.25); c.fill(); c.strokeStyle = i.golden ? '#ffd23f' : col; c.lineWidth = r * .15; c.stroke(); pet(c, i.pet, x, y + b, r * .72, i.golden); c.fillStyle = '#ffffffcc'; oval(c, x - r * .6, y - r * .7 + b, r * .2, r * .12, -.7); c.fill(); }
  function sign(c, x, y, r, text, col) { if (!signsReady) return signArt(c, x, y, r, text, col); const w = 60 + text.length * 26, q = r / 48; c.drawImage(stamp('s' + face() + text + col, w, 126, w / 2, 120, k => signArt(k, 0, 0, 48, text, col)), x - w / 2 * q, y - 120 * q, w * q, 126 * q); }
  // Signs are kept as pictures, so not before the lettering is there
  const face = () => g.Words ? g.Words.face : '"Lilita One"'; let signsReady = false;
  function lettering() { const f = face(), done = () => { if (f === face()) signsReady = true; }; signsReady = false; if (document.fonts) document.fonts.load('20px ' + f, 'Kỷ 1').then(done, done); }
  lettering();
  function signArt(c, x, y, r, text, col) { c.fillStyle = '#6b4526'; c.fillRect(x - r * .09, y - r * 1.5, r * .18, r * 1.5); c.font = `${r * .62}px ${face()}, sans-serif`; const w = c.measureText(text).width + r * .5; c.fillStyle = col || '#fff3d6'; c.strokeStyle = '#6b4526'; c.lineWidth = r * .1; c.beginPath(); c.roundRect(x - w / 2, y - r * 2.3, w, r * .95, r * .2); c.fill(); c.stroke(); c.fillStyle = col ? '#fff' : '#5a3517'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y - r * 1.8); }
  function sling(c, x, y, r, front, hand, level) { const wood = ['#8a5a2f', '#a56a35', '#5f7f8f', '#d0a030', '#8f5fd0', '#e0506a'][Math.min(5, Math.floor(level / 10))]; c.lineCap = 'round'; const post = (dx, w) => { c.strokeStyle = '#4a2c12'; c.lineWidth = r * (w + .12); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - r * 1.2); c.lineTo(x + dx * r, y - r * 2.35); c.stroke(); c.strokeStyle = wood; c.lineWidth = r * w; c.stroke(); }; const band = dx => { if (!hand) return; c.strokeStyle = '#3a1c10'; c.lineWidth = r * .16; c.beginPath(); c.moveTo(x + dx * r, y - r * 2.25); c.lineTo(hand[0], hand[1]); c.stroke(); }; if (!front) { post(.55, .3); band(.55); } else { band(-.45); post(-.45, .34); } }
  function egg(c, x, y, r, t) { const a = Math.sin(t * 9) * Math.max(0, Math.sin(t * 1.3)) * .13; c.fillStyle = '#b07a3c'; oval(c, x, y - r * .22, r * 1.15, r * .34); c.fill(); c.save(); c.translate(x, y - r * .2); c.rotate(a); c.fillStyle = '#ffe08a'; c.strokeStyle = '#8a5a1c'; c.lineWidth = r * .11; oval(c, 0, -r * .95, r * .78, r * 1.02); c.fill(); c.stroke(); c.fillStyle = '#f7a93b'; for (const [p, q, z] of [[-.3, -1.3, .17], [.28, -1.05, .22], [-.2, -.6, .2], [.35, -.45, .12]]) { oval(c, p * r, q * r, z * r, z * r); c.fill(); } c.restore(); c.strokeStyle = '#8a5a2f'; c.lineWidth = r * .12; c.beginPath(); c.moveTo(x - r * 1.1, y - r * .3); c.quadraticCurveTo(x, y + r * .25, x + r * 1.1, y - r * .3); c.stroke(); }
  function house(c, x, y, r) { const q = r / 40; c.drawImage(stamp('house', 190, 200, 95, 194, k => houseArt(k, 0, 0, 40)), x - 95 * q, y - 194 * q, 190 * q, 200 * q); }
  function houseArt(c, x, y, r) { c.fillStyle = '#7a4a28'; c.fillRect(x - r * .35, y - r * 2.2, r * .7, r * 2.2); c.fillStyle = '#3f9a4d'; for (const [a, b, s] of [[-1, -2.6, .95], [1, -2.6, .95], [0, -3.4, 1.15], [0, -2.5, 1]]) { oval(c, x + a * r, y + b * r, s * r, s * r * .85); c.fill(); } c.fillStyle = '#d99a56'; c.strokeStyle = '#6b3f1c'; c.lineWidth = r * .1; c.beginPath(); c.roundRect(x - r * .75, y - r * 2.9, r * 1.5, r * 1.2, r * .12); c.fill(); c.stroke(); c.fillStyle = '#e8374a'; poly(c, [[x - r * 1, y - r * 2.85], [x, y - r * 3.7], [x + r * 1, y - r * 2.85]]); c.fill(); c.stroke(); c.fillStyle = '#4a2812'; oval(c, x, y - r * 2.25, r * .32, r * .4); c.fill(); c.fillStyle = '#ffe28a'; oval(c, x + r * .48, y - r * 2.45, r * .14, r * .14); c.fill(); }

  g.Draw = { lettering, petParts, hash, mix, oval, squirrel, pet, petImage, world, coin, ring, shroom, bubble, sign, sling, house, egg, blend };
})(globalThis);
