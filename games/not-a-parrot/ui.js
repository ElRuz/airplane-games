/* Not a Parrot: the screens. One phone goes round. S is the saved game, A is what this screen shows now. */
(function () {
'use strict';
const E = window.Engine, W = window.Words, { TEAM, bird, scene, mango, icon, feather, fan, banana } = window.Art, $ = q => document.querySelector(q), app = $('#app'), over = $('#over');
const store = { get(k) { try { return JSON.parse(localStorage.getItem('not-a-parrot.' + k)); } catch (e) { return null; } }, set(k, v) { try { if (v == null) localStorage.removeItem('not-a-parrot.' + k); else localStorage.setItem('not-a-parrot.' + k, JSON.stringify(v)); } catch (e) {} } };
/* The menu knows English and Russian. Uzbek is remembered only here, until the menu's language is changed. */
const site = () => { try { return localStorage.getItem('plane-games-lang') === 'ru' ? 1 : 0; } catch (e) { return 0; } };
let L = site(); { const u = store.get('uz'); if (u && u.site === L) L = 2; }
const T = (...a) => a[L], esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const many = (n, en, ru, uz) => { const d = n % 10, h = n % 100; return n + ' ' + (L === 0 ? en[n === 1 ? 0 : 1] : L === 2 ? uz : ru[d === 1 && h !== 11 ? 0 : d > 1 && d < 5 && (h < 12 || h > 14) ? 1 : 2]); };
const nWords = n => many(n, ['word', 'words'], ['слово', 'слова', 'слов'], 'ta so‘z');
const signed = n => n < 0 ? '−' + -n : n ? '+' + n : '0';
const A = { page: 'home', sheet: null, count: 0, paused: false, from: null, t0: 0, S: store.get('game'), teams: store.get('teams'), opts: Object.assign({}, E.DEFAULTS, store.get('opts')), seen: store.get('seen') || {}, ban: store.get('ban') || {}, own: store.get('own') || [] };
if (!A.teams) A.teams = [0, 1].map(c => ({ c, name: '', players: ['', ''] }));
const S = () => A.S, save = () => { store.set('game', A.S); store.set('seen', A.seen); };
const ownList = () => A.own.map(w => ({ id: 'own:' + w, t: 'own', l: 0, w: [w, w, w] })), all = () => W.LIST.concat(ownList());
let BY = {}; const index = () => { BY = {}; for (const w of all()) BY[w.id] = w; }; index();
const say = id => BY[id] ? BY[id].w[L] : String(id).replace(/^own:/, '');

const COLOR = [['Reds', 'Красные', 'Qizillar'], ['Blues', 'Синие', 'Ko‘klar'], ['Greens', 'Зелёные', 'Yashillar'], ['Yellows', 'Жёлтые', 'Sariqlar'], ['Pinks', 'Розовые', 'Pushtilar'], ['Violets', 'Фиолетовые', 'Binafshalar']];
const teamName = t => t.name || COLOR[t.c][L], whoName = (t, i) => t.players[i] || T(`Player ${i + 1}`, `Игрок ${i + 1}`, `${i + 1}-o‘yinchi`);
const THEME = { food: ['Food', 'Еда', 'Ovqat'], animals: ['Animals', 'Животные', 'Hayvonlar'], home: ['Home', 'Дом', 'Uy'], travel: ['Travel', 'Путешествия', 'Sayohat'], nature: ['Nature', 'Природа', 'Tabiat'], people: ['People and jobs', 'Люди и профессии', 'Odamlar va kasblar'], sport: ['Sport and games', 'Спорт и игры', 'Sport va o‘yinlar'], movies: ['Films and stories', 'Кино и сказки', 'Kino va ertaklar'], school: ['School and science', 'Школа и наука', 'Maktab va fan'], body: ['Body and health', 'Тело и здоровье', 'Tana va salomatlik'], tech: ['Technology', 'Техника', 'Texnika'], ideas: ['Feelings and ideas', 'Чувства и идеи', 'Tuyg‘ular va g‘oyalar'] };
const LEVEL = [['Easy', 'Лёгкие', 'Oson'], ['Medium', 'Средние', 'O‘rtacha'], ['Hard', 'Сложные', 'Qiyin']];
const KIND = {
  mime: { ic: 'hand', n: ['Without words', 'Без слов', 'So‘zsiz'], d: ['Show it with gestures. Not a word, not a sound.', 'Показывайте жестами. Ни слова, ни звука.', 'Imo-ishora bilan ko‘rsating. Na so‘z, na tovush.'] },
  one: { ic: 'one', n: ['One word', 'Одно слово', 'Bitta so‘z'], d: ['You may say only one word for each card.', 'На каждую карточку можно сказать только одно слово.', 'Har bir kartaga faqat bitta so‘z aytish mumkin.'] },
  air: { ic: 'air', n: ['Draw in the air', 'Рисунок в воздухе', 'Havoda chizish'], d: ['Draw it in the air with your finger. No talking.', 'Рисуйте пальцем в воздухе. Говорить нельзя.', 'Barmoq bilan havoda chizing. Gapirish mumkin emas.'] },
};

/* ---------- sound and vibration */
let ac = null, hiss = null;
const audio = () => { if (store.get('mute')) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); return ac; } catch (e) { return null; } };
/* one chirp: from, to (Hz), start, length, volume, wave */
function chirp(f1, f2, at = 0, d = .1, vol = .16, type = 'sine') { const c = audio(); if (!c) return; const t = c.currentTime + .01 + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + d * 1.300); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d * 1.400); }
function rasp(at, d, vol, pitch) { const c = audio(); if (!c) return; if (!hiss) { hiss = c.createBuffer(1, c.sampleRate, c.sampleRate); const x = hiss.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const t = c.currentTime + .01 + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = hiss; f.type = 'bandpass'; f.Q.value = 5; f.frequency.setValueAtTime(pitch, t); f.frequency.exponentialRampToValueAtTime(pitch * .6, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + d + .05); }
const SND = {
  tap() { chirp(900, 1200, 0, .04, .05); }, yes() { chirp(1100, 1900, 0, .08); chirp(1500, 2600, .09, .1); }, no() { chirp(420, 210, 0, .16, .13, 'triangle'); rasp(0, .16, .25, 900); },
  tick(hot) { chirp(hot ? 1250 : 850, hot ? 1250 : 850, 0, .035, .11, 'triangle'); }, go() { chirp(700, 1500, 0, .2, .18); },
  squawk() { for (const a of [0, .26]) { rasp(a, .24, 1, 1900); chirp(1000, 560, a, .22, .2, 'sawtooth'); } },
  win() { [523, 659, 784, 1047].forEach((f, i) => chirp(f, f, i * .13, i > 2 ? .5 : .14, .17, 'triangle')); [0, 1, 2, 3, 4].forEach(i => chirp(1500 + i * 130, 2500, .75 + i * .13, .09, .1)); },
};
const buzz = p => { if (!store.get('still')) try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
let toastT; function toast(s) { const t = $('#toast'); t.textContent = s; t.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => { t.className = ''; }, 3200); }
let lock = null; async function awake(on) { try { if (!on) { if (lock) await lock.release(); lock = null; return; } if (navigator.wakeLock && !lock && !document.hidden) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } } catch (e) {} }

