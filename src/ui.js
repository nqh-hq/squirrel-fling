// The screen: aiming, flying, the shop and the collection. The rules are in logic.js and flight.js.
{
  const { LANDS, RARITY, PETS, UPGRADES } = Data, L = Logic, F = Flight, D = Draw, $ = id => document.getElementById(id), cv = $('c'), c = cv.getContext('2d', { alpha: false }), KEY = 'squirrel-fling-1';
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let s, f = null, mode = 'home', open = false, aim = null, W = 1, H = 1, side = 0, dpr = 1, t = 0, bits = [], texts = [], shake = 0, cam = { x: -9, y: 0, k: 20, u: 1 }, coinRun = 0, coinAt = 0, tab = 'ups', bonus = 1, landSeen = 0, slow = 0, taught = { open: false, dive: false }, ended = 0, rnd = Math.random, picked = -1, lastSave = 0, charge = 0;
  const short = n => { n = Math.floor(n); if (n < 10000) return n.toLocaleString('en-US'); const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'], i = Math.min(u.length - 1, Math.floor(Math.log10(n) / 3)), v = n / Math.pow(1000, i); return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.floor(v)) + u[i]; };
  const rate = n => n < 10 ? n.toFixed(1) : short(n), far = m => m < 10000 ? Math.floor(m).toLocaleString('en-US') + ' m' : (m / 1000).toFixed(1) + ' km';
  const save = () => { lastSave = Date.now(); s.last = Date.now(); Portal.set(KEY, JSON.stringify(s)); };

  /* ---------- size ---------- */
  function fit() { const r = document.documentElement; W = r.clientWidth; H = r.clientHeight; dpr = Math.min(SHARP[sharp], devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const p = $('panel').getBoundingClientRect(); side = W > H ? p.width : 0; r.style.setProperty('--side', (mode === 'home' && W > H ? side : 0) + 'px'); }
  let sharp = 0; const SHARP = [2, 1.25, 1, .7]; addEventListener('resize', fit);
  const tall = () => H > W, viewW = w => tall() ? w * .74 : w;    // an upright screen sees less, but larger

  /* ---------- words on the screen ---------- */
  function big(a, b) { const e = document.createElement('div'); e.textContent = a; if (b) { const q = document.createElement('small'); q.textContent = b; e.append(q); } $('big').replaceChildren(e); setTimeout(() => e.remove(), reduce ? 1200 : 1500); }
  const float = (text, x, y, col) => { texts.push({ text, x, y, col, t: 0 }); if (texts.length > 14) texts.shift(); };
  function burst(x, y, n, cols, v = 6) { const u = cam.u; for (let i = 0; i < n && bits.length < 170; i++) { const a = Math.random() * 6.3, q = v * u * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, r: (.14 + Math.random() * .2) * u, col: cols[i % cols.length], t: .4 + Math.random() * .4, g: 9 * u }); } }

  /* ---------- the panel ---------- */
  const ICON = { sling: '<path d="M20 36V22L10 6M20 22 30 6" stroke="#8a5a2f" stroke-width="5"/><path d="M10 8q10 12 20 0" stroke="#3a1c10" stroke-width="2.5"/>', wings: '<path d="M20 20C10 2 2 8 4 24q8-4 16 8 8-12 16-8C38 8 30 2 20 20z" fill="#f2a65e" stroke="#6b3212" stroke-width="2.5"/>', fur: '<path d="M6 28C6 14 20 6 34 8 32 24 22 34 8 33" fill="#c46a2c" stroke="#6b3212" stroke-width="2.5"/><path d="M12 26q8-8 16-11" stroke="#ffd7a8" stroke-width="2.5"/>', bounce: '<path d="M10 34h20M12 29l16-4M12 23l16-4M12 17l16-4M20 9V4" stroke="#2f8fe8" stroke-width="4"/>', net: '<ellipse cx="25" cy="14" rx="11" ry="10" fill="#fff8" stroke="#6b3212" stroke-width="3"/><path d="M17 9l14 11M19 21 30 7M15 15l18-2" stroke="#6b3212" stroke-width="1.5"/><path d="M17 21 5 36" stroke="#8a5a2f" stroke-width="4"/>', luck: '<path d="M8 16h24q0 18-12 21Q8 34 8 16z" fill="#e2a23a" stroke="#6b3212" stroke-width="2.5"/><path d="M6 16q2-9 14-9t14 9z" fill="#8a5228" stroke="#6b3212" stroke-width="2.5"/><path d="M20 7V3" stroke="#6b3212" stroke-width="3"/>', home: '<path d="M8 20v15h24V20" fill="#ffd9a0" stroke="#6b3212" stroke-width="2.5"/><path d="M4 21 20 6l16 15z" fill="#e8374a" stroke="#6b3212" stroke-width="2.5"/><path d="M17 35v-9h6v9" fill="#6b3212"/>' };
  function ups() {
    $('ups').innerHTML = Object.entries(UPGRADES).map(([k, u]) => `<button type="button" class="up" data-k="${k}"><svg viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg><b>${u.name} <span></span></b><small>${u.text}</small><em></em></button>`).join(''); refresh();
  }
  function refresh() {
    $('coins').textContent = short(s.coins); const i = L.income(s); $('rate').textContent = i >= .05 ? `+${rate(i)}/s` : '';
    if (mode !== 'home') return;
    for (const e of $('ups').children) { const k = e.dataset.k, p = L.price(s, k), max = p === Infinity; e.classList.toggle('can', s.coins >= p); e.classList.toggle('max', max); const q = max ? 'MAX' : short(p), lv = s.up[k] ? 'Lv ' + s.up[k] : ''; if (e.lastChild.textContent !== q) e.lastChild.textContent = q; const sp = e.querySelector('span'); if (sp.textContent !== lv) sp.textContent = lv; }
    const x = L.goal(s); $('goal').hidden = !x; if (x) { $('goaltext').textContent = goalText(x); $('goalpay').innerHTML = `<i class="coin"></i>${short(L.goalPay(s))}`; $('goalbar').style.width = 100 * x.at / x.n + '%'; }
    $('npets').textContent = `${Object.keys(s.pets).length}/54`; $('ts').hidden = !L.skyGain(s) && !s.skies;
  }
  const goalText = (x, plain) => {
    const n = x.n, tail = !plain && n > 1 && ['pets', 'up', 'bounce', 'rings', 'sky'].includes(x.k) ? `: ${x.at}/${n}` : '';
    if (x.k === 'far') return `Fly ${far(n)}`; if (x.k === 'pets') return (n === 1 ? 'Catch a skyling' : `Catch ${n} kinds of skyling`) + tail; if (x.k === 'up') return (n === 1 ? 'Buy an upgrade' : `Buy ${n} upgrades`) + tail;
    if (x.k === 'bounce') return `Bounce ${n} times in a flight` + tail; if (x.k === 'rings') return (n === 1 ? 'Fly through a wind ring' : `${n} wind rings in a flight`) + tail; if (x.k === 'sky') return (n === 1 ? 'Fly to a new sky' : `Fly to ${n} new skies`) + tail;
    const r = RARITY[n].name.toLowerCase(); return `Catch ${/^[aeiou]/.test(r) ? 'an' : 'a'} ${r} skyling`;
  };
  const img = (id, gold, dark) => D.petImage(id, gold, dark).toDataURL();
  function petsPanel() {
    const n = Object.keys(s.pets).length, p = picked >= 0 ? PETS[picked] : null, have = p && s.pets[p.id];
    const info = !p ? (n ? 'Every skyling adds to all your coins, and together they earn a little at home. Catch more of a kind to raise its level.' : 'Fling the squirrel into the bubbles to catch skylings.') : have ? `<b>${p.name}</b> · ${RARITY[p.rarity].name}${s.gold[p.id] ? ' · golden, counts ×3' : ''}<br>Level ${L.level(have)}: +${Math.round(L.petPlus(s, p.id) * 100)}% coins. Next level at ${Math.pow(2, L.level(have))} caught, you have ${have}.` : `<b>???</b> · ${RARITY[p.rarity].name}<br>Lives in ${LANDS[p.land].name}, from ${far(LANDS[p.land].from)}.`;
    $('pets').innerHTML = `<div id="pinfo">${info}</div>` + LANDS.map((l, z) => `<h3><span>${s.best >= l.from ? l.name : '???'}</span><span>${far(l.from)}</span></h3><div class="row">${RARITY.map((r, k) => { const id = z * 6 + k, q = s.pets[id]; return `<button type="button" class="pt${q ? '' : ' none'}" data-id="${id}" style="border-color:${q ? r.color : ''}" aria-label="${q ? PETS[id].name : 'Not caught yet'}"><img alt="" src="${img(id, s.gold[id], !q)}">${q ? `<b>${L.level(q)}</b>` : ''}</button>`; }).join('')}</div>`).join('');
  }
  function skyPanel() {
    const n = L.skyGain(s), now = Math.round((L.feather(s) - 1) * 100), then = now + n * 5;
    $('sky').innerHTML = `<h3>Fly to a new sky</h3><p>Your skylings and their levels come along. Coins and upgrades stay behind.</p><p>You get <b>${n} feathers</b>. Each one gives +5% coins for ever.</p><p>${now}% → <b>${then}%</b> bonus</p>${n ? `<button type="button" class="go alt" id="dosky">Go, take ${n} feathers</button>` : `<button type="button" class="go" disabled>Fly ${far(L.SKY_FROM)} first</button>`}<p><small>The further you fly in this sky, the more feathers.</small></p>`;
    const b = $('dosky'); if (b) b.onclick = () => card(`<h2>Leave this sky?</h2><p>You keep all skylings and get ${n} feathers.<br>Coins and upgrades start again.</p>`, [['Yes, fly!', () => { L.newSky(s); Sound.play('sky'); Portal.happy(); landSeen = 0; big('A new sky!', `+${then}% coins for ever`); claim(); show('ups'); refresh(); save(); }, 'alt'], ['Not yet', null, 'quiet']]);
  }
  function show(x) { tab = x; for (const [b, k] of [['tu', 'ups'], ['tp', 'pets'], ['ts', 'sky']]) { $(b).setAttribute('aria-selected', k === x); $(k).hidden = k !== x; } if (x === 'pets') petsPanel(); if (x === 'sky') skyPanel(); }
  function card(html, btns, draw) { const e = $('card'); e.innerHTML = html + '<div class="btns"></div>'; for (const [text, fn, cls] of btns) { const b = document.createElement('button'); b.type = 'button'; b.className = 'go ' + (cls || ''); b.textContent = text; b.onclick = () => { $('veil').hidden = true; Sound.wake(); fn && fn(); }; e.lastChild.append(b); } $('veil').hidden = false; draw && draw(e.querySelector('canvas')); e.focus({ preventScroll: true }); }
  function claim(quiet) { let n = 0, c = 0, name = ''; while (true) { const x = L.goal(s), q = L.claim(s); if (!q) break; n++; c += q; name = goalText(x, true); } if (n) { Sound.play('goal'); const e = $('goal'); e.classList.remove('won'); e.offsetWidth; e.classList.add('won'); if (!quiet) setTimeout(() => big(n > 1 ? `${n} goals done!` : 'Goal done!', `${n > 1 ? '' : name + '  '}+${short(c)} coins`), 250); } return n ? `${n > 1 ? `${n} goals done!` : `Goal: ${name}`}  +${short(c)}` : ''; }

  /* ---------- flying ---------- */
  function setMode(m) { mode = m; document.body.classList.toggle('away', m !== 'home'); $('dist').hidden = m !== 'fly'; $('panel').inert = m !== 'home'; stopBuy(); document.documentElement.style.setProperty('--side', (m === 'home' && W > H ? side : 0) + 'px'); }
  function release(pull, angle) {
    if (mode !== 'home' || pull < .12) { aim = null; return; } aim = null; charge = 0; holds.clear(); $('res').replaceChildren(); $('big').replaceChildren(); $('hint').textContent = ''; bonus = s.gifts > 0 ? 3 : 1; if (s.gifts > 0) s.gifts--;
    f = F.start(s, Math.min(1, pull), angle, rnd); acc = 0; open = false; coinRun = 0; landSeen = 0; setMode('fly'); Sound.play('fling'); Portal.start(); shake = .25; burst(0, 2, 14, ['#fff', '#ffe27a', '#c9f0ff'], 9);
  }
  function finish() {
    Sound.wind(0); mode = 'done'; $('dist').hidden = true; $('big').replaceChildren(); ended = t; Portal.stop(); const r = L.land(s, F.result(f), bonus);
    const record = r.record && s.flights > 1, next = LANDS.find(l => l.from > s.best), lines = [['b', '', far(r.m)]]; if (record) { Sound.play('land'); lines.push(['span', 'best', 'New best!']); }
    lines.push(['span', 'pay', `+${short(r.coins)} coins${bonus > 1 ? ' (gift ×3)' : ''}`]); const won = claim(true); if (won) lines.push(['span', 'won', won]); if (r.m < s.best) lines.push(['span', '', `${far(s.best - r.m)} short of your best`]); else if (next) lines.push(['span', '', `${far(next.from - s.best)} more to ${next.name}`]);
    $('res').replaceChildren(...lines.map(([tag, cls, text], i) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; e.style.animationDelay = i * .12 + 's'; return e; }));
    const best = [...r.got].sort((a, b) => (b.isNew - a.isNew) || (b.golden || 0) - (a.golden || 0) || PETS[b.id].rarity - PETS[a.id].rarity).slice(0, tall() ? 4 : 6), box = document.createElement('div'); box.id = 'caught';
    best.forEach((x, i) => { const p = PETS[x.id], e = document.createElement('div'); e.style.setProperty('--rc', RARITY[p.rarity].color); e.style.animationDelay = .15 + i * .12 + 's'; e.innerHTML = `<img alt="" src="${img(x.id, x.golden)}">${p.name}<br><i>${x.golden ? 'Golden!' : x.isNew ? 'New!' : x.levelUp ? 'Level up!' : '+1'}</i>`; box.append(e); }); $('res').append(box); save();
  }
  function home() { if (mode !== 'done') return; setMode('home'); f = null; open = false; bits = []; texts = []; $('res').replaceChildren(); show(tab === 'sky' && !L.skyGain(s) ? 'ups' : tab); refresh(); if (s.flights === 1) $('hint').textContent = 'Buy upgrades, then fling again'; if (s.flights === L.EGG) big('You found an egg!', 'It hatches tomorrow'); }
  let acc = 0;
  function fly(dt) {
    if (slow > 0 && !open) { slow -= dt; dt *= .22; } else if (open) slow = 0;
    acc += Math.min(.1, dt); while (acc >= F.STEP && !f.over) { F.step(s, f, open); acc -= F.STEP; }
    for (const e of f.ev) {
      if (e.k === 'coin') { coinRun = t - coinAt < .7 ? coinRun + 1 : 0; coinAt = t; Sound.play('coin', coinRun); if (coinRun < 2 || coinRun % 3 === 0) float('+' + short(e.c), e.x, e.y, '#ffe27a'); burst(e.x, e.y, 3, ['#ffcf33', '#fff2a8'], 4); }
      else if (e.k === 'pet') { const p = PETS[e.id], fresh = !s.pets[e.id] && f.caught.filter(x => x.id === e.id).length < 2; Sound.play('pet', p.rarity); float((e.golden ? 'Golden ' : '') + p.name + (fresh ? '  NEW' : ''), e.x, e.y, e.golden ? '#ffe27a' : '#ffffff'); burst(e.x, e.y, 14, [RARITY[p.rarity].color, '#fff'], 8); if (p.rarity > 2 || e.golden) { big(RARITY[p.rarity].name + '!', p.name); shake = .3; if (p.rarity > 3) Portal.happy(); } }
      else if (e.k === 'ring') { Sound.play('ring'); burst(e.x, e.y, 12, ['#7fe9ff', '#fff'], 9); shake = .15; float('Whoosh!', e.x, e.y, '#bff4ff'); } else if (e.k === 'shroom') { Sound.play('shroom'); burst(e.x, .5, 10, ['#e63a4c', '#fff'], 8); } else if (e.k === 'bump') { Sound.play('bump'); burst(e.x, .2, 7, [LANDS[L.landAt(e.x)].ground, '#fff'], 5); shake = Math.min(.3, e.hit * .012); }
      else if (e.k === 'swoop') { Sound.play('swoop'); float('Swoop!', e.x, e.y + 1.5 * cam.u, '#c9ff9a'); burst(e.x, e.y, 12, ['#c9ff9a', '#fff'], 8); taught.dive = true; } else if (e.k === 'slide') Sound.play('slide');
    }
    f.ev.length = 0; const z = L.landAt(f.x); if (z > landSeen) { landSeen = z; big(LANDS[z].name, s.best < LANDS[z].from ? 'New land! Rarer skylings live here' : ''); Sound.play('land'); Sound.mood(z); }
    const v = Math.hypot(f.vx, f.vy); Sound.wind(f.slide ? 0 : Math.min(.22, v / 380 + .02)); $('metres').textContent = far(f.x); $('land').textContent = LANDS[z].name;
    // The first flights teach the two moves, one at a time
    if (s.flights < 3 && !taught.open && f.vy < -2.5 && f.y < 9 && f.y > 2) { taught.open = true; slow = 2.6; $('hint').textContent = 'Hold to glide'; } else if (s.flights > 0 && s.flights < 6 && !taught.dive && open && f.vy > 0 && f.y > 5) $('hint').textContent = 'Let go to dive, hold again near the ground';
    if (slow <= 0 && open && $('hint').textContent === 'Hold to glide') $('hint').textContent = ''; if (f.over) { $('hint').textContent = ''; finish(); }
  }

  /* ---------- input ---------- */
  const slingAt = () => [(0 - cam.x) * cam.k, H - (2.2 - cam.y) * cam.k];
  // Pulling the wrong way still flings in the first flights, so that nobody is stuck. Later it takes the shot back, as going back to the start does.
  function aimFrom(x, y) { const dx = drag.x - x, dy = y - drag.y, reach = Math.min(W, H) * .24, d = Math.hypot(dx, dy); let a = Math.atan2(dy, dx); const wrong = a < -1 || a > 2.2; if (wrong) a = .7; a = Math.max(.12, Math.min(1.25, a)); return { pull: wrong && s.flights > 1 ? 0 : Math.min(1, d / reach), a }; }
  cv.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); Sound.wake(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (mode === 'fly') press(e.pointerId, true); else if (mode === 'done') { if (t - ended > .5) home(); } else if (!drag || e.isPrimary) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; aim = { pull: 0, a: .7 }; } });
  let drag = null, tick0 = 0; const holds = new Set(), press = (id, on) => { if (on) holds.add(id); else holds.delete(id); open = mode === 'fly' && holds.size > 0; };   // the wings stay open while any finger or key is down
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; aim = aimFrom(e.clientX, e.clientY); if (Math.abs(aim.pull - tick0) > .09) { tick0 = aim.pull; Sound.play('stretch', aim.pull); } });
  const up = e => { press(e.pointerId, false); if (drag && drag.id === e.pointerId) { drag = null; const a = aim; aim = null; if (a && e.type === 'pointerup') release(a.pull, a.a); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
  const GO = [' ', 'ArrowUp', 'w', 'W']; addEventListener('keydown', e => { if (!$('veil').hidden) return; if (e.key === 'Escape') { drag = aim = null; charge = 0; } if (!GO.includes(e.key)) return; if (document.activeElement && document.activeElement.closest && document.activeElement.closest('button') && mode === 'home') return; e.preventDefault(); Sound.wake(); if (e.repeat) return; if (mode === 'fly') press(e.code, true); else if (mode === 'done') { if (t - ended > .5) home(); } else charge = .001; });
  addEventListener('keyup', e => { if (!GO.includes(e.key)) return; if (mode === 'fly') press(e.code, false); else if (charge) { const p = aim ? aim.pull : 0; charge = 0; release(Math.max(.2, p), .7); } });
  addEventListener('blur', () => { holds.clear(); open = false; charge = 0; drag = aim = null; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); Sound.pause(true); } else { Sound.pause(false); back(); } });
  let rep = 0, repOn = '', held = false; const stopBuy = () => { clearInterval(rep); rep = 0; };
  function purchase(k) { if (mode !== 'home') return stopBuy(); const e = $('ups').querySelector(`[data-k=${k}]`); if (!L.buy(s, k)) { Sound.play('no'); stopBuy(); return; } Sound.play('buy'); e.classList.remove('hit'); e.offsetWidth; e.classList.add('hit'); claim(); refresh(); if (Date.now() - lastSave > 1000) save(); if ($('hint').textContent) $('hint').textContent = ''; }
  $('ups').addEventListener('pointerdown', e => { const b = e.target.closest('.up'); if (!b || e.button > 0) return; Sound.wake(); stopBuy(); held = false; const k = repOn = b.dataset.k; rep = setTimeout(() => { held = true; rep = setInterval(() => purchase(k), 110); }, 420); });
  addEventListener('pointermove', e => { if (rep && !(document.elementFromPoint(e.clientX, e.clientY) || cv).closest(`[data-k=${repOn}]`)) stopBuy(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) addEventListener(ev, stopBuy); $('ups').addEventListener('scroll', stopBuy);
  $('ups').addEventListener('click', e => { const b = e.target.closest('.up'); if (b && !(held && e.detail)) purchase(b.dataset.k); held = false; });   // detail 0: a key, not the end of a long press
  $('pets').addEventListener('click', e => { const b = e.target.closest('.pt'); if (b) { picked = +b.dataset.id; const y = $('pets').scrollTop; petsPanel(); $('pets').scrollTop = y; } });
  $('tu').onclick = () => show('ups'); $('tp').onclick = () => show('pets'); $('ts').onclick = () => show('sky');
  const speaker = () => { $('snd').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>${Sound.on ? '<path d="M16.5 9q2 3 0 6M19 6.500q4 5.500 0 11"/>' : '<path d="m17 9 5 6m0-6-5 6"/>'}</svg>`; }; $('snd').onclick = () => { Sound.wake(); Sound.set(!Sound.on); s.sound = Sound.on ? 1 : 0; speaker(); save(); };

  /* ---------- drawing ---------- */
  function camera(dt) {
    let w, x, y; if (f) { w = viewW(f.w); } else w = viewW(tall() ? 30 : 34);
    const room = W - (mode === 'home' ? side : 0), foot = mode === 'home' && tall() ? H * .5 : 0, k = (mode === 'home' ? Math.max(room / w, H * .02) : W / w), u = (f ? f.w : 34) / 34 * (tall() ? .86 : 1);
    if (f) { x = f.x - W / k * (tall() ? .2 : .24); const low = -H * (tall() ? .11 : .15) / k; y = Math.max(low, f.y - H * .56 / k); } else { x = -room / k * (tall() ? .42 : .36); y = -(foot + (H - foot) * .17) / k; }
    const q = mode === 'home' ? Math.min(1, dt * 7) : 1; cam.k += (k - cam.k) * (f ? Math.min(1, dt * 9) : q); cam.u = u; cam.x += (x - cam.x) * (f ? 1 : q); cam.y += (y - cam.y) * (f ? Math.min(1, dt * 10) : q); if (f) cam.x = f.x - W / cam.k * (tall() ? .2 : .24); cam.W = W; cam.H = H;
  }
  const X = x => (x - cam.x) * cam.k, Y = y => H - (y - cam.y) * cam.k;
  function paint(dt) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); if (shake > 0 && !reduce) { shake = Math.max(0, shake - dt); c.translate((Math.random() - .5) * shake * 26, (Math.random() - .5) * shake * 26); }
    const m = f ? Math.max(0, f.x) : 0, gy = D.world(c, cam, m, t), px = cam.u * cam.k, seen = x => x > -px * 4 && x < W + px * 4;
    if (cam.x < 40) { D.house(c, X(-9.5), gy, 1.75 * cam.k); homePets(gy); if (s.flights >= L.EGG) { const ex = X(tall() ? 8.3 : 9.5); D.sign(c, ex, gy - 2.3 * cam.k, Math.max(18, 1.15 * cam.k), s.gifts ? 'Gift: ×3 coins!' : 'Hatches tomorrow', s.gifts ? '#3fae49' : undefined); D.egg(c, ex, gy + 2, 1.15 * cam.k, t); } }
    // signs, the best mark and the gates of the lands
    const wide = W / cam.k, stepM = [25, 50, 100, 250, 500, 1000, 2500, 5000].find(n => n > wide * .42) || 5000; for (let i = Math.max(1, Math.floor(cam.x / stepM)); i * stepM < cam.x + wide + 20; i++) D.sign(c, X(i * stepM), gy, Math.max(18, 1.5 * px), far(i * stepM)); if (s.best > 30 && seen(X(s.best))) D.sign(c, X(s.best), gy, Math.max(23, 2.1 * px), 'BEST', '#e8374a');
    const nl = LANDS.find(l => l.from > 0 && l.from > cam.x - 6 * cam.u && l.from < cam.x + wide + 10); if (nl && seen(X(nl.from))) D.sign(c, X(nl.from), gy, 3 * px, nl.name, '#7a5be0');
    if (f) for (const i of f.items) { const x = X(i.x); if (!seen(x)) continue; if (i.k === 'shroom') { D.shroom(c, x, gy + 2, 1.7 * px, i.gone ? Math.max(0, 1 - (f.t - i.gone) * 4) : 0); continue; } if (i.gone) continue; const y = Y(i.y); if (y < -px * 5 || y > H + px * 4) continue; if (i.k === 'coin') D.coin(c, x, y, .78 * px, t + i.n * .2); else if (i.k === 'ring') D.ring(c, x, y, 2.3 * px, t); else D.bubble(c, i, x, y, 1.45 * px, t); }
    // the squirrel
    let sx = 0, sy = 2.2, a = 0, st = { t, wingLevel: s.up.wings, blink: t % 3.7 < .13 }, r = 1.02 * px;
    if (f) { sx = f.x; sy = Math.max(f.y, 0) + .75 * cam.u; const v = Math.hypot(f.vx, f.vy); a = f.slide ? 0 : -Math.atan2(f.vy, Math.max(1, f.vx)) * .85; openness += ((f.open ? 1 : 0) - openness) * Math.min(1, dt * 14); st.open = openness; st.tired = Math.min(1, f.tired / 4); if (f.tired > 0 && f.tired < .05) float('Getting sleepy...', f.x, f.y + 3 * cam.u, '#dfe6ff'); if (v > 26 && !f.slide && !reduce) {   // lines of wind, straight behind
        const ux = Math.cos(a), uy = Math.sin(a), n = Math.floor(t * 18); c.strokeStyle = '#ffffff70'; c.lineCap = 'round'; c.lineWidth = Math.max(1.5, .09 * px); c.beginPath();
        for (let i = 0; i < 5; i++) { const o = (i - 2) * 1.15 * px + (D.hash(n + i * 31) - .5) * px * .7, b = (2.6 + D.hash(n * 3 + i) * 2.4) * px, l = (1.5 + D.hash(n * 5 + i) * 3) * px; c.moveTo(X(sx) - ux * b - uy * o, Y(sy) - uy * b + ux * o); c.lineTo(X(sx) - ux * (b + l) - uy * o, Y(sy) - uy * (b + l) + ux * o); } c.stroke();
      } }
    else {
      if (charge) { charge += dt; aim = { pull: .5 - .5 * Math.cos(charge * 2.6), a: .7 }; }
      const p = aim ? aim.pull : 0, q = aim ? aim.a : .7, reach = 5.2; sx = -Math.cos(q) * p * reach; sy = 2.2 + 1.5 - Math.sin(q) * p * Math.min(reach, 3.2); st.pull = p; a = -q * Math.min(1, p * 3) * .8; const hand = [X(sx) - px * .3, Y(sy) + px * .2];
      if (aim && aim.pull > .12) { const pw = L.power(s), v = pw.speed * (.55 + .45 * p); c.fillStyle = '#ffffffd0'; for (let i = 1; i < 12; i++) { const tt = i * .09 * Math.min(1.6, v / 20), x = v * Math.cos(q) * tt, y = 3 + v * Math.sin(q) * tt - .5 * F.G * tt * tt; if (y < .3) break; D.oval(c, X(x), Y(y), px * (.26 - i * .014), px * (.26 - i * .014)); c.fill(); } }
      D.sling(c, X(0), gy, 1.55 * px, false, hand, s.up.sling); c.save(); c.translate(X(sx), Y(sy)); c.rotate(a); D.squirrel(c, r, st); c.restore(); D.sling(c, X(0), gy, 1.55 * px, true, hand, s.up.sling); if (!aim && s.flights < 2 && mode === 'home') teach();
    }
    if (f) { c.save(); c.translate(X(sx), Y(sy)); c.rotate(a); D.squirrel(c, r, st); c.restore(); if (f.tired > 1.5 && !f.slide) { c.fillStyle = '#fff'; c.font = `${px * .8}px Lilita One, sans-serif`; for (let i = 0; i < 3; i++) { const q = (t * .8 + i * .33) % 1; c.globalAlpha = 1 - q; c.fillText('z', X(sx) + px * (1.4 + q * 1.5 + i * .2), Y(sy) - px * (1.2 + q * 2)); } c.globalAlpha = 1; } }
    for (const b of bits) { b.t -= dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > 0) { c.globalAlpha = Math.min(1, b.t * 3); c.fillStyle = b.col; const z = b.r * cam.k; c.fillRect(X(b.x) - z / 2, Y(b.y) - z / 2, z, z); } } c.globalAlpha = 1; bits = bits.filter(b => b.t > 0);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const q of texts) { q.t += dt; const z = Math.max(15, Math.min(30, .95 * px)); c.font = `${z}px Lilita One, sans-serif`; c.globalAlpha = Math.max(0, 1 - q.t * 1.05); const x = Math.max(70, Math.min(W - 70, X(q.x))), y = Y(q.y) - z * 1.4 - q.t * 46; c.strokeStyle = '#2a1330cc'; c.lineWidth = z * .22; c.strokeText(q.text, x, y); c.fillStyle = q.col; c.fillText(q.text, x, y); } c.globalAlpha = 1; texts = texts.filter(q => q.t < 1);
  }
  let openness = 0;
  function homePets(gy) { const ids = Object.keys(s.pets).map(Number).sort((a, b) => L.petPlus(s, b) - L.petPlus(s, a)).slice(0, 9); ids.forEach((id, i) => { const w = -13.5 + i * 1.45 + Math.sin(t * .5 + i * 2) * .7, hop = Math.abs(Math.sin(t * (2 + D.hash(i) * 1.5) + i)) * .8; if (w > -2.6) return; D.pet(c, id, X(w), gy - (.75 + hop + (i % 3) * .1) * cam.k, .72 * cam.k, s.gold[id]); }); }
  function teach() { const q = (t % 2.2) / 2.2, p = q < .6 ? Math.min(1, q / .5) : 1, off = q > .72, [x0, y0] = slingAt(), d = Math.min(W, H) * .2, x = x0 - Math.cos(.7) * p * d, y = y0 + Math.sin(.7) * p * d; c.save(); c.translate(x, y); c.globalAlpha = off ? Math.max(0, 1 - (q - .72) * 8) : 1; c.scale(1.15, 1.15); c.fillStyle = '#fff'; c.strokeStyle = '#4a2510'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.roundRect(-5, -4, 11, 28, 5.5); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-9, 16, 28, 21, 9); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-4, -3, 9, 24, 4.5); c.fill(); c.restore(); c.globalAlpha = 1; }

  /* ---------- time ---------- */
  // A slow machine gets fewer pixels. When that does not help, for example on a 30 Hz screen, the sharp picture comes back for good.
  let sum = 0, count = 0, trial = null, settled = false;
  function adapt(dt) {
    if (settled) return; sum += dt; if (++count < 45) return; const avg = sum / count; sum = count = 0;
    if (trial && avg > trial.avg * .88) { sharp = trial.from; settled = true; fit(); return; } trial = null;
    let n = sharp + 1; while (n < 4 && SHARP[n] >= (devicePixelRatio || 1)) n++; if (avg > .021 && n < 4) { trial = { avg, from: sharp }; sharp = n; fit(); }
  }
  let then = 0, shopAt = 0;
  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.min(.1, (now - then) / 1000); then = now; if (!(dt > 0)) return; t += dt;
    if (mode === 'fly' && dt < .1) adapt(dt);
    if ($('veil').hidden) { L.tick(s, dt); if (mode === 'fly') fly(dt); else if (mode === 'done' && t - ended > 2.3 + Math.min(6, f.caught.length) * .1) home(); }
    camera(dt); paint(dt); if (t - shopAt > .2) { shopAt = t; refresh(); if (Date.now() - lastSave > 5000 && mode === 'home') save(); }
  }
  const today = () => { const d = new Date(); const two = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
  function back() {
    const c = L.away(s, Date.now()), day = L.gift(s, today()), egg = day && s.flights >= L.EGG ? L.hatch(s, Math.random) : null, more = day ? 'Your next flight pays ×3.' : ''; save(); if (mode !== 'home') { if (c >= 5) big(`+${short(c)} coins`, 'earned while you were away'); if (!egg) return; }
    if (c < 5 && !egg) { if (day) big('A gift for a new day!', more); return; } if (!egg && !$('veil').hidden) return;   // an unread card stays
    const p = egg && PETS[egg.id], earned = c >= 5 ? `Your skylings earned <b class="sum">${short(c)}</b> coins while you were away.` : '';
    const text = egg ? `<b class="sum">Golden ${p.name}!</b><br>${RARITY[p.rarity].name}, +${Math.round(L.petPlus(s, p.id) * 100)}% coins for ever.</p><p>${earned ? earned + '<br>' : ''}${more} A new egg is warm already and hatches tomorrow.` : earned + (more && '<br>' + more);
    card(`<h2>${egg ? 'Your egg hatched!' : 'Welcome back!'}</h2><canvas width="240" height="240"></canvas><p>${text}</p>`, [['Lovely!', () => { if (mode === 'done') ended = t - .5; else if (mode === 'home') claim(); refresh(); if (tab === 'pets') petsPanel(); }]], q => {
      const k = q.getContext('2d'); if (egg) { D.pet(k, egg.id, 120, 124, 60, true); return; } const ids = Object.keys(s.pets).map(Number).sort((a, b) => L.petPlus(s, b) - L.petPlus(s, a));
      if (ids[1] !== undefined) D.pet(k, ids[1], 62, 140, 38, s.gold[ids[1]]); if (ids[2] !== undefined) D.pet(k, ids[2], 178, 140, 38, s.gold[ids[2]]); D.pet(k, ids[0], 120, 120, 58, s.gold[ids[0]]);
    }); if (egg) Sound.play('goal');
  }
  Portal.ready.then(() => {
    s = L.load(Portal.get(KEY), Date.now()) || L.create(Date.now()); Sound.set(!!s.sound); speaker(); ups(); show('ups'); setMode('home'); fit(); camera(1); if (!s.flights) $('hint').textContent = 'Drag back and let go'; back(); globalThis.game = { get s() { return s; }, get f() { return f; }, get mode() { return mode; }, home, seed: fn => { rnd = fn; }, refresh, L, F }; requestAnimationFrame(q => { then = q; requestAnimationFrame(frame); });
  });
}
