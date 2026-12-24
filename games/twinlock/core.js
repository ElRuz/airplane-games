// Twinlock core: seeded randomness, room codes, seals. Runs in the page and in Node.
(function (root) {
  'use strict';
  function hash(s) { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; }
  function Rng(seed) {
    let a = typeof seed === 'string' ? hash(seed) : seed >>> 0;
    const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    r.int = (n) => Math.floor(r() * n);
    r.range = (lo, hi) => lo + r.int(hi - lo + 1);
    r.pick = (a) => a[r.int(a.length)];
    r.shuffle = (x) => { const b = x.slice(); for (let i = b.length - 1; i > 0; i--) { const j = r.int(i + 1);[b[i], b[j]] = [b[j], b[i]]; } return b; };
    r.sample = (x, n) => r.shuffle(x).slice(0, n);
    return r;
  }
  // Room code: 5 letters. Holds mode, pace, who the first phone is, and the seed, plus a check so a typo is caught.
  const AZ = 'ABCDEFGHJKLMNPRSTUWXYZ'; // no I, O, Q, V
  const M22 = 1 << 22, MUL = 2718281 | 1;
  let INV = 1; for (let i = 0; i < 6; i++) INV = Number((BigInt(INV) * (2n - BigInt(MUL) * BigInt(INV))) & BigInt(M22 - 1));
  const mulm = (a, b) => Number((BigInt(a) * BigInt(b)) % BigInt(M22));
  const chk = (v) => hash('tl' + v) & 15;
  function encode(o) { // {mode 0-15, pace 0-2, host 0-1, seed 0-2047}
    const v = (o.mode << 14) | (o.pace << 12) | (o.host << 11) | o.seed;
    let x = mulm((v << 4) | chk(v), MUL), s = '';
    for (let i = 0; i < 5; i++) { s = AZ[x % 22] + s; x = Math.floor(x / 22); }
    return s;
  }
  function decode(s) {
    if (s.length !== 5) return null; let x = 0;
    for (const c of s) { const i = AZ.indexOf(c); if (i < 0) return null; x = x * 22 + i; }
    if (x >= M22) return null;
    x = mulm(x, INV); const v = x >> 4; if ((x & 15) !== chk(v)) return null;
    const o = { mode: v >> 14, pace: (v >> 12) & 3, host: (v >> 11) & 1, seed: v & 2047 };
    return o.pace > 2 ? null : o;
  }
  // Seals: 4 signs out of 6. A seal proves a lock is open and carries how many mistakes were made (0, 1, 2, 3+).
  const sealNum = (key, role, k) => (hash('seal' + key) + (role ? 162 : 0) + 325 * k) % 1296;
  const toSigns = (n) => [Math.floor(n / 216), Math.floor(n / 36) % 6, Math.floor(n / 6) % 6, n % 6];
  const seal = (key, role, faults) => toSigns(sealNum(key, role, Math.min(3, faults)));
  function readSeal(key, role, signs) { // role: who the seal should come from. Returns mistakes 0-3, or -1 wrong, or -2 own seal
    const n = signs[0] * 216 + signs[1] * 36 + signs[2] * 6 + signs[3];
    for (let k = 0; k < 4; k++) { if (sealNum(key, role, k) === n) return k; if (sealNum(key, 1 - role, k) === n) return -2; }
    return -1;
  }
  root.Core = { hash, Rng, AZ, encode, decode, seal, readSeal };
})(typeof module !== 'undefined' ? module.exports : (window.TL = window.TL || {}));
