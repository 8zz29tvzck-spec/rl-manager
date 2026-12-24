// The leadership group: a captain, a vice-captain and three more. They carry the dressing room, tell you
// what they think of a signing or a sale, and bring you things the players want sorted. No DOM here.
// State lives in w.pl.lg: { club, cap, vice, g: [3 ids], trust 0-100, met, std, call: {pid: season}, guest, log }.
import { rng } from './rng.js?v=20261224180718';
import { squadOf, rating, marketWage, dayIds } from './club.js?v=20261224180718';
import { pers, px, mood, ensurePl } from './pers.js?v=20261224180718';
import * as CO from './coach.js?v=20261224180718';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const he = p => (p.gender === 'F' ? 'she' : 'he'), him = p => (p.gender === 'F' ? 'her' : 'him'), his = p => (p.gender === 'F' ? 'her' : 'his');
const first = p => p.name.split(' ')[0];
const cap1 = s => s[0].toUpperCase() + s.slice(1);
const FWD = ['PR', 'HK', 'SR', 'LK'], isFwd = p => FWD.includes(p.pos[0]);
export const MEET_GAP = 4, CALL_TRUST = 40;

// What kind of leader someone is comes from their personality. [name, what it does]
export const VOICES = {
  std: ['Sets standards', 'New systems and set plays bed in faster.'],
  calm: ['Peacemaker', 'Softens the mood after a defeat.'],
  fire: ['Firestarter', 'A rev-up at half-time lands harder.'],
  club: ['Club man', 'Makes it easier to keep your own players.'],
  win: ['Winner', 'Helps talk good players into joining.'],
};
const CLUBWOMAN = 'Heart of the club';
export function voiceOf(p) {
  const v = pers(p), L = [['std', v.pro - 11.5], ['calm', v.tmp - 12], ['fire', 10 - v.tmp], ['club', v.loy - 12], ['win', v.amb - 12.5]];
  return L.sort((a, b) => b[1] - a[1])[0][0];
}
export const voiceName = p => (voiceOf(p) === 'club' && p.gender === 'F' ? CLUBWOMAN : VOICES[voiceOf(p)][0]);
// How much the others listen, 1 to 20.
export function influence(w, p) {
  const v = pers(p), yrs = clamp((p.age - 20) * 0.35, 0, 3.5);
  return clamp(p.attr.lead * 0.5 + p.attr.team * 0.1 + v.pro * 0.13 + rating(p) * 0.17 + yrs + ((p.tags || []).includes('LEAD') ? 1 : 0) - 1.5, 1, 20);
}
export const weightWord = v => (v >= 16.5 ? 'The room stops when they speak' : v >= 14 ? 'Respected by everyone' : v >= 11.5 ? 'Listened to' : 'Still earning it');

const mine = (w, id) => { const p = id && w.players[id]; return p && p.contract.clubId === w.userClub && p.contract.grade !== 'junior' ? p : null; };
export const eligible = w => squadOf(w, w.userClub).filter(p => p.contract.grade === 'top30').sort((a, b) => influence(w, b) - influence(w, a));
export function ensure(w) {
  const pl = ensurePl(w), tac = w.clubs[w.userClub]?.tac;
  if (!pl.lg || pl.lg.club !== w.userClub) {
    pl.lg = { club: w.userClub, cap: null, vice: null, g: [null, null, null], trust: 55, call: {}, log: [], auto: 1 };
    const top = eligible(w).filter(p => !(p.tags || []).includes('OVS') && !(p.next && p.next.clubId !== w.userClub)), c = mine(w, tac?.captain) || top[0], rest = top.filter(p => p !== c);
    Object.assign(pl.lg, { cap: c?.id || null, vice: rest[0]?.id || null, g: [1, 2, 3].map(i => rest[i]?.id || null) });
  }
  const g = pl.lg;
  // a captain named somewhere else (a storyline, say) takes over here too
  if (tac?.captain && tac.captain !== g.cap && mine(w, tac.captain)) { const old = g.cap, id = tac.captain; if (g.vice === id) g.vice = mine(w, old) ? old : null; else { const i = g.g.indexOf(id); if (i >= 0) g.g[i] = mine(w, old) ? old : null; } g.cap = id; }
  if (g.cap && !mine(w, g.cap)) g.cap = null;
  if (g.vice && !mine(w, g.vice)) g.vice = null;
  g.g = g.g.map(id => (mine(w, id) ? id : null));
  if (tac && g.cap) tac.captain = g.cap;
  return g;
}
export const ids = w => { const g = ensure(w); return [g.cap, g.vice, ...g.g].filter(Boolean); };
export const list = w => ids(w).map(id => w.players[id]);
export const roleName = (w, id) => { const g = ensure(w); return g.cap === id ? 'Captain' : g.vice === id ? 'Vice-captain' : g.g.includes(id) ? 'Leadership group' : ''; };
export const gaps = w => { const g = ensure(w); return !g.cap ? 'captain' : !g.vice ? 'vice-captain' : g.g.filter(x => !x).length ? 'leadership group' : ''; };
const log = (w, t) => { const g = ensure(w); g.log.unshift({ s: w.season, r: w.phase === 'season' ? `Week ${w.round}` : w.phase === 'pre' ? 'Pre-season' : 'Finals', t }); g.log.length = Math.min(g.log.length, 12); };
export function trust(w, d) { const g = ensure(w); if (d > 0) d *= 1 + CO.has(w, 'trust'); g.trust = Math.round(clamp(g.trust + d, 0, 100) * 10) / 10; return g.trust; }
export const trustWord = v => (v >= 75 ? 'They would follow you anywhere' : v >= 58 ? 'They are with you' : v >= 42 ? 'They are giving you a chance' : v >= 25 ? 'They have doubts' : 'You are losing them');