/* ---------- pieces */
const btn = (t, a, v, c, d) => `<button class="btn ${c || ''}" data-a="${a}" ${v !== undefined ? `data-v="${v}"` : ''} ${d ? 'disabled' : ''}>${t}</button>`;
const langs = () => `<div class="lang" role="group" aria-label="Language / Язык / Til">${['EN', 'РУ', 'UZ'].map((t, i) => `<button data-a="lang" data-v="${i}" aria-pressed="${L === i}">${t}</button>`).join('')}</div>`;
const sndB = () => `<button class="rnd" data-a="mute" aria-pressed="${!store.get('mute')}" aria-label="${T('Sound', 'Звук', 'Ovoz')}">${icon(store.get('mute') ? 'mute' : 'sound')}</button>`;
const paint = c => { const t = TEAM[c]; return `--a:${t.a};--b:${t.b};--g:${t.g};--h:${t.h};--i:${t.i}`; };
const sw = (on, a, v, t, d) => `<button class="opt" role="switch" aria-checked="${!!on}" data-a="${a}" data-v="${v}"><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span><i class="sw"></i></button>`;
const seg = (a, list, now) => `<div class="seg" role="radiogroup">${list.map(([v, t]) => `<button role="radio" aria-checked="${v === now}" data-a="${a}" data-v="${v}">${t}</button>`).join('')}</div>`;
const wide = () => innerWidth > innerHeight * 1.150;

