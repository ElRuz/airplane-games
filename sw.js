// CACHE and FILES are filled in by build.mjs. FILES maps each path to a hash of its contents.
const CACHE = 'plane-games-v966c65ee91';
const FILES = {
 "check/": "bb8c74eb2c4504cc",
 "common.js": "418c2768fd82835d",
 "games/arena-zero/art.js": "58f35603087642ad",
 "games/arena-zero/audio.js": "da55d413f39e8b96",
 "games/arena-zero/cover.png": "eb842d3f12049bdd",
 "games/arena-zero/game.json": "49d4b448e89b36e4",
 "games/arena-zero/": "6028ab946f94b63b",
 "games/arena-zero/lang.js": "bba00da84ee06988",
 "games/arena-zero/lib/three-LICENSE.txt": "bfe119ea4fd413f5",
 "games/arena-zero/lib/three.min.js": "7175e388a30c1ad6",
 "games/arena-zero/main.js": "07de9033112d2a0a",
 "games/arena-zero/maps.js": "9eecb16efe3c41bd",
 "games/arena-zero/modes.js": "7e09853ccd791b86",
 "games/arena-zero/padguide.js": "d3cd78fe2a60095e",
 "games/arena-zero/sim.js": "a52d8454751ac4d3",
 "games/arena-zero/topdown/audio.js": "8234d158793f3ab2",
 "games/arena-zero/topdown/game.js": "e73295f499c23f10",
 "games/arena-zero/topdown/": "47e297a7728822ff",
 "games/arena-zero/topdown/sim.js": "a05e0187324481dc",
 "games/arena-zero/words.js": "0c2f08fcd6ff89ac",
 "games/bunker/art.js": "0f4970fe579840c8",
 "games/bunker/content.js": "04bade26c15cc1b9",
 "games/bunker/cover.jpg": "8d97901dd896dc6a",
 "games/bunker/engine.js": "e866fe207fa13fc6",
 "games/bunker/fonts/barlow-condensed-latin-500-normal.woff2": "460f141ec8f6c9a1",
 "games/bunker/fonts/barlow-condensed-latin-600-normal.woff2": "215a93c696f44203",
 "games/bunker/fonts/barlow-condensed-latin-700-normal.woff2": "3787a5a419171630",
 "games/bunker/fonts/courier-prime-latin-400-normal.woff2": "f09844e1f4fe9e67",
 "games/bunker/fonts/courier-prime-latin-700-normal.woff2": "5c7ae1cc9aae1834",
 "games/bunker/fonts/fira-sans-condensed-cyrillic-500-normal.woff2": "8cbeef86156dede9",
 "games/bunker/fonts/fira-sans-condensed-cyrillic-600-normal.woff2": "ac9bef32c39dadf7",
 "games/bunker/fonts/fira-sans-condensed-cyrillic-700-normal.woff2": "44a1d8e5f606eb56",
 "games/bunker/fonts/ibm-plex-mono-cyrillic-400-normal.woff2": "1431edf60f08a3d3",
 "games/bunker/fonts/ibm-plex-mono-cyrillic-700-normal.woff2": "c1aafc728443dce7",
 "games/bunker/game.js": "8b6be65c00daf3b7",
 "games/bunker/game.json": "cab85ab49d0663ed",
 "games/bunker/": "8131ffc953c5726b",
 "games/bunker/more.js": "c7591b7dc28e0aa4",
 "games/bunker/ru.js": "f2a59a1496949a55",
 "games/bunker/sound.js": "b82df3d6a964db70",
 "games/bunker/strings.js": "1e78ae1c04aebd2a",
 "games/bunker/style.css": "376f3908f2a3db15",
 "games/city-story/audio.js": "9437864cbb8bbc3d",
 "games/city-story/ch1.js": "12c9bed5f7e9aa04",
 "games/city-story/ch2.js": "1429bf850a1e78f2",
 "games/city-story/ch3.js": "5e7b602fa549144e",
 "games/city-story/ch4.js": "584205277fdb7e50",
 "games/city-story/ch5.js": "2075ef47d5d11c4f",
 "games/city-story/ch6.js": "f0bc8e641b56e474",
 "games/city-story/ch7.js": "f70d498ededa5756",
 "games/city-story/ch8.js": "8172be73ecbd6e6a",
 "games/city-story/core.js": "af78c1d3f9253876",
 "games/city-story/cover.jpg": "1b088c951a1ebc23",
 "games/city-story/fonts/b500-cyrillic.woff2": "0c34b19185217346",
 "games/city-story/fonts/b500-latin.woff2": "55b61d22cc7afd0b",
 "games/city-story/fonts/b700-cyrillic.woff2": "21a8f6948e4afc20",
 "games/city-story/fonts/b700-latin.woff2": "5acd19a588614d23",
 "games/city-story/fonts/t-cyrillic.woff2": "c0207a8203b9b1ba",
 "games/city-story/fonts/t-latin.woff2": "1f486411fd520f64",
 "games/city-story/game.js": "ea1c8c9718bc6218",
 "games/city-story/game.json": "79b2cd3dc5212c66",
 "games/city-story/": "b82f0a7d493a96e9",
 "games/city-story/kinds.js": "f21b696115754cbc",
 "games/city-story/kit.js": "802980e47c563c17",
 "games/city-story/lib/three-LICENSE.txt": "bfe119ea4fd413f5",
 "games/city-story/lib/three.min.js": "7175e388a30c1ad6",
 "games/city-story/logic.js": "66a900a88a4048d0",
 "games/city-story/style.css": "e252aeb278a22f52",
 "games/city-story/world.js": "fd6acbce82d9242a",
 "games/elemental-duel/cover.jpg": "0c9c49e8c03f09c9",
 "games/elemental-duel/game.json": "b36e1e08c93aa4d2",
 "games/elemental-duel/": "610de36b096e9e73",
 "games/escape-rooms/cover.jpg": "a3dfdae583bf0388",
 "games/escape-rooms/duo.js": "5a1fce5dd998c08c",
 "games/escape-rooms/fonts/jost-cyrillic-400.woff2": "9e5bf9b5addbb3f3",
 "games/escape-rooms/fonts/jost-cyrillic-600.woff2": "ba85e3fea8dfba2b",
 "games/escape-rooms/fonts/jost-latin-400.woff2": "f94cffda16515fbb",
 "games/escape-rooms/fonts/jost-latin-600.woff2": "d0487d684596edca",
 "games/escape-rooms/fonts/yes-cyrillic.woff2": "9cffb38567d540ee",
 "games/escape-rooms/fonts/yes-latin.woff2": "593184b5936b6c88",
 "games/escape-rooms/game.js": "d12d30a71454b819",
 "games/escape-rooms/game.json": "cba84c11f26796a9",
 "games/escape-rooms/icons.js": "64ffa9a8b92004d2",
 "games/escape-rooms/": "36c895d340177014",
 "games/escape-rooms/kinds1.js": "c0155ee0ab6b591b",
 "games/escape-rooms/kinds2.js": "2cd294e29a03a568",
 "games/escape-rooms/kinds3.js": "91d753f701907f3b",
 "games/escape-rooms/kinds4.js": "9794c2048c38414f",
 "games/escape-rooms/kit3d.js": "57227d1325a6a25f",
 "games/escape-rooms/lib/three-LICENSE.txt": "bfe119ea4fd413f5",
 "games/escape-rooms/lib/three.min.js": "7175e388a30c1ad6",
 "games/escape-rooms/play.js": "e93b2cbd31bb8228",
 "games/escape-rooms/rooms1.js": "bbbb4ccd772a4506",
 "games/escape-rooms/rooms2.js": "51a2e50190c32b26",
 "games/escape-rooms/rooms3.js": "6e4b84c2e92d7e65",
 "games/escape-rooms/rooms4.js": "b0258eeca2b29c43",
 "games/escape-rooms/rooms5.js": "bd675b3ada534c71",
 "games/escape-rooms/rooms6.js": "e0aba09e2072edd2",
 "games/escape-rooms/sound.js": "b840146b61a54f9b",
 "games/escape-rooms/style.css": "03204d106680216d",
 "games/escape-rooms/util.js": "dbec15f28d6cbf9a",
 "games/first-spark/body.js": "b90d1c7e8523f2a6",
 "games/first-spark/c3.js": "4b9aeee9e41fa634",
 "games/first-spark/core.js": "720dd7379a5af733",
 "games/first-spark/cover.jpg": "4d1beb45357d5783",
 "games/first-spark/game.js": "f686ad10ea0218ff",
 "games/first-spark/game.json": "5023202c18c9fb9d",
 "games/first-spark/": "09aedd557a947885",
 "games/first-spark/lang.js": "a4c32cf5aecf8b89",
 "games/first-spark/life.js": "e12f37ca73dcb1ec",
 "games/first-spark/mini.js": "56b7b5c8adb3822b",
 "games/first-spark/padguide-ru.js": "9468f59e884980a4",
 "games/first-spark/padguide.js": "098cacf63bb83105",
 "games/first-spark/padpages.js": "c9c5aee17267ebfd",
 "games/first-spark/r3.js": "9ea1fc7070b2be6c",
 "games/first-spark/r4.js": "f0402c26ab90e3e7",
 "games/first-spark/render.js": "7ddc4a9c65e11721",
 "games/first-spark/ru.js": "7fb03431f25339ad",
 "games/first-spark/style.css": "6713a12724e180a6",
 "games/first-spark/three.min.js": "a7540aa0b0b550e2",
 "games/first-spark/ui.js": "06096f2e62b7a5f4",
 "games/first-spark/wild.js": "e9acce72fa885959",
 "games/first-spark/world.js": "9d86c3cb66e07eb2",
 "games/island-settlers/ai.js": "1bef29669fdaefa7",
 "games/island-settlers/art.js": "47384ebcc9167b27",
 "games/island-settlers/board3d.js": "ecdc74c45c31df8f",
 "games/island-settlers/cover.jpg": "dcc4a9ec2e3eaf68",
 "games/island-settlers/engine.js": "1d08eac1bb34aec0",
 "games/island-settlers/fonts/c500-cyrillic.woff2": "9bd2a43f57eaa4e3",
 "games/island-settlers/fonts/c500-latin.woff2": "1ff086a5b07c55c5",
 "games/island-settlers/fonts/c700-cyrillic.woff2": "1dcb82770cb3dd04",
 "games/island-settlers/fonts/c700-latin.woff2": "2e9b5f89d07e1eec",
 "games/island-settlers/fonts/c800-cyrillic.woff2": "1be2729373bedbc5",
 "games/island-settlers/fonts/c800-latin.woff2": "def29b9381a03ab9",
 "games/island-settlers/fonts/d-cyrillic.woff2": "989e00154624c25c",
 "games/island-settlers/fonts/d-latin.woff2": "ef76f5b653a019cd",
 "games/island-settlers/game.json": "922fc8ebadf2954f",
 "games/island-settlers/": "9fb60e9addbe51fa",
 "games/island-settlers/lang.js": "a4c32cf5aecf8b89",
 "games/island-settlers/lib/three-LICENSE.txt": "8b378ebe60e2fe50",
 "games/island-settlers/lib/three.min.js": "4a8aa5161d73e7aa",
 "games/island-settlers/padguide-ru.js": "9468f59e884980a4",
 "games/island-settlers/padguide.js": "098cacf63bb83105",
 "games/island-settlers/sound.js": "70e6b22c0aedc3d8",
 "games/island-settlers/style.css": "5f945beefc89d97f",
 "games/island-settlers/text.js": "baae145eec8bb230",
 "games/island-settlers/ui.js": "ae96edc0f9c64035",
 "games/night-float/art.js": "c3fab06486834244",
 "games/night-float/cases.js": "566c23d664eea928",
 "games/night-float/charts.js": "afaaca68bfdcdc91",
 "games/night-float/cover.jpg": "9b8367c6f89cd33c",
 "games/night-float/duel.js": "e99b5a8053a1c0eb",
 "games/night-float/game.js": "0535d5244b8471b0",
 "games/night-float/game.json": "0a5fe693658afac3",
 "games/night-float/img/edh.jpg": "c6d1e2f5c95e7785",
 "games/night-float/img/em.jpg": "fb01bfef5d1bc09a",
 "games/night-float/img/eye.jpg": "b990d83199090d07",
 "games/night-float/img/intus.jpg": "534ba960b6d55791",
 "games/night-float/img/kd.jpg": "1046291b29e2c48f",
 "games/night-float/img/nf.jpg": "cf931db095e9820e",
 "games/night-float/img/pe.jpg": "5a8830a990a9a05e",
 "games/night-float/img/ptx.jpg": "3a471e98a831714f",
 "games/night-float/img/pyl.jpg": "6b42cafe187a2932",
 "games/night-float/img/scfe.jpg": "879be724d90be8aa",
 "games/night-float/img/stroke.jpg": "514edae444c21f79",
 "games/night-float/img/volv.jpg": "72d8659c77f7fd76",
 "games/night-float/": "589f9e150d9fb6f6",
 "games/night-float/lab.js": "1874dd3ae8fa391f",
 "games/night-float/labdata.js": "f539441d18b72972",
 "games/night-float/leveldata.js": "aaff18ca6cf8909b",
 "games/night-float/levels.js": "d9f4d670de636bbe",
 "games/night-float/media.js": "21feeeea860f7e86",
 "games/night-float/pad.js": "346854aa803da794",
 "games/night-float/sound.js": "8837eeea644cfae9",
 "games/night-float/style.css": "96cf8dcaaac4768d",
 "games/number-tiles/ai.js": "d9a2e054b98b3566",
 "games/number-tiles/cover.jpg": "5766fc4cc3f36277",
 "games/number-tiles/fonts/LICENSE.txt": "472cbe7c25441df6",
 "games/number-tiles/fonts/philosopher-cyrillic-700-normal.woff2": "01c4836416673790",
 "games/number-tiles/fonts/philosopher-latin-700-normal.woff2": "a389e4cd24a43f55",
 "games/number-tiles/fonts/rubik-cyrillic-500-normal.woff2": "e5b182306a4a4218",
 "games/number-tiles/fonts/rubik-cyrillic-700-normal.woff2": "5a01bc29908f1847",
 "games/number-tiles/fonts/rubik-latin-500-normal.woff2": "e55ac30273ff4f0d",
 "games/number-tiles/fonts/rubik-latin-700-normal.woff2": "e42ba8b51c2e699a",
 "games/number-tiles/game.js": "ee9ecb4a73444965",
 "games/number-tiles/game.json": "2d4f89dd85ef77e5",
 "games/number-tiles/": "e6b13464305267ef",
 "games/number-tiles/lang.js": "a4c32cf5aecf8b89",
 "games/number-tiles/padguide-ru.js": "9468f59e884980a4",
 "games/number-tiles/padguide.js": "098cacf63bb83105",
 "games/number-tiles/rules.js": "11f4599216b26ee9",
 "games/number-tiles/style.css": "049c0efaaeb446b3",
 "games/number-tiles/words.js": "c8c4f4bf239efca1",
 "games/oathbound/cover.jpg": "4264f35b932245ae",
 "games/oathbound/engine.js": "380410716f4adafe",
 "games/oathbound/engine1.js": "6b10607e260b25c6",
 "games/oathbound/game.js": "ffab3d35a81f5422",
 "games/oathbound/game.json": "6b2158fe885e6551",
 "games/oathbound/": "008420608aa8e126",
 "games/oathbound/lib/three-LICENSE.txt": "bfe119ea4fd413f5",
 "games/oathbound/lib/three.min.js": "7175e388a30c1ad6",
 "games/oathbound/minis.js": "a7b1533ad3cfee12",
 "games/oathbound/pad.js": "3e4f08fa530f8a53",
 "games/oathbound/portraits.js": "3f8be247d27b504b",
 "games/oathbound/scene3d.js": "3edcc37634665253",
 "games/oathbound/style.css": "e9929055e98151b3",
 "games/oathbound/tales.js": "5b8e5ed2816db8d6",
 "games/oathbound/tales_ru.js": "deb63985fcb43c11",
 "games/shadow-courier/cover.jpg": "371fb769d3e71fca",
 "games/shadow-courier/game.json": "4cb328b7a2b8effc",
 "games/shadow-courier/": "78fe2d0684c2eb87",
 "games/spell-draw/art.js": "e1dd85268f89c8ec",
 "games/spell-draw/cover.jpg": "773c0bef98b3fcda",
 "games/spell-draw/engine.js": "d296ed4aa84511ac",
 "games/spell-draw/game.js": "33bb973e03232f4d",
 "games/spell-draw/game.json": "0f7dd53f378552a7",
 "games/spell-draw/": "e6af31aea81f15c2",
 "games/spell-draw/progress.js": "bb5cda98d084d3eb",
 "games/spell-draw/ru.js": "64f1f256e32476e6",
 "games/spell-draw/runes.js": "23540f58ffa3dd01",
 "games/spell-draw/sound.js": "250a33268e0d3274",
 "games/spell-draw/story.js": "724762b282ddab73",
 "games/titan-towers/cover.jpg": "34c95a0bf8017ce1",
 "games/titan-towers/game.json": "b6a8385e49f07cc3",
 "games/titan-towers/": "af6a687d1c0fb7ef",
 "games/twinlock/core.js": "d16d1d6562f08dd6",
 "games/twinlock/cover.jpg": "f4a5864a449f5bf7",
 "games/twinlock/devices.js": "0f51eaf6bca6876b",
 "games/twinlock/devices2.js": "28a4f85c183fece5",
 "games/twinlock/fonts/cyr500.woff2": "0c34b19185217346",
 "games/twinlock/fonts/cyr800.woff2": "d64d01ea621334a1",
 "games/twinlock/fonts/text500.woff2": "55b61d22cc7afd0b",
 "games/twinlock/fonts/text800.woff2": "93e1e6c3b5ee009a",
 "games/twinlock/fonts/title.woff2": "e817800b464d038e",
 "games/twinlock/game.js": "a949b191c3881fef",
 "games/twinlock/game.json": "1f4053efc949978d",
 "games/twinlock/glyphs.js": "91cf7252387a842c",
 "games/twinlock/icons.js": "507ee9bdd36ba9ff",
 "games/twinlock/": "f99b18885c750156",
 "games/twinlock/lang.js": "5664e0c2a2e2d517",
 "games/twinlock/lib/three-LICENSE.txt": "bfe119ea4fd413f5",
 "games/twinlock/lib/three.min.js": "7175e388a30c1ad6",
 "games/twinlock/pad.js": "c09a948ad12f2b46",
 "games/twinlock/puzzles.js": "e2af80a58b75fd31",
 "games/twinlock/scrolls.js": "df9e588ff5c08a75",
 "games/twinlock/stage.js": "5ac82ee1cc3a3978",
 "games/twinlock/story.js": "69eded15b9bdcf7b",
 "games/twinlock/style.css": "42b0bc8563e32fc4",
 "icon.png": "ed3491eb9d0fac0a",
 "./": "21bbc3de55b82951",
 "manifest.webmanifest": "980ade8d6c0e943b",
 "offline.js": "3eaa28ea876c2efd",
 "build.json": "plane-games-v966c65ee91"
};
const sha = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16);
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
        // ?v= skips older copies held by the web host. The hash check stops two versions being mixed
        // when a new one is published during the download; the phone then retries on the next open.
        const net = await fetch(url(file) + '?v=' + hash, { cache: 'reload' });
        if (!net.ok) throw new Error(file + ' ' + net.status);
        const body = await net.arrayBuffer();
        if (file !== 'build.json' && await sha(body) !== hash) throw new Error(file + ' changed during the download');
        if (file === 'build.json' && JSON.parse(new TextDecoder().decode(body)).cache !== CACHE) throw new Error('newer version published');
        const headers = new Headers({ 'x-hash': hash });
        if (net.headers.get('content-type')) headers.set('content-type', net.headers.get('content-type'));
        res = new Response(body, { headers });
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
