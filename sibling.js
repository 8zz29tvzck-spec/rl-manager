// Be a pro: your younger brother or sister, a real player in the same world. Rules only, no DOM.
// State: w.pro.sib = { id, name, y: joined, due: season they sign if they are waiting, vs: [won, lost], deb, over, meet: season }.
import { CONFIG } from './config.js?v=20261224231242';
import { rng } from './rng.js?v=20261224231242';
import { genPlayer } from './gen.js?v=20261224231242';
import { rating, enlist } from './club.js?v=20261224231242';

const C = CONFIG.pro.sib, me = w => w.players.pro, dice = (w, k) => rng(`${w.seed}|sib|${k}`);
const surname = w => me(w).name.split(' ').slice(1).join(' ') || me(w).name;
export const word = w => (w.pro.g === 'F' ? 'little sister' : 'little brother');
// The one waiting in the back yard: the same every time for this career.
function young(w) {
  const r = dice(w, 'who'), pos = r.pick(Object.keys(CONFIG.positions)), k = r.weighted([[0, 3], [1, 4], [2, 3]]);
  const p = genPlayer(r, { pos, gender: w.pro.g, region: 'NSW', clubId: me(w).contract.clubId, ca: r.int(...C.ca), pa: r.int(...C.pa[k]), age: r.int(18, 19), season: w.season });
  let first = p.name.split(' ')[0]; if (first === me(w).name.split(' ')[0]) first = w.pro.g === 'F' ? 'Billie' : 'Charlie';
  p.name = `${first} ${surname(w)}`; p.nat = me(w).nat; p.isFiller = false; p.pa = Math.max(p.pa, rating(p)); return p;
}
export const name = w => (w.pro.sib?.name || young(w).name).split(' ')[0];
export const player = w => (w.pro.sib?.id && w.players[w.pro.sib.id]) || null;
export function state(w) {
  const S = w.pro.sib, p = player(w), mine = w.clubs[me(w).contract.clubId]; if (!S) return w.pro.tot.g >= C.from && me(w).age >= C.age ? 'soon' : null;
  const c = p && w.clubs[p.contract.clubId]; return !c || !mine ? null : c === mine ? 'mate' : c.comp === mine.comp ? 'foe' : null;
}
export const above = w => { const p = player(w); return !!p && rating(p) > rating(me(w)); };
function sign(w, id) {
  const p = young(w), S = w.pro.sib ||= { vs: [0, 0] };
  Object.assign(p.contract, { clubId: id, grade: 'top30', wage: C.wage[w.pro.g] || C.wage.M, ends: w.season + 2 }); enlist(w, p); Object.assign(S, { id: p.id, name: p.name, y: w.season }); delete S.due; return p;
}
const elsewhere = w => { const mine = w.clubs[me(w).contract.clubId]; return dice(w, 'club').pick(w.comps.find(c => c.id === mine.comp).clubs.filter(id => id !== mine.id)); };
// Your answer when the scout rings. where: here, away or wait. Returns a line to show under it.
export function answer(w, where) {
  if (where === 'wait') { w.pro.sib = { name: young(w).name, due: w.season + 1, vs: [0, 0] }; return ''; }
  const p = sign(w, where === 'here' ? me(w).contract.clubId : elsewhere(w)); return `${p.name}, ${p.age}, ${CONFIG.positions[p.pos[0]].toLowerCase()}, signs with ${w.clubs[p.contract.clubId].name}.`;
}
// Every week. foe: the club you play next. Returns { say, event } for what has happened since.
export function week(w, foe) {
  const S = w.pro.sib; if (!S) return state(w) === 'soon' && !w.pro.seen.sb_start && dice(w, `ring|${w.pro.wk}`).chance(C.ring) ? { event: 'sb_start' } : null;
  if (S.due && w.season >= S.due && w.clubs[me(w).contract.clubId]) { const p = sign(w, elsewhere(w)); return { say: `Your ${word(w)} ${p.name} signs with ${w.clubs[p.contract.clubId].name}.` }; }
  const p = player(w); if (!p) return null;
  if (!S.deb && p.ss?.y === w.season && p.ss.g > 0) { S.deb = w.season; return { say: `${p.name} plays a first game in first grade for ${w.clubs[p.contract.clubId]?.short}.`, event: 'sb_debut' }; }
  if (!S.over && above(w)) { S.over = w.season; return { event: 'sb_over' }; }
  if (S.deb && S.meet !== w.season && foe && foe === p.contract.clubId && !p.injury && p.ss?.y === w.season && p.ss.g > 0) { S.meet = w.season; return { event: 'sb_meet' }; }
  return null;
}
// After a match: did you play each other, and who won? won: true, false, or null for a draw.
export function met(w, m, won) {
  const S = w.pro.sib, s = S?.id && m.ps[S.id], x = m.ps.pro; if (!s || !(s.secs > 0) || !(x.secs > 0)) return '';
  if (s.side === x.side) { if (S.both) return ''; S.both = w.season; return `Played alongside ${S.name} for the first time.`; }
  if (won !== null) S.vs[won ? 0 : 1]++; return S.vs[0] + S.vs[1] === 1 ? `Played against ${S.name} for the first time, and ${won ? 'won' : 'lost'}.` : '';
}
