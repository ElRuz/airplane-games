'use strict';
// ---------- the body: ten systems that only grow when they are used ----------
const TRAITS = {
  back: { n: 'Back', c: '#ffb14a', how: ['Swim hard against the current and burst', 'Stand on branches and reach up', 'Wade deep, stand, carry things', 'Carry loads and walk tall', 'Carry fire and heavy loads', 'Carry loads through snow'], fx: 'Stand and walk upright for longer, wade deeper, carry more' },
  legs: { n: 'Legs', c: '#ff7d5c', how: ['Push your fins against the mud', 'Jump between branches', 'Walk new ground, wade, jump', 'Run far without stopping', 'Run, jump and climb rocks', 'Trudge through snow, run'], fx: 'Run faster, jump higher, fall safely' },
  grip: { n: 'Grip', c: '#e8d05a', how: ['Drag yourself up onto land', 'Climb, swing and hang', 'Climb trees and banks', 'Climb rocks, push boulders', 'Climb cave walls', 'Climb cliffs, push stones'], fx: 'Climb and hang for longer, push harder' },
  hands: { n: 'Hands', c: '#7fd67a', how: ['Not grown yet', 'Pick fruit, crack nuts', 'Use sticks and stones', 'Shape stone, throw', 'Make fire, throw', 'Sew, paint, throw the spear'], fx: 'Throw harder, easier crafting, carry more stones' },
  lungs: { n: 'Lungs', c: '#6fd0f0', how: ['Gulp air above the water', 'Climb high, run', 'Wade deep, hold your breath', 'Run long distances', 'Run, dive', 'Run in thin, cold air'], fx: 'More stamina, longer swimming' },
  senses: { n: 'Senses', c: '#8fa8ff', how: ['Find hidden glows', 'Call and listen in new places', 'Spot ripples, dodge attacks', 'Stand tall to look over grass', 'Listen in the dark', 'Read stars and tracks'], fx: 'Reveal more when you call, see dangers sooner' },
  gut: { n: 'Gut', c: '#c58cf0', how: ['Eat', 'Eat new fruits', 'Eat shells, roots, termites', 'Eat marrow and meat', 'Eat cooked food', 'Eat anything'], fx: 'Food heals more, more hearts' },
  skin: { n: 'Skin', c: '#f58fb5', how: ['Dry in the sun, briefly', 'Feel rain and sun', 'Rest in mud and sun', 'Run in the heat', 'Stay near fire, not in it', 'Endure the cold'], fx: 'Endure heat and cold' },
  brain: { n: 'Brain', c: '#fff0b0', how: ['Find the glowing embers', 'Solve puzzles, discover', 'Solve puzzles, discover', 'Shape tools, solve puzzles', 'Solve cave puzzles', 'Read stars, paint'], fx: 'Learn everything faster, easier puzzles' },
  voice: { n: 'Voice', c: '#ff9bdc', how: ['Not grown yet', 'Call to your clan', 'Call, help strangers', 'Shout predators down', 'Call in the dark', 'Speak and sing'], fx: 'Scare predators, gather clan' }
};
const TKEYS = Object.keys(TRAITS);
const CAPS = [2.5, 4, 5.5, 7, 8.5, 10, 3.2]; // index 6 is the chapter between the first two
const FLOORS = [{}, { legs: 1, lungs: 1, gut: 1 }, { legs: 2, grip: 2.5, lungs: 1.5, hands: 1, back: 1 }, { back: 5, legs: 3, grip: 3, hands: 2, lungs: 2, brain: 2 }, { back: 6, legs: 4.5, grip: 4, hands: 4, lungs: 3.5, brain: 3, voice: 2, skin: 2 }, { back: 7, legs: 5.5, grip: 5, hands: 5.5, lungs: 5, brain: 5, voice: 4, skin: 3 }, { legs: 1, lungs: 1, gut: 1 }];
const FORMS = [
  { n: 'Mudfin', tag: 'a fish that dreams of land', yrs: 375e6, H: .55 },
  { n: 'Leafling', tag: 'a small climber with a long tail', yrs: 25e6, H: 1 },
  { n: 'Wader', tag: 'an ape at the edge of the water', yrs: 7e6, H: 1.25 },
  { n: 'Strider', tag: 'the one who stayed standing', yrs: 3.2e6, H: 1.42 },
  { n: 'Emberkin', tag: 'keeper of the flame', yrs: 1.5e6, H: 1.68 },
  { n: 'Namegiver', tag: 'the one who tells the story', yrs: 45e3, H: 1.78 },
  { n: 'The small one', tag: 'scales, then fur, in the shadow of giants', yrs: 205e6, H: .5 }
];
// each child differs in one way; effects stack over the whole lineage
const MUTS = [
  { id: 'springheel', n: 'Spring heels', d: 'Jump higher', m: { jump: 1.1 }, f: 'legs', v: 'socks' },
  { id: 'longstride', n: 'Long stride', d: 'Move 9% faster', m: { speed: 1.09 }, f: 'legs' },
  { id: 'hookfinger', n: 'Hook fingers', d: 'Climbing tires you 25% less', m: { climb: 1.25 }, f: 'grip' },
  { id: 'bigheart', n: 'Big heart', d: '+1 heart', m: { hearts: 1 }, f: 'gut', v: 'crest' },
  { id: 'deepchest', n: 'Deep chest', d: '+20% stamina', m: { stam: 1.2 }, f: 'lungs' },
  { id: 'twistleap', n: 'Twist leap', d: 'Jump once more in mid-air', m: { air: 1 }, f: 'legs', max: 1, v: 'stripes' },
  { id: 'looseskin', n: 'Loose skin', d: 'Hold jump to glide', m: { glide: 1 }, f: 'skin', max: 1, v: 'flaps' },
  { id: 'nighteye', n: 'Night eyes', d: 'See further in the dark', m: { night: 1.4 }, f: 'senses', v: 'glow' },
  { id: 'bigears', n: 'Big ears', d: 'Calls reveal 40% further', m: { reveal: 1.4 }, f: 'senses', v: 'ears' },
  { id: 'thickhide', n: 'Thick hide', d: 'Stay safe twice as long after a hit', m: { guard: 2 }, f: 'skin', v: 'spots', max: 1 },
  { id: 'ironbelly', n: 'Iron belly', d: 'Food heals +1 and nothing is poisonous', m: { food: 1 }, f: 'gut', max: 1 },
  { id: 'quickmind', n: 'Quick mind', d: 'Learn 20% faster', m: { learn: 1.2 }, f: 'brain', v: 'crest' },
  { id: 'loudthroat', n: 'Loud throat', d: 'Shouts scare from further away', m: { scare: 1.5 }, f: 'voice', v: 'mane' },
  { id: 'steadyhand', n: 'Steady hands', d: 'Throws hit harder', m: { throw: 1 }, f: 'hands' },
  { id: 'secondwind', n: 'Second wind', d: 'Survive one deadly blow per life', m: { wind: 1 }, f: 'lungs', max: 1, v: 'mane' },
  { id: 'watersoul', n: 'Water soul', d: 'Swim 60% longer and wade faster', m: { swim: 1.6 }, f: 'back', v: 'socks' },
  { id: 'strongback', n: 'Strong back', d: 'Loads never slow you', m: { carry: 1 }, f: 'back', max: 1 },
  { id: 'coolblood', n: 'Cool blood', d: 'Heat and cold bother you 35% less', m: { temp: .65 }, f: 'skin', v: 'spots' },
  { id: 'curious', n: 'Curious', d: 'Embers pull towards you and pay double', m: { magnet: 1 }, f: 'brain', max: 1 },
  { id: 'softlanding', n: 'Cat bones', d: 'Falls hurt much less', m: { fall: 1.6 }, f: 'grip' },
  { id: 'thorny', n: 'Spiked fur', d: 'Attackers get hurt and run', m: { thorn: 1 }, f: 'skin', max: 1, v: 'spikes' },
  { id: 'homing', n: 'Homesick', d: 'Lose nothing you practised when you die', m: { keep: 1 }, f: 'brain', max: 1 }
];
const MUT = Object.fromEntries(MUTS.map(m => [m.id, m]));
function modsOf(list) {
  const o = { jump: 1, speed: 1, climb: 1, hearts: 0, stam: 1, air: 0, glide: 0, night: 1, reveal: 1, guard: 1, food: 0, learn: 1, scare: 1, throw: 0, wind: 0, swim: 1, carry: 0, temp: 1, magnet: 0, fall: 1, thorn: 0, keep: 0 };
  const add = new Set(['hearts', 'air', 'glide', 'food', 'throw', 'wind', 'carry', 'magnet', 'thorn', 'keep']);
  for (const id of list) for (const k in (MUT[id] || { m: {} }).m) o[k] = add.has(k) ? o[k] + MUT[id].m[k] : o[k] * MUT[id].m[k];
  o.looks = new Set(list.map(id => MUT[id] && MUT[id].v).filter(Boolean)); return o;
}

