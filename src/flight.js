// One flight, in fixed steps of 1/120 s, so that it is the same on every screen. No screen code.
(function (g) {
  const { LANDS, PETS } = g.Data || require('./data.js'), L = g.Logic || require('./logic.js');
  const STEP = 1 / 120, G = 12, HELP = 400 /* metres: until the best flight is this long, a mushroom helps */;

  // How much of the world is in view at a speed. Things grow with the view, so they always look the same size.
  const view = v => 34 + Math.max(0, v - 12) * 1.5;

  function start(s, pull, angle, rnd) {   // pull 0..1, angle in radians
    const p = L.power(s), v = p.speed * (.55 + .45 * pull);
    const f = { p, x: 0, y: 2.2, vx: v * Math.cos(angle), vy: v * Math.sin(angle), v0: v, t: 0, open: false, over: false, slide: false, w: view(v), items: [], nextAir: 14, nextGround: 26, coins: 0, caught: [], rings: 0, bounces: 0, shrooms: 0, swoops: 0, dive: 0, tired: 0, top: 0, ev: [], rnd, id: 0, sinceCatch: 0, lure: null, help: s.best < HELP };
    // The first flight always meets a skyling, so the player sees at once what the game is about.
    if (!s.flights) { const T = Math.min(1.1, .55 + f.vy / G * .5), px = f.vx * T; f.items.push({ n: ++f.id, k: 'pet', x: px, y: Math.max(1.6, 2.2 + f.vy * T - .5 * G * T * T + .6), pet: 0, golden: false, ph: 0 }); f.lure = f.items[0]; f.nextAir = px + 9; }
    fill(s, f); return f;
  }

  // Put things ahead of the squirrel, close to where it is going, spaced by time and not by metres
  function fill(s, f) {
    const v = Math.max(12, Math.hypot(f.vx, f.vy)), r = f.rnd, ahead = f.x + f.w * 1.7 + v * .4;
    while (f.nextAir < ahead) {
      const x = f.nextAir, dt = Math.max(0, x - f.x) / Math.max(8, f.vx), u = f.w / 34, fall = f.y + f.vy * dt - .5 * G * .7 * dt * dt;
      const y = Math.max(3.2 * u, fall + (r() - .45) * 11 * u), k = r(); f.sinceCatch++;
      if (k < .3 || f.sinceCatch > 4) { f.sinceCatch = 0; const land = L.landAt(x), rar = L.roll(f.p.luck, r()); f.items.push({ n: ++f.id, k: 'pet', x, y, pet: land * 6 + rar, golden: r() < .02, ph: r() * 6 }); }
      else if (k < .43) f.items.push({ n: ++f.id, k: 'ring', x, y });
      else { const n = 3 + Math.floor(r() * 4), up = (r() - .5) * 1.6; for (let i = 0; i < n; i++) f.items.push({ n: ++f.id, k: 'coin', x: x + i * 2.6 * u, y: Math.max(1.6 * u, y + Math.sin(i / Math.max(1, n - 1) * Math.PI) * 2.2 * u * up) }); f.nextAir += n * 2.2 * u; }
      f.nextAir += (.34 + r() * .42) * Math.max(17, f.vx * .75);
    }
    while (f.nextGround < ahead) { f.items.push({ n: ++f.id, k: 'shroom', x: f.nextGround, y: 0 }); f.nextGround += (.8 + r() * 1.3) * Math.max(24, f.vx * 1.1); }
    if (f.items.length && f.items[0].x < f.x - f.w) f.items = f.items.filter(i => i.x > f.x - f.w * .7);
  }

  function step(s, f, open) {
    if (f.over) return; const p = f.p, dt = STEP; f.t += dt; f.open = open && !f.slide;
    let v = Math.hypot(f.vx, f.vy);
    if (!f.slide) {
      f.vy -= G * dt;
      if (f.open) {   // lift turns the path upwards, more at speed, and never past a steep climb
        const a = Math.atan2(f.vy, f.vx), turn = p.lift * Math.min(1, v / 14) * Math.max(0, 1 - f.tired * .09) * dt * (a < .75 ? 1 : 0), c = Math.cos(turn), n = Math.sin(turn), x = f.vx * c - f.vy * n; f.vy = f.vx * n + f.vy * c; f.vx = x;
      }
      f.tired = Math.max(0, f.t - p.breath); const keep = Math.exp(-(f.open ? p.dragOpen : p.dragShut) * dt), limp = Math.exp(-f.tired * .04 * dt); f.vx *= keep * limp; f.vy *= f.vy > 0 ? keep * limp : keep;
      f.x += f.vx * dt; f.y += f.vy * dt; f.top = Math.max(f.top, f.y);
      // Swoop: a real dive, pulled up just above the ground, gives a burst of speed
      f.dive = Math.min(f.dive, f.vy);
      if (f.vy >= 0 && f.dive < 0) {
        if (f.open && f.y > 0 && f.y < 5.5 * f.w / 34 && f.dive < -Math.max(5, v * .28)) { const q = Math.pow(.9, f.swoops++); f.vx += (v * .17 + 1) * q; f.vy += (v * .06 + .6) * q; f.ev.push({ k: 'swoop', x: f.x, y: f.y }); }
        f.dive = 0;
      }
      if (f.y <= 0) { f.dive = 0; touch(f); }
    } else { f.vx -= Math.max(9, f.vx * 1.6) * dt; if (f.vx <= .3) { f.vx = 0; f.over = true; f.ev.push({ k: 'stop' }); } f.x += Math.max(0, f.vx) * dt; }
    v = Math.hypot(f.vx, f.vy); f.w += (view(v) - f.w) * Math.min(1, dt * 1.2);
    const u = f.w / 34, reach = 1.9 * u * p.net, r2 = reach * reach;
    // The first skyling of all is curious and comes closer.
    if (f.lure && !f.lure.gone && f.lure.x > f.x && f.lure.x - f.x < 13) f.lure.y += (Math.max(1, f.y + .6 * u) - f.lure.y) * Math.min(1, dt * 7);
    for (const i of f.items) {
      if (i.gone || i.k === 'shroom') continue; const dx = i.x - f.x; if (dx > reach * 1.4 || dx < -reach * 1.4) continue; const dy = i.y - f.y - .6 * u, d = dx * dx + dy * dy;
      if (d > (i.k === 'ring' ? r2 * 1.5 : r2)) continue; i.gone = f.t;
      if (i.k === 'coin') { const c = L.coinWorth(s, f.x); f.coins += c; f.ev.push({ k: 'coin', x: i.x, y: i.y, c }); }
      else if (i.k === 'ring') { const q = Math.pow(.86, f.rings); f.vx += (f.v0 * .16 + 2) * q; f.vy = Math.max(f.vy * .5, 0) + (f.v0 * .14 + 3) * q; f.slide = false; f.rings++; f.ev.push({ k: 'ring', x: i.x, y: i.y }); }
      else { f.caught.push({ id: i.pet, golden: i.golden }); f.ev.push({ k: 'pet', x: i.x, y: i.y, id: i.pet, golden: i.golden }); }
    }
    if (!f.over) fill(s, f);
  }

  function touch(f) {
    f.y = 0; const u = f.w / 34, hit = -f.vy; let sh = f.items.find(i => i.k === 'shroom' && !i.gone && Math.abs(i.x - f.x) < 2.6 * u * Math.sqrt(f.p.net));
    if (f.help && !sh) { sh = { n: ++f.id, k: 'shroom', x: f.x, y: 0 }; f.items = f.items.filter(i => i.k !== 'shroom' || Math.abs(i.x - f.x) > 6 * u); f.items.push(sh); } f.help = false;   // for a new player a mushroom springs up under the first landing
    if (sh) { sh.gone = f.t; const q = Math.pow(.88, f.shrooms++); f.vy = Math.max(hit * (.55 + f.p.bounce * .5), (f.v0 * .3 + 5) * q); f.vx += (f.v0 * .08 + 2) * q; f.bounces++; f.ev.push({ k: 'shroom', x: sh.x }); return; }
    if (hit * f.p.bounce > 2.4 && f.vx > 3) { f.vy = hit * f.p.bounce; f.vx *= .42 + f.p.bounce * .4; f.bounces++; f.ev.push({ k: 'bump', x: f.x, hit }); return; }
    f.vy = 0; f.slide = true; f.ev.push({ k: 'slide', x: f.x });
  }

  const result = f => ({ m: f.x, coins: f.coins, caught: f.caught, rings: f.rings, bounces: f.bounces });
  g.Flight = { STEP, G, view, start, step, result };
  if (typeof module !== 'undefined') module.exports = g.Flight;
})(globalThis);