// Everyone outside the group listens to one of them most: same country, same part of the field, similar age.
export function circles(w) {
  const L = list(w), out = Object.fromEntries(L.map(p => [p.id, []]));
  if (!L.length) return out;
  for (const q of squadOf(w, w.userClub)) {
    if (out[q.id] || q.contract.grade === 'junior') continue;
    const s = p => (p.nat === q.nat ? 2 : 0) + (isFwd(p) === isFwd(q) ? 2 : 0) + (p.pos[0] === q.pos[0] ? 1 : 0) - Math.abs(p.age - q.age) * 0.12 + influence(w, p) * 0.15 - out[p.id].length * 0.25;
    out[L.slice().sort((a, b) => s(b) - s(a))[0].id].push(q.id);
  }
  return out;
}

// ---------- choosing them ----------
// slot: 'cap', 'vice', or 0-2. Someone already in the group swaps places.
export function choose(w, slot, id) {
  const g = ensure(w), p = mine(w, id); if (!p) return '';
  const get = s => (s === 'cap' ? g.cap : s === 'vice' ? g.vice : g.g[s]), set = (s, v) => { if (s === 'cap') g.cap = v; else if (s === 'vice') g.vice = v; else g.g[s] = v; };
  const old = get(slot), from = g.cap === id ? 'cap' : g.vice === id ? 'vice' : g.g.includes(id) ? g.g.indexOf(id) : null;
  if (old === id) return '';
  const wasCap = g.cap, soft = w.phase === 'pre' ? 0.5 : 1; // easier to accept before the season starts
  set(slot, id); if (from !== null) set(from, old || null);
  const tac = w.clubs[w.userClub].tac; if (tac) tac.captain = g.cap;
  delete g.auto;
  let msg = `${p.name} is ${slot === 'cap' ? 'your captain' : slot === 'vice' ? 'your vice-captain' : 'in the leadership group'}.`;
  if (g.cap === id && wasCap !== id) mood(w, p, 2, 'Named captain'); else if (from === null) mood(w, p, 1, 'Joined the leadership group');
  const o = wasCap && wasCap !== g.cap ? w.players[wasCap] : null;
  if (o) {
    const hurt = (1.5 + Math.max(0, pers(o).amb - 10) * 0.12) * soft; mood(w, o, -hurt, 'Lost the captaincy');
    trust(w, -(influence(w, o) >= 14 ? 6 : 3) * soft); msg += ` ${o.name} takes it ${hurt > 1.6 ? 'badly' : 'on the chin'}.`;
    if (!mine(w, o.id)) return msg;
  } else if (old && from === null) { const q = w.players[old]; mood(w, q, -1 * soft, 'Dropped from the leadership group'); trust(w, -1.5 * soft); msg += ` ${q.name} drops out of the group.`; }
  if (slot === 'cap') { const v = influence(w, p), best = Math.max(...eligible(w).map(q => influence(w, q))); if (best - v > 4) { trust(w, -3 * soft); msg += ' Some of the senior players raise an eyebrow.'; } else if (best - v < 1.5) trust(w, 2); }
  log(w, msg); return msg;
}
export function fillGaps(w) { const g = ensure(w), used = new Set(ids(w)), next = () => { const p = eligible(w).find(q => !used.has(q.id)); if (p) used.add(p.id); return p?.id || null; }; if (!g.cap && g.vice) { g.cap = g.vice; g.vice = null; } g.cap = g.cap || next(); g.vice = g.vice || next(); g.g = g.g.map(x => x || next()); const tac = w.clubs[w.userClub].tac; if (tac) tac.captain = g.cap; delete g.auto; log(w, 'Your assistant filled the empty places in the group.'); }