// ---------- body shape: every trait moves its own part of the skeleton ----------
const SHAPE = { //         leaf  wader strid ember name  (end)
  H: [.62, 1, 1.25, 1.42, 1.68, 1.78, 1.8], leg: [.3, .33, .37, .43, .48, .5, .505], arm: [.4, .47, .5, .45, .42, .405, .4],
  torso: [.38, .37, .36, .35, .325, .315, .31], head: [.2, .185, .145, .132, .122, .115, .115], snout: [.6, .55, 1, .75, .35, .1, .08],
  tail: [1, 1, 0, 0, 0, 0, 0], hair: [1, 1, 1, .8, .35, .05, 0]
};
const FUR = ['#7aa06a', '#a5683a', '#5d453a', '#6d4a37', '#8a5a3e', '#8f5c3f', '#8f5c3f'], SKIN = ['#cfe0a0', '#eebf8f', '#b98a68', '#a87656', '#96613f', '#8f5a3b', '#8f5a3b'];
function shapeOf(era, lv, mods) {
  if (era === 6) return Object.assign(shapeOf(1, lv, mods), { H: .5 });
  const pr = k => clamp((lv[k] - (CAPS[era - 1] || 0) * .55) / (CAPS[era] - (CAPS[era - 1] || 0) * .55)) * .55;
  const at = (k, t) => lerp(SHAPE[k][era], SHAPE[k][Math.min(6, era + 1)], pr(t));
  const s = { era, H: at('H', 'back'), leg: at('leg', 'legs'), arm: at('arm', 'grip'), torso: at('torso', 'back'), head: at('head', 'brain') + lv.brain * .0012, snout: at('snout', 'gut'), tail: SHAPE.tail[era], hair: at('hair', 'skin'), fur: mix(FUR[era], FUR[Math.min(6, era + 1)], pr('skin')), skin: SKIN[era], thigh: .055 + lv.legs * .0022, bicep: .042 + lv.grip * .0022, chest: .105 + lv.lungs * .003, belly: lv.gut * .002, looks: (mods && mods.looks) || new Set() };
  return s;
}
function limb(c, ax, ay, bx, by, l1, l2, bend, w1, w2, col) {
  let dx = bx - ax, dy = by - ay, d = hyp(dx, dy) || .001; const m = (l1 + l2) * .995; if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * bend;
  const kx = ax + dx / d * a - dy / d * h, ky = ay + dy / d * a + dx / d * h;
  c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
  c.lineWidth = w1 * 2; c.beginPath(); c.moveTo(ax, ay); c.lineTo(kx, ky); c.stroke();
  c.lineWidth = w2 * 2; c.beginPath(); c.moveTo(kx, ky); c.lineTo(bx, by); c.stroke();
  return { x: bx, y: by, kx, ky };
}
// p: {x,y,dir,up,phase,run,mode,t,held,act,wear,blink,flash,arms}
function drawKin(c, s, p) {
  if (s.era === 0) return drawFish(c, s, p);
  const H = s.H, L = s.leg * H, A = s.arm * H, T = s.torso * H, R = s.head * H, u = smooth(p.up), t = p.t || 0;
  const fur = p.flash ? '#ffffff' : s.fur, dark = p.flash ? '#ffffff' : mix(s.fur, '#1a1020', .28), skin = p.flash ? '#fff' : s.skin, dskin = mix(s.skin, '#1a1020', .25);
  const limbC = s.hair > .5 ? fur : mix(skin, fur, s.hair), limbD = s.hair > .5 ? dark : mix(dskin, dark, s.hair);
  c.save(); c.translate(p.x, p.y); c.scale(p.dir, 1); if (p.rot) { c.translate(0, -H * .5); c.rotate(p.rot); c.translate(0, H * .5); }
  const climb = p.mode === 'climb' || p.mode === 'wall', hang = p.mode === 'swing' || p.mode === 'hang', air = p.mode === 'air';
  const mv = p.run || 0, ph = p.phase || 0, bob = Math.abs(Math.sin(ph)) * .03 * H * mv + (mv < .1 ? Math.sin(t * 2.2) * .006 * H : 0);
  let hipH = L * lerp(.74, .96, u) - bob, aQ = Math.asin(clamp((A * .86 - hipH) / T, -.4, .8)), a = lerp(aQ, 1.47 - mv * .16, u);
  if (climb) { a = 1.35; hipH = H * .42; } if (hang) { a = 1.4; hipH = H * .4; } if (air) { a = lerp(a, 1.1, .5); hipH = L * 1.02; }
  if (p.crouch) { hipH *= .62; a *= .5; }
  const hx = climb ? -.02 * H : -T * .42 * (1 - u) * (hang ? 0 : 1), hy = -hipH, sx = hx + Math.cos(a) * T, sy = hy - Math.sin(a) * T;
  const na = lerp(.55, 1.32, u) + (climb ? .25 : 0) - (p.look || 0) * .3, ex = sx + Math.cos(na) * R * 1.12, ey = sy - Math.sin(na) * R * 1.12;
  // hands and feet
  const st = L * lerp(.62, .72, u) * mv;
  const foot = k => {
    const f = ph + k * Math.PI;
    if (climb) return [.12 * H + (k ? 0 : .03), -.06 * H - (Math.sin(ph * 1 + k * Math.PI) * .5 + .5) * .2 * H];
    if (hang) return [-.05 * H + k * .1 * H + Math.sin(t * 3 + k) * .03, -.02 * H + k * .04 * H];
    if (air) return [k ? .22 * H : -.16 * H, k ? -.16 * H : -.02 * H];
    return [hx + (mv < .1 ? (k ? .06 : -.05) * H : Math.cos(f) * st), mv < .1 ? 0 : -Math.max(0, Math.sin(f)) * .13 * H * mv];
  };
  const hand = k => {
    const f = ph + (k ? 0 : Math.PI) + lerp(.5, 0, u);
    if (p.arms && !k) return [sx + Math.cos(p.arms) * A * .92, sy - Math.sin(p.arms) * A * .92];
    if (climb) return [.17 * H, sy - .1 * H - (Math.sin(ph + k * Math.PI) * .5 + .5) * .28 * H];
    if (hang) return [p.mode === 'hang' ? Math.sin(ph + k * Math.PI) * .16 * H : .02 * k, -H * 1.12];
    if (air) return [sx + (k ? .3 : .2) * H, sy - (k ? .1 : -.05) * H];
    const q = [sx + (mv < .1 ? (k ? .03 : .09) * H : Math.cos(f) * st * .9), mv < .1 ? 0 : -Math.max(0, Math.sin(f)) * .11 * H * mv];
    let w = [sx + .03 * H + Math.cos(f) * A * .42 * mv, sy + A * .9 - Math.abs(Math.cos(f)) * A * .1 * mv];
    if (p.held && !k) w = [sx + A * .6, sy + A * .34]; if (p.reach) w = [sx + .14 * H + k * .06, sy - A * .86];
    const uu = p.held && !k ? Math.max(u, .55) : u; return [lerp(q[0], w[0], uu), lerp(q[1], w[1], uu)];
  };
  const arm = k => { const h = hand(k), kn = climb || hang ? 1 : -1 * lerp(-.6, 1, u); const r = limb(c, sx - .01 * H, sy + .03 * H, h[0], h[1], A * .5, A * .5, kn > 0 ? 1 : -1, s.bicep * H * (.9), s.bicep * H * .72, k ? limbD : limbC); c.fillStyle = k ? dskin : skin; c.beginPath(); c.arc(r.x, r.y, .042 * H, 0, TAU); c.fill(); return r; };
  const leg = k => { const f = foot(k), r = limb(c, hx, hy + .01, f[0], f[1] - .025 * H, L * .52, L * .52, -1, s.thigh * H, s.thigh * H * .7, k ? limbD : limbC); c.strokeStyle = k ? dskin : skin; c.lineWidth = .05 * H; c.beginPath(); c.moveTo(r.x - .01 * H, r.y); c.lineTo(r.x + (climb ? .02 : .1) * H, r.y + (climb ? -.05 * H : .003)); c.stroke(); };
  if (s.tail > 0) { c.strokeStyle = fur; c.lineWidth = .05 * H; c.beginPath(); c.moveTo(hx, hy); const w = Math.sin(t * 2.4 + ph) * .1; c.bezierCurveTo(hx - .35 * H, hy + .12 * H, hx - .5 * H, hy - .3 * H + w, hx - .32 * H, hy - .52 * H + w); c.bezierCurveTo(hx - .22 * H, hy - .62 * H + w, hx - .12 * H, hy - .5 * H + w, hx - .22 * H, hy - .44 * H + w); c.stroke(); }
  if (s.looks.has('flaps') && (air || hang)) { c.fillStyle = mix(s.skin, s.fur, .4); c.beginPath(); const h = hand(1); c.moveTo(h[0], h[1]); c.quadraticCurveTo((h[0] + hx) / 2 + .05, (h[1] + hy) / 2 + .2 * H, hx, hy); c.lineTo(sx, sy); c.fill(); }
  arm(1); leg(1);
  // torso
  const cx = (hx + sx) / 2, cy = (hy + sy) / 2;
  const body = (w1, w2, col) => { const nx = Math.sin(a), ny = Math.cos(a); c.fillStyle = col; c.beginPath(); c.moveTo(hx - nx * w1, hy - ny * w1); c.quadraticCurveTo(cx - nx * (w1 + w2) * .62, cy - ny * (w1 + w2) * .62, sx - nx * w2, sy - ny * w2); c.arc(sx, sy, w2, Math.PI + (Math.PI / 2 - a), TAU + (Math.PI / 2 - a)); c.quadraticCurveTo(cx + nx * (w1 + w2) * .56, cy + ny * (w1 + w2) * .56, hx + nx * w1, hy + ny * w1); c.arc(hx, hy, w1, Math.PI / 2 - a, Math.PI + Math.PI / 2 - a); c.fill(); };
  const wh = (.088 + s.belly) * H, ws = s.chest * H; body(wh, ws, limbC);
  c.save(); c.globalAlpha = .55; c.fillStyle = skin; c.beginPath(); c.ellipse(cx + Math.sin(a) * wh * .55, cy + Math.cos(a) * wh * .55, T * .4, wh * .5, -a, 0, TAU); c.fill(); c.restore();
  if (s.looks.has('stripes')) { c.strokeStyle = dark; c.lineWidth = .025 * H; for (let i = 1; i < 5; i++) { const q = i / 5, px = lerp(hx, sx, q), py = lerp(hy, sy, q); c.beginPath(); c.moveTo(px - Math.sin(a) * wh * 1.05, py - Math.cos(a) * wh * 1.05); c.lineTo(px, py); c.stroke(); } }
  if (s.looks.has('spots')) { c.fillStyle = dark; for (let i = 0; i < 6; i++) { const q = .1 + i * .15; c.beginPath(); c.arc(lerp(hx, sx, q) - Math.sin(a) * wh * (.7 - (i % 2) * .5), lerp(hy, sy, q) - Math.cos(a) * wh * (.7 - (i % 2) * .5), .022 * H, 0, TAU); c.fill(); } }
  if (s.looks.has('spikes')) { c.fillStyle = dark; for (let i = 0; i < 6; i++) { const q = i / 5, px = lerp(hx, sx, q) - Math.sin(a) * wh, py = lerp(hy, sy, q) - Math.cos(a) * wh; c.beginPath(); c.moveTo(px - Math.cos(a) * .03 * H, py + Math.sin(a) * .03 * H); c.lineTo(px - Math.sin(a) * .1 * H - .04 * H, py - Math.cos(a) * .1 * H); c.lineTo(px + Math.cos(a) * .03 * H, py - Math.sin(a) * .03 * H); c.fill(); } }
  if (s.era >= 4) { // hide wrap, later sewn furs
    c.fillStyle = p.wear ? '#c9b08c' : '#7a4a2c'; c.beginPath(); const nx = Math.sin(a), ny = Math.cos(a), top = p.wear ? .95 : .28;
    c.moveTo(hx - nx * wh * 1.15, hy - ny * wh * 1.15 + L * .3); c.lineTo(lerp(hx, sx, top) - nx * ws * 1.06, lerp(hy, sy, top) - ny * ws * 1.06); c.lineTo(lerp(hx, sx, top) + nx * ws * 1.06, lerp(hy, sy, top) + ny * ws * 1.06); c.lineTo(hx + nx * wh * 1.2 + mv * .03, hy + ny * wh * 1.2 + L * .32); c.closePath(); c.fill();
    if (p.wear) { c.fillStyle = '#f0e6d2'; c.beginPath(); c.arc(sx, sy, ws * .8, 0, TAU); c.fill(); }
  }
  // head
  if (s.looks.has('mane') || s.era === 5) { c.fillStyle = s.era === 5 ? '#241612' : dark; c.beginPath(); c.ellipse(ex - R * .28, ey + R * .12, R * 1.02, R * (s.era === 5 ? 1.18 : 1.25), .2, 0, TAU); c.fill(); }
  c.fillStyle = s.era >= 4 ? limbC : fur; c.beginPath(); c.arc(ex, ey, R, 0, TAU); c.fill();
  const ear = R * (s.looks.has('ears') ? .62 : lerp(.42, .24, (s.era - 1) / 4)); c.fillStyle = skin; c.beginPath(); c.arc(ex - R * .3, ey - R * .05 - (s.era === 1 ? R * .35 : 0), ear, 0, TAU); c.fill(); c.fillStyle = dskin; c.beginPath(); c.arc(ex - R * .3, ey - R * .05 - (s.era === 1 ? R * .35 : 0), ear * .55, 0, TAU); c.fill();
  c.fillStyle = skin; c.beginPath(); c.ellipse(ex + R * .38, ey + R * .08, R * .62, R * .74, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(ex + R * (.55 + s.snout * .28), ey + R * .42, R * (.3 + s.snout * .22), R * (.24 + s.snout * .12), .08, 0, TAU); c.fillStyle = mix(s.skin, '#ffffff', .1); c.fill();
  c.strokeStyle = '#3a1f1a'; c.lineWidth = R * .07; c.beginPath(); const mxx = ex + R * (.6 + s.snout * .3); if (p.shout) { c.fillStyle = '#5a1f22'; c.ellipse(mxx, ey + R * .52, R * .17, R * .22, 0, 0, TAU); c.fill(); } else { c.arc(mxx - R * .05, ey + R * .4, R * .2, .35, 1.6); c.stroke(); }
  c.fillStyle = '#3a1f1a'; c.beginPath(); c.arc(ex + R * (.72 + s.snout * .36), ey + R * .24, R * .055, 0, TAU); c.fill();
  // brow ridge, then forehead hair
  if (s.era >= 2 && s.era <= 4) { c.strokeStyle = dskin; c.lineWidth = R * .16; c.beginPath(); c.moveTo(ex + R * .22, ey - R * .3); c.lineTo(ex + R * .86, ey - R * .24); c.stroke(); }
  if (s.era === 5 || s.era === 4) { c.fillStyle = s.era === 5 ? '#241612' : dark; c.beginPath(); c.ellipse(ex - R * .12, ey - R * .5, R * .95, R * .58, -.18, Math.PI * .95, TAU * 1.0); c.fill(); }
  if (s.era === 1 || s.looks.has('crest')) { c.fillStyle = s.era === 1 ? mix(s.fur, '#ffffff', .15) : '#ff9a4a'; c.beginPath(); c.moveTo(ex - R * .5, ey - R * .8); c.quadraticCurveTo(ex - R * .1, ey - R * 1.65, ex + R * .3, ey - R * .85); c.fill(); }
  const blink = p.blink !== undefined ? p.blink : (t % 3.7 < .12), eR = R * lerp(.27, .19, (s.era - 1) / 4);
  for (const q of [.24, .72]) {
    const px = ex + R * q, py = ey - R * .04;
    if (blink) { c.strokeStyle = '#2a1512'; c.lineWidth = R * .08; c.beginPath(); c.moveTo(px - eR * .8, py); c.lineTo(px + eR * .8, py); c.stroke(); continue; }
    c.fillStyle = s.looks.has('glow') ? '#ffe98a' : '#fff'; c.beginPath(); c.ellipse(px, py, eR * .86, eR, 0, 0, TAU); c.fill();
    c.fillStyle = '#23130f'; c.beginPath(); c.arc(px + eR * .28, py + (p.look ? -eR * .3 * p.look : 0), eR * .62, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px + eR * .45, py - eR * .25, eR * .2, 0, TAU); c.fill();
  }
  if (p.baby) { c.save(); c.translate(lerp(hx, sx, .6) - Math.sin(a) * ws * 1.2, lerp(hy, sy, .6) - Math.cos(a) * ws * 1.1); drawKin(c, Object.assign({}, s, { H: H * .42, looks: new Set(), head: s.head * 1.25 }), { x: 0, y: H * .13, dir: 1, up: .5, phase: 0, run: 0, mode: 'climb', t: t + 1 }); c.restore(); }
  leg(0); const h = arm(0);
  if (p.held) { c.save(); c.translate(h.x, h.y); if (p.held === 'torch') c.rotate(-.1); else if (p.held === 'spear') c.rotate(p.arms ? -p.arms : -.12); drawItem(c, p.held, H * .8, t); c.restore(); }
  if (p.trainPart) glowPart(c, p, { hx, hy, sx, sy, ex, ey, cx, cy, h, H, L });
  c.restore();
}
function glowPart(c, p, g) {
  const at = { back: [g.cx - .05, g.cy], legs: [g.hx, g.hy + g.L * .5], grip: [(g.sx + g.h.x) / 2, (g.sy + g.h.y) / 2], hands: [g.h.x, g.h.y], lungs: [g.sx, g.sy + .05], senses: [g.ex + .05, g.ey], gut: [g.hx + .05, g.hy - .1], skin: [g.cx, g.cy], brain: [g.ex, g.ey - .08], voice: [g.sx + .08, g.sy - .02] }[p.trainPart];
  if (!at) return; const r = g.H * (.24 + Math.sin(p.t * 9) * .04), col = TRAITS[p.trainPart].c, gr = c.createRadialGradient(at[0], at[1], 0, at[0], at[1], r);
  gr.addColorStop(0, col + 'cc'); gr.addColorStop(1, col + '00'); c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.beginPath(); c.arc(at[0], at[1], r, 0, TAU); c.fill(); c.globalCompositeOperation = 'source-over';
}
function drawFish(c, s, p) {
  const H = s.H, t = p.t || 0, L = H * 1.75, col = p.flash ? '#fff' : s.fur, dark = mix(s.fur, '#10203a', .35), sw = Math.sin(t * (4 + (p.run || 0) * 9)) * (.06 + (p.run || 0) * .1), lg = s.finLimb || 0;
  c.save(); c.translate(p.x, p.y - H * .36); c.scale(p.dir, 1); c.rotate(p.rot || 0);
  const fin = (x, ph, k) => { const a = 1.1 + Math.sin(t * 5 + ph) * .35 + (p.mode === 'crawl' ? Math.sin(p.phase + ph) * .6 : 0), l = H * (.42 + lg * .3); c.strokeStyle = k ? dark : col; c.lineWidth = H * (.1 + lg * .1); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, H * .16); c.lineTo(x - Math.cos(a) * l * .6, H * .16 + Math.sin(a) * l * .6); c.stroke(); c.fillStyle = k ? dark : mix(s.fur, '#ffb070', .5); c.beginPath(); c.ellipse(x - Math.cos(a) * l * .85, H * .16 + Math.sin(a) * l * .8, l * .34, l * .2, a + .6, 0, TAU); c.fill(); };
  fin(L * .22, 1.5, 1); fin(-L * .22, 0, 1);
  c.fillStyle = mix(s.fur, '#ffb070', .55); c.beginPath(); c.moveTo(-L * .42, 0); c.quadraticCurveTo(-L * .62, -H * .1 + sw, -L * .78, -H * .42 + sw * 2); c.quadraticCurveTo(-L * .66, sw * 1.5, -L * .78, H * .36 + sw * 2); c.quadraticCurveTo(-L * .6, H * .1 + sw, -L * .42, 0); c.fill();
  c.beginPath(); c.moveTo(-L * .2, -H * .25); c.quadraticCurveTo(-L * .05, -H * .72, L * .14, -H * .28); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(L * .5, H * .02); c.bezierCurveTo(L * .42, -H * .42, -L * .1, -H * .48, -L * .5, sw * .6 - H * .06); c.lineTo(-L * .5, sw * .6 + H * .06); c.bezierCurveTo(-L * .1, H * .44, L * .4, H * .4, L * .5, H * .02); c.fill();
  c.fillStyle = s.skin; c.beginPath(); c.moveTo(L * .48, H * .1); c.bezierCurveTo(L * .3, H * .42, -L * .1, H * .4, -L * .4, H * .06); c.quadraticCurveTo(0, H * .18, L * .48, H * .1); c.fill();
  c.fillStyle = dark; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-L * .3 + i * L * .15, -H * .2 + (i % 2) * .05, H * .06, H * .045, 0, 0, TAU); c.fill(); }
  c.strokeStyle = dark; c.lineWidth = H * .04; c.beginPath(); c.arc(L * .16, H * .02, H * .2, -1, 1); c.stroke();
  fin(L * .16, 0, 0); fin(-L * .26, 1.5, 0);
  c.fillStyle = '#fff'; c.beginPath(); c.arc(L * .33, -H * .1, H * .13, 0, TAU); c.fill(); c.fillStyle = '#1c1420'; c.beginPath(); c.arc(L * .35, -H * .1, H * .08, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(L * .37, -H * .13, H * .03, 0, TAU); c.fill();
  c.strokeStyle = '#3a4a2a'; c.lineWidth = H * .035; c.beginPath(); c.moveTo(L * .48, H * .08); c.quadraticCurveTo(L * .4, H * .16, L * .32, H * .11); c.stroke();
  if (p.trainPart) glowPart(c, p, { hx: -L * .3, hy: 0, sx: L * .15, sy: 0, ex: L * .3, ey: -H * .1, cx: 0, cy: -H * .1, h: { x: L * .15, y: H * .3 }, H: H * 1.4, L: H * .4 });
  c.restore();
}

