// Mentoring groups: a senior player takes up to three youngsters under their wing. Over the months the mentor's
// character rubs off, for better or worse, and they pass on what they do well. No DOM here.
// State lives in w.pl.mg: { club, g: [{ m: mentor id, k: { mentee id: { b: bond 0-100, n: part-lesson, s: weeks, a: { attr: gained } } } }] }.
// The change in a player's character is kept on the player as p.pm = { pro: 1.2, ... }.
import { CONFIG, LABEL } from './config.js?v=20261224164452';
import { posWeights } from './gen.js?v=20261224164452';
import { squadOf, rating } from './club.js?v=20261224164452';
import { pers, mood, ensurePl, traitWords } from './pers.js?v=20261224164452';
import * as LE from './leaders.js?v=20261224164452';

const C = CONFIG.mentor, FWD = ['PR', 'HK', 'SR', 'LK'], isFwd = p => FWD.includes(p.pos[0]);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), r1 = v => Math.round(v * 10) / 10;
const listed = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]);
const TEACH = [...Object.keys(CONFIG.groups.Technical), ...Object.keys(CONFIG.groups.Mental)]; // nobody can teach you to be fast

const own = (w, id) => { const p = w.players[id]; return p && p.contract.clubId === w.userClub ? p : null; };
export function ensure(w) {
  const pl = ensurePl(w);
  if (!pl.mg || pl.mg.club !== w.userClub) pl.mg = { club: w.userClub, g: [] };
  return pl.mg;
}
export const groups = w => ensure(w).g;
export const groupOf = (w, id) => (w.pl?.mg?.club === w.userClub ? w.pl.mg.g.find(g => g.m === id || g.k[id]) || null : null);
export const canMentor = (w, p) => p.age >= C.mentorAge && p.contract.grade === 'top30' && !(p.next && p.next.clubId !== w.userClub);
export const canLearn = p => p.age <= C.menteeAge;
export const mentors = w => squadOf(w, w.userClub).filter(p => canMentor(w, p) && !groupOf(w, p.id)).sort((a, b) => worth(w, b) - worth(w, a));
export const youngsters = w => squadOf(w, w.userClub).filter(canLearn);
// How good an influence someone is: the room listens to them, and they do things the right way.
const worth = (w, p) => LE.influence(w, p) + (pers(p).pro - 11.5) * 0.5 + (pers(p).tmp - 11.5) * 0.15;

// How well two players click, 0.2 to 1.
export function fit(w, m, p) {
  const same = m.pos[0] === p.pos[0];
  return clamp(0.35 + (LE.influence(w, m) - 10) * 0.03 + (same ? 0.25 : isFwd(m) === isFwd(p) ? 0.12 : 0) + (m.nat === p.nat && m.nat !== 'AUS' ? 0.1 : 0) + (pers(p).pro - 11.5) * 0.015 - (m.morale < 8 ? 0.2 : 0), 0.2, 1);
}
export const fitWord = v => (v >= 0.75 ? 'Great match' : v >= 0.58 ? 'Good match' : v >= 0.42 ? 'Fair match' : 'Poor match');
export const bondWord = b => (b >= 75 ? 'Very close' : b >= 45 ? 'Close' : b >= 18 ? 'Getting along' : 'Getting to know each other');
// The skills a mentor has most to teach this player, best first.
export function lessons(m, p) {
  const wt = posWeights[p.pos[0]];
  return TEACH.filter(a => m.attr[a] - p.attr[a] >= C.gap).sort((a, b) => (m.attr[b] - p.attr[b]) * wt[b] - (m.attr[a] - p.attr[a]) * wt[a]).slice(0, C.skills);
}
// Which way the mentor's character pulls: [trait, direction], only where the gap is worth talking about.
const WORDS = { pro: ['more professional', 'more casual'], tmp: ['calmer', 'more hot-headed'], amb: ['more ambitious', 'more content'], loy: ['more loyal', 'less loyal'] };
const GOOD = { pro: 1, tmp: 1, amb: 0, loy: 1 }; // ambition cuts both ways
export function pulls(m, p) {
  const a = pers(m), b = pers(p);
  return Object.keys(WORDS).map(k => [k, a[k] - b[k]]).filter(x => Math.abs(x[1]) >= 2.5).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]))
    .map(([k, d]) => ({ k, t: WORDS[k][d > 0 ? 0 : 1], good: GOOD[k] ? d > 0 : null }));
}
// What has changed so far: [text, good] pairs.
export function soFar(w, g, id) {
  const p = w.players[id], x = g.k[id], out = Object.entries(x.a).map(([a, v]) => [`${LABEL[a]} +${v.toFixed(1)}`, true]);
  for (const k in x.c || {}) if (Math.abs(x.c[k]) >= 0.4) out.push([(Math.abs(x.c[k]) < 1.2 ? 'a little ' : '') + WORDS[k][x.c[k] > 0 ? 0 : 1], GOOD[k] ? x.c[k] > 0 : null]);
  return p ? out : [];
}
// Young players with a mentor also get a little more out of ordinary training.
export function boost(w, p) {
  const g = groupOf(w, p.id), x = g?.k[p.id], m = x && own(w, g.m); if (!m) return 1;
  return 1 + C.growth * fit(w, m, p) * clamp((pers(m).pro - 8) / 6, 0, 1) * (0.5 + x.b / 200);
}