// ---------- on the field ----------
// Who leads the side out this week, and what it is worth. An average captain is worth nothing extra.
export function onField(w) {
  const g = ensure(w), in17 = dayIds(w), ok = id => id && in17.includes(id) && !w.players[id]?.injury && !w.players[id]?.susp;
  const p = [g.guest, g.cap, g.vice, ...g.g].find(ok); if (!p) return { p: null, v: -0.005 };
  const q = w.players[p], v = clamp((influence(w, q) - 13.5) * 0.0015, -0.005, 0.007) * (p === g.cap || p === g.guest ? 1 : 0.5) + (q.morale < 8 ? -0.003 : 0);
  return { p: q, v: Math.round(v * 10000) / 10000, how: p === g.cap ? 'cap' : p === g.guest ? 'guest' : 'stand' };
}
const count = (w, k) => list(w).filter(p => voiceOf(p) === k).length;
export const learnBoost = w => 1 + Math.min(2, count(w, 'std')) * 0.08 + ((ensure(w).std || 0) > ensurePl(w).gp ? 0.15 : 0);
export const talkBoost = (w, kind) => 1 + (ensure(w).trust - 55) * 0.003 + (kind === 'fire' ? Math.min(2, count(w, 'fire')) * 0.08 : 0);
// Added to how your club looks to a player weighing up offers.
export function pull(w, p) {
  const own = p.contract.clubId === w.userClub, g = ensure(w);
  return Math.min(2, count(w, own ? 'club' : 'win')) * 1.5 + (g.call[p.id] === w.season ? 7 : 0);
}
// A leader rings a target. One call a player, and each leader makes one a season.
export function caller(w, p) {
  const g = ensure(w); if (g.trust < CALL_TRUST || g.call[p.id] === w.season || p.contract.clubId === w.userClub) return null;
  const busy = g.rang?.s === w.season ? g.rang.l : [], s = q => influence(w, q) + (q.nat === p.nat ? 3 : 0) + ((q.history || []).some(h => h.clubId === p.contract.clubId) ? 4 : 0) + (voiceOf(q) === 'win' ? 2 : 0);
  return list(w).filter(q => !busy.includes(q.id) && q.morale >= 8).sort((a, b) => s(b) - s(a))[0] || null;
}
export function call(w, p) {
  const q = caller(w, p), g = ensure(w); if (!q) return '';
  if (g.rang?.s !== w.season) g.rang = { s: w.season, l: [] };
  g.rang.l.push(q.id); g.call = Object.fromEntries(Object.entries(g.call).filter(x => x[1] === w.season)); g.call[p.id] = w.season;
  const t = `${q.name} rings ${p.name}${q.nat === p.nat && q.nat !== 'AUS' ? ', and they have friends in common' : ''}. Your offer counts for more now.`; log(w, t); return t;
}