function home() {
  const s = S(), on = s && s.phase !== 'end';
  return `<main class="open">${scene(wide())}<div class="bar"><a class="pill" href="../../">${icon('back')}${T('All games', 'Все игры', 'Barcha o‘yinlar')}</a>${langs()}</div>
<div class="ttl"><h1>${T('Not a <br>Parrot', 'Не <br>попугай!', 'To‘ti <br>emasman')}</h1><p>${T('Explain the word to your team. Never say it.', 'Объясните слово своей команде, но не называйте его.', 'So‘zni jamoangizga tushuntiring, lekin o‘zini aytmang.')}</p></div>
<div class="go">${on ? btn(`${T('Continue', 'Продолжить', 'Davom etish')}<small>${s.teams.map(t => `${esc(teamName(t))} ${t.score}`).join(', ')}</small>`, 'resume', '', 'main') : ''}${btn(on ? T('New game', 'Новая игра', 'Yangi o‘yin') : T('Play', 'Играть', 'O‘ynash'), 'page', 'teams', on ? '' : 'main')}${btn(T('How to play', 'Как играть', 'O‘yin qoidalari'), 'sheet', 'rules', 'line')}</div></main>`;
}
const head = (back, h) => `<div class="bar"><button class="pill" data-a="page" data-v="${back}">${icon('back')}${T('Back', 'Назад', 'Orqaga')}</button>${langs()}</div><h1>${h}</h1>`;
function teams() {
  const l = A.teams;
  return `<main class="page">${head('home', T('Who is playing?', 'Кто играет?', 'Kim o‘ynaydi?'))}<p class="sub">${T('Names are optional. They show whose turn it is and who explains best.', 'Имена можно не писать. С ними видно, чей ход и кто объясняет лучше всех.', 'Ismlarni yozish shart emas. Ular navbat kimniki va kim eng yaxshi tushuntirishini ko‘rsatadi.')}</p>
${l.map((t, i) => `<section class="team" style="${paint(t.c)}"><button class="face" data-a="color" data-v="${i}" aria-label="${T('Change the parrot', 'Сменить попугая', 'To‘tini almashtirish')}">${bird(t.c, { head: 1, box: '52 4 144 130' })}</button><input type="text" class="tn" data-i="${i}" maxlength="18" value="${esc(t.name)}" placeholder="${COLOR[t.c][L]}" aria-label="${T('Team name', 'Название команды', 'Jamoa nomi')}" autocomplete="off">${l.length > 2 ? `<button class="rm" data-a="delteam" data-v="${i}" aria-label="${T('Remove the team', 'Убрать команду', 'Jamoani olib tashlash')}">${icon('x')}</button>` : ''}
<div class="pls">${t.players.map((p, j) => `<span class="pl"><input type="text" data-i="${i}" data-j="${j}" maxlength="14" value="${esc(p)}" placeholder="${esc(whoName({ players: [] }, j))}" aria-label="${esc(whoName({ players: [] }, j))}" autocomplete="off">${t.players.length > 2 ? `<button data-a="delpl" data-v="${i}.${j}" aria-label="${T('Remove the player', 'Убрать игрока', 'O‘yinchini olib tashlash')}">${icon('x')}</button>` : ''}</span>`).join('')}${t.players.length < 6 ? `<button class="add" data-a="addpl" data-v="${i}">${icon('plus')}${T('Player', 'Игрок', 'O‘yinchi')}</button>` : ''}</div></section>`).join('')}
${l.length < 6 ? btn(icon('plus') + T('Add a team', 'Добавить команду', 'Jamoa qo‘shish'), 'addteam', undefined, 'line') : ''}</main><div class="dock">${btn(T('Next: words and rules', 'Дальше: слова и правила', 'Keyingi: so‘zlar va qoidalar'), 'page', 'opts', 'main')}</div>`;
}
const left = () => { const p = E.pool(all(), A.opts, A.ban); return [E.fresh(p, A.seen).length, p.length]; };
const leftText = () => { const [a, b] = left(); return !b ? T('No words chosen. Pick a level or add your own words.', 'Слова не выбраны. Выберите уровень или добавьте свои слова.', 'So‘z tanlanmagan. Darajani tanlang yoki o‘z so‘zlaringizni qo‘shing.') : a === b ? T(`${nWords(b)} in this game`, `В игре ${nWords(b)}`, `O‘yinda ${nWords(b)}`) : T(`${nWords(b)} in this game, ${a} of them new to you`, `В игре ${nWords(b)}, из них новых: ${a}`, `O‘yinda ${nWords(b)}, shundan yangisi: ${a}`); };
function opts() {
  const o = A.opts;
  return `<main class="page">${head('teams', T('Words and rules', 'Слова и правила', 'So‘zlar va qoidalar'))}
<section class="card"><h2>${T('Words', 'Слова', 'So‘zlar')}</h2><div class="seg many" role="group" aria-label="${T('Level', 'Уровень', 'Daraja')}">${LEVEL.map((t, i) => `<button aria-pressed="${o.levels.includes(i)}" data-a="level" data-v="${i}">${t[L]}</button>`).join('')}</div>
<div class="chips"><button aria-pressed="${!o.themes.length}" data-a="theme" data-v="">${T('All themes', 'Все темы', 'Barcha mavzular')}</button>${W.THEMES.map(t => `<button aria-pressed="${o.themes.includes(t)}" data-a="theme" data-v="${t}">${THEME[t][L]}</button>`).join('')}</div>
${btn(icon('pen') + (A.own.length ? T(`Your own words: ${A.own.length}`, `Свои слова: ${A.own.length}`, `O‘z so‘zlaringiz: ${A.own.length}`) : T('Add your own words', 'Добавить свои слова', 'O‘z so‘zlaringizni qo‘shish')), 'sheet', 'own', 'line small')}
<p class="note" id="left">${leftText()}</p></section>
<section class="card"><h2>${T('Turn', 'Ход', 'Navbat')}</h2><div class="f"><b>${T('Time, seconds', 'Время, секунды', 'Vaqt, soniya')}</b>${seg('time', [30, 45, 60, 90, 120].map(n => [n, n]), o.time)}</div>
<div class="f"><b>${T('Points to win', 'Очков для победы', 'G‘alaba uchun ochko')}</b>${seg('target', [20, 30, 50, 75, 100].map(n => [n, n]), o.target)}</div></section>
<section class="card">${sw(o.penalty, 'flag', 'penalty', T('A skipped word costs a point', 'Пропуск отнимает очко', 'O‘tkazilgan so‘z ochkoni kamaytiradi'), T('So does a broken rule', 'И нарушение правил тоже', 'Qoida buzilishi ham'))}
${sw(o.lastAll, 'flag', 'lastAll', T('Everybody guesses the last word', 'Последнее слово угадывают все', 'Oxirgi so‘zni hamma topadi'), T('When time is up, any team can take it', 'Когда время вышло, его может взять любая команда', 'Vaqt tugagach, uni istalgan jamoa olishi mumkin'))}
${sw(o.equal, 'flag', 'equal', T('Equal number of turns', 'Поровну ходов', 'Navbatlar soni teng'), T('The winner is named when everybody has played the circle', 'Победителя называют, когда круг сыграли все', 'G‘olib davrani hamma o‘ynab bo‘lgach aniqlanadi'))}</section>
<section class="card"><h2>${T('Special circles', 'Особые круги', 'Maxsus davralar')}</h2><p class="note">${T('Every second circle has its own rule, the same for all teams.', 'В каждом втором круге своё правило, одинаковое для всех команд.', 'Har ikkinchi davraning o‘z qoidasi bor, u barcha jamoalar uchun bir xil.')}</p>${E.KINDS.map(k => sw(o.kinds.includes(k), 'kind', k, KIND[k].n[L], KIND[k].d[L])).join('')}</section>
<section class="card">${sw(!store.get('mute'), 'mute', '', T('Sound', 'Звук', 'Ovoz'))}${navigator.vibrate ? sw(!store.get('still'), 'still', '', T('Vibration', 'Вибрация', 'Tebranish')) : ''}</section></main>
<div class="dock">${btn(T('Start the game', 'Начать игру', 'O‘yinni boshlash'), 'newgame', undefined, 'main', !left()[1])}</div>`;
}

