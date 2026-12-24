// The code switchers: once a year, athletes from other sports try out for NRLW clubs. Big engines and no idea of the rules. Rules only, no DOM.
// State: w.pl.sw = { y: season of the last trial day, pick: id signed that year }; px(w, p).sw = { s: sport, k: how quickly they learn (0 to 2), n: lessons so far }.
import { CONFIG, ATTRS } from './config.js?v=20261224225409';
import { rng } from './rng.js?v=20261224225409';
import { squadOf, rating, enlist } from './club.js?v=20261224225409';
import { genPlayer, posWeights } from './gen.js?v=20261224225409';
import { ensurePl, px } from './pers.js?v=20261224225409';
import { SPORTS, GUESS, NEWS } from './data/switchers.js?v=20261224225409';

const C = CONFIG.switchers, clamp = v => Math.round(Math.max(1, Math.min(20, v)) * 10) / 10;
export const applies = w => !!w.userClub && w.clubs[w.userClub].comp === 'NRLW';
export const due = w => applies(w) && w.phase === 'pre' && ensurePl(w).sw?.y !== w.season;
// The three who turn up this year. The same three until you decide.
export function field(w) {
  const r = rng(`${w.seed}|switch|${w.season}|${w.userClub}`), keys = Object.keys(SPORTS), out = [];
  while (out.length < C.field) {
    const s = r.pick(keys.filter(k => !out.some(x => x.s === k))), S = SPORTS[s], pos = r.pick(S.pos), age = r.int(20, 26), k = r.weighted([[0, 3], [1, 4], [2, 3]]);
    const p = genPlayer(r, { pos, gender: 'F', region: 'NSW', clubId: w.userClub, ca: C.start, pa: r.int(...C.pa[k]), age, season: w.season });
    for (const a of ATTRS) if (a !== 'injProne') p.attr[a] = clamp(S.up[a] ? S.up[a] + r.normal(0, 0.8) : Math.min(p.attr[a], C.raw + r.normal(0, 1)));
    p.pa = Math.max(p.pa, rating(p)); p.tags = []; out.push({ s, k, p, sport: S.n, hi: r.pick(S.hi), guess: GUESS[k], top: Object.keys(S.up).sort((a, b) => p.attr[b] - p.attr[a]).slice(0, 3) });
  }
  return out;
}
export function sign(w, i) {
  const x = due(w) && field(w)[i]; if (!x) return null; const { p } = x;
  Object.assign(p.contract, { clubId: w.userClub, grade: 'dev', wage: cost(), ends: w.season + 1 }); p.isFiller = false; enlist(w, p); px(w, p).sw = { s: x.s, k: x.k, n: 0 }; ensurePl(w).sw = { y: w.season, pick: p.id }; return p;
}
export const pass = w => { ensurePl(w).sw = { y: w.season }; };
export const cost = () => CONFIG.finance.F.devWage; // a development deal, outside the cap
export const sportOf = (w, p) => { const s = w.pl?.px?.[p.id]?.sw; return s ? SPORTS[s.s].n : ''; };

// Each development step they learn the parts of the job they are worst at. Returns news.
export function step(w) {
  const out = []; if (!applies(w)) return out;
  for (const p of squadOf(w, w.userClub)) {
    const s = w.pl?.px?.[p.id]?.sw; if (!s || s.n >= C.lessons || p.injury) continue;
    const W = posWeights[p.pos[0]], need = ATTRS.filter(a => a !== 'injProne' && p.attr[a] < C.top).sort((a, b) => W[b] * (C.top - p.attr[b]) - W[a] * (C.top - p.attr[a])).slice(0, C.at);
    for (const a of need) p.attr[a] = clamp(Math.min(C.top, p.attr[a] + C.learn[s.k])); p.pa = Math.max(p.pa, rating(p)); s.n++;
    if (s.n % 2) { const L = NEWS[Math.min(2, Math.floor(s.n / (C.lessons / 3)))]; out.push(L[(s.n >> 1) % L.length].replaceAll('{p}', p.name).replaceAll('{s}', SPORTS[s.s].n.toLowerCase())); }
  }
  return out;
}