// ---------- what they think of a move ----------
const bestAt = (w, pos, not) => squadOf(w, w.userClub).filter(q => q.pos.includes(pos) && !not.includes(q.id)).sort((a, b) => rating(b) - rating(a));
// One leader on one move: v from -2 to 2 and the line they say.
function view(w, L, p, dir, circ, out) {
  const P = pers(p), me = pers(L), r = rng(`${w.seed}|view|${L.id}|${p.id}|${dir}|${w.season}`), say = [];
  const add = (v, t) => say.push([v, t]);
  if (dir === 'in') {
    const cur = bestAt(w, p.pos[0], [p.id, ...out]), up = rating(p) - (cur[0] ? rating(cur[0]) : 9), slot = ['CE', 'WG', 'PR', 'SR'].includes(p.pos[0]) ? 1 : 0, up2 = rating(p) - (cur[slot] ? rating(cur[slot]) : 9); // two start in some positions
    if (up > 1 || up2 > 1.5) add(1.3, `${cap1(he(p))} walks into this side.`); else if (up2 > -0.8) add(0.6, `We could use ${him(p)}. Competition is healthy.`); else if (cur.length >= 3) add(-0.5, `Where does ${he(p)} play? We are stacked there.`);
    if (L.pos[0] === p.pos[0] && rating(p) > rating(L) - 0.8) add(me.amb >= 13 ? -1.3 : -0.6, `That is my position. Is there something you want to tell me?`);
    if (P.pro <= 7) add(me.pro >= 13 ? -1.5 : -0.5, `Not sure ${he(p)} suits how hard we train.`); else if (P.pro >= 15) add(0.7, `Trains the house down, from what I hear.`);
    if (P.tmp <= 6) add(voiceOf(L) === 'calm' ? -1.1 : -0.3, `Big character. Could go either way in here.`);
    if (P.loy <= 6 && me.loy >= 13) add(-0.7, `Would ${he(p)} stay if somebody offered more? I am not sure.`);
    if (p.nat === L.nat && !['AUS', 'ENG'].includes(p.nat)) add(0.8, `I know the family. ${cap1(he(p))} will settle in fine.`);
    if (p.contract.wage > L.contract.wage * 1.6 && rating(p) < rating(L) + 1) add(-0.5, `The boys talk about money, you know. ${cap1(he(p))} would be on a lot more than some who have bled for this club.`);
  } else {
    const mates = circ[L.id]?.includes(p.id), top = squadOf(w, w.userClub).sort((a, b) => rating(b) - rating(a)).slice(0, 5).includes(p), nx = bestAt(w, p.pos[0], [p.id, ...out])[0];
    if (L.id === p.id) return { p: L, v: -2, t: p.morale < 8 ? 'Maybe it is for the best.' : 'Do you want me here or not? Say it to my face.' };
    if (roleName(w, p.id)) add(-1.5, `${cap1(he(p))} is one of us. You do not let leaders walk.`);
    if (px(w, p).unhappy || p.morale < 7) add(1.1, `${cap1(he(p))} has not looked happy here. It might be best for everyone.`);
    if (top) add(-1.3, `That is one of our best. What does it tell the rest of us?`); else if (nx && rating(nx) >= rating(p) - 0.5) add(0.4, `We have cover. I can live with it.`);
    if (mates) add(-0.7, `A lot of us are close to ${him(p)}. It would hurt.`);
    if (P.pro <= 7) add(me.pro >= 12 ? 1 : 0.3, `A fresh start might suit ${him(p)}. And us.`);
    if (P.pro >= 15) add(-0.6, `First in, last out. You do not replace that easily.`);
  }
  if (!say.length) add(0, r.pick(['Your call, boss. No strong view.', 'Fine by me either way.', 'You are paid to decide. I will back it.']));
  const v = clamp(say.reduce((s, x) => s + x[0], 0) + (ensure(w).trust - 55) * 0.008, -2, 2), lead = say.filter(x => (v >= 0 ? x[0] >= 0 : x[0] <= 0)).sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]))[0] || say[0];
  return { p: L, v, t: lead[1] };
}
// The whole group on a deal. avg weighs voices by influence.
export function views(w, { in: I = [], out: O = [] }) {
  const L = list(w), circ = circles(w), P = x => x.map(id => w.players[id]).filter(Boolean);
  const all = L.map(l => { const vs = [...P(I).map(p => view(w, l, p, 'in', circ, O)), ...P(O).map(p => view(w, l, p, 'out', circ, O))]; const v = vs.reduce((s, x) => s + x.v, 0) / Math.max(1, Math.sqrt(vs.length)); return { p: l, v: clamp(v, -2, 2), t: vs.sort((a, b) => Math.abs(b.v) - Math.abs(a.v))[0]?.t || '' }; });
  const W = all.reduce((s, x) => s + influence(w, x.p), 0) || 1, avg = all.reduce((s, x) => s + x.v * influence(w, x.p), 0) / W;
  return { all, avg, word: !all.length ? '' : avg >= 0.6 ? 'The leaders want this.' : avg >= 0.15 ? 'The leaders lean towards it.' : avg > -0.25 ? 'The leaders are split.' : avg > -0.7 ? 'The leaders do not like it.' : 'The leaders are dead against it.' };
}
// Called once a move is done. Returns a line for the news, or ''.
export function react(w, mv) {
  if (!w.userClub) return '';
  const g = ensure(w), circ = circles(w), V = views(w, mv), out = (mv.out || []).map(id => w.players[id]).filter(Boolean);
  const names = [...(mv.in || []), ...(mv.out || [])].map(id => w.players[id]?.name).filter(Boolean).join(' and ');
  let t = '';
  if (V.avg >= 0.4) { trust(w, 2.5); t = 'The leadership group is pleased.'; for (const id of mv.in || []) { const p = w.players[id]; if (p && mine(w, id)) mood(w, p, 1, 'Welcomed by the leaders'); } }
  else if (V.avg <= -0.35) { trust(w, V.avg <= -0.8 ? -7 : -4); t = 'You went against the leadership group.'; for (const x of V.all) if (x.v <= -0.8 && !(mv.out || []).includes(x.p.id)) mood(w, x.p, x.v * 0.6, `Unhappy about ${names}`); }
  for (const p of out) if (circ[p.id]) { for (const id of circ[p.id]) { const q = mine(w, id); if (q) mood(w, q, p.id === g.cap ? -0.9 : -0.6, `${p.name} leaving`); } t += `${t ? ' ' : ''}Players who looked up to ${p.name} are hurting.`; }
  if (t) log(w, `${names}: ${t}`);
  return t;
}

