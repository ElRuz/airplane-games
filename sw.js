// CACHE and FILES are filled in by build.mjs. FILES maps each path to a hash of its contents.
const CACHE = 'plane-games-vca6933f43e';
const FILES = {
 "check/": "fe3880ffedf70bb5",
 "games/arena-zero/art.js": "3eb0a1ed46dba84d",
 "games/arena-zero/audio.js": "f05926428612eb3f",
 "games/arena-zero/cover.png": "056adf3e69bf91a2",
 "games/arena-zero/game.json": "c9ebe0101fb0fe2d",
 "games/arena-zero/": "258e201e67369cb2",
 "games/arena-zero/lib/three-LICENSE.txt": "bfe119ea4fd413f5",
 "games/arena-zero/lib/three.min.js": "7175e388a30c1ad6",
 "games/arena-zero/main.js": "dd1f10e338ed9090",
 "games/arena-zero/maps.js": "c6991776e5b8b4f9",
 "games/arena-zero/sim.js": "4ee605725aa3087b",
 "games/arena-zero/topdown/audio.js": "8234d158793f3ab2",
 "games/arena-zero/topdown/game.js": "e73295f499c23f10",
 "games/arena-zero/topdown/": "47e297a7728822ff",
 "games/arena-zero/topdown/sim.js": "a05e0187324481dc",
 "games/bunker/art.js": "396ac02ea23749d6",
 "games/bunker/content.js": "cea7b200b3187b42",
 "games/bunker/cover.jpg": "8d97901dd896dc6a",
 "games/bunker/engine.js": "d4ef90ece443f090",
 "games/bunker/fonts/barlow-condensed-latin-500-normal.woff2": "460f141ec8f6c9a1",
 "games/bunker/fonts/barlow-condensed-latin-600-normal.woff2": "215a93c696f44203",
 "games/bunker/fonts/barlow-condensed-latin-700-normal.woff2": "3787a5a419171630",
 "games/bunker/fonts/courier-prime-latin-400-normal.woff2": "f09844e1f4fe9e67",
 "games/bunker/fonts/courier-prime-latin-700-normal.woff2": "5c7ae1cc9aae1834",
 "games/bunker/game.js": "b2471b41641f8b3c",
 "games/bunker/game.json": "4563d68c98c41197",
 "games/bunker/": "fdb80a4da117445c",
 "games/bunker/sound.js": "b82df3d6a964db70",
 "games/bunker/style.css": "9c7fef96067f0ecb",
 "games/elemental-duel/cover.jpg": "0c9c49e8c03f09c9",
 "games/elemental-duel/game.json": "87635a8ba8942ec8",
 "games/elemental-duel/": "f222a3af32c76be1",
 "games/first-spark/body.js": "b90d1c7e8523f2a6",
 "games/first-spark/c3.js": "642ed38e38b320c9",
 "games/first-spark/core.js": "0135b7ef9116a13a",
 "games/first-spark/cover.jpg": "4d1beb45357d5783",
 "games/first-spark/game.js": "adefb9a64fe2c45b",
 "games/first-spark/game.json": "a89d7dec4d1a177e",
 "games/first-spark/": "fa5871d69fd96231",
 "games/first-spark/life.js": "e12f37ca73dcb1ec",
 "games/first-spark/mini.js": "56b7b5c8adb3822b",
 "games/first-spark/r3.js": "db30da21dfc9c5bb",
 "games/first-spark/r4.js": "f0402c26ab90e3e7",
 "games/first-spark/render.js": "7ddc4a9c65e11721",
 "games/first-spark/style.css": "78ddea27f8baf290",
 "games/first-spark/three.min.js": "a7540aa0b0b550e2",
 "games/first-spark/ui.js": "4a2ec7c9721cea22",
 "games/first-spark/world.js": "9d86c3cb66e07eb2",
 "games/night-float/art.js": "c3fab06486834244",
 "games/night-float/cases.js": "fb6238a84287f537",
 "games/night-float/charts.js": "a0bead8761c99571",
 "games/night-float/cover.jpg": "562262108c6a5694",
 "games/night-float/duel.js": "4c9c8b6d5f27ce0e",
 "games/night-float/game.js": "fce5ff618663979e",
 "games/night-float/game.json": "9db5d48bd201a585",
 "games/night-float/img/edh.jpg": "0ca6dbc51260df2a",
 "games/night-float/img/em.jpg": "6f6e65135038ae57",
 "games/night-float/img/eye.jpg": "2ceb97bf9dae0e9a",
 "games/night-float/img/intus.jpg": "2d4744004cc6abcc",
 "games/night-float/img/kd.jpg": "2316911daedf2224",
 "games/night-float/img/nf.jpg": "69ac50869cb74a9e",
 "games/night-float/img/pe.jpg": "0fd9715f682ba02c",
 "games/night-float/img/ptx.jpg": "0b9e96715b1ed5dc",
 "games/night-float/img/pyl.jpg": "50e05f22c4c6f39e",
 "games/night-float/img/scfe.jpg": "49359e17a895dada",
 "games/night-float/img/stroke.jpg": "5d3dcf1b102446ec",
 "games/night-float/img/volv.jpg": "8955e07e4ff58f4f",
 "games/night-float/": "af0dda94ea5a3892",
 "games/night-float/media.js": "59819e0d02f39a5e",
 "games/night-float/sound.js": "8837eeea644cfae9",
 "games/night-float/style.css": "7f4433595fa2c8ad",
 "games/oathbound/cover.jpg": "4264f35b932245ae",
 "games/oathbound/engine.js": "c3386e5bf43ede70",
 "games/oathbound/game.js": "94aca24ef5e3f8f3",
 "games/oathbound/game.json": "cc42bbca37de9491",
 "games/oathbound/": "4ebc9d668c755627",
 "games/oathbound/lib/three-LICENSE.txt": "bfe119ea4fd413f5",
 "games/oathbound/lib/three.min.js": "7175e388a30c1ad6",
 "games/oathbound/minis.js": "691ea363c0e12ddb",
 "games/oathbound/portraits.js": "3f8be247d27b504b",
 "games/oathbound/scene3d.js": "be6a72fbbe4e1ae8",
 "games/oathbound/style.css": "84b7421fd1fc632f",
 "games/oathbound/tales.js": "4ea7d97e66569678",
 "games/shadow-courier/cover.jpg": "371fb769d3e71fca",
 "games/shadow-courier/game.json": "2ee2d48153bdbcf9",
 "games/shadow-courier/": "26abc53ab0fa63b0",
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
 "games/twinlock/core.js": "e4c84a4cc6f56827",
 "games/twinlock/cover.jpg": "f4a5864a449f5bf7",
 "games/twinlock/devices.js": "0e0a172bc31758dc",
 "games/twinlock/devices2.js": "485c2c139701876f",
 "games/twinlock/fonts/text500.woff2": "55b61d22cc7afd0b",
 "games/twinlock/fonts/text800.woff2": "93e1e6c3b5ee009a",
 "games/twinlock/fonts/title.woff2": "e817800b464d038e",
 "games/twinlock/game.js": "cebf06c28a044fc5",
 "games/twinlock/game.json": "6ac47ea916a4fbb1",
 "games/twinlock/glyphs.js": "91cf7252387a842c",
 "games/twinlock/icons.js": "507ee9bdd36ba9ff",
 "games/twinlock/": "7df9110bb2f0f891",
 "games/twinlock/lib/three-LICENSE.txt": "bfe119ea4fd413f5",
 "games/twinlock/lib/three.min.js": "7175e388a30c1ad6",
 "games/twinlock/puzzles.js": "1b36064e02287037",
 "games/twinlock/scrolls.js": "a9a6f5f50d351556",
 "games/twinlock/stage.js": "5ac82ee1cc3a3978",
 "games/twinlock/story.js": "d8b67571aad476a4",
 "games/twinlock/style.css": "c6319c4450e8256c",
 "icon.png": "ed3491eb9d0fac0a",
 "./": "7e8c588303bb62a9",
 "manifest.webmanifest": "980ade8d6c0e943b",
 "offline.js": "3eaa28ea876c2efd",
 "build.json": "plane-games-vca6933f43e"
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