/* ---------- the board: every team's parrot climbs its own vine to the mango */
function board() {
  const s = S(), t = s.teams[s.turn], k = E.kindOf(s), who = t.next % t.players.length;
  const lane = (t, i) => { const now = A.from ? A.from[i] : t.score, at = v => Math.min(1, v / s.opts.target); return `<div class="lane ${i === s.turn ? 'now' : ''}" style="${paint(t.c)}"><div class="vine"><svg class="mg" viewBox="-30 -24 62 70" aria-hidden="true">${mango()}</svg><i class="rope"></i>${[.25, .5, .75].map(p => `<i class="leaf" style="bottom:${p * 100}%"></i>`).join('')}<div class="climb" data-to="${at(t.score)}" style="--at:${at(now)}">${bird(t.c)}</div></div><strong>${t.score}</strong><span>${esc(teamName(t))}</span></div>`; };
  return `<main class="board"><svg class="jungle" style="--hole:#bfe9e1" viewBox="0 0 390 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${fan(-10, 510, 8, -100, -10, 190, 17, '#8fd3c2', '#7cc6b4')}${fan(400, 510, 8, -170, -80, 200, 17, '#8fd3c2', '#7cc6b4')}${fan(400, -10, 7, 95, 175, 180, 15, '#a3dccd', '#8fd3c2')}</svg>
<div class="bar"><button class="pill" data-a="page" data-v="home">${icon('back')}${T('Menu', 'Меню', 'Menyu')}</button><span class="tgt">${T(`Circle ${s.circle}, to ${s.opts.target}`, `Круг ${s.circle}, до ${s.opts.target}`, `${s.circle}-davra, ${s.opts.target} gacha`)}</span>${sndB()}</div>
<div class="lanes" style="--n:${s.teams.length}">${s.teams.map(lane).join('')}</div>
<section class="turn" style="${paint(t.c)}"><div class="tx"><h2>${T(`Pass the phone to ${esc(whoName(t, who))}`, `Передайте телефон: ${esc(whoName(t, who))}`, `Telefonni uzating: ${esc(whoName(t, who))}`)}</h2><p>${T(`Team: ${esc(teamName(t))}. The others keep an eye on the rules.`, `Команда: ${esc(teamName(t))}. Остальные следят за правилами.`, `Jamoa: ${esc(teamName(t))}. Qolganlar qoidalarni kuzatadi.`)}</p>${k ? `<p class="kind">${icon(KIND[k].ic)}<span><b>${KIND[k].n[L]}.</b> ${KIND[k].d[L]}</span></p>` : ''}</div>${btn(T('I have the phone, start', 'Телефон у меня, начать', 'Telefon menda, boshlash'), 'go', undefined, 'lite')}</section></main>`;
}
function countdown() {
  const s = S(), t = s.teams[s.turn], k = E.kindOf(s);
  return `<main class="count" style="${paint(t.c)}"><div class="num" aria-live="assertive">${A.count}</div>${bird(t.c, { tie: 1, cls: 'big' })}<p>${k ? `<b>${KIND[k].n[L]}.</b> ${KIND[k].d[L]}` : T('Do not say the word, any part of it or a translation.', 'Нельзя называть слово, его часть или перевод.', 'So‘zni, uning qismini yoki tarjimasini aytish mumkin emas.')}</p></main>`;
}

/* ---------- the turn */
const fitC = document.createElement('canvas').getContext('2d');
function fitWord(text, w, h) { for (let px = 104; px > 20; px -= 2) { fitC.font = `900 ${px}px Als`; const l = []; let cur = '', ok = true; for (const p of text.split(' ')) { if (fitC.measureText(p).width > w) { ok = false; break; } const n = cur ? cur + ' ' + p : p; if (fitC.measureText(n).width > w) { l.push(cur); cur = p; } else cur = n; } if (ok && (l.length + 1) * px * 1.020 <= h) return px; } return 20; }
const nowLeft = () => A.t0 ? Math.max(0, S().round.left - (performance.now() - A.t0)) : S().round.left;
const talk = id => `<div class="talk" id="card"><span class="w">${esc(say(id))}</span><svg class="tip" viewBox="0 0 60 50" aria-hidden="true"><path d="M0 0H48C44 20 30 40 4 50C14 34 12 16 0 0Z"/></svg></div>`;
function play() {
  const s = S(), q = s.round, t = s.teams[q.team];
  if (A.paused) return `<main class="play paused" style="${paint(t.c)}"><div class="lvl"></div><div class="mid"><h1>${T('Paused', 'Пауза', 'Pauza')}</h1><p>${T(`${Math.ceil(q.left / 1000)} seconds left. The word is hidden.`, `Осталось секунд: ${Math.ceil(q.left / 1000)}. Слово скрыто.`, `${Math.ceil(q.left / 1000)} soniya qoldi. So‘z yashirilgan.`)}</p>${bird(t.c, { tie: 1 })}</div><div class="two col">${btn(icon('play') + T('Continue', 'Продолжить', 'Davom etish'), 'unpause', undefined, 'lite')}${btn(T('End the turn now', 'Закончить ход', 'Navbatni tugatish'), 'endturn', undefined, 'ghost')}</div></main>`;
  const got = q.words.filter(w => w.r === 1).length, no = q.words.length - got;
  return `<main class="play" style="${paint(t.c)}"><div class="lvl"></div><div class="top"><button class="rnd" data-a="pause" aria-label="${T('Pause', 'Пауза', 'Pauza')}">${icon('pause')}</button><div class="time" id="time" role="timer">${Math.ceil(nowLeft() / 1000)}</div><div class="cnt" aria-label="${T('Guessed', 'Угадано', 'Topildi')}"><b id="got">${got}</b>${icon('check')}</div></div>
${q.kind ? `<p class="kd">${icon(KIND[q.kind].ic)}${KIND[q.kind].n[L]}</p>` : ''}<div class="stage" id="stage">${talk(q.cur)}</div><div class="peek" id="peek">${bird(t.c, { head: 1, box: '50 2 146 150' })}</div>
<div class="two">${btn(`${icon('down')}<span>${T('Skip', 'Пропуск', 'O‘tkazish')}</span><small id="no">${no || ''}</small>`, 'no', undefined, 'ghost')}${btn(`${icon('up')}<span>${T('Guessed', 'Угадали', 'Topdi')}</span>`, 'yes', undefined, 'lite')}</div></main>`;
}
function last() {
  const s = S(), q = s.round, w = q.words[q.words.length - 1], t = s.teams[q.team];
  return `<main class="play last" style="${paint(t.c)}"><div class="mid"><h1>${T('Time! Who guesses it?', 'Время! Кто угадает?', 'Vaqt tugadi! Kim topadi?')}</h1><p>${T('Finish explaining. Now every team may answer.', 'Договорите объяснение. Теперь отвечать могут все команды.', 'Tushuntirishni yakunlang. Endi barcha jamoalar javob berishi mumkin.')}</p></div><div class="stage">${talk(w.id).replace('id="card"', '')}</div>
<div class="who">${s.teams.map((x, i) => `<button data-a="last" data-v="${i}" style="${paint(x.c)}">${bird(x.c, { head: 1, box: '52 4 144 130' })}<b>${esc(teamName(x))}</b></button>`).join('')}</div>${btn(T('Nobody guessed', 'Никто не угадал', 'Hech kim topmadi'), 'last', -1, 'ghost')}</main>`;
}
function review() {
  const s = S(), q = s.round, t = s.teams[q.team], sum = E.total(s);
  const row = (w, i) => { const v = E.worth(s, w), by = w.last && w.by !== null && w.by !== q.team ? s.teams[w.by] : null; return `<li><button class="rw ${w.r === 1 || by ? 'y' : w.r === -1 ? 'n' : 'z'}" data-a="${w.last && s.opts.lastAll ? 'relast' : 'change'}" data-v="${i}"><span>${esc(say(w.id))}${w.last ? `<small>${by ? T(`last word, to ${esc(teamName(by))}`, `последнее слово, очко: ${esc(teamName(by))}`, `oxirgi so‘z, ochko: ${esc(teamName(by))}`) : T('last word', 'последнее слово', 'oxirgi so‘z')}</small>` : ''}</span><i>${icon(w.r === 1 || by ? 'check' : w.r === -1 ? 'down' : 'x')}${by ? '+1' : signed(v)}</i></button><button class="bn" data-a="ban" data-v="${i}" aria-pressed="${!!A.ban[w.id]}" aria-label="${T('Never show this word again', 'Больше не показывать это слово', 'Bu so‘zni boshqa ko‘rsatmaslik')}">${icon('ban')}</button></li>`; };
  return `<main class="rev" style="${paint(t.c)}"><div class="rh">${bird(t.c, { head: 1, box: '52 4 144 130' })}<div><h1>${esc(whoName(t, q.who))}</h1><p>${esc(teamName(t))}</p></div><strong>${signed(sum)}</strong></div>
<div class="list"><p class="note">${q.words.length ? T('Made a mistake? Tap a word to change it. The crossed circle hides a word for good.', 'Ошиблись? Нажмите на слово, чтобы исправить. Перечёркнутый круг убирает слово навсегда.', 'Xato bo‘ldimi? Tuzatish uchun so‘zni bosing. Ustiga chizilgan doira so‘zni butunlay yashiradi.') : T('No words this time.', 'В этот раз ни одного слова.', 'Bu safar birorta ham so‘z yo‘q.')}</p><ul>${q.words.map(row).join('')}</ul></div>
<div class="dock">${btn(T('Count the points', 'Записать очки', 'Ochkolarni yozish'), 'commit', undefined, 'main')}</div></main>`;
}
function end() {
  const s = S(), w = s.teams[s.win], order = s.teams.map((t, i) => i).sort((a, b) => (b === s.win) - (a === s.win) || s.teams[b].score - s.teams[a].score), b = E.best(s), hi = s.hist.slice().sort((a, b) => b.got - a.got)[0], sumGot = s.hist.reduce((a, h) => a + h.got, 0), person = h => `${esc(whoName(s.teams[h.team], h.who))} (${esc(teamName(s.teams[h.team]))})`, avg = b.length ? String(Math.round(b[0].got / b[0].n * 10) / 10) : '', dec = L ? avg.replace('.', ',') : avg;
  const hue = ['#ffc52e', '#fff', '#18b8b0', '#f4649a', '#2bab5b', '#1f78ea'];
  return `<main class="end" style="${paint(w.c)}"><div class="conf" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--d:${(i * .31 % 3.200).toFixed(2)}s;--s:${(4 + i * .7 % 3).toFixed(1)}s;--r:${(i * 67) % 360}deg">${feather(hue[i % 6])}</i>`).join('')}</div>