// ---------- after each game ----------
export function afterMatch(w, won, drew) {
  const g = ensure(w), L = list(w), news = []; g.guest = null;
  if (!L.length) return news;
  const inf = L.reduce((s, p) => s + influence(w, p), 0) / L.length, mor = L.reduce((s, p) => s + p.morale, 0) / L.length, sq = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior');
  trust(w, won ? 0.8 : drew ? 0 : -0.8);
  trust(w, (55 - g.trust) * 0.03); // drifts back toward the middle
  if (mor < 8.5) { for (const p of sq) if (!L.includes(p) && p.morale > 6) mood(w, p, -0.25, 'Leaders are unhappy'); if (g.sour !== w.season * 100 + w.round && ensurePl(w).gp % 4 === 0) news.push('Your leaders are unhappy, and it is spreading through the squad.'); }
  else if (!won && !drew) { const lift = clamp((inf - 12.5) * 0.06 + count(w, 'calm') * 0.06 + (g.trust - 55) * 0.003, 0, 0.4); if (lift >= 0.05) for (const p of sq) if (p.morale < 13) mood(w, p, lift, 'Leaders steadied things'); }
  else if (won && inf >= 12) { const low = sq.filter(p => p.morale < 10 && !px(w, p).unhappy).sort((a, b) => a.morale - b.morale)[0]; if (low) mood(w, low, 0.4, 'A leader took an interest'); }
  return news;
}

// ---------- meetings you call ----------
export const AGENDA = {
  room: ['How is the room?', 'They tell you who is struggling, and look after them.'],
  std: ['Set the standards', 'For five games training sticks better and there is less trouble off the field. They must trust you.'],
  plan: ['Share the game plan', 'Take them through your set plays and system so they can teach it.'],
};
export function canMeet(w) { const g = ensure(w), left = g.met === undefined ? 0 : MEET_GAP - (ensurePl(w).gp - g.met); return left > 0 ? `You met recently. Give it ${left} more game${left === 1 ? '' : 's'}.` : ids(w).length < 3 ? 'You need at least three leaders for a meeting.' : ''; }
export function meet(w, k) {
  const g = ensure(w), pl = ensurePl(w); if (canMeet(w)) return canMeet(w);
  g.met = pl.gp; const cap = w.players[g.cap] || list(w)[0]; let t = '';
  if (k === 'room') {
    const low = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior' && p.morale < 10.5).sort((a, b) => a.morale - b.morale).slice(0, 3);
    for (const p of low) mood(w, p, 1, 'Leaders got around them'); trust(w, 1.5);
    t = low.length ? `${cap.name} is straight with you: ${low.map(p => p.name).join(', ')} ${low.length > 1 ? 'are' : 'is'} doing it tough. The leaders will get around ${low.length > 1 ? 'them' : him(low[0])}.` : `${cap.name}: "Honestly? The room is good. Do not touch anything."`;
  } else if (k === 'std') {
    if (g.trust < 40) { trust(w, -3); t = `Silence. Then ${cap.name}: "We will talk about standards when we are all keeping them." You have some ground to make up first.`; }
    else { g.std = pl.gp + 5; trust(w, 1); t = `${cap.name} writes five rules on the whiteboard and signs it. Everybody else signs under ${him(cap)}.`; }
  } else {
    pl.pb = pl.pb || {}; const on = w.clubs[w.userClub].tac?.plays || []; for (const x of on) pl.pb[x] = Math.min(1, Math.round(((pl.pb[x] ?? 0.35) + 0.12) * 100) / 100); if (pl.fam?.sig) pl.fam.v = Math.min(1, pl.fam.v + 0.08); trust(w, 2);
    t = `They ask good questions and take it back to the group. The system${on.length ? ' and your set plays are' : ' is'} better understood.`;
  }
  log(w, t); return t;
}

