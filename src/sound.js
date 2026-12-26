// All sounds and the soft music are made here. No files, no licences.
(function (g) {
  let late = null, ctx, out, mus, noise, on = true, wind, windGain, beat = 0, next = 0, timer, mood = 0;
  function wake() {
    if (ctx) { if (ctx.state !== 'running' && on) ctx.resume().catch(() => {}); return; } const A = g.AudioContext || g.webkitAudioContext; if (!A) return;
    try { ctx = new A(); ctx.onstatechange = () => { const l = late; if (!l || !ok()) return; late = null; if (Date.now() - l[2] < 300) safe(S[l[0]])(...l[1]); }; out = ctx.createGain(); out.gain.value = on ? .5 : 0; out.connect(ctx.destination); mus = ctx.createGain(); mus.gain.value = .16; mus.connect(out);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    wind = ctx.createBufferSource(); wind.buffer = noise; wind.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .6; windGain = ctx.createGain(); windGain.gain.value = 0; wind.connect(f).connect(windGain).connect(out); wind.start(); next = ctx.currentTime + .2; timer = setInterval(music, 120); } catch (e) { const half = ctx; ctx = null; try { half && half.close(); } catch (e) { /* silence, but the game plays */ } }
  }
  const ok = () => on && ctx && ctx.state === 'running';
  function env(v, t, len, to) { const e = ctx.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.exponentialRampToValueAtTime(v, t + .008); e.gain.exponentialRampToValueAtTime(.0001, t + len); e.connect(to || out); return e; }
  function tone(type, f, v, len, at = 0, f2, to) { const t = Math.max(ctx.currentTime, at > 1000 ? at - 1000 : ctx.currentTime + at), o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len); o.connect(env(v, t, len, to)); o.start(t); o.stop(t + len + .05); }
  function hiss(type, f, q, v, len, at = 0) { const t = ctx.currentTime + at, s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; s.connect(b).connect(env(v, t, len)); s.start(t, Math.random() * .5, len + .05); }
  // Four calm chords, plucked; the key follows the land.
  const CH = [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]], KEY = [0, 2, -3, 5, 3, -2, -5, 7, 4];
  function music() { if (!ok()) return; while (next < ctx.currentTime + .35) { const bar = Math.floor(beat / 8) % 4, c = CH[bar], k = 262 * Math.pow(2, KEY[mood] / 12), n = c[[0, 2, 1, 3, 2, 1, 3, 2][beat % 8]]; if (beat % 8 === 0) tone('triangle', k / 2 * Math.pow(2, c[0] / 12), .5, 1.6, 1000 + next, 0, mus); if (beat % 2 === 0 || (beat * 7 + bar) % 5 < 2) tone('sine', k * Math.pow(2, n / 12), .42, .55, 1000 + next, 0, mus); beat++; next += .24; } if (next < ctx.currentTime) next = ctx.currentTime + .1; }
  const S = {
    stretch(p) { tone('triangle', 90 + p * 130, .1, .07); }, fling() { hiss('bandpass', 900, .7, .5, .4); tone('triangle', 180, .3, .3, 0, 700); tone('sine', 90, .4, .2, 0, 50); },
    coin(n) { const f = 880 * Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][n % 8] / 12); tone('square', f, .045, .08); tone('square', f * 1.5, .045, .16, .05); }, ring() { hiss('bandpass', 1800, .8, .3, .4); [523, 784, 1047].forEach((f, i) => tone('triangle', f, .16, .25, i * .05)); },
    pet(r) { [659, 784, 988, 1319].slice(0, 2 + Math.min(2, r)).forEach((f, i) => tone('triangle', f, .2, .28, i * .07)); if (r > 2) [1568, 1976, 2349, 2637].forEach((f, i) => tone('sine', f, .1, .5, .25 + i * .08)); }, shroom() { tone('sine', 160, .5, .32, 0, 620); }, bump() { hiss('lowpass', 420, .7, .5, .12); tone('sine', 120, .35, .12, 0, 60); }, swoop() { hiss('bandpass', 1400, .9, .4, .5); tone('sawtooth', 220, .05, .35, 0, 880); },
    slide() { hiss('lowpass', 700, .6, .35, .5); }, buy() { tone('triangle', 523, .22, .1); tone('triangle', 784, .22, .18, .07); }, no() { tone('triangle', 180, .16, .12, 0, 140); }, land() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, .2, .5, i * .09)); }, goal() { [784, 988, 1175, 1568].forEach((f, i) => tone('square', f, .05, .2, i * .07)); }, sky() { for (let i = 0; i < 12; i++) tone('sine', 392 * Math.pow(2, i * 2 / 12), .12, .7, i * .08); },
  };
  const safe = f => (...a) => { try { f(...a); } catch (e) { /* never worth a crash */ } };
  g.Sound = { wake: safe(wake), play: safe((n, ...a) => { if (ok()) S[n](...a); else if (on && ctx) late = [n, a, Date.now()]; })   /* the fling that wakes the sound comes a moment before it runs */, set: safe(v => { on = v; if (ctx) { out.gain.setTargetAtTime(v ? .5 : 0, ctx.currentTime, .03); } }), get on() { return on; }, wind: safe(v => { if (ctx) windGain.gain.setTargetAtTime(v, ctx.currentTime, .12); }), mood(i) { mood = i; }, pause: safe(p => { if (ctx) p ? ctx.suspend() : on && ctx.resume().catch(() => {}); }) };
})(globalThis);
