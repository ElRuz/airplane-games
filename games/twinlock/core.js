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
  // Room code: 6 digits. Holds mode, pace, who the first phone is, and the seed, plus a check so a typo is caught.
  const M = 1 << 19, MUL = 271829, LEN = 6; let INV = 1; for (let i = 0; i < 6; i++) INV = Number((BigInt(INV) * (2n - BigInt(MUL) * BigInt(INV))) & BigInt(M - 1));
  const mulm = (a, b) => Number((BigInt(a) * BigInt(b)) % BigInt(M)), chk = (v) => hash('tl' + v) & 15;
  const encode = (o) => { const v = (o.mode << 11) | (o.pace << 9) | (o.host << 8) | o.seed; return String(mulm((v << 4) | chk(v), MUL)).padStart(LEN, '0'); }; // {mode 0-15, pace 0-2, host 0-1, seed 0-255}
  function decode(s) { if (!/^\d{6}$/.test(s) || +s >= M) return null; const x = mulm(+s, INV), v = x >> 4; if ((x & 15) !== chk(v)) return null; const o = { mode: v >> 11, pace: (v >> 9) & 3, host: (v >> 8) & 1, seed: v & 255 }; return o.pace > 2 ? null : o; }
  // Passwords: 3 signs out of 6. A password proves a lock is open and carries how many mistakes were made (0, 1, 2, 3+).
  const sealNum = (key, role, k) => (hash('seal' + key) + (role ? 27 : 0) + 54 * k) % 216;
  const toSigns = (n) => [Math.floor(n / 36), Math.floor(n / 6) % 6, n % 6];
  const seal = (key, role, faults) => toSigns(sealNum(key, role, Math.min(3, faults)));
  function readSeal(key, role, signs) { // role: who the password should come from. Returns mistakes 0-3, or -1 wrong, or -2 own password
    const n = signs[0] * 36 + signs[1] * 6 + signs[2];
    for (let k = 0; k < 4; k++) { if (sealNum(key, role, k) === n) return k; if (sealNum(key, 1 - role, k) === n) return -2; }
    return -1;
  }
  root.Core = { hash, Rng, LEN, encode, decode, seal, readSeal };
})(typeof module !== 'undefined' ? module.exports : (window.TL = window.TL || {}));