<div class="hero">${bird(w.c, { cls: 'big' })}<h1>${T(`${esc(teamName(w))} win!`, `Победа! ${esc(teamName(w))}`, `${esc(teamName(w))} g‘olib!`)}</h1></div>
<div class="res"><ol>${order.map((i, n) => `<li style="${paint(s.teams[i].c)}"><em>${n + 1}</em>${bird(s.teams[i].c, { head: 1, box: '52 4 144 130' })}<b>${esc(teamName(s.teams[i]))}</b><strong>${s.teams[i].score}</strong></li>`).join('')}</ol>
${b.length ? `<p class="st">${icon('crown')}<span><b>${b.length > 1 ? T('Best explainers', 'Лучше всех объясняли', 'Eng yaxshi tushuntirganlar') : T('Best explainer', 'Лучше всех объясняет', 'Eng yaxshi tushuntirgan')}: ${b.slice(0, 3).map(person).join(', ')}</b>${T(`${dec} guessed words a turn`, `В среднем угаданных слов за ход: ${dec}`, `Bir navbatda o‘rtacha ${dec} ta topilgan so‘z`)}</span></p>` : ''}
${hi && hi.got ? `<p class="st">${icon('up')}<span><b>${T('Best turn', 'Лучший ход', 'Eng zo‘r navbat')}: ${person(hi)}</b>${T(`${nWords(hi.got)} in ${s.opts.time} seconds`, `${nWords(hi.got)} за ${s.opts.time} секунд`, `${s.opts.time} soniyada ${nWords(hi.got)}`)}</span></p>` : ''}<p class="st">${icon('check')}<span><b>${T(`${nWords(sumGot)} guessed together`, `Всего угадано: ${nWords(sumGot)}`, `Birgalikda ${nWords(sumGot)} topildi`)}</b>${many(s.hist.length, ['turn', 'turns'], ['ход', 'хода', 'ходов'], 'ta navbat')}</span></p></div>
<div class="two">${btn(T('Menu', 'Меню', 'Menyu'), 'page', 'home', 'ghost')}${btn(T('Play again', 'Ещё раз', 'Yana bir bor'), 'again', undefined, 'lite')}</div></main>`;
}

/* ---------- sheets */
function sheet() {
  const x = `<button class="cl" data-a="close" aria-label="${T('Close', 'Закрыть', 'Yopish')}">${icon('x')}</button>`, wrap = (h, b, f) => `<div class="sheet" role="dialog" aria-modal="true" aria-label="${h}"><div class="hd"><h2>${h}</h2>${x}</div><div class="bd">${b}</div>${f ? `<div class="ft">${f}</div>` : ''}</div>`;
  if (A.sheet === 'own') return wrap(T('Your own words', 'Свои слова', 'O‘z so‘zlaringiz'), `<p>${T('One word or phrase on each line: friends, places, family jokes.', 'По одному слову или фразе в строке: друзья, места, семейные шутки.', 'Har qatorga bitta so‘z yoki ibora: do‘stlar, joylar, oilaviy hazillar.')}</p><textarea id="own" rows="7" autocapitalize="sentences" spellcheck="false" aria-label="${T('Your own words', 'Свои слова', 'O‘z so‘zlaringiz')}">${esc(A.own.join('\n'))}</textarea>${seg('ownmode', [[1, T('Mix them in', 'Смешать', 'Aralashtirish')], [2, T('Only these', 'Только эти', 'Faqat shular')], [0, T('Not now', 'Не сейчас', 'Hozir emas')]], A.opts.own)}