// ---------- animals ----------
const BEASTS = {
  ophia: { L: 1.9, leg: .3, H: .4, c: '#a8452e', b: '#e8b070', sp: 5, see: 6, hp: 3, f3: 'ophia', name: 'Ophiacodon' },
  protero: { L: 2.5, leg: .34, H: .4, c: '#8f8a50', b: '#e6d6a0', sp: 5, see: 7, hp: 5, big: 1, f3: 'protero', name: 'Proterosuchus' },
  coelo: { L: 1.7, leg: .75, H: .4, c: '#6a8a8a', b: '#e8dcc0', sp: 6.3, see: 7.5, hp: 4, f3: 'coelo', name: 'Coelophysis' },
  pike: { fish: 1, L: 2, H: .5, c: '#5d7a52', b: '#d9dba0', sp: 4.6, see: 6, hp: 3, name: 'Pike' },
  eel: { fish: 1, L: 1.8, H: .3, c: '#4b4668', b: '#a79ac0', sp: 8, see: 2.6, hp: 2, lurk: 1, name: 'Eel' },
  hyaen: { L: 1.5, leg: .55, H: .34, c: '#8a5a3a', b: '#e0c090', sp: 6.2, see: 7, hp: 4, f3: 'hyaen', name: 'Hyaenodont' },
  entel: { L: 1.3, leg: .4, H: .42, c: '#5f4a42', b: '#8b7060', sp: 7, see: 6, hp: 3, charge: 1, f3: 'entel', name: 'Entelodont' },
  leopard: { L: 1.5, leg: .55, H: .34, c: '#e2a54a', b: '#fbe3b0', sp: 6.2, see: 7, hp: 4, spots: 1, name: 'Leopard' },
  boar: { L: 1.2, leg: .32, H: .4, c: '#5f4a42', b: '#8b7060', sp: 7, see: 6, hp: 3, tusk: 1, charge: 1, name: 'Boar' },
  croc: { L: 2.6, leg: .16, H: .28, c: '#5a7246', b: '#c9c98a', sp: 3.2, see: 7, hp: 5, water: 1, croc: 1, name: 'Crocodile' },
  hippo: { L: 2.2, leg: .36, H: .72, c: '#8a7486', b: '#d8a9a8', sp: 4.6, see: 5, hp: 9, charge: 1, water: 1, hippo: 1, name: 'Hippo' },
  hyena: { L: 1.1, leg: .5, H: .3, c: '#b0946a', b: '#d8c49a', sp: 5.4, see: 8, hp: 2, spots: 1, mane: '#6b5038', pack: 1, name: 'Hyena' },
  lion: { L: 1.8, leg: .62, H: .4, c: '#d9a35a', b: '#f4d9a4', sp: 6.8, see: 9, hp: 6, mane: '#8a4c26', big: 1, name: 'Lion' },
  antelope: { L: 1.2, leg: .72, H: .32, c: '#c98a50', b: '#fff0d8', sp: 7.6, see: 8, hp: 3, horn: 1, prey: 1, name: 'Antelope' },
  sabre: { L: 1.8, leg: .6, H: .46, c: '#b98556', b: '#ecd3a6', sp: 6.6, see: 8, hp: 7, sabre: 1, big: 1, fire: 1, name: 'Sabretooth' },
  bear: { L: 2.2, leg: .62, H: .72, c: '#5b3f33', b: '#8a6550', sp: 5.4, see: 11, hp: 9, big: 1, fire: 1, charge: 1, name: 'Cave bear' },
  wolf: { L: 1.2, leg: .54, H: .3, c: '#8b93a6', b: '#e6eaf2', sp: 6, see: 9, hp: 2, pack: 1, fire: 1, name: 'Wolf' },
  mammoth: { L: 3, leg: 1.25, H: 1.15, c: '#7a4f38', b: '#9a6a4c', sp: 4.4, see: 14, hp: 13, big: 1, mammoth: 1, charge: 1, name: 'Mammoth' }
};
function drawBeast(c, e) {
  const k = BEASTS[e.kind], t = e.t || 0, L = k.L, H = k.H, col = e.flash > 0 ? '#ffffff' : k.c, dark = mix(k.c, '#150c1c', .35);
  c.save(); c.translate(e.x, e.y); c.scale(e.dir, 1);
  if (k.fish) {
    c.translate(0, -H * .5); c.rotate((e.rot || 0) * e.dir); const n = 9, w = i => Math.sin(t * (e.st === 'lunge' ? 16 : 6) - i * .7) * (k.lurk ? .16 : .09) * (i / n) * 1.6;
    c.fillStyle = col; c.beginPath(); c.moveTo(L * .5, 0); for (let i = 0; i <= n; i++) { const q = i / n; c.lineTo(L * (.45 - q), w(i) - H * .5 * Math.sin(Math.PI * Math.pow(q * .9 + .08, .6))); } for (let i = n; i >= 0; i--) { const q = i / n; c.lineTo(L * (.45 - q), w(i) + H * .5 * Math.sin(Math.PI * Math.pow(q * .9 + .08, .6))); } c.fill();
    if (!k.lurk) { c.fillStyle = mix(k.c, '#ff8a50', .4); c.beginPath(); c.moveTo(-L * .5, w(9)); c.lineTo(-L * .72, w(9) - H * .5); c.lineTo(-L * .66, w(9)); c.lineTo(-L * .72, w(9) + H * .5); c.fill(); c.beginPath(); c.moveTo(-L * .2, -H * .4); c.lineTo(-L * .4, -H * .85); c.lineTo(-L * .42, -H * .25); c.fill(); }
    const m = e.st === 'windup' || e.st === 'lunge' ? .3 : .06; c.fillStyle = '#4a1822'; c.beginPath(); c.moveTo(L * .5, -m * H); c.lineTo(L * .22, H * .08); c.lineTo(L * .48, H * (.12 + m)); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(L * (.47 - i * .06), -m * H * (1 - i * .2)); c.lineTo(L * (.455 - i * .06), H * .1); c.lineTo(L * (.44 - i * .06), -m * H * (1 - i * .25)); c.fill(); }
    c.fillStyle = e.st === 'idle' ? '#ffe08a' : '#ff6a4a'; c.beginPath(); c.arc(L * .28, -H * .18, H * .13, 0, TAU); c.fill(); c.fillStyle = '#1a0f14'; c.beginPath(); c.arc(L * .3, -H * .18, H * .06, 0, TAU); c.fill(); c.restore(); return;
  }
  const run = clamp(Math.abs(e.vx || 0) / k.sp), ph = e.phase || 0, lg = k.leg, by = -lg - H * .5 - Math.abs(Math.sin(ph)) * .05 * run + (e.st === 'windup' ? .1 : 0), hx = -L * .36, sx = L * .34, sn = e.stun > 0;
  if (k.croc && e.inWater) c.translate(0, .08);
  const leg = (x, o, k2) => { const f = ph + o, fx = x + Math.cos(f) * lg * .5 * run, fy = -Math.max(0, Math.sin(f)) * lg * .28 * run; limb(c, x, by + H * .2, fx, fy - .03, lg * .56 + H * .15, lg * .5 + H * .1, x < 0 ? 1 : -1, Math.min(.15, .05 + H * .13), Math.min(.11, .035 + H * .09), k2 ? dark : col); };
  c.strokeStyle = col; c.lineWidth = k.croc ? .2 : k.mammoth || k.hippo ? .07 : .08; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx - .05, by); if (k.croc) { c.lineTo(hx - .6, by + .1 + Math.sin(t * 3) * .05); c.lineWidth = .16; } else c.quadraticCurveTo(hx - L * .25, by - .1, hx - L * (k.hippo || k.mammoth || k.tusk ? .14 : .42), by + Math.sin(t * 3) * .12 + .12); c.stroke();
  leg(sx, 0, 1); leg(hx, 2.2, 1);
  c.fillStyle = col; c.beginPath(); c.ellipse(0, by, L * .5, H * .56, k.kind === 'hyena' ? -.12 : 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(sx * .8, by - H * .06, L * .24, H * .6, 0, 0, TAU); c.fill();
  c.save(); c.globalAlpha = .6; c.fillStyle = k.b; c.beginPath(); c.ellipse(0, by + H * .32, L * .4, H * .2, 0, 0, TAU); c.fill(); c.restore();
  if (k.mammoth) { c.fillStyle = dark; for (let i = -5; i < 6; i++) { c.beginPath(); c.moveTo(i * L * .08 - .12, by + H * .2); c.lineTo(i * L * .08, by + H * .78 + (i % 2) * .08); c.lineTo(i * L * .08 + .12, by + H * .2); c.fill(); } c.fillStyle = col; c.beginPath(); c.ellipse(sx * .6, by - H * .4, L * .2, H * .42, 0, 0, TAU); c.fill(); }
  if (k.spots) { c.fillStyle = dark; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-L * .38 + i * L * .09, by - H * .22 + (i % 3) * H * .16, .035 + (i % 2) * .012, 0, TAU); c.fill(); } }
  if (k.croc) { c.fillStyle = dark; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-L * .44 + i * L * .1, by - H * .42); c.lineTo(-L * .4 + i * L * .1, by - H * .78); c.lineTo(-L * .36 + i * L * .1, by - H * .42); c.fill(); } }
  // head
  const hr = H * (k.mammoth ? .5 : k.hippo ? .46 : k.croc ? .5 : .52), hX = sx + L * (k.mammoth ? .2 : .2) + (e.st === 'lunge' ? .12 : 0), hY = by - H * (k.croc ? .05 : k.hippo ? .1 : k.horn ? 1.1 : .42) + (e.st === 'windup' ? H * .25 : 0);
  if (k.horn) { c.strokeStyle = col; c.lineWidth = H * .42; c.beginPath(); c.moveTo(sx, by); c.lineTo(hX - .05, hY + .05); c.stroke(); }
  if (k.mane) { c.fillStyle = k.mane; c.beginPath(); c.arc(hX - hr * .45, hY + hr * .1, hr * (k.big ? 1.75 : 1.25), 0, TAU); c.fill(); }
  c.fillStyle = col; c.beginPath(); c.arc(hX, hY, hr, 0, TAU); c.fill();
  const jaw = e.st === 'windup' || e.st === 'lunge' ? .5 : .08, sl = k.croc ? hr * 3.4 : k.hippo ? hr * 1.5 : k.mammoth ? hr * .8 : hr * 1.25, sh = k.croc ? hr * .5 : k.hippo ? hr * 1 : hr * .62;
  if (!k.mammoth) {
    c.fillStyle = k.b; c.save(); c.translate(hX, hY + hr * .3); c.rotate(jaw); c.fillStyle = k.b; c.fillRect(0, 0, sl * .94, sh * .5); c.restore();
    c.fillStyle = '#5a1c28'; c.beginPath(); c.moveTo(hX, hY + hr * .3); c.lineTo(hX + sl, hY + hr * .25); c.lineTo(hX + sl * .9, hY + hr * .3 + sl * jaw * .8); c.fill();
    c.fillStyle = k.hippo ? col : mix(k.c, k.b, .35); c.beginPath(); c.ellipse(hX + sl * .52, hY + hr * .14, sl * .55, sh * .55, .06, 0, TAU); c.fill();
    c.fillStyle = '#1f1218'; c.beginPath(); c.arc(hX + sl * .98, hY + hr * .02, hr * .16, 0, TAU); c.fill();
    c.fillStyle = '#fffbe8'; const n = k.croc ? 7 : 3; for (let i = 0; i < n; i++) { const q = hX + sl * (.94 - i * (k.croc ? .12 : .2)); c.beginPath(); c.moveTo(q, hY + hr * .4); c.lineTo(q - .03, hY + hr * .4 + (k.sabre && i === 0 ? hr * 1.3 : hr * .34)); c.lineTo(q - .07, hY + hr * .4); c.fill(); }
    if (k.tusk) { c.strokeStyle = '#fff4d8'; c.lineWidth = .05; c.beginPath(); c.arc(hX + sl * .8, hY + hr * .1, hr * .42, .3, 1.9); c.stroke(); }
  } else {
    c.strokeStyle = col; c.lineWidth = .24; c.beginPath(); c.moveTo(hX + hr * .6, hY + hr * .2); const sw = Math.sin(t * 2) * .15 + (e.st === 'windup' ? -.9 : 0); c.quadraticCurveTo(hX + hr * 1.5, hY + hr * 1.6 + sw, hX + hr * 1.1 + sw * .4, hY + hr * 2.8 + sw); c.stroke();
    c.strokeStyle = '#fff4d8'; c.lineWidth = .13; c.beginPath(); c.moveTo(hX + hr * .4, hY + hr * .7); c.bezierCurveTo(hX + hr * 1.2, hY + hr * 2.4, hX + hr * 3, hY + hr * 2.2, hX + hr * 3, hY + hr * .7); c.stroke();
  }
  if (!k.croc && !k.mammoth) { c.fillStyle = dark; c.beginPath(); c.arc(hX - hr * .35, hY - hr * .8, hr * (k.hippo ? .2 : .34), 0, TAU); c.fill(); } else if (k.mammoth) { c.fillStyle = dark; c.beginPath(); c.ellipse(hX - hr * .5, hY + hr * .1, hr * .36, hr * .62, .2, 0, TAU); c.fill(); }
  if (k.horn) { c.strokeStyle = '#3a2a22'; c.lineWidth = .05; c.beginPath(); c.moveTo(hX - .02, hY - hr * .8); c.quadraticCurveTo(hX - .2, hY - .4, hX - .04, hY - .6); c.stroke(); }
  if (sn) { c.strokeStyle = '#1f1218'; c.lineWidth = .04; c.beginPath(); c.moveTo(hX + hr * .1, hY - hr * .4); c.lineTo(hX + hr * .45, hY - hr * .1); c.moveTo(hX + hr * .45, hY - hr * .4); c.lineTo(hX + hr * .1, hY - hr * .1); c.stroke(); }
  else { c.fillStyle = e.st === 'idle' || e.st === 'flee' ? '#fff6c0' : '#ffdf4a'; c.beginPath(); c.ellipse(hX + hr * .28, hY - hr * .24, hr * .24, hr * .2, 0, 0, TAU); c.fill(); c.fillStyle = '#170c12'; c.beginPath(); c.arc(hX + hr * .34, hY - hr * .24, hr * .12, 0, TAU); c.fill(); }
  leg(sx * .85, Math.PI, 0); leg(hx * .85, Math.PI + 2.2, 0); c.restore();
}