// ---------- things they bring to you (used by people.js) ----------
// Returns { sub, pid, title, text, choices, def } or null.
export function request(w, r) {
  const g = ensure(w), L = list(w), cap = w.players[g.cap] || L[0]; if (L.length < 3 || !cap) return null;
  const sq = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior'), sheet = dayIds(w), circ = circles(w), opts = [];
  const tired = sheet.map(id => w.players[id]).filter(Boolean).filter(p => p.fitness < 82).length;
  if (tired >= 5) opts.push([2, { sub: 'rest', pid: cap.id, title: 'The players are cooked', text: `${cap.name} knocks on your door. "The boys are cooked. Can we ease off this week?"`.replace('The boys are', cap.gender === 'F' ? 'The girls are' : 'The boys are'), choices: [['Ease off', 'Fresher bodies, but you go into the game a little flat.'], ['Not this week', 'They will do it. They will also remember it.']], def: 1 }]);
  const slack = sq.filter(p => pers(p).pro <= 8 && !ids(w).includes(p.id)).sort((a, b) => pers(a).pro - pers(b).pro)[0];
  if (slack) opts.push([2, { sub: 'slack', pid: slack.id, title: `Something about ${slack.name}`, text: `${cap.name} shuts the door behind ${him(cap)}. ${r.pick([`${slack.name} has missed the bus twice this month, and the group is tired of holding it for ${him(slack)}.`, `${slack.name} skipped recovery again and sent a photo from the beach by mistake.`, `${slack.name} has been on the phone through every video session, and yesterday the phone rang.`, `${slack.name} left a hamper of dirty kit for the youngest players to wash. It has happened three times.`, `The gear steward found ${slack.name} asleep in the physio room during weights.`])}`, choices: [['Let the leaders handle it', 'They sort it out their way.'], [`Drop ${him(slack)} for a week`, 'The group approves. ' + cap1(he(slack)) + ' does not.'], ['Tell them to focus on themselves', 'The group feels ignored.']], def: 0 }]);
  const keep = sq.filter(p => p.contract.ends <= w.season && !p.next && !(p.tags || []).includes('OVS') && p.contract.grade === 'top30' && rating(p) >= 12 && px(w, p).nore !== w.season).sort((a, b) => rating(b) - rating(a))[0];
  if (keep && w.phase === 'season') { const by = L.find(l => circ[l.id]?.includes(keep.id)) || cap; if (by.id !== keep.id) opts.push([2.5, { sub: 'keep', pid: keep.id, by: by.id, title: `Do not lose ${keep.name}`, text: `${by.name} asks for five minutes. "${first(keep)} is off contract. The whole group wants ${him(keep)} here next year. Tell us you are on it."`, choices: [['Promise a new deal', 'You must sign ' + him(keep) + ' within eight matches.'], ['No promises', 'Honest. They would rather have heard something else.']], def: 1 }]); }
  const out = sq.filter(p => !sheet.includes(p.id) && !p.injury && !p.susp && (px(w, p).miss || 0) >= 3 && rating(p) >= 11.5).sort((a, b) => rating(b) - rating(a))[0];
  if (out) { const by = L.find(l => circ[l.id]?.includes(out.id)) || cap; opts.push([2, { sub: 'pick', pid: out.id, by: by.id, title: `A word about ${out.name}`, text: `${by.name} thinks ${out.name} deserves a run. "${cap1(he(out))} has been the best player at training for a month. The group can see it."`, choices: [['Promise a game', 'A first-grade game within four matches.'], ['I pick the team', 'Fair enough, but it cools things.']], def: 1 }]); }
  const f = (w.fin?.bal || 0) > 400000;
  if (f) opts.push([1, { sub: 'bonus', pid: cap.id, title: 'The bonus pool', text: `${cap.name} has a sheet of paper. The group has agreed on a win bonus that everyone shares equally, from the stars to the last player on the list. They want you to match it.`, choices: [['Match it', 'Costs the club about 150,000. The whole squad lifts.'], ['Match half', 'Costs about 75,000.'], ['Not this year', 'Polite nods. Long walk back to the sheds.']], def: 2 }]);
  const kid = sq.filter(p => p.age <= 24 && !ids(w).includes(p.id) && p.contract.grade === 'top30' && p.attr.lead >= 11).sort((a, b) => influence(w, b) - influence(w, a))[0], old = L.filter(p => p.id !== g.cap && p.id !== g.vice).sort((a, b) => influence(w, a) - influence(w, b))[0];
  if (kid && old && influence(w, kid) > influence(w, old) - 2.5) opts.push([1.5, { sub: 'kid', pid: kid.id, by: old.id, title: `Time for ${kid.name}?`, text: `The group thinks ${kid.name}, ${kid.age}, is ready to join them. ${old.name} has offered to step aside so ${he(kid)} can.`, choices: [[`Bring in ${first(kid)}`, 'A young leader grows faster in the room.'], ['Not yet', `${old.name} stays.`]], def: 1 }]);
  if (g.trust < 35) opts.push([5, { sub: 'air', pid: cap.id, title: 'The leaders want it out in the open', text: `All of them, in your office, standing up. ${cap.name} does the talking. "We are not sure you listen to us. So we are asking. What happens from here?"`, choices: [['Hear them out', 'An hour of hard truths. It clears the air.'], ['Remind them who is in charge', 'It might work. It might be the end of it.']], def: 0 }]);
  // Smaller things, so that the door does not always open for the same reason.
  const rest = sq.filter(p => !ids(w).includes(p.id)), some = rest.length ? r.pick(rest) : null, fresh = sq.filter(p => p.history?.length && p.history.at(-1).clubId !== w.userClub && !ids(w).includes(p.id))[0], cost = { M: 20000, SL: 8000, F: 5000, CH: 2500 }[w.clubs[w.userClub].fk || w.clubs[w.userClub].gender] || 10000;
  opts.push([0.8, { sub: 'gear', pid: cap.id, title: 'The coffee machine', text: `${cap.name} puts a brochure on your desk. The coffee in the sheds has been a joke for years, and the leaders have found a machine. It is not cheap.`, choices: [['Buy it', `Costs the club about ${cost.toLocaleString('en-AU')}. Everyone is a little happier.`], ['Go halves with the players', 'Half the price, and they look after it.'], ['Instant was good enough for me', 'They have heard that one before.']], def: 2 }]);
  opts.push([0.8, { sub: 'family', pid: cap.id, title: 'Kids in the sheds', text: `${cap.name} wants partners and children in the sheds after home games, win or lose. "They see us on the bad days anyway."`, choices: [['Open the door', 'Good for morale. A bit less time for your review.'], ['After wins only', 'A deal. Something extra to play for.'], ['Keep the sheds for the players', 'Old school. Some will agree.']], def: 1 }]);
  opts.push([0.8, { sub: 'night', pid: cap.id, title: 'One night away', text: `The leaders want to take the whole squad camping for a night. No phones, no coaches. ${cap.name} has already borrowed the tents.`, choices: [['Go', 'They come back closer, and tired.'], ['Go, and take a coach along', 'Safer. Less fun.'], ['After the season', 'Fresh legs matter more right now.']], def: 2 }]);
  if (some) opts.push([0.8, { sub: 'song', pid: some.id, title: 'A new team song', text: `${some.name} has written a new team song. There are four verses, and one of them is about you. The leaders want to know if it can replace the old one.`, choices: [['Let the room vote', 'Whatever they choose, they chose it.'], ['Ask to hear the verse about you', 'It could go either way.'], ['The old song stays', 'Some things you do not touch.']], def: 2 }]);
  if (fresh) opts.push([1.2, { sub: 'new', pid: fresh.id, title: `${fresh.name} is eating alone`, text: `${cap.name} has noticed that ${fresh.name} still sits alone at lunch. New club, new town, and nobody has made the first move.`, choices: [['Ask the leaders to look after ' + him(fresh), 'A dinner here, a game of golf there.'], ['Have a coffee with ' + him(fresh) + ' yourself', cap1(he(fresh)) + ' will remember it. So will the group.'], ['Give it time', 'It often sorts itself out.']], def: 2 }]);
  for (const k of g.did || []) { const i = opts.findIndex(x => x[1].sub === k); if (i >= 0) opts.splice(i, 1); } // already done at this club
  const lately = g.asked || (g.asked = []), pick = opts.length ? r.weighted(opts.map(([v, o]) => [o, lately.includes(o.sub) ? v * 0.12 : v])) : null; if (pick) g.asked = [pick.sub, ...lately].slice(0, 5);
  return pick;
}
export function answer(w, ev, idx, r, ctx) {
  const p = w.players[ev.pid], by = w.players[ev.by] || p, sq = squadOf(w, w.userClub).filter(q => q.contract.grade !== 'junior'), all = (v, l) => sq.forEach(q => mood(w, q, v, l)), g = ensure(w); let t = '';
  if (idx < 2 && ['gear', 'family'].includes(ev.sub)) (g.did || (g.did = [])).push(ev.sub);
  switch (ev.sub) {
    case 'rest': if (idx === 0) { trust(w, 4); all(0.3, 'Coach listened'); sq.forEach(q => { q.fitness = Math.min(100, q.fitness + 5); }); ensurePl(w).lose = true; t = `You cut the session in half. ${p.name} nods. "Appreciate it."`; } else { trust(w, -3); t = 'They train. Nobody says much.'; } break;
    case 'slack': if (idx === 0) { const ok = r.chance(0.45 + (g.trust - 50) * 0.006 + count(w, 'std') * 0.1); trust(w, 3); if (ok) { p.form = Math.min(16, (p.form ?? 10) + 1.5); mood(w, p, 0.5, 'Leaders set me straight'); t = `Nobody tells you what was said. ${p.name} has been first in the car park every morning since.`; } else { mood(w, p, -1.5, 'Row with the leaders'); t = `It turned into a shouting match. ${p.name} is on time now, and not speaking to anyone.`; } } else if (idx === 1) { trust(w, 4); p.susp = { weeks: 1 }; mood(w, p, -2, 'Dropped for standards'); t = `${p.name} sits out a week. The leaders notice that you backed them.`; } else { trust(w, -5); t = 'The door closes a little harder than it opened.'; } break;
    case 'keep': if (idx === 0) { ctx.promise(p, 'resign'); trust(w, 3); mood(w, p, 1, 'Promised a new deal'); t = `${by.name} shakes your hand. ${p.name} needs a new contract within eight matches.`; } else { trust(w, -2); t = `"At least you said it to our faces," says ${by.name}.`; } break;
    case 'pick': if (idx === 0) { ctx.promise(p, 'game'); trust(w, 3); mood(w, p, 1.2, 'Leaders spoke up for me'); t = `${p.name} hears about it before you have finished your coffee. A game within four matches.`; } else { trust(w, r.chance(0.4) ? 0.5 : -2); t = `${by.name} shrugs. "Had to ask."`; } break;
    case 'bonus': if (idx < 2) { ctx.pay(idx ? 75000 : 150000); trust(w, idx ? 2 : 5); all(idx ? 0.4 : 0.9, 'Shared win bonus'); t = idx ? 'Half is better than nothing, and they tell you so.' : 'The whole squad signs it. The last player on the list signs it twice.'; } else { trust(w, -3); t = 'They fold up the piece of paper.'; } break;
    case 'kid': if (idx === 0) { const i = g.g.indexOf(ev.by); if (i >= 0) g.g[i] = p.id; p.attr.lead = Math.min(20, p.attr.lead + 1); mood(w, p, 1.5, 'Joined the leadership group'); trust(w, 2); t = `${p.name} sits in the first meeting without saying a word, then stays back and asks four questions.`; } else { trust(w, 0.5); t = 'Next year, everyone agrees.'; } break;
    case 'gear': if (idx < 2) { const c = { M: 20000, SL: 8000, F: 5000, CH: 2500 }[w.clubs[w.userClub].fk || w.clubs[w.userClub].gender] || 10000; ctx.pay(idx ? c / 2 : c); all(idx ? 0.25 : 0.4, 'Better coffee'); trust(w, idx ? 3 : 2); t = idx ? 'There is now a cleaning roster, and somebody is already in trouble over it.' : 'The physio reports that nobody is late any more. They all come early, for the coffee.'; } else { trust(w, -1); t = `${p.name} leaves the brochure on your desk anyway.`; } break;
    case 'family': if (idx === 0) { all(0.6, 'Families in the sheds'); trust(w, 3); if (w.board) w.board.conf = Math.max(0, w.board.conf - 1); t = 'A four-year-old has drawn on your whiteboard. It is not the worst set play up there.'; } else if (idx === 1) { all(0.3, 'Families in the sheds'); trust(w, 1); t = 'The kids now cheer harder than anyone.'; } else { trust(w, -2); t = `"Your call," says ${p.name}.`; } break;
    case 'night': if (idx === 0) { all(0.7, 'A night away together'); trust(w, 5); sq.forEach(q => { q.fitness = Math.max(40, q.fitness - r.int(2, 6)); }); t = 'Nobody will tell you what happened. Everybody laughs when you ask.'; } else if (idx === 1) { all(0.3, 'A night away together'); trust(w, 1); sq.forEach(q => { q.fitness = Math.max(40, q.fitness - 2); }); t = 'Your assistant comes back with one eyebrow.'; } else { trust(w, -0.5); t = `${p.name} hands back the tents.`; } break;
    case 'song': if (idx === 0) { const ok = r.chance(0.5); mood(w, p, ok ? 1.2 : -0.4, 'The team song'); trust(w, 2); t = ok ? `The new one wins by three votes. ${p.name} conducts it standing on a chair.` : `The old one wins easily. ${p.name} says the room was not ready.`; } else if (idx === 1) { const ok = r.chance(0.6); mood(w, p, 0.6, 'The team song'); trust(w, ok ? 3 : 1); t = ok ? 'It rhymes your name with something you did not expect. You laugh first, and then they all do.' : 'It is about your haircut. You ask for one small change.'; } else { mood(w, p, -0.4, 'The team song'); all(0.1, 'Kept the old song'); t = 'The old players nod. It is a very bad song, and it is theirs.'; } break;
    case 'new': if (idx === 0) { mood(w, p, 1.2, 'Made to feel welcome'); trust(w, 3); t = `${p.name} is at the noisy table by Friday.`; } else if (idx === 1) { mood(w, p, 1.6, 'The coach made time for me'); trust(w, -0.5); t = `You talk for an hour, and football comes up once.`; } else { const ok = r.chance(0.5); mood(w, p, ok ? 0.2 : -1, ok ? 'Settling in' : 'Lonely at the new club'); t = ok ? 'It does. A shared lift to training turns into a friendship.' : `${p.name} starts eating in the car.`; } break;
    case 'air': if (idx === 0) { trust(w, 14); all(0.4, 'Cleared the air'); t = 'It is not a pleasant hour. At the end of it they all shake your hand.'; } else { const ok = r.chance(0.3); trust(w, ok ? 12 : -8); if (!ok) list(w).forEach(q => mood(w, q, -1.5, 'Coach pulled rank')); t = ok ? `${p.name} looks at you for a long time. "Good. That is what we wanted to know."` : 'They leave quietly. By Thursday it is in the papers.'; if (!ok) ctx.leak(); } break;
  }
  log(w, `${ev.title}. ${t}`); return t;
}
