// The only place that knows about CrazyGames. Anywhere else every call does nothing, and nothing is loaded from outside.
(function (g) {
  let sdk = null; const here = /(^|\.)crazygames\.com$/.test(location.hostname), safe = f => { try { f && f(); } catch (e) { /* the game goes on without the site's kit */ } };
  const ready = here ? new Promise(done => {
    const s = document.createElement('script'); s.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'; s.onerror = () => done();
    s.onload = async () => { try { await g.CrazyGames.SDK.init(); sdk = g.CrazyGames.SDK; } catch (e) { sdk = null; } done(); }; document.head.append(s); setTimeout(done, 3000);
  }) : Promise.resolve();
  let playing = false;
  g.Portal = {
    ready, start() { if (!playing) { playing = true; safe(() => sdk && sdk.game.gameplayStart()); } }, stop() { if (playing) { playing = false; safe(() => sdk && sdk.game.gameplayStop()); } }, happy() { safe(() => sdk && sdk.game.happytime()); },
    // The site keeps saves for signed-in players through its own store; elsewhere the browser's store is used.
    get(k) { try { return sdk && sdk.data ? sdk.data.getItem(k) : localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { sdk && sdk.data ? sdk.data.setItem(k, v) : localStorage.setItem(k, v); } catch (e) { /* play on without saving */ } },
  };
})(globalThis);
