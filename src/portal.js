// The only place that knows about CrazyGames. Anywhere else every call does nothing, and nothing is loaded from outside.
(function (g) {
  let sdk = null, kit = false /* the save is in the site's store */, sure = false; const here = /(^|\.)crazygames\.com$/.test(location.hostname); let locale = here ? '' : null; const safe = f => { try { f && f(); } catch (e) { /* the game goes on without the site's kit */ } };
  // The site's own mute setting, now and at each change, also from a kit that came late.
  let muted = false, told = null; const mute = o => { muted = !!(o && o.muteAudio); told && told(muted); }, listen = () => { safe(() => mute(sdk.game.settings)); safe(() => sdk.game.addSettingsChangeListener(mute)); };
  const ready = here ? new Promise(done => {
    let late = false;   // a kit that comes after the game began may hear of the play, but its store, unread, is left alone
    const s = document.createElement('script'); s.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'; s.onerror = () => done();
    s.onload = async () => { try { await g.CrazyGames.SDK.init(); sdk = g.CrazyGames.SDK; listen(); kit = !late && !!sdk.data; if (!late) safe(() => { const l = sdk.user.systemInfo.locale; if (typeof l === 'string') locale = l; }); } catch (e) { sdk = null; } done(); }; document.head.append(s); setTimeout(() => { late = true; done(); }, 3000);
  }) : Promise.resolve();
  let playing = false;
  g.Portal = {
    // The site's language, such as 'vi-VN'. '': the site gave none in time, so English. null: no site, the browser's language decides
    get locale() { return locale; },
    ready, start() { if (!playing) { playing = true; safe(() => sdk && sdk.game.gameplayStart()); } }, stop() { if (playing) { playing = false; safe(() => sdk && sdk.game.gameplayStop()); } }, happy() { safe(() => sdk && sdk.game.happytime()); }, muting(f) { told = f; f(muted); },
    // The site keeps saves for signed-in players through its own store; elsewhere the browser's store is used.
    // Which one is settled at the first reading: if the site's store fails then, it is not touched during this visit. If it is only empty, a visit with a late kit may have left a save in the browser.
    // null: nothing is kept. undefined: it could not be read.
    get(k) {
      if (kit) try { const v = sdk.data.getItem(k); sure = true; if (v != null) return v; } catch (e) { if (sure) return undefined; kit = false; }
      try { return localStorage.getItem(k); } catch (e) { return kit ? null : undefined; }
    },
    set(k, v) { try { kit ? sdk.data.setItem(k, v) : localStorage.setItem(k, v); } catch (e) { /* play on without saving */ } },
  };
})(globalThis);
