// Plane Games numbers. POST /in takes counts from the games. Everything under /api needs the password.
import { stats } from './stats.js';
const J = (o, status = 200, headers = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });
const enc = new TextEncoder(), DAY = 864e5;
const hmac = async (key, text) => { const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(text)))].map(x => x.toString(16).padStart(2, '0')).join(''); };
const same = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const ready = env => typeof env.ADMIN_PASSWORD === 'string' && env.ADMIN_PASSWORD.length >= 12;

// ---------- counts coming in
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : v === undefined || v === null ? null : String(v).slice(0, n);
const num = (v, lo, hi) => typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : null;
const COLS = ['id', 'k', 't', 'who', 'g', 's', 'd', 'm', 'p', 'l', 'c', 'w', 'n', 'x', 'q', 'e', 'f', 'o', 'v', 'dev', 'os', 'inst', 'lang'];
function row(r, b, now) {
  if (!r || !/^[a-z0-9]{14}$/.test(r.i) || !['open', 'play', 'bug', 'drop'].includes(r.k) || typeof r.g !== 'string' || !/^[a-z0-9-]{0,40}$/.test(r.g)) return null;
  const t = num(r.t, 0, now); if (t === null || t < now - 200 * DAY) return null;
  return [r.i, r.k, Math.round(t), b.who, r.g, num(r.s, 0, 864e2) || 0, r.d ? 1 : 0, str(r.m, 24), Math.round(num(r.p, 1, 40) || 1), ['near', 'net'].includes(r.l) ? r.l : '', r.c ? 1 : 0, ['win', 'loss', 'two'].includes(r.w) ? r.w : '',
    num(r.n, 0, 40), num(r.x, -1e9, 1e9), str(r.q, 24), str(r.e, 140), str(r.f, 60), r.o ? 1 : 0, str(r.v, 8), str(b.dev, 10), str(b.os, 4), b.inst ? 1 : 0, b.lang === 'ru' ? 'ru' : 'en'];
}
async function take(req, env) {
  const cors = { 'access-control-allow-origin': env.GAMES_ORIGIN, vary: 'origin' };
  if (req.headers.get('origin') !== env.GAMES_ORIGIN) return J({ ok: false }, 403);
  if (+(req.headers.get('content-length') || 0) > 2e5) return J({ ok: false }, 413, cors);
  const text = await req.text(); if (text.length > 2e5) return J({ ok: false }, 413, cors);
  let b; try { b = JSON.parse(text); } catch (e) { return J({ ok: false }, 400, cors); }
  if (!b || !/^[a-z0-9]{16}$/.test(b.who) || !Array.isArray(b.recs) || b.recs.length > 100) return J({ ok: false }, 400, cors);
  const now = Date.now(), rows = b.recs.map(r => row(r, b, now)).filter(Boolean);
  // The same record can come twice, or come again longer. Only the phone that made it can change it.
  const put = env.DB.prepare(`INSERT INTO ev (${COLS}) VALUES (${COLS.map(() => '?')}) ON CONFLICT (id) DO UPDATE SET s = excluded.s, d = excluded.d, w = excluded.w, n = excluded.n, x = excluded.x, q = excluded.q, l = excluded.l, c = excluded.c WHERE ev.who = excluded.who AND (excluded.d > ev.d OR excluded.d = ev.d AND excluded.s >= ev.s)`);
  if (rows.length) await env.DB.batch(rows.map(r => put.bind(...r)));
  return J({ ok: true }, 200, cors);
}

// ---------- the private page
const COOKIE = '__Host-pg';
const pass = async env => { const end = Date.now() + 30 * DAY; return `${end}.${await hmac(env.ADMIN_PASSWORD, 'in:' + end)}`; };
async function known(req, env) {
  const c = (req.headers.get('cookie') || '').split(/;\s*/).find(x => x.startsWith(COOKIE + '=')); if (!c) return false;
  const [end, sig] = c.slice(COOKIE.length + 1).split('.'); return +end > Date.now() && same(sig || '', await hmac(env.ADMIN_PASSWORD, 'in:' + end));
}
const cookie = (v, age) => ({ 'set-cookie': `${COOKIE}=${v}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict` });
async function login(req, env) {
  const now = Date.now(), a = (await hmac(env.ADMIN_PASSWORD, 'ip:' + (req.headers.get('cf-connecting-ip') || ''))).slice(0, 16);
  await env.DB.prepare('DELETE FROM tries WHERE t < ?').bind(now - 9e5).run();
  if ((await env.DB.prepare('SELECT COUNT(*) n FROM tries WHERE a = ?').bind(a).first()).n >= 10) return J({ error: 'wait' }, 429);
  const b = await req.json().catch(() => ({})), ok = same(await hmac('compare', String(b.password || '')), await hmac('compare', env.ADMIN_PASSWORD));
  if (!ok) { await env.DB.prepare('INSERT INTO tries VALUES (?, ?)').bind(a, now).run(); return J({ error: 'wrong' }, 401); }
  return J({ ok: true }, 200, cookie(await pass(env), 30 * 86400));
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url), at = `${req.method} ${u.pathname}`;
    try {
      if (at === 'POST /in') return await take(req, env);
      if (!u.pathname.startsWith('/api/')) return env.ASSETS.fetch(req);
      if (!ready(env)) return J({ error: 'setup' }, 503);
      // Changes must come from this very page.
      if (req.method !== 'GET' && (req.headers.get('origin') !== u.origin || !/^application\/json/.test(req.headers.get('content-type') || ''))) return J({ error: 'no' }, 403);
      if (at === 'POST /api/login') return await login(req, env);
      if (!await known(req, env)) return J({ error: 'login' }, 401);
      if (at === 'POST /api/logout') return J({ ok: true }, 200, cookie('', 0));
      if (at === 'GET /api/stats') return J(await stats(env.DB, u.searchParams));
      if (at === 'POST /api/skip') {
        const b = await req.json().catch(() => ({})); if (!/^[a-z0-9]{16}$/.test(b.who)) return J({ error: 'no' }, 400);
        await env.DB.prepare(b.skip ? 'INSERT OR IGNORE INTO skip VALUES (?)' : 'DELETE FROM skip WHERE who = ?').bind(b.who).run(); return J({ ok: true });
      }
      return J({ error: 'none' }, 404);
    } catch (e) { console.error(e); return J({ error: 'broken' }, 500); }
  },
};