${Object.keys(A.seen).length ? btn(T('Forget which words were played', 'Забыть, какие слова уже были', 'O‘ynalgan so‘zlarni unutish'), 'unsee', undefined, 'line small') : ''}${Object.keys(A.ban).length ? btn(T(`Bring back hidden words: ${Object.keys(A.ban).length}`, `Вернуть убранные слова: ${Object.keys(A.ban).length}`, `Yashirilgan so‘zlarni qaytarish: ${Object.keys(A.ban).length}`), 'unban', undefined, 'line small') : ''}`, btn(T('Save', 'Сохранить', 'Saqlash'), 'saveown', undefined, 'main'));
  if (A.sheet === 'new') return wrap(T('Start a new game?', 'Начать новую игру?', 'Yangi o‘yin boshlansinmi?'), `<p>${T('The unfinished game will be lost.', 'Незаконченная игра пропадёт.', 'Tugallanmagan o‘yin o‘chib ketadi.')}</p>`, btn(T('Start a new game', 'Начать новую', 'Yangisini boshlash'), 'newgame', 1, 'main') + btn(T('Keep the old one', 'Оставить старую', 'Eskisini qoldirish'), 'close'));
  return wrap(T('How to play', 'Как играть', 'O‘yin qoidalari'), T(
`<h3>The idea</h3><p>Split into teams of two or more. One player explains words, the rest of the team guesses. One phone goes round.</p>
<h3>Your turn</h3><ul><li>Take the phone so that nobody else sees the screen.</li><li>Explain the word in any way you like: meaning, opposite, examples.</li><li>Guessed: swipe the card up. Skip: swipe it down.</li><li>When time is up, every team may guess the last word.</li></ul>
<h3>Not allowed</h3><ul><li>Saying the word or any part of it.</li><li>Words with the same root.</li><li>A translation into another language.</li></ul><p>Broke a rule? Skip the word. The other teams are the judges.</p>
<h3>Points</h3><ul><li>A guessed word is +1.</li><li>A skipped word is −1. You can turn this off.</li><li>A score never falls below 0.</li><li>The first team to reach the target wins. If two teams are level at the top, the game goes on.</li></ul>
<h3>Special circles</h3><p>If you switch them on, every second circle is played without words, with one word, or by drawing in the air.</p>`,
`<h3>Суть</h3><p>Разделитесь на команды по двое или больше. Один игрок объясняет слова, его команда угадывает. Телефон ходит по кругу.</p>
<h3>Ваш ход</h3><ul><li>Возьмите телефон так, чтобы экран видели только вы.</li><li>Объясняйте как угодно: смысл, противоположность, примеры.</li><li>Угадали: смахните карточку вверх. Пропуск: смахните вниз.</li><li>Когда время вышло, последнее слово могут угадывать все команды.</li></ul>
<h3>Нельзя</h3><ul><li>Называть слово или его часть.</li><li>Использовать однокоренные слова.</li><li>Переводить на другой язык.</li></ul><p>Нарушили правило? Пропустите слово. Судят другие команды.</p>
<h3>Очки</h3><ul><li>Угаданное слово: +1.</li><li>Пропущенное слово: −1. Это можно отключить.</li><li>Счёт не опускается ниже 0.</li><li>Побеждает команда, которая первой наберёт нужные очки. Если наверху ничья, игра продолжается.</li></ul>
<h3>Особые круги</h3><p>Если их включить, каждый второй круг играют без слов, одним словом или рисуя в воздухе.</p>`,
`<h3>O‘yin mazmuni</h3><p>Ikki yoki undan ko‘p kishilik jamoalarga bo‘lining. Bir o‘yinchi so‘zlarni tushuntiradi, jamoasi topadi. Telefon davra bo‘ylab aylanadi.</p>
<h3>Sizning navbatingiz</h3><ul><li>Telefonni ekranni faqat o‘zingiz ko‘radigan qilib ushlang.</li><li>Istagancha tushuntiring: ma’nosi, teskarisi, misollar.</li><li>Topishdi: kartani tepaga suring. O‘tkazish: pastga suring.</li><li>Vaqt tugagach, oxirgi so‘zni barcha jamoalar topishi mumkin.</li></ul>
<h3>Mumkin emas</h3><ul><li>So‘zning o‘zini yoki bir qismini aytish.</li><li>O‘zakdosh so‘zlarni ishlatish.</li><li>Boshqa tilga tarjima qilish.</li></ul><p>Qoida buzildimi? So‘zni o‘tkazib yuboring. Hakam – boshqa jamoalar.</p>
<h3>Ochkolar</h3><ul><li>Topilgan so‘z: +1.</li><li>O‘tkazilgan so‘z: −1. Buni o‘chirib qo‘yish mumkin.</li><li>Hisob 0 dan pastga tushmaydi.</li><li>Kerakli ochkoni birinchi to‘plagan jamoa yutadi. Yuqorida durang bo‘lsa, o‘yin davom etadi.</li></ul>
<h3>Maxsus davralar</h3><p>Yoqib qo‘ysangiz, har ikkinchi davra so‘zsiz, bitta so‘z bilan yoki havoda chizib o‘ynaladi.</p>`));
}

/* ---------- drawing the screen */
const screen = () => A.page !== 'game' ? A.page : A.count ? 'countdown' : S().phase;
function view() { return { home, teams, opts, board, countdown, play, last, review, end }[screen()](); }
function draw(keep) {
  const sc = app.querySelector('.page,.list'), y = sc && keep ? sc.scrollTop : 0;
  document.documentElement.lang = T('en', 'ru', 'uz'); document.title = T('Not a Parrot', 'Не попугай!', 'To‘ti emasman');
  const k = screen(); app.innerHTML = view(); app.dataset.k = k; if (y) app.querySelector('.page,.list').scrollTop = y;
  $('meta[name=theme-color]').content = ['play', 'last', 'review', 'end', 'countdown'].includes(k) ? TEAM[k === 'end' ? S().teams[S().win].c : S().teams[S().round ? S().round.team : S().turn].c].g : k === 'board' ? '#bfe9e1' : '#ff9db0';
  if (k === 'play' || k === 'last') { fit(); if (k === 'play' && !A.paused) { swipe(); level(true); } }
  if (k === 'board' && A.from) { A.from = null; requestAnimationFrame(() => requestAnimationFrame(() => app.querySelectorAll('.climb').forEach(c => c.style.setProperty('--at', c.dataset.to)))); }
  awake(['play', 'countdown', 'last'].includes(k));
}
function drawSheet() { over.hidden = !A.sheet; over.innerHTML = A.sheet ? sheet() : ''; app.inert = !!A.sheet; if (A.sheet) over.querySelector('.cl').focus({ preventScroll: true }); }
function fit() { const st = app.querySelector('.stage'), w = st && st.querySelector('.w'); if (w) w.style.fontSize = fitWord(w.textContent, st.clientWidth - 52, st.clientHeight - 60) + 'px'; }
function level() { const s = S(), l = app.querySelector('.lvl'); if (l) l.style.transform = `scaleY(${nowLeft() / (s.opts.time * 1000)})`; }

/* ---------- the clock of a turn */
let loop = null, lastSec = 0;
function run() { A.paused = false; A.t0 = performance.now(); lastSec = Math.ceil(S().round.left / 1000); clearInterval(loop); loop = setInterval(tick, 100); }
function halt() { if (A.t0) { S().round.left = nowLeft(); A.t0 = 0; } clearInterval(loop); save(); }
function tick() {
  const ms = nowLeft(), sec = Math.ceil(ms / 1000); level();
  if (sec !== lastSec) { lastSec = sec; const e = $('#time'); if (e) { e.textContent = sec; e.classList.toggle('hot', sec <= 10); } if (sec <= 10 && sec > 0) SND.tick(sec <= 3); if (sec % 3 === 0) { S().round.left = ms; A.t0 = performance.now(); save(); } }
  if (ms <= 0) { clearInterval(loop); A.t0 = 0; E.timeUp(S()); save(); SND.squawk(); buzz([180, 80, 180]); draw(); }
}
function pause() { if (A.count) { clearTimeout(countT); A.count = 0; draw(); return; } if (screen() !== 'play' || A.paused) return; halt(); A.paused = true; draw(); }
let countT;
function count(n) { if (!n) { A.count = 0; const id = E.draw(S(), all(), A.seen, A.ban); if (!id) { toast(leftText()); A.page = 'opts'; draw(); return; } E.start(S(), id); save(); SND.go(); run(); window.PlayLog?.go(); draw(); return; } A.count = n; SND.tick(); draw(); countT = setTimeout(() => count(n - 1), 800); }

/* ---------- a word is guessed or skipped */
let busy = 0;
function answer(r, x = 0) {
  const s = S(); if (screen() !== 'play' || A.paused || performance.now() < busy) return; busy = performance.now() + 170;
  const old = $('#card'), id = E.draw(s, all(), A.seen, A.ban); E.mark(s, r, id);
  r > 0 ? SND.yes() : SND.no(); buzz(r > 0 ? 25 : 60);
  const got = s.round.words.filter(w => w.r === 1).length; $('#got').textContent = got; $('#no').textContent = s.round.words.length - got || '';
  const p = $('#peek'); p.className = 'peek'; void p.offsetWidth; p.classList.add(r > 0 ? 'joy' : 'huff');
  if (old) { old.removeAttribute('id'); old.style.setProperty('--x', x + 'px'); old.classList.add(r > 0 ? 'fly' : 'drop'); setTimeout(() => old.remove(), 380); }
  if (!id) { halt(); S().round.cur = null; E.timeUp(S()); save(); draw(); return; }
  $('#stage').insertAdjacentHTML('beforeend', talk(id)); const c = $('#card'), st = $('#stage'); c.classList.add('pop'); c.querySelector('.w').style.fontSize = fitWord(say(id), st.clientWidth - 52, st.clientHeight - 60) + 'px'; save();
}
function swipe() {
  const st = $('#stage'); let p = null;
  st.addEventListener('pointerdown', e => { if (p) return; p = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), card: $('#card') }; try { st.setPointerCapture(e.pointerId); } catch (x) {} });
  st.addEventListener('pointermove', e => { if (!p || e.pointerId !== p.id || !p.card) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.card.classList.remove('pop'); p.card.style.transform = `translate(${dx * .35}px,${dy}px) rotate(${dx * .02}deg)`; p.card.dataset.to = dy < -50 ? 'yes' : dy > 50 ? 'no' : ''; });
  const up = e => { if (!p || e.pointerId !== p.id) return; const dy = e.clientY - p.y, v = dy / Math.max(30, performance.now() - p.t), c = p.card, dx = e.clientX - p.x; p = null; const r = e.type === 'pointerup' && (dy < -80 || v < -.5 && dy < -30) ? 1 : e.type === 'pointerup' && (dy > 80 || v > .5 && dy > 30) ? -1 : 0; if (c && c.isConnected) { if (r && c.id === 'card' && performance.now() >= busy) { c.style.setProperty('--y', dy + 'px'); answer(r, dx * .35); } else { c.dataset.to = ''; c.style.transition = 'transform .25s cubic-bezier(.16,1,.3,1)'; c.style.transform = ''; setTimeout(() => { c.style.transition = ''; }, 260); } } };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
}

/* ---------- what the buttons do */
const setOpt = () => { store.set('opts', A.opts); draw(true); }, keepTeams = () => store.set('teams', A.teams);
const readOwn = () => { const t = $('#own'); if (!t) return; A.own = [...new Set(t.value.split('\n').map(s => s.trim().replace(/\s+/g, ' ').slice(0, 40)).filter(Boolean))].slice(0, 300); store.set('own', A.own.length ? A.own : null); index(); };
function begin(teams) { const o = A.opts; A.S = E.create(o, teams, Date.now()); A.from = null; A.page = 'game'; A.sheet = null; drawSheet(); save(); window.PlayLog?.play('g' + A.S.born, { mode: ['en', 'ru', 'uz'][L], p: teams.reduce((a, t) => a + t.players.length, 0), link: '' }); draw(); }
const ACT = {
  lang(v) { L = +v; if (L === 2) store.set('uz', { site: site() }); else { store.set('uz', null); try { localStorage.setItem('plane-games-lang', L ? 'ru' : 'en'); } catch (e) {} } draw(true); },
  page(v) { A.page = v; draw(); }, resume() { A.page = 'game'; const s = S(); window.PlayLog?.go(); if (s.phase === 'play') A.paused = true; draw(); },
  sheet(v) { A.sheet = v; drawSheet(); }, close() { A.sheet = null; drawSheet(); },
  mute() { store.set('mute', store.get('mute') ? null : 1); SND.tap(); draw(true); }, still() { store.set('still', store.get('still') ? null : 1); buzz(40); draw(true); },
  color(v) { const used = A.teams.map(t => t.c), t = A.teams[v]; for (let i = 1; i < 6; i++) { const c = (t.c + i) % 6; if (!used.includes(c)) { t.c = c; break; } } if (used.length > 5) { const o = A.teams[(+v + 1) % 6]; [t.c, o.c] = [o.c, t.c]; } keepTeams(); draw(true); },
  addteam() { const used = A.teams.map(t => t.c); A.teams.push({ c: [0, 1, 2, 3, 4, 5].find(c => !used.includes(c)), name: '', players: ['', ''] }); keepTeams(); draw(true); const p = $('.page'); p.scrollTo({ top: p.scrollHeight, behavior: 'smooth' }); },
  delteam(v) { A.teams.splice(+v, 1); keepTeams(); draw(true); }, addpl(v) { A.teams[v].players.push(''); keepTeams(); draw(true); app.querySelector(`input[data-i="${v}"][data-j="${A.teams[v].players.length - 1}"]`).focus(); },
  delpl(v) { const [i, j] = v.split('.'); A.teams[i].players.splice(+j, 1); keepTeams(); draw(true); },
  level(v) { const l = A.opts.levels, n = +v; A.opts.levels = l.includes(n) ? l.length > 1 ? l.filter(x => x !== n) : l : l.concat(n).sort(); setOpt(); },
  theme(v) { const t = A.opts.themes; A.opts.themes = !v ? [] : t.includes(v) ? t.filter(x => x !== v) : t.concat(v); if (A.opts.themes.length === W.THEMES.length) A.opts.themes = []; setOpt(); },
  time(v) { A.opts.time = +v; setOpt(); }, target(v) { A.opts.target = +v; setOpt(); }, flag(v) { A.opts[v] = !A.opts[v]; setOpt(); },
  kind(v) { const k = A.opts.kinds; A.opts.kinds = E.KINDS.filter(x => x === v ? !k.includes(x) : k.includes(x)); setOpt(); },
  ownmode(v) { readOwn(); A.opts.own = +v; store.set('opts', A.opts); drawSheet(); }, saveown() { const had = A.own.length; readOwn(); if (!A.own.length) A.opts.own = 0; else if (!had && !A.opts.own) A.opts.own = 1; A.sheet = null; drawSheet(); setOpt(); },
  unsee() { readOwn(); A.seen = {}; save(); drawSheet(); draw(true); }, unban() { readOwn(); A.ban = {}; store.set('ban', null); drawSheet(); draw(true); },
  newgame(v) { if (S() && S().phase !== 'end' && !v) { A.sheet = 'new'; drawSheet(); return; } if (S() && S().phase !== 'end') window.PlayLog?.stop(); begin(A.teams); },
  again() { const s = S(); A.opts = Object.assign({}, A.opts, s.opts); begin(s.teams); },
  go() { count(3); }, pause, unpause() { run(); draw(); }, endturn() { const s = S(); A.paused = false; A.t0 = 0; s.round.cur = null; E.timeUp(s); save(); draw(); },
  yes() { answer(1); }, no() { answer(-1); },
  last(v) { E.lastBy(S(), +v < 0 ? null : +v); save(); SND[+v < 0 ? 'no' : 'yes'](); draw(); }, relast() { S().phase = 'last'; draw(); }, change(v) { E.change(S(), +v); save(); SND.tap(); draw(true); },
  ban(v) { const id = S().round.words[v].id; if (A.ban[id]) delete A.ban[id]; else { A.ban[id] = 1; toast(T('This word will not come up again.', 'Это слово больше не появится.', 'Bu so‘z boshqa chiqmaydi.')); } store.set('ban', A.ban); draw(true); },
  commit() { const s = S(); A.from = s.teams.map(t => t.score); E.commit(s); save(); window.PlayLog?.at('circle ' + s.circle); if (s.phase === 'end') { window.PlayLog?.done({ who: teamName(s.teams[s.win]), score: s.teams[s.win].score }); SND.win(); buzz([60, 60, 60, 60, 200]); A.from = null; } else SND.go(); draw(); },
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) { audio(); ACT[b.dataset.a](b.dataset.v); } else if (e.target === over) ACT.close(); });
app.addEventListener('input', e => { const d = e.target.dataset; if (d.i === undefined) return; if (d.j === undefined) A.teams[d.i].name = e.target.value.trim(); else A.teams[d.i].players[d.j] = e.target.value.trim(); keepTeams(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && A.sheet) return ACT.close(); if (/INPUT|TEXTAREA/.test(e.target.tagName)) { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.target.blur(); return; } if (screen() !== 'play' || A.paused || e.repeat) return; if (e.key === 'ArrowUp') { e.preventDefault(); answer(1); } if (e.key === 'ArrowDown') { e.preventDefault(); answer(-1); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (['play', 'last'].includes(screen())) awake(true); }); addEventListener('pagehide', pause);
let rs; addEventListener('resize', () => { clearTimeout(rs); rs = setTimeout(() => { const k = screen(); if (k === 'home') draw(); else if (k === 'play' || k === 'last') fit(); }, 120); });
draw(); document.fonts.load('900 40px Als', 'AbЖ').then(fit);
})();
