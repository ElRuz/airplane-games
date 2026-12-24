// CACHE and FILES are filled in by build.mjs. FILES maps each path to a hash of its contents.
const CACHE = 'plane-games-vebc3bfdb7a';
const FILES = {
 "check/": "fe3880ffedf70bb5",
 "games/arena-zero/art.js": "774858de4e2cd1a3",
 "games/arena-zero/audio.js": "f05926428612eb3f",
 "games/arena-zero/cover.png": "8dde4fc40b092db1",
 "games/arena-zero/game.json": "c9ebe0101fb0fe2d",
 "games/arena-zero/": "b035c66158cd21c7",
 "games/arena-zero/lib/three-LICENSE.txt": "bfe119ea4fd413f5",
 "games/arena-zero/lib/three.min.js": "7175e388a30c1ad6",
 "games/arena-zero/main.js": "6e059a18f4a9cd73",
 "games/arena-zero/maps.js": "c6991776e5b8b4f9",
 "games/arena-zero/sim.js": "9d9f907df71d6c69",
 "games/arena-zero/topdown/audio.js": "8234d158793f3ab2",
 "games/arena-zero/topdown/game.js": "e73295f499c23f10",
 "games/arena-zero/topdown/": "47e297a7728822ff",
 "games/arena-zero/topdown/sim.js": "a05e0187324481dc",
 "games/elemental-duel/cover.jpg": "0c9c49e8c03f09c9",
 "games/elemental-duel/game.json": "87635a8ba8942ec8",
 "games/elemental-duel/": "f222a3af32c76be1",
 "games/first-spark/body.js": "019b4177607d5715",
 "games/first-spark/core.js": "dd1c3fc79359696d",
 "games/first-spark/cover.jpg": "62a2237ba45309a3",
 "games/first-spark/game.js": "4a840cb7a215787e",
 "games/first-spark/game.json": "c5982b558d28c6ac",
 "games/first-spark/": "79c75929d97d5c67",
 "games/first-spark/mini.js": "56b7b5c8adb3822b",
 "games/first-spark/render.js": "cfb6c448a3642664",
 "games/first-spark/style.css": "170675a80acf33eb",
 "games/first-spark/ui.js": "f062ddf8bd7192bf",
 "games/first-spark/world.js": "67b4d30b7ff02367",
 "games/shadow-courier/cover.jpg": "371fb769d3e71fca",
 "games/shadow-courier/game.json": "2ee2d48153bdbcf9",
 "games/shadow-courier/": "332ba52659d3e107",
 "games/spell-draw/art.js": "04216eb9eda4d559",
 "games/spell-draw/cover.jpg": "773c0bef98b3fcda",
 "games/spell-draw/engine.js": "a9c78b091156b724",
 "games/spell-draw/game.js": "fdc3f8deb879d0bd",
 "games/spell-draw/game.json": "32f7b8f592530ec5",
 "games/spell-draw/": "5248860c13b38970",
 "games/spell-draw/progress.js": "b3840d4813f5050b",
 "games/spell-draw/runes.js": "23540f58ffa3dd01",
 "games/spell-draw/sound.js": "250a33268e0d3274",
 "games/titan-towers/cover.jpg": "34c95a0bf8017ce1",
 "games/titan-towers/game.json": "b3dc6bdd97f89e5e",
 "games/titan-towers/": "fe08b33cf5280eb3",
 "icon.png": "ed3491eb9d0fac0a",
 "./": "913b7ddbf2435ca6",
 "manifest.webmanifest": "980ade8d6c0e943b",
 "offline.js": "3eaa28ea876c2efd",
 "build.json": "plane-games-vebc3bfdb7a"
};
const url = f => new URL(f, self.registration.scope).href;

self.addEventListener('install', e => e.waitUntil((async () => {
  const store = await caches.open(CACHE);
  const old = (await caches.keys()).filter(k => k.startsWith('plane-games-v') && k !== CACHE);
  const queue = Object.entries(FILES);
  const worker = async () => {
    for (let item; (item = queue.shift());) {
      const [file, hash] = item;
      if (await store.match(url(file))) continue;
      // Reuse an unchanged file from the previous version instead of downloading it again.
      let res;
      for (const k of old) {
        const hit = await (await caches.open(k)).match(url(file));
        if (hit && hit.headers.get('x-hash') === hash) { res = hit; break; }
      }
      if (!res) {
        const net = await fetch(url(file), { cache: 'reload' });
        if (!net.ok) throw new Error(file + ' ' + net.status);
        const headers = new Headers({ 'x-hash': hash });
        if (net.headers.get('content-type')) headers.set('content-type', net.headers.get('content-type'));
        res = new Response(await net.arrayBuffer(), { headers });
      }
      await store.put(url(file), res);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('plane-games-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

// The menu sends this when the player taps Update, so a game is never swapped mid-play.
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(self.registration.scope)) return;
  u.search = ''; u.hash = '';
  if (u.pathname.endsWith('/index.html')) u.pathname = u.pathname.slice(0, -10);
  e.respondWith((async () => {
    const hit = await (await caches.open(CACHE)).match(u.href);
    if (!hit) return fetch(e.request);
    // Safari asks for sound and video in pieces and rejects a whole file as the answer.
    const m = /^bytes=(\d+)-(\d*)$/.exec(e.request.headers.get('range') || '');
    if (!m) return hit;
    const buf = await hit.arrayBuffer(), from = +m[1], to = Math.min(m[2] ? +m[2] : Infinity, buf.byteLength - 1);
    if (from > to) return new Response(null, { status: 416, headers: { 'content-range': `bytes */${buf.byteLength}` } });
    return new Response(buf.slice(from, to + 1), { status: 206, headers: {
      'content-type': hit.headers.get('content-type') || 'application/octet-stream',
      'content-range': `bytes ${from}-${to}/${buf.byteLength}`, 'content-length': String(to - from + 1), 'accept-ranges': 'bytes' } });
  })());
});
