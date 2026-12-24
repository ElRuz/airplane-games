// Shared by the menu and the phone check: saves every file, then confirms by looking.
async function offlineStatus(show) {
  if (!('serviceWorker' in navigator)) return show('unsupported');
  const check = async () => {
    // build.json lists every file of the build; the saved copy is used when offline.
    const { cache, files } = await (await fetch(new URL('build.json', offlineStatus.root))).json();
    const store = await caches.has(cache) ? await caches.open(cache) : null;
    const saved = store ? new Set((await store.keys()).map(r => r.url)) : new Set();
    const have = files.filter(f => saved.has(new URL(f, offlineStatus.root).href)).length;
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
  const offerUpdate = () => { if (reg.waiting && navigator.serviceWorker.controller) show('update', 0, 0, reg.waiting); };
  let quiet = 0;
  const timer = setInterval(async () => {
    try {
      if (await check()) { clearInterval(timer); offerUpdate(); return; }
    } catch (e) { /* offline before the first save finished */ }
    if (!reg.installing && !reg.active && ++quiet > 5) { clearInterval(timer); show('failed'); }
  }, 700);
  reg.addEventListener('updatefound', () => {
    const w = reg.installing;
    w && w.addEventListener('statechange', () => { if (w.state === 'installed') offerUpdate(); });
  });
  navigator.storage?.persist?.().catch(() => {});
}
offlineStatus.root = new URL('.', document.currentScript.src);