// ---------- things you can hold ----------
const ITEMS = {
  roach: { n: 'roach', food: 1, c: '#c8703a' }, milli: { n: 'millipede', food: 1, c: '#d8a04a' }, cricket: { n: 'cricket', food: 1, c: '#9ac85a' },
  berry: { n: 'berries', food: 1, c: '#e8486a' }, fruit: { n: 'fruit', food: 1, c: '#ff9b3d' }, fig: { n: 'fig', food: 1, c: '#8a4fb0' }, shrimp: { n: 'shrimp', food: 1, c: '#ff9a86' }, weed: { n: 'weed', food: 1, c: '#7fd67a' },
  nut: { n: 'nut kernel', food: 1, c: '#c98d52' }, shell: { n: 'shellfish', food: 1, c: '#d8c0e8' }, termite: { n: 'termites', food: 1, c: '#e8b070' }, root: { n: 'root', food: 1, c: '#d8a878' }, honey: { n: 'honey', food: 2, c: '#ffc23a' },
  meat: { n: 'meat', food: 2, c: '#d8524e' }, cooked: { n: 'cooked meat', food: 3, c: '#a8562e' }, herb: { n: 'healing herb', food: 1, c: '#5fcf8a' }, fish: { n: 'fish', food: 2, c: '#8fb8d8' },
  stone: { n: 'stone', w: 1, c: '#9aa0ac' }, stick: { n: 'stick', w: 0, c: '#a8794a' }, rock: { n: 'heavy rock', w: 3, c: '#8a8f9c' }, spear: { n: 'spear', w: 0, c: '#b88a55' }, torch: { n: 'torch', w: 0, c: '#ffb24a' }, baby: { n: 'little one', w: 1, c: '#c98a5a' }, ochre: { n: 'ochre', w: 1, c: '#d85a34' }, hide: { n: 'hide', w: 1, c: '#b89068' }, ember: { n: 'ember', c: '#ffcf5a' }
};
function drawItem(c, k, s, t) {
  const col = (ITEMS[k] || {}).c || '#fff', d = mix(col, '#1a1020', .35), l = mix(col, '#ffffff', .4), o = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x * s, y * s, r * s, 0, TAU); c.fill(); };
  switch (k) {
    case 'berry': o(-.07, 0, .08, col); o(.07, .02, .08, d); o(0, -.09, .085, col); o(.02, -.12, .025, l); break;
    case 'fruit': case 'fig': o(0, 0, .13, col); o(-.04, -.05, .035, l); c.strokeStyle = '#5a7a3a'; c.lineWidth = .03 * s; c.beginPath(); c.moveTo(0, -.12 * s); c.lineTo(.04 * s, -.2 * s); c.stroke(); break;
    case 'stick': case 'spear': { const n = k === 'spear' ? .75 : .42; c.strokeStyle = col; c.lineWidth = .05 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(-n * s, .02 * s); c.lineTo(n * s, -.02 * s); c.stroke(); if (k === 'spear') { c.fillStyle = '#cfd6e2'; c.beginPath(); c.moveTo(n * s, -.07 * s); c.lineTo((n + .2) * s, -.02 * s); c.lineTo(n * s, .04 * s); c.fill(); } break; }
    case 'torch': { c.strokeStyle = '#8a5a34'; c.lineWidth = .06 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, .16 * s); c.lineTo(.02 * s, -.4 * s); c.stroke(); flame(c, .02 * s, -.42 * s, .2 * s, t); break; }
    case 'stone': case 'rock': { const r = k === 'rock' ? .3 : .11; c.fillStyle = col; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, q = r * s * (.85 + hash(i + 3) * .3); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * .85); } c.fill(); o(-r * .25, -r * .3, r * .3, l); break; }
    case 'shell': c.fillStyle = col; c.beginPath(); c.moveTo(0, .12 * s); for (let i = 0; i <= 6; i++) { const a = Math.PI + i / 6 * Math.PI; c.lineTo(Math.cos(a) * .15 * s, Math.sin(a) * .14 * s); } c.fill(); c.strokeStyle = d; c.lineWidth = .015 * s; for (let i = 1; i < 6; i++) { const a = Math.PI + i / 6 * Math.PI; c.beginPath(); c.moveTo(0, .11 * s); c.lineTo(Math.cos(a) * .14 * s, Math.sin(a) * .13 * s); c.stroke(); } break;
    case 'shrimp': c.strokeStyle = col; c.lineWidth = .07 * s; c.beginPath(); c.arc(0, 0, .09 * s, .4, 4); c.stroke(); o(.07, .05, .02, '#222'); break;
    case 'weed': c.strokeStyle = col; c.lineWidth = .05 * s; for (const i of [-1, 0, 1]) { c.beginPath(); c.moveTo(0, .12 * s); c.quadraticCurveTo(i * .1 * s, 0, i * .12 * s + Math.sin((t || 0) * 2 + i) * .02, -.14 * s); c.stroke(); } break;
    case 'meat': case 'cooked': c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, .17 * s, .12 * s, .3, 0, TAU); c.fill(); o(-.03, -.03, .05, l); c.strokeStyle = '#fff4e0'; c.lineWidth = .05 * s; c.beginPath(); c.moveTo(.13 * s, .05 * s); c.lineTo(.24 * s, .1 * s); c.stroke(); break;
    case 'fish': c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, .17 * s, .07 * s, 0, 0, TAU); c.moveTo(-.15 * s, 0); c.lineTo(-.25 * s, -.07 * s); c.lineTo(-.25 * s, .07 * s); c.fill(); o(.1, -.01, .015, '#222'); break;
    case 'herb': c.fillStyle = col; for (const a of [-2.3, -1.57, -.8]) { c.beginPath(); c.ellipse(Math.cos(a) * .1 * s, Math.sin(a) * .1 * s + .04 * s, .1 * s, .04 * s, a, 0, TAU); c.fill(); } o(0, -.12, .035, '#fff'); break;
    case 'ember': { const g = c.createRadialGradient(0, 0, 0, 0, 0, .34 * s); g.addColorStop(0, '#fff6c8'); g.addColorStop(.3, '#ffcf5acc'); g.addColorStop(1, '#ff9a3a00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, .34 * s, 0, TAU); c.fill(); c.save(); c.rotate((t || 0) * 1.2); c.fillStyle = '#fff3b8'; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? .05 : .15; c.lineTo(Math.cos(i * TAU / 8) * r * s, Math.sin(i * TAU / 8) * r * s); } c.fill(); c.restore(); break; }
    case 'baby': o(0, -.05, .12, col); o(.05, -.04, .08, '#eebf8f'); o(.06, -.06, .02, '#222'); break;
    default: c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, .15 * s, .1 * s, .2, 0, TAU); c.fill(); o(-.04, -.03, .03, l);
  }
}
function flame(c, x, y, r, t) {
  for (const [k, col] of [[1, '#ff7a2a'], [.68, '#ffb93a'], [.36, '#fff1b0']]) { c.fillStyle = col; c.beginPath(); const w = Math.sin(t * 13 + k * 5) * .18 * r, h = r * (2.1 + Math.sin(t * 9 + k) * .3) * k; c.moveTo(x - r * .6 * k, y); c.quadraticCurveTo(x - r * .85 * k, y - h * .5, x + w, y - h); c.quadraticCurveTo(x + r * .85 * k, y - h * .45, x + r * .6 * k, y); c.quadraticCurveTo(x, y + r * .4 * k, x - r * .6 * k, y); c.fill(); }
}
