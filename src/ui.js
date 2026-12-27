// The screen: aiming, flying, the shop and the collection. The rules are in logic.js and flight.js.
{
  const { LANDS, RARITY, PETS, UPGRADES } = Data, L = Logic, F = Flight, D = Draw, $ = id => document.getElementById(id), cv = $('c'), c = cv.getContext('2d', { alpha: false }), KEY = 'squirrel-fling-1';
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let s, f = null, mode = 'home', open = false, aim = null, W = 1, H = 1, side = 0, dpr = 1, t = 0, bits = [], texts = [], shake = 0, cam = { x: -9, y: 0, k: 20, u: 1 }, coinRun = 0, coinAt = 0, tab = 'ups', bonus = 1, landSeen = 0, live = false /* the save is there */, practice = true, step = 0, heldFor = 0, shut = false, taught = 0, chase = null, ended = 0, news = 0, rnd = Math.random, picked = -1, lastSave = 0, charge = 0;
  const en = n => { n = Math.floor(n); if (n < 10000) return n.toLocaleString('en-US'); const u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'], i = Math.min(u.length - 1, Math.floor(Math.log10(n) / 3)), v = n / Math.pow(1000, i); return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.floor(v)) + u[i]; }, short = n => Words.number(en(n));
  const rate = n => n < 10 ? Words.number(n.toFixed(1)) : short(n), far = m => Words.number(m < 10000 ? Math.floor(m).toLocaleString('en-US') + ' m' : (m / 1000).toFixed(1) + ' km');
  // The save, mended if it is damaged; the damaged text stays under a second name. { s, hurt }. null: none. undefined: it could not be read
  let kept = ''; const read = () => { const x = Portal.get(KEY); if (!x) return x === undefined ? x : null; const r = L.mend(x, Date.now()); if (r.hurt && x !== kept) Portal.set(KEY + '-old', kept = x); return r; };
  // Another tab may have played on. Time played decides, as a new sky lowers coins and upgrades; with the same time, the later one, but never a damaged one: when it was saved may be a guess
  const further = () => { const r = read(), o = r && r.s; return r === undefined ? undefined : o && (o.secs > s.secs || (!r.hurt && o.secs === s.secs && o.last > s.last)) ? o : null; };
  const save = () => { lastSave = Date.now(); if (further() !== null) return; s.last = Date.now(); Portal.set(KEY, JSON.stringify(s)); };   // never over a save that is further along or cannot be read
  function catchUp() { const o = further(); if (!o) return false; const fresh = !s.flights; s = o; Sound.set(!!s.sound); speaker(); if (mode === 'home') { if (practice && fresh && s.flights) { practice = false; setMode('home'); } show(tab === 'sky' && !L.skyGain(s) && !s.skies ? 'ups' : tab); coach(); } refresh(); return true; }

  /* ---------- size ---------- */
  function fit() { const r = document.documentElement; W = r.clientWidth || 1; H = r.clientHeight || 1; dpr = Math.min(SHARP[sharp], devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const p = $('panel').getBoundingClientRect(); side = W > H ? p.width : 0; r.style.setProperty('--side', (shop() ? side : 0) + 'px'); }
  const shop = () => mode === 'home' && !practice;   // a new player sees only the squirrel and the sling, not a list of things too dear to buy
  let sharp = 0; const SHARP = [2, 1.25, 1, .7]; addEventListener('resize', fit);
  const tall = () => H > W, viewW = w => tall() ? w * .74 : w;    // an upright screen sees less, but larger

  /* ---------- words on the screen ---------- */
  function big(a, b) { const e = document.createElement('div'); e.textContent = a; if (b) { const q = document.createElement('small'); q.textContent = b; e.append(q); } $('big').replaceChildren(e); setTimeout(() => e.remove(), reduce ? 1200 : 1500); }
  const hint = (a, b, n) => { const e = $('hint'), key = a ? [Words.lang, a, b, n].join('|') : ''; if (e.dataset.key === key) return; e.dataset.key = key; e.replaceChildren(); if (!a) return; const q = document.createElement('span'), add = (tag, x) => { const o = document.createElement(tag); o.textContent = x; q.append(o); }; if (n) add('i', T('Practice {0} of 4', n)); q.append(T(a)); if (b) add('small', T(b)); e.append(q); };
  const talking = () => t < news || !!$('big').firstChild;   // at home a message and the next step take turns, never one over the other
  // At home the first flights show one thing to do at a time: practise, buy, fling again
  const mustBuy = () => s.flights > 0 && s.flights < 6 && !s.bought && Object.keys(UPGRADES).some(k => s.coins >= L.price(s, k));
  function coach() {
    const buy = mustBuy(); $('ups').classList.toggle('teach', buy);
    if (practice) { if (aim && aim.pull >= ENOUGH) hint('Now let go!', 'The dots show where you will fly', 2); else hint(aim ? 'Pull further back...' : 'Pull the squirrel back', coarse ? 'Put a finger on it and drag' : 'Drag with the mouse, or hold Space', 1); }
    else if (talking()) hint(''); else if (buy) hint('Now buy an upgrade!', 'Press a green button'); else if (s.flights < 3) hint('Fling again!', 'Upgrades take you further'); else hint('');
  }
  const float = (text, x, y, col) => { texts.push({ text, x, y, col, t: 0 }); if (texts.length > 14) texts.shift(); };
  function burst(x, y, n, cols, v = 6) { const u = cam.u; for (let i = 0; i < n && bits.length < 170; i++) { const a = Math.random() * 6.3, q = v * u * (.3 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, r: (.14 + Math.random() * .2) * u, col: cols[i % cols.length], t: .4 + Math.random() * .4, g: 9 * u }); } }

  /* ---------- the panel ---------- */
  const ICON = { sling: '<path d="M20 36V22L10 6M20 22 30 6" stroke="#8a5a2f" stroke-width="5"/><path d="M10 8q10 12 20 0" stroke="#3a1c10" stroke-width="2.5"/>', wings: '<path d="M20 20C10 2 2 8 4 24q8-4 16 8 8-12 16-8C38 8 30 2 20 20z" fill="#f2a65e" stroke="#6b3212" stroke-width="2.5"/>', fur: '<path d="M6 28C6 14 20 6 34 8 32 24 22 34 8 33" fill="#c46a2c" stroke="#6b3212" stroke-width="2.5"/><path d="M12 26q8-8 16-11" stroke="#ffd7a8" stroke-width="2.5"/>', bounce: '<path d="M10 34h20M12 29l16-4M12 23l16-4M12 17l16-4M20 9V4" stroke="#2f8fe8" stroke-width="4"/>', net: '<ellipse cx="25" cy="14" rx="11" ry="10" fill="#fff8" stroke="#6b3212" stroke-width="3"/><path d="M17 9l14 11M19 21 30 7M15 15l18-2" stroke="#6b3212" stroke-width="1.5"/><path d="M17 21 5 36" stroke="#8a5a2f" stroke-width="4"/>', luck: '<path d="M8 16h24q0 18-12 21Q8 34 8 16z" fill="#e2a23a" stroke="#6b3212" stroke-width="2.5"/><path d="M6 16q2-9 14-9t14 9z" fill="#8a5228" stroke="#6b3212" stroke-width="2.5"/><path d="M20 7V3" stroke="#6b3212" stroke-width="3"/>', home: '<path d="M8 20v15h24V20" fill="#ffd9a0" stroke="#6b3212" stroke-width="2.5"/><path d="M4 21 20 6l16 15z" fill="#e8374a" stroke="#6b3212" stroke-width="2.5"/><path d="M17 35v-9h6v9" fill="#6b3212"/>' };
  function ups() {
    $('ups').innerHTML = Object.entries(UPGRADES).map(([k, u]) => `<button type="button" class="up" data-k="${k}"><svg viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg><b>${T(u.name)} <span></span></b><small>${T(u.text)}</small><em></em></button>`).join(''); refresh();
  }
  let goalsNow = '';
  function refresh() {
    $('coins').textContent = short(s.coins); const i = L.income(s); $('rate').textContent = i >= .05 ? `+${rate(i)}/s` : '';
    if (mode !== 'home') return;
    for (const e of $('ups').children) { const k = e.dataset.k, p = L.price(s, k), max = p === Infinity; e.classList.toggle('can', s.coins >= p); e.classList.toggle('max', max); const q = max ? T('MAX') : short(p), lv = s.up[k] ? T('Lv {0}', s.up[k]) : ''; if (e.lastChild.textContent !== q) e.lastChild.textContent = q; const sp = e.querySelector('span'); if (sp.textContent !== lv) sp.textContent = lv; }
    const all = L.goals(s), html = all.map(x => `<div><u style="width:${Math.max(0, 100 * x.at / x.n).toFixed(0)}%"></u><span>${goalText(x)}</span><b><i class="coin"></i>${short(L.goalPay(s, x.i))}</b></div>`).join(''); $('goal').hidden = !all.length; if (html !== goalsNow) { goalsNow = html; $('goaltext').innerHTML = html; }
    $('npets').textContent = `${Object.keys(s.pets).length}/54`; $('ts').hidden = !L.skyGain(s) && !s.skies;
  }
  const goalText = (x, plain) => {
    const n = x.n, tail = !plain && n > 1 && ['pets', 'up', 'bounce', 'rings', 'sky'].includes(x.k) ? `: ${x.at}/${n}` : '';
    if (x.k === 'far') return T('Fly {0}', far(n)); if (x.k === 'pets') return (n === 1 ? T('Catch a skyling') : T('Catch {0} kinds of skyling', n)) + tail; if (x.k === 'up') return (n === 1 ? T('Buy an upgrade') : T('Buy {0} upgrades', n)) + tail;
    if (x.k === 'bounce') return T('Bounce {0} times in a flight', n) + tail; if (x.k === 'rings') return (n === 1 ? T('Fly through a wind ring') : T('{0} wind rings in a flight', n)) + tail; if (x.k === 'sky') return (n === 1 ? T('Fly to a new sky') : T('Fly to {0} new skies', n)) + tail;
    const q = RARITY[n].name, kind = T(q).toLowerCase(); return /^[AEIOU]/.test(q) ? T('Catch an {0} skyling', kind) : T('Catch a {0} skyling', kind);
  };
  const pics = new Map(), img = (id, gold, dark) => { const k = id + (gold ? 'g' : '') + (dark ? 'd' : ''); if (!pics.has(k)) pics.set(k, D.petImage(id, gold, dark).toDataURL()); return pics.get(k); };   // making the text of a picture is slow: once each
  let warm = 0; const warmUp = () => { img(warm, s.gold[warm], !s.pets[warm]); warm = (warm + 1) % PETS.length; };   // one a picture at home, so that Skylings opens at once
  function petInfo() {
    const n = Object.keys(s.pets).length, p = picked >= 0 ? PETS[picked] : null, have = p && s.pets[p.id];
    const info = !p ? (n ? T('Every skyling adds to all your coins, and together they earn a little at home. Catch more of a kind to raise its level.') : T('Fling the squirrel into the bubbles to catch skylings.')) : have ? `<b>${p.name}</b> · ${T(RARITY[p.rarity].name)}${s.gold[p.id] ? T(' · golden, counts ×3') : ''}<br>${T('Level {0}: +{1}% coins. Next level at {2} caught, you have {3}.', L.level(have), Math.round(L.petPlus(s, p.id) * 100), Math.pow(2, L.level(have)), have)}` : `<b>???</b> · ${T(RARITY[p.rarity].name)}<br>${T('Lives in {0}, from {1}.', T(LANDS[p.land].name), far(LANDS[p.land].from))}`;
    $('pinfo').innerHTML = info;
  }
  function petsPanel() {
    $('pets').innerHTML = '<div id="pinfo"></div>' + LANDS.map((l, z) => `<h3><span>${s.best >= l.from ? T(l.name) : '???'}</span><span>${far(l.from)}</span></h3><div class="row">${RARITY.map((r, k) => { const id = z * 6 + k, q = s.pets[id]; return `<button type="button" class="pt${q ? '' : ' none'}" data-id="${id}" style="border-color:${q ? r.color : ''}" aria-label="${q ? PETS[id].name : T('Not caught yet')}"><img alt="" src="${img(id, s.gold[id], !q)}">${q ? `<b>${L.level(q)}</b>` : ''}</button>`; }).join('')}</div>`).join(''); petInfo();
  }
  function skyPanel() {
    const n = L.skyGain(s), now = Math.round((L.feather(s) - 1) * 100), then = now + n * 5;
    $('sky').innerHTML = `<h3>${T('Fly to a new sky')}</h3><p>${T('Your skylings and their levels come along. Coins and upgrades stay behind.')}</p><p>${T('You get <b>{0} feathers</b>. Each one gives +5% coins for ever.', n)}</p><p>${T('{0}% → <b>{1}%</b> bonus', now, then)}</p>${n ? `<button type="button" class="go alt" id="dosky">${T('Go, take {0} feathers', n)}</button>` : `<button type="button" class="go" disabled>${T('Fly {0} first', far(L.SKY_FROM))}</button>`}<p><small>${T('The further you fly in this sky, the more feathers.')}</small></p>`;
    const b = $('dosky'); if (b) b.onclick = () => card(`<h2>${T('Leave this sky?')}</h2><p>${T('You keep all skylings and get {0} feathers.<br>Coins and upgrades start again.', n)}</p>`, [[T('Yes, fly!'), () => { if (!L.newSky(s)) return; Sound.play('sky'); Portal.happy(); landSeen = 0; big(T('A new sky!'), T('+{0}% coins for ever', then)); claim(); show('ups'); refresh(); save(); }, 'alt'], [T('Not yet'), null, 'quiet']]);
  }
  function show(x) { tab = x; for (const [b, k] of [['tu', 'ups'], ['tp', 'pets'], ['ts', 'sky']]) { $(b).setAttribute('aria-selected', k === x); $(k).hidden = k !== x; } if (x === 'pets') petsPanel(); if (x === 'sky') skyPanel(); }
  function card(html, btns, draw) { const e = $('card'); e.innerHTML = html + '<div class="btns"></div>'; for (const [text, fn, cls] of btns) { const b = document.createElement('button'); b.type = 'button'; b.className = 'go ' + (cls || ''); b.textContent = text; b.onclick = () => { $('veil').hidden = true; Sound.wake(); fn && fn(); }; e.lastChild.append(b); } $('veil').hidden = false; draw && draw(e.querySelector('canvas')); e.focus({ preventScroll: true }); }
  function claim(quiet) { let n = 0, c = 0, name = ''; while (true) { const x = L.goals(s).find(x => x.at >= x.n), q = L.claim(s); if (!q) break; n++; c += q; name = goalText(x, true); } if (n) { Sound.play('goal'); const e = $('goal'); e.classList.remove('won'); e.offsetWidth; e.classList.add('won'); if (!quiet) { news = t + .5; setTimeout(() => big(n > 1 ? T('{0} goals done!', n) : T('Goal done!'), (n > 1 ? '' : name + '  ') + T('+{0} coins', short(c))), 250); } } return { n, c }; }

  /* ---------- flying ---------- */
  function setMode(m) { mode = m; document.body.classList.toggle('away', !shop()); $('dist').hidden = m !== 'fly'; $('panel').inert = !shop(); stopBuy(); document.documentElement.style.setProperty('--side', (shop() ? side : 0) + 'px'); }
  // One open goal is shown under the distance: the nearest to done of those that can be done in the air, and the next one after it
  const inAir = x => x.k !== 'up' && x.k !== 'sky', now = x => ({ far: f.x, bounce: f.bounces, rings: f.rings, pets: new Set([...Object.keys(s.pets), ...f.caught.map(q => String(q.id))]).size, rare: Math.max(s.rare, ...f.caught.map(q => PETS[q.id].rarity)) })[x.k];
  function target() {
    if (chase && !chase.met && now(chase) >= chase.n) { chase.met = t; Sound.play('goal'); } if (!chase || (chase.met && t - chase.met > 1.6)) { const left = L.goals(s).filter(x => inAir(x) && now(x) < x.n).sort((a, b) => b.at / b.n - a.at / a.n)[0]; if (left) chase = left; }
    const e = $('aim'), text = chase ? (chase.met ? '✓ ' : '') + T('Goal: {0}', goalText({ ...chase, at: Math.min(chase.n, Math.max(0, Math.floor(now(chase)))) })) : ''; if (e.textContent !== text) e.textContent = text; e.classList.toggle('won', !!(chase && chase.met));
  }
  function release(pull, angle) {
    if (mode !== 'home' || pull < (practice ? ENOUGH : .12)) { aim = null; return; } aim = null; charge = 0; holds.clear(); $('res').replaceChildren(); $('big').replaceChildren(); hint(''); step = practice ? 3 : 0; heldFor = 0; shut = false; taught = 0; chase = null; nice = 0; bonus = s.gifts > 0 ? 3 : 1;
    f = F.start(s, Math.min(1, pull), angle, rnd); f.help = f.help || practice; acc = 0; open = false; coinRun = 0; landSeen = 0; setMode('fly'); Sound.play('fling'); Portal.start(); shake = .25; burst(0, 2, 14, ['#fff', '#ffe27a', '#c9f0ff'], 9);
  }
  function finish() {
    Sound.wind(0); mode = 'done'; practice = waiting = false; step = 0; $('dist').hidden = true; $('big').replaceChildren(); ended = t; Portal.stop(); if (bonus > 1 && s.gifts > 0) s.gifts = Math.max(0, s.gifts - 1); else bonus = 1;   // the gift is used here, so that leaving in flight does not lose it
    const r = L.land(s, F.result(f), bonus);
    // Distance, coins (with those of the goals), one next aim. The news among the creatures below
    const record = r.record && s.flights > 1, next = LANDS.find(l => l.from > s.best), won = claim(true), add = (to, tag, cls, text) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; e.style.animationDelay = to.children.length * .12 + 's'; to.append(e); return e; }, res = $('res'); res.replaceChildren();
    add(res, 'b', '', far(r.m)); if (record || won.n) { const tags = add(res, 'div', 'tags', ''); if (record) { Sound.play('land'); add(tags, 'span', 'best', T('New best!')); } if (won.n) add(tags, 'span', 'won', won.n > 1 ? T('{0} goals done!', won.n) : T('Goal done!')); }
    add(res, 'span', 'pay', T('+{0} coins', short(r.coins + won.c)) + (bonus > 1 ? T(' (gift ×3)') : '')); if (r.m < s.best) add(res, 'span', '', T('{0} short of your best', far(s.best - r.m))); else if (next) add(res, 'span', '', T('{0} more to {1}', far(next.from - s.best), T(next.name)));
    const best = r.got.filter(x => x.isNew || x.golden || x.levelUp).sort((a, b) => (b.isNew - a.isNew) || (b.golden || 0) - (a.golden || 0) || PETS[b.id].rarity - PETS[a.id].rarity).filter((x, i, all) => all.findIndex(y => y.id === x.id) === i).slice(0, 3), box = add(res, 'div', '', ''); box.id = 'caught';
    best.forEach((x, i) => { const p = PETS[x.id], e = document.createElement('div'); e.style.setProperty('--rc', RARITY[p.rarity].color); e.style.animationDelay = .15 + i * .12 + 's'; e.innerHTML = `<img alt="" src="${img(x.id, x.golden)}">${p.name}<br><i>${x.golden ? T('Golden!') : x.isNew ? T('New!') : T('Level up!')}</i>`; box.append(e); }); save();
  }
  function home() { if (mode !== 'done') return; setMode('home'); if (pressed) { charge = Math.max(.001, t - pressed); least = SLIP; pressed = 0; } f = null; open = false; bits = []; texts = []; $('res').replaceChildren(); show(mustBuy() || (tab === 'sky' && !L.skyGain(s)) ? 'ups' : tab); refresh(); coach(); if (s.flights === L.EGG) big(T('You found an egg!'), T('It hatches tomorrow')); }
  let acc = 0, waiting = false, nice = 0; const coarse = matchMedia('(pointer:coarse)').matches, ENOUGH = .4;
  function fly(dt) {
    if (f.vy < 0) shut = shut || !open; else if (f.dive === 0) shut = false;   // a dive counts as learnt only when the player let go in it
    // Practice: the flight nearly stops until the player has done the step, however long that takes. 3: hold, 4: let go
    if (step === 3 && open) { heldFor += dt; if (heldFor > .9 && (f.y > 4 || heldFor > 1.8)) step = 4; } else if (step === 4 && !open) { step = 0; nice = t + 2.4; }
    waiting = step === 4 || (step === 3 && !open && f.vy < 0 && (f.vy < -2.5 || f.y < 3)); if (waiting) dt *= .02;
    acc += Math.min(.1, dt); while (acc >= F.STEP && !f.over) { F.step(s, f, open); acc -= F.STEP; }
    for (const e of f.ev) {
      if (e.k === 'coin') { coinRun = t - coinAt < .7 ? coinRun + 1 : 0; coinAt = t; Sound.play('coin', coinRun); if (coinRun < 2 || coinRun % 3 === 0) float('+' + short(e.c), e.x, e.y, '#ffe27a'); burst(e.x, e.y, 3, ['#ffcf33', '#fff2a8'], 4); }
      else if (e.k === 'pet') { const p = PETS[e.id], fresh = !s.pets[e.id] && f.caught.filter(x => x.id === e.id).length < 2; Sound.play('pet', p.rarity); float((e.golden ? T('Golden {0}', p.name) : p.name) + (fresh ? T('  NEW') : ''), e.x, e.y, e.golden ? '#ffe27a' : '#ffffff'); burst(e.x, e.y, 14, [RARITY[p.rarity].color, '#fff'], 8); if (p.rarity > 2 || e.golden) { big(T(RARITY[p.rarity].name) + '!', p.name); shake = .3; if (p.rarity > 3) Portal.happy(); } }
      else if (e.k === 'ring') { Sound.play('ring'); burst(e.x, e.y, 12, ['#7fe9ff', '#fff'], 9); shake = .15; float(T('Whoosh!'), e.x, e.y, '#bff4ff'); } else if (e.k === 'shroom') { Sound.play('shroom'); burst(e.x, .5, 10, ['#e63a4c', '#fff'], 8); } else if (e.k === 'bump') { Sound.play('bump'); burst(e.x, .2, 7, [LANDS[L.landAt(e.x)].ground, '#fff'], 5); shake = Math.min(.3, e.hit * .012); }
      else if (e.k === 'swoop') { Sound.play('swoop'); float(T('Swoop!'), e.x, e.y + 1.5 * cam.u, '#c9ff9a'); burst(e.x, e.y, 12, ['#c9ff9a', '#fff'], 8); if (shut && !practice) s.dived = 1; } else if (e.k === 'slide') Sound.play('slide');
    }
    f.ev.length = 0; const z = L.landAt(f.x); if (z > landSeen) { landSeen = z; big(T(LANDS[z].name), s.best < LANDS[z].from ? T('New land! Rarer skylings live here') : ''); Sound.play('land'); Sound.mood(z); }
    const v = Math.hypot(f.vx, f.vy); Sound.wind(f.slide ? 0 : Math.min(.22, v / 380 + .02)); $('metres').textContent = far(f.x); $('land').textContent = T(LANDS[z].name); target();
    if (step === 4) hint('Let go to dive!', 'Diving gives you speed', 4); else if (step === 3 && open) hint('Keep holding...', 'The wings carry you', 3); else if (step === 3) { if (waiting) hint(heldFor ? 'Hold again to glide!' : 'Press and hold to glide!', coarse ? 'Keep your finger on the screen' : 'Mouse button or Space', 3); }
    else if (t < nice) hint('Well done!', 'Now fly as far as you can'); else if (!practice && !s.dived && s.flights < 20 && !f.slide && (taught ? t < taught : open && f.vy > 0 && f.y > 5)) { taught = taught || t + 4; hint('Let go to dive', 'Hold again near the ground to swoop up'); } else hint('');   // once a flight, until it is done once
    if (f.over) { hint(''); finish(); }
  }

  /* ---------- input ---------- */
  const slingAt = () => [(0 - cam.x) * cam.k, H - (2.2 - cam.y) * cam.k];
  // Pulling the wrong way still flings in the first flights, so that nobody is stuck. Later it takes the shot back, as going back to the start does.
  function aimFrom(x, y) { const dx = drag.x - x, dy = y - drag.y, reach = Math.min(W, H) * .24, d = Math.hypot(dx, dy); let a = Math.atan2(dy, dx); const wrong = a < -1 || a > 2.2; if (wrong) a = .7; a = Math.max(.12, Math.min(1.25, a)); return { pull: wrong && s.flights > 1 ? 0 : Math.min(1, d / reach), a }; }
  addEventListener('pointerdown', () => { if (!document.hasFocus()) window.focus(); }, true);   // in a site's frame a press does not bring the keyboard by itself
  cv.addEventListener('pointerdown', e => { if (!live || e.button > 0) return; e.preventDefault(); Sound.wake(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); if (mode === 'fly') press(e.pointerId, true); else if (!drag || e.isPrimary) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, least: mode === 'done' ? .3 : 0 }; aim = { pull: 0, a: .7 }; if (mode === 'done' && t - ended > READ) home(); } });   // a pull may begin on the result card, but then a small slip does not fling
  // The result card: a tap closes it after READ seconds, so that who glides by tapping sees it. A pull, or Space held for SLIP seconds, does not wait
  const READ = 1.2, SLIP = .45; let pressed = 0, least = 0;
  let drag = null, tick0 = 0; const holds = new Set(), press = (id, on) => { if (on) holds.add(id); else holds.delete(id); open = mode === 'fly' && holds.size > 0; };   // the wings stay open while any finger or key is down
  addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; aim = aimFrom(e.clientX, e.clientY); if (mode === 'done' && (aim.pull >= drag.least || t - ended > READ)) home(); if (Math.abs(aim.pull - tick0) > .09) { tick0 = aim.pull; Sound.play('stretch', aim.pull); } });
  const up = e => { press(e.pointerId, false); if (drag && drag.id === e.pointerId) { const least = drag.least; drag = null; const a = aim; aim = null; if (a && a.pull >= least && e.type === 'pointerup') release(a.pull, a.a); } };
  for (const ev of ['pointerup', 'click']) addEventListener(ev, () => { if (live) Sound.wake(); }, true);   // browsers let a finger start sound only when it is lifted, not when it comes down
  addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('contextmenu', e => e.preventDefault());
  const GO = [' ', 'ArrowUp', 'w', 'W']; addEventListener('keydown', e => { if (!live || !$('veil').hidden) return; if (e.key === 'Escape') { drag = aim = null; charge = pressed = 0; } if (!GO.includes(e.key)) return; if (document.activeElement && document.activeElement.closest && document.activeElement.closest('button') && mode === 'home') return; e.preventDefault(); Sound.wake(); if (e.repeat) return; if (mode === 'fly') press(e.code, true); else if (mode === 'done') { if (t - ended > .5) pressed = t; if (t - ended > READ) home(); } else { charge = .001; least = 0; } });
  addEventListener('keyup', e => { if (!GO.includes(e.key)) return; if (mode === 'fly') press(e.code, false); else { pressed = 0; if (charge) { const p = aim ? aim.pull : 0, short = charge < least; charge = 0; if (short) aim = null; else release(Math.max(.2, p), .7); } } });
  const unhold = () => { holds.clear(); open = false; if (step === 4) { step = 3; heldFor = 0; } };   // losing the window or opening the help is not letting go: the practice asks again
  addEventListener('blur', () => { unhold(); charge = pressed = 0; drag = aim = null; });
  document.addEventListener('visibilitychange', () => { if (!live) return; if (document.hidden) { report(); save(); Sound.pause(true); } else { catchUp(); Sound.pause(false); back(); setTimeout(catchUp, 500); } });   // once more: the tab that was left may save a moment later
  let rep = 0, repOn = '', held = false; const stopBuy = () => { clearInterval(rep); rep = 0; };
  function purchase(k) { if (mode !== 'home') return stopBuy(); const e = $('ups').querySelector(`[data-k=${k}]`); if (!L.buy(s, k)) { Sound.play('no'); stopBuy(); if (!reduce && L.price(s, k) < Infinity && e.animate) e.lastChild.animate([0, -5, 5, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), 280); return; } Sound.play('buy'); e.classList.remove('hit'); e.offsetWidth; e.classList.add('hit'); claim(); refresh(); if (Date.now() - lastSave > 1000) save(); coach(); }
  $('ups').addEventListener('pointerdown', e => { const b = e.target.closest('.up'); if (!b || e.button > 0) return; Sound.wake(); stopBuy(); held = false; const k = repOn = b.dataset.k; rep = setTimeout(() => { held = true; rep = setInterval(() => purchase(k), 110); }, 420); });
  addEventListener('pointermove', e => { if (rep && !(document.elementFromPoint(e.clientX, e.clientY) || cv).closest(`[data-k=${repOn}]`)) stopBuy(); });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) addEventListener(ev, stopBuy); $('ups').addEventListener('scroll', stopBuy);
  $('ups').addEventListener('click', e => { const b = e.target.closest('.up'); if (b && !(held && e.detail)) purchase(b.dataset.k); held = false; });   // detail 0: a key, not the end of a long press
  $('panel').addEventListener('mousedown', e => { if (e.target.closest('button')) { e.preventDefault(); document.activeElement.blur(); } });   // the mouse leaves no button chosen, so Space flings and does not buy again
  $('pets').addEventListener('click', e => { const b = e.target.closest('.pt'); if (b) { picked = +b.dataset.id; petInfo(); } });
  $('tu').onclick = () => show('ups'); $('tp').onclick = () => show('pets'); $('ts').onclick = () => show('sky');
  const speaker = () => { $('snd').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9z"/>${Sound.on && !Sound.hushed ? '<path d="M16.5 9q2 3 0 6M19 6.500q4 5.500 0 11"/>' : '<path d="m17 9 5 6m0-6-5 6"/>'}</svg>`; }; $('snd').onclick = () => { if (Sound.hushed) return; /* the site has silenced the game */ Sound.set(!Sound.on); Sound.wake(); s.sound = Sound.on ? 1 : 0; speaker(); save(); };

  // The button shows the other language. Without a choice, the site's language decides, and where there is no site the browser's
  function speak(lang) {
    Words.lang = lang; document.documentElement.lang = lang; $('lang').textContent = lang === 'vi' ? 'EN' : 'VI'; $('lang').setAttribute('aria-label', lang === 'vi' ? 'English' : 'Tiếng Việt'); $('how').setAttribute('aria-label', T('How to play')); $('snd').setAttribute('aria-label', T('Sound'));
    for (const e of document.querySelectorAll('[data-t]')) e.textContent = T(e.dataset.t); D.lettering(); ups(); show(tab); if (mode === 'home') coach();
  }
  $('top').addEventListener('click', e => { if (e.detail) document.activeElement.blur(); }, true);   // after a click, Space flings and does not press the button again
  $('lang').onclick = () => { if (!$('veil').hidden) return; const lang = Words.lang === 'vi' ? 'en' : 'vi'; Portal.set(KEY + '-lang', lang); speak(lang); };
  const RULES = [['sling', 'Pull back and let go', 'to fling the squirrel.'], ['wings', 'Hold to glide', 'Finger, mouse button or Space. Let go to dive.'], ['net', 'Touch bubbles and coins', 'Skylings you catch earn you more coins.'], ['home', 'Buy upgrades', 'then fling again and fly further.']];
  $('how').onclick = () => { if (!$('veil').hidden) return; drag = aim = null; charge = pressed = 0; unhold(); Sound.wind(0); card(`<h2>${T('How to play')}</h2><ol class="rules">${RULES.map(([k, a, b]) => `<li><svg viewBox="0 0 40 40" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg><span><b>${T(a)}</b> ${T(b)}</span></li>`).join('')}</ol>`, [[T('Got it!'), () => { if (mode === 'done') ended = t; }], ...(mode === 'home' && !practice ? [[T('Practise again'), () => { practice = true; setMode('home'); coach(); }, 'quiet']] : [])]); };

  /* ---------- drawing ---------- */
  function camera(dt) {
    let w, x, y; if (f) { w = viewW(f.w); } else w = viewW(tall() ? 30 : 34);
    const room = W - (shop() ? side : 0), foot = shop() && tall() ? H * .5 : 0, k = (mode === 'home' ? Math.max(room / w, H * .02) : W / w), u = (f ? f.w : 34) / 34 * (tall() ? .86 : 1);
    if (f) { x = f.x - W / k * (tall() ? .2 : .24); const low = -H * (tall() ? .11 : .15) / k; y = Math.max(low, f.y - H * .56 / k); } else { x = -room / k * (tall() ? .42 : .36); y = -(foot + (H - foot) * .17) / k; }
    const q = mode === 'home' ? Math.min(1, dt * 7) : 1; cam.k += (k - cam.k) * (f ? Math.min(1, dt * 9) : q); cam.u = u; cam.x += (x - cam.x) * (f ? 1 : q); cam.y += (y - cam.y) * (f ? Math.min(1, dt * 10) : q); if (f) cam.x = f.x - W / cam.k * (tall() ? .2 : .24); cam.W = W; cam.H = H;
  }
  const X = x => (x - cam.x) * cam.k, Y = y => H - (y - cam.y) * cam.k;
  function paint(dt) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); if (shake > 0 && !reduce) { shake = Math.max(0, shake - dt); c.translate((Math.random() - .5) * shake * 26, (Math.random() - .5) * shake * 26); }
    const m = f ? Math.max(0, f.x) : 0, gy = D.world(c, cam, m, t), px = cam.u * cam.k, seen = x => x > -px * 4 && x < W + px * 4;
    if (cam.x < 40) { D.house(c, X(-9.5), gy, 1.75 * cam.k); homePets(gy); if (s.flights >= L.EGG) { const ex = X(tall() ? 8.3 : 9.5); D.sign(c, ex, gy - 2.3 * cam.k, Math.max(18, 1.15 * cam.k), s.gifts ? T('Gift: ×3 coins!') : T('Hatches tomorrow'), s.gifts ? '#3fae49' : undefined); D.egg(c, ex, gy + 2, 1.15 * cam.k, t); } }
    // signs, the best mark and the gates of the lands
    const wide = W / cam.k, stepM = [25, 50, 100, 250, 500, 1000, 2500, 5000].find(n => n > wide * .42) || 5000; for (let i = Math.max(1, Math.floor(cam.x / stepM)); i * stepM < cam.x + wide + 20; i++) D.sign(c, X(i * stepM), gy, Math.max(18, 1.5 * px), far(i * stepM)); if (s.best > 30 && seen(X(s.best))) D.sign(c, X(s.best), gy, Math.max(23, 2.1 * px), T('BEST'), '#e8374a');
    const nl = LANDS.find(l => l.from > 0 && l.from > cam.x - 6 * cam.u && l.from < cam.x + wide + 10); if (nl && seen(X(nl.from))) D.sign(c, X(nl.from), gy, 3 * px, T(nl.name), '#7a5be0');
    if (f) for (const i of f.items) { const x = X(i.x); if (!seen(x)) continue; if (i.k === 'shroom') { D.shroom(c, x, gy + 2, 1.7 * px, i.gone ? Math.max(0, 1 - (f.t - i.gone) * 4) : 0); continue; } if (i.gone) continue; const y = Y(i.y); if (y < -px * 5 || y > H + px * 4) continue; if (i.k === 'coin') D.coin(c, x, y, .78 * px, t + i.n * .2); else if (i.k === 'ring') D.ring(c, x, y, 2.3 * px, t); else D.bubble(c, i, x, y, 1.45 * px, t); }
    // the squirrel
    let sx = 0, sy = 2.2, a = 0, st = { t, wingLevel: s.up.wings, blink: t % 3.7 < .13 }, r = 1.02 * px;
    if (f) { sx = f.x; sy = Math.max(f.y, 0) + .75 * cam.u; const v = Math.hypot(f.vx, f.vy); a = f.slide ? 0 : -Math.atan2(f.vy, Math.max(1, f.vx)) * .85; openness += ((f.open ? 1 : 0) - openness) * Math.min(1, dt * 14); st.open = openness; st.tired = Math.min(1, f.tired / 4); if (f.tired > 0 && f.tired < .05) float(T('Getting sleepy...'), f.x, f.y + 3 * cam.u, '#dfe6ff'); if (v > 26 && !f.slide && !reduce) {   // lines of wind, straight behind
        const ux = Math.cos(a), uy = Math.sin(a), n = Math.floor(t * 18); c.strokeStyle = '#ffffff70'; c.lineCap = 'round'; c.lineWidth = Math.max(1.5, .09 * px); c.beginPath();
        for (let i = 0; i < 5; i++) { const o = (i - 2) * 1.15 * px + (D.hash(n + i * 31) - .5) * px * .7, b = (2.6 + D.hash(n * 3 + i) * 2.4) * px, l = (1.5 + D.hash(n * 5 + i) * 3) * px; c.moveTo(X(sx) - ux * b - uy * o, Y(sy) - uy * b + ux * o); c.lineTo(X(sx) - ux * (b + l) - uy * o, Y(sy) - uy * (b + l) + ux * o); } c.stroke();
      } }
    else {
      if (charge) { charge += dt; aim = { pull: .5 - .5 * Math.cos(charge * 2.6), a: .7 }; }
      const demo = live && !aim && mode === 'home' && (practice || (s.flights < 2 && !mustBuy())) && $('veil').hidden, dq = (t % 2.6) / 2.6, dp = dq < .5 ? 1 - Math.pow(1 - dq / .5, 2) : dq < .72 ? 1 : Math.max(0, 1 - (dq - .72) * 14);
      const p = aim ? aim.pull : demo ? dp * .8 : 0, q = aim ? aim.a : .7, reach = 5.2; sx = -Math.cos(q) * p * reach; sy = 2.2 + 1.5 - Math.sin(q) * p * Math.min(reach, 3.2); st.pull = p; a = -q * Math.min(1, p * 3) * .8; const hand = [X(sx) - px * .3, Y(sy) + px * .2];
      if (p > .12) { const pw = L.power(s), v = pw.speed * (.55 + .45 * p); c.fillStyle = '#ffffffd0'; for (let i = 1; i < 12; i++) { const tt = i * .09 * Math.min(1.6, v / 20), x = v * Math.cos(q) * tt, y = 3 + v * Math.sin(q) * tt - .5 * F.G * tt * tt; if (y < .3) break; D.oval(c, X(x), Y(y), px * (.26 - i * .014), px * (.26 - i * .014)); c.fill(); } }
      D.sling(c, X(0), gy, 1.55 * px, false, hand, s.up.sling); c.save(); c.translate(X(sx), Y(sy)); c.rotate(a); D.squirrel(c, r, st); c.restore(); D.sling(c, X(0), gy, 1.55 * px, true, hand, s.up.sling); if (demo) finger(X(sx), Y(sy), dq < .72, dq < .72 ? Math.min(1, dq * 12) : Math.max(0, 1 - (dq - .72) * 8));
    }
    if (f) { c.save(); c.translate(X(sx), Y(sy)); c.rotate(a); D.squirrel(c, r, st); c.restore(); if (f.tired > 1.5 && !f.slide) { c.fillStyle = '#fff'; c.font = `${px * .8}px ${Words.face}, sans-serif`; for (let i = 0; i < 3; i++) { const q = (t * .8 + i * .33) % 1; c.globalAlpha = 1 - q; c.fillText('z', X(sx) + px * (1.4 + q * 1.5 + i * .2), Y(sy) - px * (1.2 + q * 2)); } c.globalAlpha = 1; } }
    if (waiting) finger(X(sx) + 3.2 * px, Y(sy) + 2.6 * px, step === 4 ? t % .9 < .3 : t % .9 > .3, 1);
    for (const b of bits) { b.t -= dt; b.vy -= b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > 0) { c.globalAlpha = Math.min(1, b.t * 3); c.fillStyle = b.col; const z = b.r * cam.k; c.fillRect(X(b.x) - z / 2, Y(b.y) - z / 2, z, z); } } c.globalAlpha = 1; bits = bits.filter(b => b.t > 0);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; for (const q of texts) { q.t += dt; const z = Math.max(15, Math.min(30, .95 * px)); c.font = `${z}px ${Words.face}, sans-serif`; c.globalAlpha = Math.max(0, 1 - q.t * 1.05); const x = Math.max(70, Math.min(W - 70, X(q.x))), y = Y(q.y) - z * 1.4 - q.t * 46; c.strokeStyle = '#2a1330cc'; c.lineWidth = z * .22; c.strokeText(q.text, x, y); c.fillStyle = q.col; c.fillText(q.text, x, y); } c.globalAlpha = 1; texts = texts.filter(q => q.t < 1);
  }
  let openness = 0;
  function homePets(gy) { const ids = Object.keys(s.pets).map(Number).sort((a, b) => L.petPlus(s, b) - L.petPlus(s, a)).slice(0, 9); ids.forEach((id, i) => { const w = -13.5 + i * 1.45 + Math.sin(t * .5 + i * 2) * .7, hop = Math.abs(Math.sin(t * (2 + D.hash(i) * 1.5) + i)) * .8; if (w > -2.6) return; D.pet(c, id, X(w), gy - (.75 + hop + (i % 3) * .1) * cam.k, .72 * cam.k, s.gold[id]); }); }
  // A pointing hand with its fingertip at x, y. Pressed: smaller, with a ring around the tip
  function finger(x, y, down, alpha) { const z = Math.max(1.5, Math.min(2.2, Math.min(W, H) / 330)); c.save(); c.translate(x, y); c.globalAlpha = alpha; c.lineJoin = 'round'; if (down) { c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 15 * z, 0, 7); c.stroke(); } const k = z * (down ? .92 : 1.08); c.scale(k, k); c.fillStyle = '#fff'; c.strokeStyle = '#4a2510'; c.lineWidth = 3; c.beginPath(); c.roundRect(-5, -4, 11, 28, 5.5); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-9, 16, 28, 21, 9); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-4, -3, 9, 24, 4.5); c.fill(); c.restore(); c.globalAlpha = 1; }

  /* ---------- time ---------- */
  // A slow machine gets fewer pixels. When that does not help, for example on a 30 Hz screen, the sharp picture comes back for good.
  let sum = 0, count = 0, trial = null, settled = false;
  function adapt(dt) {
    if (settled) return; sum += dt; if (++count < 45) return; const avg = sum / count; sum = count = 0;
    if (trial && avg > trial.avg * .88) { sharp = trial.from; settled = true; fit(); return; } trial = null;
    let n = sharp + 1; while (n < 4 && SHARP[n] >= (devicePixelRatio || 1)) n++; if (avg > .021 && n < 4) { trial = { avg, from: sharp }; sharp = n; fit(); }
  }
  let then = 0, shopAt = 0;
  const report = () => mode === 'fly' && $('veil').hidden && !document.hidden ? Portal.start() : Portal.stop();   // a flight that stands still behind a card or in a hidden tab is no play for the site
  function frame(now) {
    requestAnimationFrame(frame); let dt = Math.min(.1, (now - then) / 1000); then = now; if (!(dt > 0)) return; t += dt;
    if (mode === 'fly' && dt < .1) adapt(dt);
    if ($('veil').hidden) { L.tick(s, dt); if (mode === 'fly') fly(dt); else if (mode === 'home') { coach(); if (!aim) warmUp(); } else if (mode === 'done' && t - ended > 3.3 + Math.min(6, f.caught.length) * .1) home(); }
    if (pressed && mode === 'done' && t - pressed > SLIP) home(); report();
    camera(dt); paint(dt); if (t - shopAt > .2) { shopAt = t; refresh(); if (Date.now() - lastSave > 5000 && mode === 'home') catchUp() || save(); }
  }
  const today = () => { const d = new Date(); const two = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
  function back() {
    const c = L.away(s, Date.now()), day = L.gift(s, today()), egg = day && s.flights >= L.EGG ? L.hatch(s, Math.random) : null, more = day ? T('Your next flight pays ×3.') : ''; save(); if (mode !== 'home') { if (c >= 5) big(T('+{0} coins', short(c)), T('earned while you were away')); if (!egg) return; }
    if (c < 5 && !egg) { if (day) big(T('A gift for a new day!'), more); return; } if (!egg && !$('veil').hidden) return;   // an unread card stays
    const p = egg && PETS[egg.id], earned = c >= 5 ? T('Your skylings earned <b class="sum">{0}</b> coins while you were away.', short(c)) : '';
    const text = egg ? `<b class="sum">${T('Golden {0}!', p.name)}</b><br>${T('{0}, +{1}% coins for ever.', T(RARITY[p.rarity].name), Math.round(L.petPlus(s, p.id) * 100))}</p><p>${earned ? earned + '<br>' : ''}${more} ${T('A new egg is warm already and hatches tomorrow.')}` : earned + (more && '<br>' + more);
    card(`<h2>${egg ? T('Your egg hatched!') : T('Welcome back!')}</h2><canvas width="240" height="240"></canvas><p>${text}</p>`, [[T('Lovely!'), () => { if (mode === 'done') ended = t - READ; else if (mode === 'home') claim(); refresh(); if (tab === 'pets') petsPanel(); }]], q => {
      const k = q.getContext('2d'); if (egg) { D.pet(k, egg.id, 120, 124, 60, true); return; } const ids = Object.keys(s.pets).map(Number).sort((a, b) => L.petPlus(s, b) - L.petPlus(s, a));
      if (ids[1] !== undefined) D.pet(k, ids[1], 62, 140, 38, s.gold[ids[1]]); if (ids[2] !== undefined) D.pet(k, ids[2], 178, 140, 38, s.gold[ids[2]]); D.pet(k, ids[0], 120, 120, 58, s.gold[ids[0]]);
    }); if (egg) Sound.play('goal');
  }
  // Until the save is there (a site's kit may take 3 seconds): the meadow and the squirrel, without shop, purse and buttons. This game is never saved
  s = L.create(Date.now()); document.body.classList.add('away'); $('panel').inert = $('hud').hidden = true;
  requestAnimationFrame(function still(q) { if (live) return; requestAnimationFrame(still); if (then) t += Math.min(.1, (q - then) / 1000); else fit(); then = q; camera(1); paint(0); });
  Portal.ready.then(() => {
    const r = read(); s = (r && r.s) || L.create(Date.now()); live = true; $('hud').hidden = false; Sound.set(!!s.sound); Portal.muting(v => { Sound.hush(v); speaker(); }); practice = !s.flights; const saved = Portal.get(KEY + '-lang'); speak(['en', 'vi'].includes(saved) ? saved : /^vi/i.test(Portal.locale === null ? navigator.language || '' : Portal.locale) ? 'vi' : 'en'); setMode('home'); fit(); camera(1); coach(); back(); if ($('veil').hidden) { claim(); refresh(); } globalThis.game = { get s() { return s; }, get f() { return f; }, get mode() { return mode; }, set practice(on) { practice = on; setMode(mode); }, get step() { return waiting ? step : 0; }, home, seed: fn => { rnd = fn; }, refresh, L, F }; requestAnimationFrame(q => { then = q; requestAnimationFrame(frame); });
  });
}
