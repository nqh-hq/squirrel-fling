// Coins, upgrades, collection, goals and saving. No screen code.
(function (g) {
  const { LANDS, RARITY, PETS, UPGRADES, GOALS } = g.Data || require('./data.js');
  const SKY_FROM = 2200, EGG = 5 /* flights before there is an egg at home */, AWAY_MAX = 8 * 3600, AWAY_RATE = .3, OPEN = 3 /* goals open at once */;

  const create = now => ({ v: 1, coins: 0, up: { sling: 0, wings: 0, fur: 0, bounce: 0, net: 0, luck: 0, home: 0 }, pets: {}, gold: {}, best: 0, skyBest: 0, flights: 0, feathers: 0, skies: 0, goal: 0 /* the first goal not done */, ahead: [] /* later ones that are */, dived: 0, bought: 0, last: now || 0, day: '', gifts: 0, secs: 0, rare: -1, rings: 0, bounces: 0, sound: 1 });

  const landAt = m => { let i = 0; while (i < LANDS.length - 1 && m >= LANDS[i + 1].from) i++; return i; };
  const feather = s => 1 + .05 * s.feathers;                       // each feather: +5% coins
  const level = n => n ? Math.floor(Math.log2(n)) + 1 : 0;          // 1, 2, 4, 8... of a kind
  // A skyling adds to every coin: more for a rare one, a far land, a high level, and three times as much when golden
  const petPlus = (s, id) => s.pets[id] ? PETS[id].plus * level(s.pets[id]) * (s.gold[id] ? 3 : 1) : 0;
  const bonus = s => { let n = 0; for (const id in s.pets) n += petPlus(s, id); return (1 + n) * feather(s); };
  // Home earns a small part of what the best flight in this sky is worth, so flying always pays better than waiting
  const income = s => { const n = Object.keys(s.pets).length; return n ? metres(s.skyBest) * bonus(s) * .002 * Math.min(1, .3 + n * .07) * (1 + .13 * s.up.home) : 0; };

  const price = (s, k) => s.up[k] >= UPGRADES[k].max ? Infinity : Math.round(UPGRADES[k].cost * Math.pow(UPGRADES[k].grow, s.up[k]) * Math.pow(1.12, Math.max(0, s.up[k] - 32)));
  function buy(s, k) { const p = price(s, k); if (s.coins < p) return false; s.coins -= p; s.up[k]++; s.bought++; return true; }

  // What the upgrades do to a flight
  const power = s => ({
    speed: 20 * Math.pow(1.0465, s.up.sling) * (1 + .004 * Math.min(100, s.feathers)), lift: .9 + .045 * s.up.wings, dragOpen: .16 * Math.pow(.935, s.up.wings) * Math.pow(.985, s.up.fur), dragShut: .06 * Math.pow(.96, s.up.fur),
    breath: 7 + .5 * s.up.wings + .36 * s.up.sling,   // seconds before the squirrel begins to tire
    bounce: Math.min(.7, .3 + .018 * s.up.bounce), net: 1 + .09 * s.up.net, luck: s.up.luck,
  });

  function roll(luck, r) {   // rarity 0-5; luck makes each step up likelier
    const w = RARITY.map((x, i) => x.odds * Math.pow(1 + .055 * luck, i)); let t = r * w.reduce((a, b) => a + b);
    for (let i = 0; i < w.length; i++) { t -= w[i]; if (t < 0) return i; } return 0;
  }

  // Coins for the distance alone, land by land
  function metres(m) { let c = 0; LANDS.forEach((l, i) => { const to = i + 1 < LANDS.length ? LANDS[i + 1].from : Infinity; if (m > l.from) c += (Math.min(m, to) - l.from) * l.pay; }); return c * .3; }
  const coinWorth = (s, m) => (1 + .25 * landAt(m)) * LANDS[landAt(m)].pay * 1.1 * bonus(s);

  function catchPet(s, id, golden) {
    const before = level(s.pets[id]); s.pets[id] = (s.pets[id] || 0) + 1; if (golden) s.gold[id] = 1; s.rare = Math.max(s.rare, PETS[id].rarity);
    return { id, golden, isNew: before === 0, levelUp: before > 0 && level(s.pets[id]) > before };
  }

  // The end of a flight. f = { m, coins, caught: [{id, golden}], rings, bounces }
  function land(s, f, gift = 1) {
    const pay = metres(f.m) * bonus(s), got = f.caught.map(c => catchPet(s, c.id, c.golden)), far = Math.floor(f.m), record = far > s.best;
    const coins = Math.round((pay + f.coins) * gift);
    s.coins += coins; s.flights++; s.best = Math.max(s.best, far); s.skyBest = Math.max(s.skyBest, far); s.rings = Math.max(s.rings, f.rings); s.bounces = Math.max(s.bounces, f.bounces);
    return { coins, got, record, m: far };
  }

  const progress = (s, k) => ({ far: s.best, pets: Object.keys(s.pets).length, up: s.bought, bounce: s.bounces, rings: s.rings, rare: s.rare, sky: s.skies })[k];
  function goals(s) { const out = []; for (let i = s.goal; i < GOALS.length && out.length < OPEN; i++) if (!s.ahead.includes(i) && !out.some(x => x.k === GOALS[i][0])) out.push({ i, k: GOALS[i][0], n: GOALS[i][1], at: Math.min(progress(s, GOALS[i][0]), GOALS[i][1]) }); return out; }
  const goal = s => goals(s)[0], done = s => s.goal + s.ahead.length;
  const goalPay = s => Math.round((14 + 9 * done(s)) * Math.pow(1.2, done(s)) * feather(s));   // by how many are done, so the order does not matter
  function claim(s) { const x = goals(s).find(x => x.at >= x.n); if (!x) return 0; const c = goalPay(s); s.coins += c; s.ahead.push(x.i); while (s.ahead.includes(s.goal)) { s.ahead = s.ahead.filter(i => i !== s.goal); s.goal++; } return c; }

  // A new sky: coins and upgrades go, the collection stays, feathers come
  const skyGain = s => s.skyBest < SKY_FROM ? 0 : Math.floor(5 * Math.pow(s.skyBest / SKY_FROM, .75));
  function newSky(s) { const n = skyGain(s); if (!n) return 0; s.feathers += n; s.skies++; s.coins = 0; s.skyBest = 0; for (const k in s.up) s.up[k] = 0; return n; }

  function tick(s, dt) { s.coins += income(s) * dt; s.secs += dt; }
  // Coins earned while away. Paid once: the clock moves on as it is paid.
  function away(s, now) { const t = Math.max(0, Math.min(AWAY_MAX, (now - s.last) / 1000)); s.last = now; if (t < 60) return 0; const c = Math.floor(income(s) * t * AWAY_RATE); s.coins += c; return c; }
  // One gift on each new day (2026-01-31), and none for a clock set back. Missing days costs nothing.
  function gift(s, day) { if (day <= s.day) return false; const first = s.day === ''; s.day = day; if (first) return false; s.gifts++; return true; }

  // The egg at home hatches on each new day: always golden, rare or better, from a land already reached, and a new golden one while any is left
  function hatch(s, r) {
    const z = landAt(s.best), all = PETS.filter(p => p.land <= z && p.rarity > 1), left = all.filter(p => !s.gold[p.id]), k = Math.max(2, roll(15, r())), from = left.length ? left : all, same = from.filter(p => p.rarity === k), pool = same.length ? same : from;
    return catchPet(s, pool[Math.floor(r() * pool.length)].id, true);
  }

  function load(x, now) {
    try {
      const s = typeof x === 'string' ? JSON.parse(x) : x, d = create(now); if (!s || s.v !== 1) return null;
      const num = v => typeof v === 'number' && isFinite(v) && v >= 0, out = { ...d };
      for (const k in d) if (typeof d[k] === 'number' && k !== 'rare') { if (k in s && !num(s[k])) return null; out[k] = k in s ? s[k] : d[k]; }
      out.rare = Number.isInteger(s.rare) && s.rare >= -1 && s.rare < 6 ? s.rare : -1; out.day = typeof s.day === 'string' ? s.day : ''; out.up = { ...d.up }; out.pets = {}; out.gold = {};
      for (const k in d.up) { const n = (s.up || {})[k] || 0; if (!Number.isInteger(n) || n < 0 || n > UPGRADES[k].max) return null; out.up[k] = n; }
      for (const id in s.pets || {}) if (PETS[id] && Number.isInteger(s.pets[id]) && s.pets[id] > 0) out.pets[id] = s.pets[id];
      for (const id in s.gold || {}) if (out.pets[id]) out.gold[id] = 1;
      out.goal = Math.min(GOALS.length, Math.floor(out.goal)); out.ahead = Array.isArray(s.ahead) ? [...new Set(s.ahead)].filter(i => Number.isInteger(i) && i > out.goal && i < GOALS.length) : [];
      if (!('dived' in s)) out.dived = out.best >= 400 ? 1 : 0;   // an older save: nobody gets that far without diving
      return out;
    } catch (e) { return null; }
  }

  g.Logic = { SKY_FROM, EGG, AWAY_RATE, create, landAt, feather, level, petPlus, bonus, income, price, buy, power, roll, metres, coinWorth, land, goal, goals, done, goalPay, claim, skyGain, newSky, tick, away, gift, hatch, load };
  if (typeof module !== 'undefined') module.exports = g.Logic;
})(globalThis);
