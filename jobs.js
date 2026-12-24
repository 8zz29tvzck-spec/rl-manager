// Applying for other coaching jobs. State lives in w.pl.jobs so saves need no new fields.
import { vacant, past } from './universe.js?v=20261224132747';
import { CONFIG } from './config.js?v=20261224132747';
import { rng } from './rng.js?v=20261224132747';
import { squadOf, rating } from './club.js?v=20261224132747';
import { ladderOf, posIn } from './season.js?v=20261224132747';
import { ensurePl } from './pers.js?v=20261224132747';
import * as RJ from './repjob.js?v=20261224132747';
import * as CR from './career.js?v=20261224132747';

const PLAYABLE = ['NRL', 'NRLW', 'SL', 'CH'];
const TIER = { NRL: 12, SL: 0, NRLW: 2, CH: -14 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const strength = (w, id) => { const t = squadOf(w, id).map(rating).sort((a, b) => b - a).slice(0, 17); return t.reduce((a, b) => a + b, 0) / (t.length || 1); };

export function ensure(w) {
  const pl = ensurePl(w), j = pl.jobs || (pl.jobs = { t: 0, apps: [], offers: [], hist: [] });
  const last = j.hist[0];
  if (w.userClub && (!last || last.s !== w.season || last.c !== w.userClub)) { j.hist.unshift({ s: w.season, c: w.userClub }); j.hist.length = Math.min(j.hist.length, 40); }
  return j;
}

// Your standing as a coach, 0-100: trophies, time in the job, how your board rates you and the size of your club.
export function reputation(w) {
  const j = ensure(w), coached = (s, c) => j.hist.some(x => x.s === s && x.c === c);
  const H = w.honours || [];
  const titles = H.filter(h => coached(h.season, h.premiers)).length, minors = H.filter(h => coached(h.season, h.minor)).length;
  const seasons = new Set(j.hist.map(x => x.s)).size;
  const c = w.clubs[w.userClub], repX = ((c.rep || 12) - 10) / 10;
  const score = 28 + titles * 14 + minors * 5 + Math.min(seasons - 1, 10) * 2 + ((w.board?.conf ?? 50) - 50) * 0.3 + repX * 12 + (TIER[c.comp] || 0) * 0.5 + 8 * past(w, 'legend') - 6 * past(w, 'bush');
  return { score: Math.round(clamp(score, 0, 100)), titles, minors, seasons };
}

// How hard a club is to land: big clubs with strong squads in the top competitions want proven coaches.
export function demand(w, id) {
  const c = w.clubs[id], repX = ((c.rep || 12) - 10) / 10;
  const peers = ladderOf(w, id).map(r => r.id), rank = peers.map(x => [x, strength(w, x)]).sort((a, b) => b[1] - a[1]).findIndex(x => x[0] === id);
  return 30 + repX * 30 + (TIER[c.comp] || 0) + (1 - rank / Math.max(1, peers.length - 1)) * 12 - (vacant(w, id) ? 12 : 0);
}

export const chance = (w, id) => clamp(0.5 + (reputation(w).score - demand(w, id)) / 36, 0.03, 0.92);
export const chanceLabel = x => x >= 0.7 ? 'Strong chance' : x >= 0.45 ? 'Good chance' : x >= 0.2 ? 'Outside chance' : 'Long shot';

export function openings(w, comp) {
  ensure(w);
  return w.comps.filter(cp => PLAYABLE.includes(cp.id) && (!comp || cp.id === comp)).flatMap(cp => cp.clubs)
    .filter(id => id !== w.userClub && !w.clubs[id].parent)
    .map(id => ({ id, p: chance(w, id), pos: posIn(w, id) }))
    .sort((a, b) => b.p - a.p);
}

export const applied = (w, id) => ensure(w).apps.some(a => a.c === id) || ensure(w).offers.some(o => o.c === id);
export const appliedThisSeason = (w, id) => (ensure(w).done || []).some(d => d.c === id && d.s === w.season);

export function apply(w, id) {
  const j = ensure(w);
  if (id === w.userClub) return { ok: false, msg: 'That\'s your club.' };
  if (applied(w, id)) return { ok: false, msg: 'You\'ve already applied there.' };
  if (appliedThisSeason(w, id)) return { ok: false, msg: `${w.clubs[id].name} turned you down this season.` };
  if (j.apps.length >= 3) return { ok: false, msg: 'You can have three applications in at once.' };
  j.apps.push({ c: id, due: j.t + 1 });
  return { ok: true, msg: `Application sent to ${w.clubs[id].name}. You'll hear back after next week.` };
}
export function withdraw(w, id) { const j = ensure(w); j.apps = j.apps.filter(a => a.c !== id); }
export function decline(w, id) { const j = ensure(w); j.offers = j.offers.filter(o => o.c !== id); (j.done || (j.done = [])).push({ c: id, s: w.season }); }

// Call once per game week. Returns news lines and whether a new offer arrived.
export function weekly(w) {
  if (!w.userClub) return { news: [], offer: false };
  const j = ensure(w), news = []; let offer = false;
  j.t++;
  const r = rng(`${w.seed}|jobs|${w.season}|${j.t}`);
  for (const a of j.apps.filter(a => a.due <= j.t)) {
    const c = w.clubs[a.c];
    if (r.chance(chance(w, a.c))) { j.offers.push({ c: a.c, until: j.t + 2 }); news.push(`${c.name} were impressed at interview and have offered you the head coach job. The offer stands for two weeks.`); offer = true; }
    else {
      (j.done || (j.done = [])).push({ c: a.c, s: w.season });
      news.push(`${c.name} have gone in another direction. Your application was unsuccessful.`);
      if (r.chance(0.35) && w.board) { w.board.conf = Math.max(0, w.board.conf - 4); news.push('Word of your application got back to your board. They are not impressed.'); CR.headline(w, `${w.clubs[w.userClub].short} coach linked with ${c.short} job`); }
    }
  }
  j.apps = j.apps.filter(a => a.due > j.t);
  const gone = j.offers.filter(o => o.until < j.t);
  gone.forEach(o => news.push(`${w.clubs[o.c].name}'s offer has lapsed.`));
  j.offers = j.offers.filter(o => o.until >= j.t);
  const rj = RJ.weekly(w); news.push(...rj.news);
  return { news, offer: offer || rj.offer };
}

// A new club asks you to be its first coach. The offer stands through pre-season.
export function firstCoach(w, id) { const j = ensure(w); if (id !== w.userClub && !j.offers.some(o => o.c === id)) j.offers.push({ c: id, until: j.t + CONFIG.season.preWeeks }); }

// After you move clubs: pending applications and offers are cleared.
export function moved(w) { const j = ensure(w); j.apps = []; j.offers = []; ensure(w); }
