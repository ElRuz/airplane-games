'use strict';
// Two devices, one game, no internet. Source: games-src/shared/link/link.js; each game gets a copy.
// The game always sends its whole state, so a missed message can never leave the two devices different.
// Two ways to carry it: a code on the screen that the other camera reads, or, inside the Plane Link app, Bluetooth.
// Link.setup({ key, code, theme, onstate(data, me, joined), onstatus() }); Link.create(); Link.send(data, name); Link.scan(name); Link.join(); Link.show(name)
const Link = (() => {
  const VER = 1, CAP = 560, RU = () => !!(window.Lang && Lang.ru), T = (en, ru) => RU() ? ru : en;
  const native = window.PlaneNative || null; let C = null, R = null, box = null, stream = null, loop = 0, cyc = 0, status = 'off', lastName = '', mode = '', wake = null;
  const store = () => { try { R ? localStorage.setItem(C.key + 'link', JSON.stringify(R)) : localStorage.removeItem(C.key + 'link'); } catch (e) {} };
  const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');

  // ---------- bytes ----------
  async function squeeze(b, on) { const s = new Blob([b]).stream().pipeThrough(on ? new CompressionStream('deflate-raw') : new DecompressionStream('deflate-raw')); return new Uint8Array(await new Response(s).arrayBuffer()); }
  const crc = b => { let c = 0xffff; for (const x of b) { c ^= x << 8; for (let i = 0; i < 8; i++) c = c & 0x8000 ? (c << 1 ^ 0x1021) & 0xffff : c << 1 & 0xffff; } return c; };
  // a frame: 'P' 'L', version, part, parts, check of the whole message (2 bytes), then its share of the bytes
  async function frames(msg) { const b = await squeeze(new TextEncoder().encode(JSON.stringify(msg)), true), n = Math.ceil(b.length / CAP), k = crc(b), z = Math.ceil(b.length / n), out = []; for (let i = 0; i < n; i++) { const p = b.subarray(i * z, (i + 1) * z), f = new Uint8Array(7 + p.length); f.set([80, 76, VER, i, n, k >> 8, k & 255]); f.set(p, 7); out.push(f); } return out; }
  function collector() { let k = -1, n = 0, got = []; return { get n() { return n; }, get have() { return got.filter(Boolean).length; }, async add(f) { // gives the message once every part is there
    if (!f || f.length < 8 || f[0] !== 80 || f[1] !== 76) return { err: 'other' }; if (f[2] !== VER) return { err: 'version' }; const c = f[5] << 8 | f[6]; if (c !== k || n !== f[4]) { k = c; n = f[4]; got = []; } got[f[3]] = f.slice(7); if (this.have < n) return null;
    const b = new Uint8Array(got.reduce((s, p) => s + p.length, 0)); let o = 0; for (const p of got) { b.set(p, o); o += p.length; } if (crc(b) !== k) { got = []; return null; } try { return { msg: JSON.parse(new TextDecoder().decode(await squeeze(b, false))) }; } catch (e) { return { err: 'version' }; } } }; }

  // ---------- which message counts ----------
  function take(m, joining) { // returns '' when the message was used, or why not
    if (!m || m.v !== VER) return 'version'; if (m.g !== C.code) return 'game'; const same = R && R.i === m.i;
    if (same && !joining) { if (m.f === R.me) return 'own'; if (m.s <= R.s) return 'old'; } else if (!joining) return 'match'; else if (same && m.f === R.me) return 'own'; else if (same && m.s < R.s) return 'old';
    R = { i: m.i, s: m.s, me: 1 - m.f, d: null }; store(); keepAwake(); C.onstate(m.d, R.me, !same); return '';
  }
  const pack = () => ({ v: VER, g: C.code, i: R.i, s: R.s, f: R.me, d: R.d });

  // ---------- Bluetooth, only inside the app ----------
  const live = () => !!native && status === 'linked', post = m => native.post({ op: 'send', data: JSON.stringify(m) });
  function radio(host) { if (native) { try { localStorage.setItem('plane-link-host', host ? '1' : '0'); } catch (e) {} native.post({ op: host ? 'host' : 'join' }); } }
  if (native) native.on = (e, d) => {
    if (e === 'state') { status = d; if (!C) return; if (d === 'linked') { post({ v: VER, hello: 1, g: C.code }); if (R && R.d) post(pack()); } if (mode === 'pair') pair(); C.onstatus && C.onstatus(d); }
    if (e === 'msg' && C) { let m; try { m = JSON.parse(d); } catch (x) { return; } if (m.hello) { if (m.g === C.code && R && R.d) post(pack()); return; } const r = take(m, mode === 'pair' && joining || !R); if (!r) close(); else if (r === 'match' && mode !== 'pair') { C.oninvite && C.oninvite(() => { if (!take(m, true)) close(); }); } }
  };
  let joining = false;
  function pair() { // waiting for the other device to come close
    const w = { off: '', looking: joining ? T('Looking for the other device…', 'Ищу второе устройство…') : T('Waiting for the other device…', 'Жду второе устройство…'), linked: joining ? T('Linked. Waiting for the game…', 'Связь есть. Жду игру…') : T('Linked!', 'Связь есть!'), 'bluetooth-off': T('Bluetooth is off. Turn it on in Settings.', 'Bluetooth выключен. Включи его в Настройках.'), 'not-allowed': T('Allow Bluetooth: Settings > Apps > Plane Link.', 'Разреши Bluetooth: Настройки > Приложения > Plane Link.') }[status] || T('Bluetooth did not start. Close this and try again.', 'Bluetooth не включился. Закрой и попробуй ещё раз.');
    if (status === 'linked' && !joining) { close(); return; }
    screen('pair', `<h2>${T('Link by Bluetooth', 'Связь по Bluetooth')}</h2><p>${joining ? T('On the other device: open this same game and start a game for two devices.', 'На втором устройстве: открой эту же игру и начни игру на двух устройствах.') : T('On the other device: open Plane Link, this same game, and press Join.', 'На втором устройстве: открой Plane Link, эту же игру и нажми «Присоединиться».')}</p><div class="lk-dot"></div><p><b>${w}</b></p>`, [['x', T('Close', 'Закрыть')]]);
  }

  // ---------- screens ----------
  const CSS = `.lk{position:fixed;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:var(--lkbg);color:var(--lkink);font:500 18px/1.35 var(--lkfont);text-align:center;padding:max(16px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));box-sizing:border-box;-webkit-user-select:none;user-select:none}.lk *{box-sizing:border-box}.lk h2{margin:0;font:700 28px/1.1 var(--lkhead)}.lk p{margin:0;max-width:30em}
.lk button{all:unset;box-sizing:border-box;cursor:pointer;min-height:54px;padding:8px 18px;border-radius:14px;background:var(--lkcard);font-weight:700;text-align:center;width:100%;max-width:420px}.lk button.big{background:var(--lkhot);color:#fff}.lk button.lksel{outline:4px solid var(--lkink);outline-offset:2px}.lk-b{display:flex;flex-direction:column;gap:10px;width:100%;align-items:center;flex:none}
.lk canvas{background:#fff;border-radius:14px;display:block;flex:none;touch-action:none}.lk-v{position:relative;width:min(100%,58vh,620px);aspect-ratio:1;border-radius:18px;overflow:hidden;background:#000;flex:none}.lk-v video{width:100%;height:100%;object-fit:cover;display:block}.lk-v i{position:absolute;inset:11%;border:4px solid #fff;border-radius:18px;opacity:.85}.lk .lk-s{min-height:2.7em;display:flex;align-items:center;justify-content:center;font-weight:700}
.lk-dot{width:34px;height:34px;border-radius:50%;background:var(--lkhot);animation:lk 1.2s ease-in-out infinite alternate}@keyframes lk{to{transform:scale(.55);opacity:.5}}@media (orientation:landscape) and (max-height:600px){.lk{gap:8px}.lk h2{font-size:22px}.lk-b{flex-direction:row;justify-content:center}.lk button{min-height:46px;width:auto}}.lk{overflow-y:auto;justify-content:safe center}.lk>*{flex:none}@media (orientation:portrait) and (max-height:760px){.lk{gap:9px;font-size:16px}.lk h2{font-size:23px}.lk canvas{width:min(100vw - 28px,max(250px,100dvh - 330px))!important;height:auto!important;aspect-ratio:1}.lk button{min-height:46px}.lk-b{gap:7px}}@media (orientation:landscape) and (max-height:520px){.lk:has(canvas),.lk:has(.lk-v){display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:20px;row-gap:8px;align-content:center;justify-content:stretch;padding-top:max(8px,env(safe-area-inset-top));padding-bottom:max(8px,env(safe-area-inset-bottom))}.lk:has(canvas)>*,.lk:has(.lk-v)>*{grid-column:2;justify-self:center}.lk>canvas,.lk>.lk-v{grid-column:1!important;grid-row:1/9;align-self:center;width:calc(100dvh - 36px - env(safe-area-inset-bottom))!important;height:auto!important;aspect-ratio:1;max-width:50vw}.lk:has(canvas) .lk-b,.lk:has(.lk-v) .lk-b{flex-wrap:wrap}}`;
  function screen(m, html, btns) {
    if (!document.getElementById('lkcss')) { const s = document.createElement('style'); s.id = 'lkcss'; s.textContent = CSS; document.head.append(s); }
    if (mode !== m || !box) { if (box) box.remove(); box = document.createElement('div'); box.className = 'lk'; const t = C.theme; for (const k in t) box.style.setProperty('--lk' + k, t[k]); for (const n of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'keydown']) box.addEventListener(n, e => e.stopPropagation()); box.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('button'); if (b && ACT[b.dataset.k]) ACT[b.dataset.k](); }); document.body.append(box); if (!pads) { pads = true; requestAnimationFrame(pad); } }
    mode = m; box.innerHTML = html + `<div class="lk-b">${btns.map(([k, t, c]) => `<button type="button" data-k="${k}" class="${c || ''}">${t}</button>`).join('')}</div>`;
  }
  let pads = false; function pad() { if (!box) { pads = false; return; } requestAnimationFrame(pad); if (window.PadGuide) PadGuide.menu(box, { id: 'lk' + mode, cls: 'lksel', first: '.big', back: () => close() }); }
  const ACT = { x: () => close(), scan: () => scan(lastName), flip: () => { back = !back; camera(); }, again: () => camera() };
  function stop() { clearInterval(cyc); cyc = 0; loop++; if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
  function close() { const m = mode; stop(); mode = ''; joining = false; if (box) { box.remove(); box = null; } if (m && C.onclose) C.onclose(m); }
  async function keepAwake() { try { if (R && navigator.wakeLock && !document.hidden && (!wake || wake.released)) wake = await navigator.wakeLock.request('screen'); } catch (e) {} }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && C) keepAwake(); });

  // ---------- my code, for the other camera ----------
  function paint(cv, bytes, px) { const q = qrcode(0, 'L'); q.addData(String.fromCharCode(...bytes), 'Byte'); q.make(); const n = q.getModuleCount(), full = n + 6, d = Math.min(4, window.devicePixelRatio || 1), m = Math.max(1, Math.floor(px * d / full)); cv.width = cv.height = m * full; cv.style.width = cv.style.height = m * full / d + 'px'; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#000'; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) g.fillRect((x + 3) * m, (y + 3) * m, m, m); }
  async function show(name) {
    if (!R || !R.d) return; lastName = name || lastName; if (native) { if (status !== 'linked') { joining = false; pair(); } return; } const f = await frames(pack()); stop(); const n = esc(lastName);
    screen('code', `<h2>${T(`${n}, scan this`, `${n}, отсканируй`)}</h2><canvas role="img" aria-label="${T('Code to scan', 'Код для сканирования')}"></canvas><p>${R.s < 2 ? T(`On the other device: open this same game and press <b>Join on this device</b>.`, `На втором устройстве: открой эту же игру и нажми <b>«Присоединиться с этого устройства»</b>.`) : T(`${n}: press <b>Scan</b> on your device and hold it over this code.`, `${n}: нажми <b>«Сканировать»</b> на своём устройстве и наведи на этот код.`)}</p>`, [['scan', T(`Then scan ${n}'s screen`, `Потом отсканировать экран: ${n}`), 'big'], ['x', T('Look at the game', 'Смотреть на игру')]]);
    const cv = box.querySelector('canvas'), room = () => Math.min(box.clientWidth - 24, box.clientHeight * .58, 640); let i = 0; const step = () => paint(cv, f[i++ % f.length], room()); step(); if (f.length > 1) cyc = setInterval(step, 260); api.frames = f;
  }

  // ---------- the camera ----------
  let back = true, zx = null; const reader = () => zx || (zx = (async () => { const u = new URL('./zxing_reader.wasm', location.href), b = await (await fetch(u)).arrayBuffer(); await ZXingWASM.prepareZXingModule({ overrides: { wasmBinary: b }, fireImmediately: true }); })().catch(e => { zx = null; throw e; }));
  function scan(name, join) { lastName = name || lastName; stop(); joining = !!join; if (native) { joining = !!join; if (join) radio(false); return pair(); } camera(); }
  async function camera() {
    stop(); const me = loop, n = esc(lastName);
    screen('scan', `<h2>${joining ? T('Join the game', 'Присоединиться') : T(`Scan ${n}'s screen`, `Сканируй экран: ${n}`)}</h2><div class="lk-v"><video playsinline muted autoplay></video><i></i></div><p class="lk-s" role="status">${T('Hold the code inside the frame.', 'Держи код внутри рамки.')}</p>`, [['flip', T('Use the other camera', 'Другая камера')], ['x', T('Cancel', 'Отмена')]]);
    const v = box.querySelector('video'), s = t => { const e = box && box.querySelector('.lk-s'); if (e && e.textContent !== t) e.textContent = t; };
    const fail = t => { if (me !== loop) return; screen('scan2', `<h2>${T('The camera did not start', 'Камера не включилась')}</h2><p>${t}</p>`, [['again', T('Try again', 'Ещё раз'), 'big'], ['x', T('Cancel', 'Отмена')]]); };
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return fail(T('This browser cannot use the camera here.', 'Здесь этот браузер не может включить камеру.'));
    try { const q = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: back ? 'environment' : 'user', width: { ideal: 1920 }, height: { ideal: 1080 } } }); if (me !== loop) return q.getTracks().forEach(t => t.stop()); stream = q; v.srcObject = q; await v.play().catch(() => {}); await reader(); }
    catch (e) { return fail(e.name === 'NotAllowedError' ? T('Press Try again and choose Allow. If no question appears: Settings > Apps > Safari > Camera > Allow.', 'Нажми «Ещё раз» и выбери «Разрешить». Если вопроса нет: Настройки > Приложения > Safari > Камера > Разрешить.') : T('Close other apps that use the camera, then try again.', 'Закрой другие приложения с камерой и попробуй ещё раз.')); }
    const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }), col = collector(); let small = false;
    while (me === loop) {
      const w = v.videoWidth, h = v.videoHeight; if (w && h) {
        // the square the player sees, read at full detail and, every second time, at half: near and blurred codes read better small
        const a = Math.min(w, h), z = Math.min(a, small ? 540 : 1080); small = !small; if (cv.width !== z) cv.width = cv.height = z; g.drawImage(v, (w - a) / 2, (h - a) / 2, a, a, 0, 0, z, z); let r = []; try { r = await ZXingWASM.readBarcodes(g.getImageData(0, 0, z, z), { formats: ['QRCode'], tryHarder: true, maxNumberOfSymbols: 1 }); } catch (e) {} if (me !== loop) return;
        if (r[0] && r[0].bytes && r[0].bytes.length) { const o = await col.add(r[0].bytes); if (me !== loop) return; if (o === null) s(`${col.have} / ${col.n}`); else { const why = o.err || take(o.msg, joining); if (!why) { beep(); return mode === 'scan' ? close() : undefined; } s(WHY(why)); } }
      }
      await new Promise(f => setTimeout(f, 45));
    }
  }
  const WHY = k => ({ other: T('That is not a code from this game.', 'Это код не из этой игры.'), version: T('The two devices have different versions. Update Plane Games on both.', 'На устройствах разные версии. Обнови Plane Games на обоих.'), game: T('That code is from another game. Open the same game on both devices.', 'Это код другой игры. Открой одну и ту же игру на обоих устройствах.'), own: T('That is your own code. Scan the other device.', 'Это твой код. Сканируй второе устройство.'), old: T('You already have this one. The other turn is not finished yet.', 'Это уже есть. Другой ход ещё не закончен.'), match: T('That is a different match. Go to the first screen and press Join.', 'Это другая партия. Вернись на первый экран и нажми «Присоединиться».') })[k];
  function beep() { try { const A = beep.a = beep.a || new (window.AudioContext || window.webkitAudioContext)(), o = A.createOscillator(), g = A.createGain(); if (A.state !== 'running') A.resume(); o.frequency.value = 1100; g.gain.setValueAtTime(.08, A.currentTime); g.gain.exponentialRampToValueAtTime(.0001, A.currentTime + .15); o.connect(g).connect(A.destination); o.start(); o.stop(A.currentTime + .15); } catch (e) {} }

  const api = {
    setup(c) { C = c; try { R = JSON.parse(localStorage.getItem(c.key + 'link')); } catch (e) { R = null; } if (native) native.post({ op: 'state' }); },
    // a new match, started on this device
    create() { R = { i: 1 + Math.floor(Math.random() * 4294967294), s: 0, me: 0, d: null }; store(); radio(true); keepAwake(); },
    // sends the state. quiet: only by Bluetooth, no code on the screen
    send(data, name, quiet) { if (!R) return; R.s++; R.d = JSON.parse(JSON.stringify(data)); store(); lastName = name || lastName; if (live()) post(pack()); else if (!quiet) return show(name); },
    show, scan: n => scan(n, false), join: () => scan('', true), resume() { keepAwake(); if (native && status !== 'linked') { let h = R && R.me === 0; native.post({ op: h ? 'host' : 'join' }); } }, close, live, native: !!native,
    get me() { return R ? R.me : 0; }, get on() { return !!box; }, get status() { return status; }, get can() { return !!native || !!(navigator.mediaDevices && window.CompressionStream); }, _take: take, _collector: collector, _frames: frames, _pack: pack, frames: null
  };
  return api;
})();
window.Link = Link;
