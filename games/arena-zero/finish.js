/* Arena Zero finishers: close behind an enemy, press the blade button, and a short takedown plays. Rules first, then the poses for the picture.
   An actor gains: finT (seconds left of the takedown it does), finB (on whom), gotT (seconds left of the one it suffers). */
(function (root) {
'use strict';
const SIM = root.SIM, { Game, clamp, wrap } = SIM, P = Game.prototype, hyp = Math.hypot;
const LEN = 1.75, HIT = 1.12, GAP = .74, NAMES = ['Backstab', 'Knee breaker', 'Headlock', 'Spin strike'];

/* whom could this one take down right now? */
P.finTarget = function (a) {
  if (!a.alive || a.kind !== 'op' || a.air || !a.ground || a.mantle || a.prone || a.finT > 0 || a.gotT > 0 || a.stun > 0 || a.meleeT > 0 || this.over || this.wait > 0) return null; let best = null, bd = 1.95;
  for (const b of this.actors) {
    if (b === a || !b.alive || b.kind !== 'op' || b.air || !b.ground || b.mantle || b.prone || b.boss || (b.maxHp || 100) > 260 || b.finT > 0 || b.gotT > 0 || b.safe > 0 || !this.foe(a, b) || a.ai && !a.human && b.human && !b.gone && this.diffId !== 'zero') continue;
    const dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz); if (d > bd || d < .05 || Math.abs(b.y - a.y) > .6 || Math.abs(wrap(Math.atan2(-dx, -dz) - a.yaw)) > .8) continue;
    /* only from behind: the enemy looks away */ if (Math.sin(b.yaw) * -dx + Math.cos(b.yaw) * -dz < d * .45) continue; if (!this.world.clear(a.x, a.y + 1.2, a.z, b.x, b.y + 1.2, b.z)) continue; bd = d; best = b;
  } return best;
};
const free = a => { a.relT = a.burst = a.cook = a.ads = a.slideT = a.meleeT = a.plT = a.spin = 0; a.armed = a.sprint = a.crouch = a.prone = false; a.vx = a.vy = a.vz = 0; a.h = 1.8; a.strike = null; if (a.opOn && a.i) a.i.fire = false; };
P.takeDown = function (a, b) { const k = Math.random() * NAMES.length | 0; free(a); free(b); a.finT = LEN; a.finB = b; a.hitB = false; b.gotT = LEN; b.gotBy = a; a.yaw = b.yaw; a.pitch = a.rp = a.ry = b.pitch = b.rp = b.ry = 0; a.ep = (a.ep || 0) + 1; b.ep = (b.ep || 0) + 1; this.emit('fin', { a, b, k }); };
const melee0 = P.melee; P.melee = function (a) { const b = this.finTarget(a); if (!b) return melee0.call(this, a); /* on a guest's phone the host decides */ if (this.me) return; this.takeDown(a, b); };
/* nobody walks or shoots during a takedown */
const act0 = P.act; P.act = function (a, dt, live) {
  if (!a.alive || !(a.finT > 0 || a.gotT > 0)) return act0.call(this, a, dt, live); const i = a.i; i.mx = i.mz = 0; i.fire = i.ads = i.sprint = false; for (const k of ['jump', 'crouch', 'prone', 'reload', 'swap', 'skill', 'unarm', 'nade', 'melee', 'use', 'streak']) i[k] = false; i.slot = i.arm = -1; a.vx = a.vy = a.vz = 0; a.spd = 0; a.age += dt; a.hurtT += dt; a.fireT += dt; a.safe -= dt; a.stun -= dt; a.blind -= dt; a.ads = 0;
};
const step0 = P.step; P.step = function (dt) {
  step0.call(this, dt); if (this.wait > 0) return; const W = this.world;
  for (const a of this.actors) {
    if (!(a.finT > 0)) continue; const b = a.finB, off = () => { a.finT = 0; if (b) b.gotT = 0; a.finB = null; };
    /* one of them fell to someone else: it stops */ if (!a.alive || !b || !a.hitB && !b.alive) { off(); if (b) this.emit('unfin', { a, b }); continue; }
    a.finT -= dt; if (!a.hitB) { b.gotT = Math.max(.01, a.finT); const x = b.x + Math.sin(b.yaw) * GAP, z = b.z + Math.cos(b.yaw) * GAP, k = 1 - Math.exp(-15 * dt); if (W.free(x, b.y + .45, z, .3, 1.2)) { a.x += (x - a.x) * k; a.z += (z - a.z) * k; const f = W.floor(a.x, a.z, a.y + .45, .25); if (Math.abs(f - a.y) < .5) a.y = f; } a.yaw = b.yaw; a.pitch = b.pitch = 0;
      if (a.finT <= LEN - HIT) { a.hitB = true; b.gotT = 0; b.safe = 0; b.armor = 0; this.hurt(b, 1e6, a, { k: 'melee', gun: 'knife', x: b.x, y: b.y + 1.2, z: b.z }); } }
    if (a.finT <= 0) off();
  }
};
const place1 = P.place; P.place = function (a, first) { a.finT = a.gotT = 0; a.finB = null; return place1.call(this, a, first); };

/* ---------- poses ---------- body space: x right, y up, -z ahead. The victim stands GAP ahead of the attacker and looks the same way */
const sm = q => q * q * (3 - 2 * q), kf = (t, L) => { if (t <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) { const [t0, a] = L[i - 1], [t1, b] = L[i], q = sm((t - t0) / (t1 - t0)); return Array.isArray(a) ? a.map((v, k) => v + (b[k] - v) * q) : a + (b - a) * q; } return L[L.length - 1][1]; };
const RD = [.24, 1.12, -.34], LD = [-.2, 1.15, -.36];
/* R, L: hands; py: hip height; lean: + is forward; tw: turn of the chest; head: + looks up; FR, FL: feet; kx: how the blade points (0 ahead, -1.5 down) */
const DO = [
  t => ({ L: kf(t, [[0, LD], [.22, [-.12, 1.46, -.6]], [1.2, [-.1, 1.44, -.6]], [1.5, LD]]), R: kf(t, [[0, RD], [.3, [.34, 1.1, .12]], [.44, [.1, 1.2, -.62]], [.62, [.12, 1.2, -.6]], [.86, [.36, 1.05, .14]], [1.1, [.05, 1.24, -.66]], [1.32, [.07, 1.22, -.6]], [1.6, RD]]), py: kf(t, [[0, .92], [.3, .88], [1.1, .84], [1.7, .92]]), lean: kf(t, [[0, .1], [.44, .28], [.86, .02], [1.1, .34], [1.7, .1]]), tw: kf(t, [[0, 0], [.3, -.45], [.44, .3], [.86, -.55], [1.1, .4], [1.6, 0]]), FL: [-.14, .1, -.3], FR: [.17, .1, .3], kx: 0 }),
  t => ({ L: kf(t, [[0, LD], [.3, [-.3, 1.25, -.2]], [.62, [-.06, 1.22, -.62]], [1.2, [-.06, 1.2, -.62]], [1.5, LD]]), R: kf(t, [[0, RD], [.3, [.4, 1.15, .1]], [.8, [.26, 1.92, -.12]], [.98, [.24, 1.95, -.08]], [1.12, [.06, 1.16, -.56]], [1.35, [.08, 1.14, -.52]], [1.65, RD]]), py: kf(t, [[0, .92], [.3, .9], [.98, .93], [1.12, .76], [1.4, .78], [1.7, .92]]), lean: kf(t, [[0, .1], [.32, -.18], [.6, .1], [.98, -.1], [1.12, .45], [1.7, .1]]), tw: kf(t, [[0, 0], [.32, -.3], [.8, -.3], [1.12, .3], [1.6, 0]]), FL: [-.14, .1, .06], FR: kf(t, [[0, [.13, .1, .1]], [.2, [.13, .5, -.05]], [.36, [.1, .5, -.68]], [.5, [.12, .4, -.4]], [.68, [.18, .1, -.25]]]), kx: kf(t, [[0, 0], [.6, 0], [.8, -1.5], [1.35, -1.6], [1.65, 0]]) }),
  t => ({ L: kf(t, [[0, LD], [.25, [-.32, 1.5, -.55]], [.42, [.14, 1.47, -.62]], [1.14, [.12, 1.42, -.5]], [1.4, [-.4, 1.2, -.4]], [1.65, LD]]), R: kf(t, [[0, RD], [.42, [.3, 1.3, -.4]], [.7, [.4, 1.2, .05]], [.96, [.44, 1.18, .1]], [1.1, [.16, 1.12, -.56]], [1.3, [.18, 1.1, -.5]], [1.6, RD]]), py: kf(t, [[0, .92], [.5, .84], [1.1, .8], [1.7, .92]]), lean: kf(t, [[0, .1], [.42, .22], [.7, -.3], [1, -.32], [1.12, -.05], [1.7, .1]]), tw: kf(t, [[0, 0], [.42, .3], [.9, -.35], [1.12, .3], [1.4, -.4], [1.7, 0]]), FL: [-.16, .1, .14], FR: [.17, .1, .34], kx: 0 }),
  t => ({ L: kf(t, [[0, LD], [.24, [.1, 1.45, -.58]], [.5, [-.42, 1.4, -.5]], [.9, [-.36, 1.2, -.3]], [1.4, LD]]), R: kf(t, [[0, RD], [.5, [-.1, 1.3, -.4]], [.78, [-.3, 1.42, -.35]], [.98, [-.34, 1.44, -.3]], [1.12, [.24, 1.36, -.62]], [1.3, [.5, 1.3, -.25]], [1.6, RD]]), py: kf(t, [[0, .92], [.5, .86], [.98, .8], [1.12, .86], [1.7, .92]]), lean: kf(t, [[0, .1], [.5, .1], [.98, .24], [1.12, .2], [1.7, .1]]), tw: kf(t, [[0, 0], [.24, -.35], [.5, .5], [.98, .85], [1.12, -.35], [1.3, -.7], [1.7, 0]]), FL: [-.15, .1, -.2], FR: kf(t, [[0, [.15, .1, .15]], [.4, [.15, .24, -.1]], [.6, [.2, .1, -.22]]]), kx: 0, ky: kf(t, [[0, 0], [.5, .9], [.98, 1.2], [1.12, .2], [1.3, -.6], [1.6, 0]]) }),
];
const GET = [
  t => ({ R: kf(t, [[0, [.2, 1.15, -.4]], [.44, [.2, 1.2, -.4]], [.56, [.5, 1.32, -.1]], [.9, [.3, 1.2, -.3]], [1.12, [.52, 1.45, -.12]]]), L: kf(t, [[0, [-.12, 1.15, -.45]], [.25, [-.24, 1.4, -.12]], [.56, [-.48, 1.25, -.14]], [1.12, [-.5, 1.4, -.1]]]), py: kf(t, [[0, .92], [.5, .88], [1.12, .8]]), lean: kf(t, [[0, .1], [.25, -.1], [.44, -.05], [.56, -.38], [.9, -.15], [1.12, -.42]]), tw: 0, head: kf(t, [[0, 0], [.44, .1], [.56, .5], [.9, .1], [1.12, .6]]), FL: [-.15, .1, -.14], FR: [.15, .1, .1] }),
  t => ({ R: kf(t, [[0, [.2, 1.15, -.4]], [.36, [.3, 1.2, -.35]], [.6, [.42, .75, -.35]], [1.12, [.4, .8, -.3]]]), L: kf(t, [[0, [-.12, 1.15, -.45]], [.36, [-.3, 1.2, -.3]], [.6, [-.36, .7, -.4]], [1.12, [-.4, .75, -.3]]]), py: kf(t, [[0, .92], [.34, .92], [.58, .52], [1.12, .5]]), lean: kf(t, [[0, .1], [.34, .05], [.42, -.25], [.6, .3], [.9, .05], [1.12, -.05]]), tw: kf(t, [[0, 0], [.45, .25], [.8, 0]]), head: kf(t, [[0, 0], [.42, .3], [.6, -.3], [.9, .35], [1.12, -.2]]), FL: kf(t, [[0, [-.12, .1, -.1]], [.36, [-.14, .1, -.05]], [.58, [-.15, .12, .42]]]), FR: kf(t, [[0, [.12, .1, .1]], [.36, [.12, .14, -.1]], [.58, [.16, .12, .38]]]) }),
  t => ({ R: kf(t, [[0, [.2, 1.15, -.4]], [.42, [.1, 1.42, -.24]], [.7, [.05, 1.4, -.1]], [1.12, [.4, 1.3, -.2]]]), L: kf(t, [[0, [-.12, 1.15, -.45]], [.42, [-.1, 1.42, -.24]], [1.05, [-.06, 1.38, -.12]], [1.12, [-.4, 1.35, -.2]]]), py: kf(t, [[0, .92], [.42, .9], [.7, .8], [1.12, .74]]), lean: kf(t, [[0, .1], [.42, 0], [.7, -.5], [1.05, -.52], [1.12, -.3]]), tw: kf(t, [[0, 0], [.5, .15], [.7, -.15], [.88, .15], [1.05, -.15]]), head: kf(t, [[0, 0], [.42, .3], [.7, .5], [1.12, .2]]), FL: kf(t, [[0, [-.13, .1, -.1]], [.6, [-.17, .1, -.5]], [.8, [-.16, .2, -.42]], [1, [-.17, .1, -.52]]]), FR: kf(t, [[0, [.13, .1, .1]], [.7, [.17, .12, -.42]], [.9, [.16, .22, -.38]], [1.1, [.17, .1, -.44]]]) }),
  t => ({ R: kf(t, [[0, [.2, 1.15, -.4]], [.24, [.36, 1.2, -.3]], [.5, [.5, 1.1, 0]], [1.12, [.44, 1.25, -.15]]]), L: kf(t, [[0, [-.12, 1.15, -.45]], [.5, [-.42, 1.05, -.3]], [1.12, [-.36, 1.4, -.25]]]), py: kf(t, [[0, .92], [.5, .84], [1.12, .8]]), lean: kf(t, [[0, .1], [.24, -.1], [.5, .2], [.98, .1], [1.12, -.2]]), tw: kf(t, [[0, 0], [.24, .3], [.5, -.7], [.98, -.85], [1.12, .2]]), head: kf(t, [[0, 0], [.5, -.2], [.98, 0], [1.12, .4]]), FL: [-.17, .1, -.16], FR: [.18, .1, .16] }),
];
/* the picture keeps fx = { k, t0, me } on both actors, from the 'fin' event */
const fxNow = (a, t) => a.fx && t - a.fx.t0 >= -.2 && t - a.fx.t0 < LEN ? a.fx : null, pose = (a, t) => { /* the one who lost keeps the last pose while falling */ const f = !a.alive && a.fx && !a.fx.me && t - a.fx.t0 < 4 ? a.fx : fxNow(a, t); return f && (!f.me || a.alive) ? Object.assign({ head: 0 }, (f.me ? DO : GET)[f.k](clamp(t - f.t0, 0, f.me ? LEN : HIT)), { me: f.me }) : null; };
root.FIN = { LEN, HIT, NAMES, fxNow, pose }; if (typeof module !== 'undefined') module.exports = root.FIN;
})(typeof window !== 'undefined' ? window : globalThis);
