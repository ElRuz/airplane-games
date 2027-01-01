// All numbers for the page, in one answer. days: 7, 28, 90 or 0 for everything. tz: minutes to add to UTC for the viewer's days.
const DAY = 864e5;
export async function stats(DB, p) {
  const now = Date.now(), days = [7, 28, 90].includes(+p.get('days')) ? +p.get('days') : 0, tz = Math.max(-840, Math.min(840, Math.round(+p.get('tz') || 0))) * 6e4;
  const today = Math.floor((now + tz) / DAY), from = days ? (today - days + 1) * DAY - tz : 0, before = days ? from - days * DAY : 0;
  const ok = 'who NOT IN (SELECT who FROM skip)', IN = `t >= ?1 AND ${ok}`, day = `CAST((t + ${tz}) / ${DAY} AS INTEGER)`;
  const q = (sql, ...a) => DB.prepare(sql).bind(...a);
  // Players opened at least one game. Matches seen by several phones are counted once, by the phone that hosts.
  const head = `SELECT COUNT(DISTINCT CASE WHEN k = 'open' AND g <> '' THEN who END) players, SUM(k = 'play' AND c = 0) matches, SUM(k = 'play' AND c = 0 AND d = 1) finished, SUM(CASE WHEN k = 'open' AND g <> '' THEN s ELSE 0 END) secs, MIN(t) first FROM ev WHERE t >= ?1 AND t < ?2 AND ${ok}`;
  const back = `SELECT COUNT(*) n, SUM(a > 1) back FROM (SELECT who, COUNT(DISTINCT ${day}) a FROM ev WHERE k = 'open' AND g <> '' AND t >= ?1 AND t < ?2 AND ${ok} GROUP BY who)`;
  const sql = {
    head: q(head, from, now + DAY), prev: q(head, before, from), back: q(back, from, now + DAY), backPrev: q(back, before, from),
    daily: q(`SELECT ${day} day, COUNT(DISTINCT CASE WHEN k = 'open' AND g <> '' THEN who END) players, SUM(k = 'play' AND c = 0) matches, SUM(CASE WHEN k = 'open' AND g <> '' THEN s ELSE 0 END) secs FROM ev WHERE ${IN} GROUP BY 1 ORDER BY 1`, from),
    games: q(`SELECT g, COUNT(DISTINCT CASE WHEN k = 'open' THEN who END) players, SUM(k = 'open') opens, SUM(k = 'play' AND c = 0) matches, SUM(k = 'play' AND c = 0 AND d = 1) finished, SUM(CASE WHEN k = 'open' THEN s ELSE 0 END) secs, AVG(CASE WHEN k = 'play' AND c = 0 AND d = 1 THEN s END) len, SUM(k = 'bug') bugs, SUM(k = 'drop') drops, SUM(k = 'play' AND p = 1 AND w = 'win') wins, SUM(k = 'play' AND p = 1 AND w = 'loss') losses FROM ev WHERE ${IN} AND g <> '' GROUP BY g`, from),
    gameBack: q(`SELECT g, SUM(a > 1) back FROM (SELECT g, who, COUNT(DISTINCT ${day}) a FROM ev WHERE k = 'open' AND g <> '' AND ${IN} GROUP BY g, who) GROUP BY g`, from),
    modes: q(`SELECT g, m, COUNT(*) n, SUM(d) d FROM ev WHERE k = 'play' AND c = 0 AND ${IN} GROUP BY g, m ORDER BY n DESC LIMIT 400`, from),
    groups: q(`SELECT g, p, l, COUNT(*) n FROM ev WHERE k = 'play' AND c = 0 AND ${IN} GROUP BY g, p, l`, from),
    // Matches left unfinished. Those touched in the last day may still go on.
    quits: q(`SELECT g, CASE WHEN s < 60 THEN 0 WHEN s < 300 THEN 1 WHEN s < 900 THEN 2 ELSE 3 END b, COUNT(*) n FROM ev WHERE k = 'play' AND c = 0 AND d = 0 AND t < ?2 AND ${IN} GROUP BY g, b`, from, now - DAY),
    stages: q(`SELECT g, q, COUNT(*) n FROM ev WHERE k = 'play' AND c = 0 AND d = 0 AND q IS NOT NULL AND t < ?2 AND ${IN} GROUP BY g, q ORDER BY n DESC LIMIT 200`, from, now - DAY),
    bugs: q(`SELECT g, e, MAX(f) f, COUNT(*) n, COUNT(DISTINCT who) phones, MAX(t) last, GROUP_CONCAT(DISTINCT dev) devs, GROUP_CONCAT(DISTINCT v) vers FROM ev WHERE k = 'bug' AND ${IN} GROUP BY g, e ORDER BY phones DESC, n DESC LIMIT 40`, from),
    drops: q(`SELECT g, m, COUNT(*) n, COUNT(DISTINCT who) phones, MAX(t) last, GROUP_CONCAT(DISTINCT dev) devs FROM ev WHERE k = 'drop' AND ${IN} GROUP BY g, m ORDER BY n DESC LIMIT 40`, from),
    online: q(`SELECT g, COUNT(*) n FROM ev WHERE k = 'play' AND l = 'net' AND ${IN} GROUP BY g`, from),
    devs: q(`SELECT dev, COUNT(DISTINCT who) n FROM ev WHERE ${IN} GROUP BY dev ORDER BY n DESC`, from),
    extra: q(`SELECT COUNT(DISTINCT who) n, COUNT(DISTINCT CASE WHEN inst = 1 THEN who END) inst, COUNT(DISTINCT CASE WHEN lang = 'ru' THEN who END) ru, AVG(CASE WHEN k = 'play' THEN o END) off FROM ev WHERE ${IN}`, from),
    phones: q(`SELECT who, MAX(dev) dev, MAX(v) v, MAX(t) last, SUM(k = 'play') matches, who IN (SELECT who FROM skip) skip FROM ev GROUP BY who ORDER BY last DESC LIMIT 60`),
    hidden: q(`SELECT COUNT(*) n FROM skip`),
  };
  const keys = Object.keys(sql), res = await DB.batch(keys.map(k => sql[k])), o = { now, days, today };
  keys.forEach((k, i) => { o[k] = res[i].results; });
  for (const k of ['head', 'prev', 'back', 'backPrev', 'extra', 'hidden']) o[k] = o[k][0];
  return o;
}