// ---------- setting them up ----------
export function open(w, id) {
  const p = own(w, id), G = groups(w);
  if (!p || groupOf(w, id) || !canMentor(w, p)) return { ok: false, msg: 'That player can\'t lead a group.' };
  if (G.length >= C.groups) return { ok: false, msg: `You can run ${C.groups} groups at once.` };
  const g = { m: id, k: {} }; G.push(g);
  return { ok: true, g };
}
export function why(w, g, p) {
  const cur = groupOf(w, p.id);
  if (cur && cur !== g) return `With ${w.players[cur.m]?.name || 'another mentor'}`;
  if (!g.k[p.id] && Object.keys(g.k).length >= C.size) return 'Group is full';
  return '';
}
const leave = (w, g, id) => { const p = own(w, id), x = g.k[id]; delete g.k[id]; if (p && x.b >= C.close) { mood(w, p, C.split, 'Split from a mentor'); return true; } return false; };
export function toggle(w, g, id) {
  const p = own(w, id); if (!p) return '';
  if (g.k[id]) return leave(w, g, id) ? `${p.name} leaves the group, and is sorry to go.` : `${p.name} leaves the group.`;
  if (!canLearn(p) || why(w, g, p)) return '';
  g.k[id] = { b: 0, n: 0, s: 0, a: {}, c: {} };
  return `${p.name} joins ${w.players[g.m].name}'s group.`;
}
export function close(w, i) {
  const G = groups(w), g = G[i]; if (!g) return '';
  const sad = Object.keys(g.k).filter(id => leave(w, g, id)).length; G.splice(i, 1);
  return `${w.players[g.m]?.name || 'The mentor'}'s group is finished.${sad ? ` ${sad} young player${sad > 1 ? 's are' : ' is'} sorry it ended.` : ''}`;
}
// The assistant fills what is empty: the best influences, each with the most promising youngsters who suit them.
export function fill(w) {
  const G = groups(w); let n = 0;
  for (const m of mentors(w)) { if (G.length >= C.groups) break; if (pers(m).pro < 11 || pers(m).tmp < 8) continue; open(w, m.id); }
  for (let k = 0; k < C.size; k++) for (const g of G) {
    if (Object.keys(g.k).length > k) continue;
    const m = w.players[g.m], s = p => p.pa * 0.12 + fit(w, m, p) * 2 + lessons(m, p).length * 0.2;
    const p = youngsters(w).filter(q => !groupOf(w, q.id) && q.pa >= 11).sort((a, b) => s(b) - s(a))[0];
    if (p) { toggle(w, g, p.id); n++; }
  }
  ensure(w).g = G.filter(g => Object.keys(g.k).length);
  return n ? `Your assistant has placed ${n} young player${n > 1 ? 's' : ''} with mentors.` : groups(w).length >= C.groups && groups(w).every(g => Object.keys(g.k).length >= C.size) ? 'Your groups are already full.' : 'Your assistant can\'t find anyone to add.';
}

// ---------- one week ----------
// Close groups whose mentor has gone, and drop players who are no longer yours. Returns club news.
export function tidy(w) {
  const news = [], M = ensure(w);
  for (const g of M.g.slice()) {
    for (const id of Object.keys(g.k)) if (!own(w, id)) delete g.k[id];
    if (own(w, g.m)) continue;
    const ks = Object.keys(g.k).map(id => own(w, id)), nm = w.players[g.m]?.name; // sold, released or retired
    for (const p of ks) if (g.k[p.id].b >= C.close) mood(w, p, C.lost, 'Lost a mentor');
    if (ks.length) news.push(`${nm ? `${nm} has left, so the mentoring group` : 'A mentoring group'} is finished. ${listed(ks.map(p => p.name))} need${ks.length > 1 ? '' : 's'} a new mentor.`);
    M.g.splice(M.g.indexOf(g), 1);
  }
  return news;
}
export function week(w) {
  if (!w.userClub || !groups(w).length) return [];
  const news = tidy(w), M = ensure(w);
  for (const g of M.g) {
    const m = own(w, g.m);
    for (const id of Object.keys(g.k)) {
      const p = own(w, id), x = g.k[id];
      if (!canLearn(p)) {
        const t = soFar(w, g, id).map(y => y[0]);
        delete g.k[id]; news.push(`${p.name} has outgrown ${m.name}'s mentoring group.${t.length ? ` It left a mark: ${t.join(', ').toLowerCase()}.` : ''}`); continue;
      }
      const f = fit(w, m, p), was = traitWords(p), pull = f * (0.5 + x.b / 200);
      x.s++; x.b = r1(Math.min(100, x.b + C.bond * f));
      // character
      const a = pers(m), b = pers(p), pm = { ...(p.pm || {}) };
      for (const k of Object.keys(WORDS)) {
        const v = clamp((pm[k] || 0) + (a[k] - b[k]) * C.drift * pull, -C.max, C.max), d = v - (pm[k] || 0); if (!d) continue;
        pm[k] = Math.round(v * 1000) / 1000; x.c[k] = Math.round(((x.c[k] || 0) + d) * 1000) / 1000;
      }
      p.pm = pm;
      const now = traitWords(p).filter(t => !was.includes(t))[0]; if (now) news.push(`${m.name} is rubbing off on ${p.name}, who is now seen as ${now.toLowerCase()}.`);
      // skills, a tenth of a point at a time, and never past a player's own ceiling
      x.n += C.teach * pull;
      if (x.n >= 1) { x.n = r1(x.n - 1); if (rating(p) < p.pa) for (const s of lessons(m, p)) { p.attr[s] = r1(Math.min(20, p.attr[s] + 0.1)); x.a[s] = r1((x.a[s] || 0) + 0.1); } }
    }
  }
  M.g = M.g.filter(g => Object.keys(g.k).length); // empty groups don't outlast the week
  return news;
}
