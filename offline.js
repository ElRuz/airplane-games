// Shared by the menu and the phone check: saves every file, then confirms by looking.
// A new version is looked for when the page opens, when the app comes back on screen, and when asked.
async function offlineStatus(show) {
  if (!('serviceWorker' in navigator)) return show('unsupported');
  const count = async (cache, files) => {
    const saved = new Set((await (await caches.open(cache)).keys()).map(r => r.url));
    return files.filter(f => saved.has(new URL(f, offlineStatus.root).href)).length;
  };
  // build.json lists every file of the build; the saved copy is used when offline.
  const build = async () => (await fetch(new URL('build.json', offlineStatus.root))).json();
  const check = async () => {
    const { cache, files } = await build(), have = await caches.has(cache) ? await count(cache, files) : 0;
    show(have === files.length ? 'ready' : 'saving', have, files.length);
    return have === files.length;
  };
  let reg;
  try {
    reg = await navigator.serviceWorker.register(new URL('sw.js', offlineStatus.root), { updateViaCache: 'none' });
  } catch (e) {
    // Registering needs the network the first time only. The saved copy may still be complete.
    try { if (await check()) return; } catch (_) {}
    return show('failed');
  }
  let seen = null, tries = 0, again, whole = false, quiet = 0, asked = 0;
  const offer = () => { if (reg.waiting && navigator.serviceWorker.controller) show('update', 0, 0, reg); };
  const look = async () => { // returns 'new', 'same' or 'offline'
    asked = Date.now();
    try { await reg.update(); } catch (e) { return 'offline'; }
    return reg.installing || reg.waiting ? 'new' : 'same';
  };
  offlineStatus.look = look;
  // Follow a download, even one that began before this page opened.
  const follow = w => {
    if (!w || w === seen) return; seen = w;
    w.addEventListener('statechange', () => {
      if (w.state === 'installed') { tries = 0; offer(); }
      // It stopped halfway. What was saved stays saved, so trying again only fetches the rest.
      if (w.state === 'redundant' && whole && !reg.installing && !reg.waiting) {
        show('retry'); clearTimeout(again); if (tries < 8) again = setTimeout(look, Math.min(120000, 5000 * 2 ** tries++));
      }
    });
  };
  reg.addEventListener('updatefound', () => follow(reg.installing));
  const tick = async () => {
    follow(reg.installing);
    try {
      if (reg.installing && reg.active && whole) {
        const { cache, files } = await build(), next = (await caches.keys()).filter(k => k.startsWith('plane-games-v') && k !== cache).pop();
        if (next && reg.installing) show('getting', Math.min(await count(next, files), files.length), files.length);
      } else if (!whole && await check()) { whole = true; offer(); }
    } catch (e) { /* offline before the first save finished */ }
    if (!whole && !reg.installing && !reg.active && ++quiet > 5) { clearInterval(timer); show('failed'); }
  };
  const timer = setInterval(tick, 700);
  // The Home Screen app can stay open for days, so look again whenever it comes back.
  const back = () => { if (document.visibilityState === 'visible') { offer(); if (Date.now() - asked > 20000) look(); } };
  asked = Date.now(); document.addEventListener('visibilitychange', back); addEventListener('pageshow', e => { if (e.persisted) back(); }); setInterval(back, 300000);
  navigator.storage?.persist?.().catch(() => {});
}
offlineStatus.root = new URL('.', document.currentScript.src);
