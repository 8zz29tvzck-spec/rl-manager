// Club life, part two: the dressing room. Squad roles and morale reasons, one-to-one talks, promises,
// personality, and decisions that land on your desk. No DOM here. Text comes from templates.
import * as RB from './rulebook.js?v=20261225000756';
import * as STORY from './stories.js?v=20261225000756';
import * as PTM from './parttime.js?v=20261225000756';
import * as TOWN from './town.js?v=20261225000756';
import * as VN from './venue.js?v=20261225000756';
import * as BET from './bet.js?v=20261225000756';
import { CONFIG, LABEL } from './config.js?v=20261225000756';
import { rng } from './rng.js?v=20261225000756';
import { squadOf, rating, available, asking, capNext, money, injure, reindex, dayIds } from './club.js?v=20261225000756';
import * as UNI from './universe.js?v=20261225000756';
import * as CR from './career.js?v=20261225000756';
import * as HK from './hooks.js?v=20261225000756';
import * as REP from './rep.js?v=20261225000756';
import { pers, px, mood, reasons, ensurePl, traitWords } from './pers.js?v=20261225000756';
import { honour } from './records.js?v=20261225000756';
import * as STAFF from './staff.js?v=20261225000756';
import { genPlayer, posWeights } from './gen.js?v=20261225000756';
import * as DL from './deals.js?v=20261225000756';
import * as WORKS from './works.js?v=20261225000756';
import * as LE from './leaders.js?v=20261225000756';
import { madAnswer, madAfter } from './scandals.js?v=20261225000756';

export { pers, reasons, traitWords, ensurePl as ensure };
const he = p => (p.gender === 'F' ? 'she' : 'he'), him = p => (p.gender === 'F' ? 'her' : 'him'), his = p => (p.gender === 'F' ? 'her' : 'his');
const first = p => p.name.split(' ')[0];
const cap1 = s => s[0].toUpperCase() + s.slice(1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- roles ----------
// Where a player sits in your squad, by rating. It sets what they expect: key players and first-graders expect to start.
export const ROLES = { key: 'Key player', first: 'First grade', rot: 'Rotation', dev: 'Development' };
export function roleMap(w) {
  const sq = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior').sort((a, b) => rating(b) - rating(a));
  const out = {};
  sq.forEach((p, i) => { out[p.id] = p.contract.grade === 'cup' || p.contract.grade === 'dev' ? 'dev' : i < 6 ? 'key' : i < 17 ? 'first' : i < 23 ? 'rot' : 'dev'; });
  for (const p of squadOf(w, w.userClub)) if (!out[p.id]) out[p.id] = 'dev';
  return out;
}
export const roleOf = (w, p) => roleMap(w)[p.id] || 'dev';
export const expects = k => (k === 'key' ? 'Expects to start every week.' : k === 'first' ? 'Expects to be in the match-day side.' : k === 'rot' ? 'Happy to rotate in and out.' : 'Wants to develop. Does not expect first grade yet.');

// ---------- talks ----------
export const TALKS = [
  ['praise', 'Praise', 'Tell them they have been playing well.'],
  ['criticise', 'Criticise', 'Tell them to lift.'],
  ['reassure', 'Back them', 'Tell them you rate them and want them here.'],
  ['gametime', 'Promise game time', 'Promise a first-grade game within four matches.'],
];
const LINES = {
  praise: { good: ['Appreciates the recognition and heads back out lifted.', 'Grins. "Thanks, boss. I\'ll keep it going."'], flat: ['Nods. Takes the praise in stride.', 'Says thanks, but already expects to keep doing the job.'], bad: ['Looks sceptical. "I haven\'t earned that yet."', 'Shrugs it off. The praise rings hollow.'] },
  criticise: { fair: ['Takes it on the chin. "Fair call. I\'ll lift."', 'Accepts it and goes back to work.'], hot: ['Storms out. "Where\'s that coming from?"', 'Bristles at it and slams the door on the way out.'], unfair: ['Bitter. "I\'ve been doing everything you asked."', 'Hurt. The criticism feels unfair.'], mild: ['Listens in silence. It stings a little.', 'Takes it without a word. The mood is flat.'] },
  reassure: { low: ['Visibly relieved to hear it. "That means a lot."', 'Lifts a little. It was what they needed to hear.'], ok: ['Appreciates the vote of confidence.', 'Nods. Good to know where they stand.'] },
  gametime: ['Takes you at your word. A first-grade game within four matches, or there will be words.', 'Lifts at the promise. Now it is up to you.'],
};
export function canTalk(w, p) {
  const pl = ensurePl(w), x = px(w, p);
  if (x.talk !== undefined && pl.gp - x.talk < 2) return { ok: false, why: `You spoke to ${first(p)} recently. Give it a couple of games.` };
  return { ok: true };
}
export function talk(w, p, kind) {
  const pl = ensurePl(w), x = px(w, p), c = canTalk(w, p);
  if (!c.ok) return { ok: false, msg: c.why };
  const P = pers(p), r = rng(`${w.seed}|talk|${p.id}|${pl.gp}|${kind}`), form = p.form ?? 10;
  const pick = arr => r.pick(arr);
  let d = 0, msg = '', label = 'Talk with the coach';
  if (kind === 'praise') {
    if (form >= 12) { d = P.pro >= 14 ? 0.7 : 1.2; msg = pick(LINES.praise[P.pro >= 14 ? 'flat' : 'good']); }
    else if (form >= 9) { d = 0.6; msg = pick(LINES.praise.flat); }
    else { d = P.amb < 8 ? 0.2 : -0.5; msg = pick(LINES.praise.bad); }
  } else if (kind === 'criticise') {
    if (form <= 9) { if (P.tmp <= 8) { d = -1.8; msg = pick(LINES.criticise.hot); } else if (P.pro >= 12) { d = 0.6; msg = pick(LINES.criticise.fair); } else { d = -0.8; msg = pick(LINES.criticise.mild); } }
    else if (form >= 12) { d = -1.5; msg = pick(LINES.criticise.unfair); }
    else if (P.tmp <= 8) { d = -1.5; msg = pick(LINES.criticise.hot); } else { d = -0.7; msg = pick(LINES.criticise.mild); }
  } else if (kind === 'reassure') {
    d = (p.morale < 9 ? 1.5 : 0.8) + (P.loy >= 14 ? 0.4 : 0);
    msg = pick(LINES.reassure[p.morale < 9 ? 'low' : 'ok']);
  } else if (kind === 'gametime') {
    const sheet = dayIds(w);
    if (sheet.includes(p.id)) return { ok: false, msg: `${first(p)} is already in your match-day side.` };
    if (!makePromise(w, p, 'game')) return { ok: false, msg: `You have already promised ${first(p)} game time.` };
    d = 1.5 + (P.amb >= 14 ? 0.5 : 0); msg = pick(LINES.gametime); label = 'Promise made';
  } else return { ok: false, msg: '' };
  mood(w, p, d, label); x.talk = pl.gp;
  const delta = Math.round(d * 10) / 10;
  return { ok: true, d: delta, msg: `${msg} Morale ${delta >= 0 ? 'up' : 'down'} ${Math.abs(delta)}.` };
}

// ---------- promises ----------
export function makePromise(w, p, kind) {
  const pl = ensurePl(w);
  if (pl.promises.some(x => x.pid === p.id && x.kind === kind)) return false;
  pl.promises.push({ id: ++pl.eid, pid: p.id, kind, made: pl.gp, by: pl.gp + (kind === 'game' ? 4 : 8) });
  return true;
}
export const promiseText = (w, pr) => { const p = w.players[pr.pid], left = Math.max(0, pr.by - ensurePl(w).gp); return pr.kind === 'game' ? `${p?.name}: a first-grade game within ${left} match${left === 1 ? '' : 'es'}.` : `${p?.name}: a new contract within ${left} match${left === 1 ? '' : 'es'}.`; };

// ---------- after each of your games ----------
// The facts of your last match that a story or a charge can start from.
function facts(w, m, side) {
  const T = m.t[side], O = m.t[1 - side], ps = Object.entries(m.ps).filter(([, s]) => s.side === side && s.secs > 0), ht = m.log.find(l => l.ht)?.sc || [0, 0];
  const own = ps.filter(([id]) => w.players[id]?.contract.clubId === w.userClub), kid = own.filter(([id, s]) => w.players[id].age <= 21 && (s.rating ?? 6) >= 8.3).sort((a, b) => b[1].rating - a[1].rating)[0];
  return {
    gp: ensurePl(w).gp, opp: O.clubId, home: side === 0, us: T.score, them: O.score, htU: ht[side], htT: ht[1 - side],
    kick: T.tac.goalKicker, miss: Math.max(0, T.st.convAtt - T.st.conv), kid: kid ? [kid[0], Math.round(kid[1].rating * 10) / 10, kid[1].tries] : null,
    ch: own.filter(([, s]) => s.sentOff || (s.binned && /high shot|shoulder charge/.test(s.why || ''))).map(([id, s]) => [id, s.sentOff ? 'a dangerous tackle' : s.why, s.sentOff ? 1 : 0]),
  };
}
export function afterMatch(w, m) {
  const pl = ensurePl(w), news = [], side = m.t[0].clubId === w.userClub ? 0 : 1;
  const r = rng(`${m.seed}|people`);
  pl.gp++;
  pl.mt = facts(w, m, side); pl.ls = pl.mt.us < pl.mt.them ? (pl.ls || 0) + 1 : 0; // what stories and charges start from
  news.push(...BET.played(w, pl.mt), ...VN.played(w, pl.mt));
  const sheet = dayIds(w), roles = roleMap(w);
  for (const p of squadOf(w, w.userClub)) {
    if (p.contract.grade === 'junior') continue;
    const st = m.ps[p.id], played = !!(st && st.side === side && st.secs > 0), x = px(w, p), R = roles[p.id];
    if (played && x.find && !x.deb) { x.deb = w.season; if (!(p.career?.g)) { mood(w, p, 1.5, 'First-grade debut'); w.uni.fans = clamp((w.uni.fans ?? 55) + 3, 0, 100); news.push(`${p.name}, found by your own scouts in ${x.find}, plays first grade for the first time.`); UNI.note(w, 'story', `${p.name} came from a local park to first grade in ${w.season - x.find || 'under a'} year${w.season - x.find > 1 ? 's' : ''}.`); } }
    if (played) x.miss = 0; else if (available(p)) x.miss = (x.miss || 0) + 1;
    if (!sheet.includes(p.id) && available(p) && (R === 'key' || R === 'first') ) mood(w, p, -0.5 * (1 + (pers(p).amb - 10) / 20), 'Left out of the team');
    else if (played && sheet.includes(p.id) && (R === 'rot' || R === 'dev')) mood(w, p, 0.3, 'Game time');
    if (x.pain && played) { delete x.pain; if (r.chance(0.35)) { p.injury = { type: 'Aggravated injury', weeks: 4 }; p.fitness = Math.min(p.fitness, 70); news.push(`${p.name} aggravated the injury that was frozen for the game. Out for four more weeks.`); mood(w, p, -0.5, 'Played through pain'); } }
  }
  { const a = m.t[side].score, b = m.t[1 - side].score; news.push(...LE.afterMatch(w, a > b, a === b)); }
  // promises
  for (const pr of pl.promises.slice()) {
    const p = w.players[pr.pid];
    if (!p || p.contract.clubId !== w.userClub) { pl.promises = pl.promises.filter(x => x !== pr); continue; }
    let kept = false, broke = false;
    if (pr.kind === 'game') {
      const st = m.ps[p.id], i = sheet.indexOf(p.id);
      kept = !!(st && st.side === side && st.secs > 0 && i >= 0);
    } else kept = p.next?.clubId === w.userClub || p.contract.ends > w.season;
    broke = !kept && pl.gp >= pr.by;
    if (kept) LE.trust(w, 2); if (broke) LE.trust(w, -6);
    if (kept) { mood(w, p, pr.kind === 'game' ? 1.5 : 1, 'Promise kept'); news.push(`You kept your promise to ${p.name}. ${cap1(he(p))} noticed.`); }
    if (broke) { mood(w, p, -3, 'Promise broken'); px(w, p).unhappy = true; news.push(`You broke your promise to ${p.name}. ${cap1(he(p))} is not happy.`); HK.queueChain(w, p); }
    if (kept || broke) pl.promises = pl.promises.filter(x => x !== pr);
  }
  // decisions left alone take their default outcome
  for (const ev of pl.events.slice()) if (pl.gp >= ev.by) news.push(...resolve(w, ev.id, ev.def, true).news);
  return news;
}
export function newSeason(w) {
  const pl = ensurePl(w);
  pl.promises = []; pl.events = []; delete pl.tryout; delete pl.mt; delete pl.bet; delete pl.venue; pl.ls = 0;
  for (const x of Object.values(pl.px)) { x.mr = []; x.miss = 0; delete x.pain; }
}

// ---------- decisions ----------
const COOL = 5;
const LAST = Math.max(...Object.keys(CONFIG.season.rounds).map(c => (CONFIG.season.offset[c] || 0) + CONFIG.season.rounds[c]));
const senior = w => squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior');
const starters = w => (w.clubs[w.userClub].sheet || []).slice(0, 13).map(id => w.players[id]).filter(p => p && p.contract.clubId === w.userClub);
const weightedPick = (r, ps, f) => r.weighted(ps.map(p => [p, Math.max(0.1, f(p))]));
const T = {
  // Only ever for a tackle that put your player in the bin, or sent them off, in the match just played.
  judiciary(w, r, [id, why, off]) {
    const p = w.players[id], n = off ? r.int(2, 4) : 1, k = CONFIG.match.fight[off ? 'off' : 'bin'], ms = x => (x === 1 ? 'one match' : `${['', '', 'two', 'three', 'four', 'five'][x]} matches`);
    p.susp = { weeks: n };
    return { pid: p.id, n, off, title: `${p.name} is charged`, text: `The match review committee has charged ${p.name} over ${why} that ${off ? 'got ' + him(p) + ' sent off' : 'put ' + him(p) + ' in the bin'} against ${w.clubs[ensurePl(w).mt.opp].short}. An early guilty plea means a ban of ${ms(n)}. You can fight it, but losing adds a week.`,
      choices: [['Take the early plea', `Misses ${ms(n)}.`], ['Fight the charge', `Cleared about ${Math.round(k * 100)}% of the time, otherwise ${ms(n + 1)}. ${cap1(he(p))} will remember that you backed ${him(p)}.`]], def: 0 };
  },
  incident(w, r) {
    const ps = senior(w); if (!ps.length) return null;
    const p = weightedPick(r, ps, q => (21 - pers(q).pro) + (21 - pers(q).tmp));
    return { pid: p.id, title: `${p.name} in the headlines`, text: `${p.name} was out well past curfew on the weekend, and there are photos. It will be in the papers by Monday and the board is asking what you will do.`,
      choices: [['Stand ' + him(p) + ' down for a week', 'Misses next game. The board approves.'], ['Fine ' + him(p) + ' and move on', 'A quiet word and a fine. ' + cap1(his(p)) + ' mood drops a little.'], ['Back ' + him(p) + ' publicly', cap1(his(p)) + ' mood rises. The board is not impressed.']], def: 1 };
  },
  trip: (w, r) => TOWN.trip(w, r), // an away game this week
  bye: (w, r) => TOWN.bye(w, r), // no game this week
  town: (w, r) => TOWN.offer(w, r), // Championship: life at a small club
  rule: (w, r) => RB.offer(w, r), // the clubs vote on a change to the game
  venue: (w, r) => VN.offer(w, r), // NRLW: where the next home game is played
  bet: (w, r) => BET.offer(w, r), // the coach you play next wants something on it
  work: (w, r) => PTM.clash(w, r), // a day job gets in the way (Championship clubs)
  approach(w, r) {
    if (w.phase !== 'season' || w.round >= LAST - 1) return null;
    const ps = senior(w).filter(p => p.contract.ends <= w.season && !p.next && !p.offer && p.contract.grade === 'top30' && rating(p) >= 13).sort((a, b) => rating(b) - rating(a)).slice(0, 8);
    if (!ps.length) return null;
    const p = r.pick(ps), comp = w.clubs[w.userClub].comp;
    const rivals = w.comps.find(c => c.id === comp).clubs.filter(id => id !== w.userClub).map(id => [id, asking(p, { w, c: w.clubs[id] }).wage]).filter(([id, wage]) => capNext(w, id).room > wage);
    if (!rivals.length) return null;
    const [rid, wage] = r.pick(rivals), rv = w.clubs[rid];
    return { pid: p.id, rival: rid, wage, title: `${rv.short} want ${p.name}`, text: `${rv.name} are circling ${p.name}, whose deal ends this year. ${cap1(he(p))} has not said anything, but ${he(p)} knows.`,
      choices: [['Ask ' + him(p) + ' not to listen', cap1(his(p)) + ' mood drops, more if ' + he(p) + ' is ambitious.'], ['Promise a new deal soon', 'Mood lifts. You must sign ' + him(p) + ' within eight matches.'], ['Let them talk to ' + rv.short, rv.short + ' open the bidding, and others may follow.']], def: 0 };
  },
  release(w, r) {
    const roles = roleMap(w), ps = senior(w).filter(p => (roles[p.id] === 'rot' || roles[p.id] === 'dev') && p.age >= 22 && p.contract.grade !== 'cup' && (pers(p).amb >= 12 || px(w, p).unhappy || (px(w, p).miss || 0) >= 3));
    if (!ps.length) return null;
    const p = weightedPick(r, ps, q => pers(q).amb + (px(w, q).unhappy ? 10 : 0));
    return { pid: p.id, title: `${p.name} wants out`, text: r.pick([`${p.name} is not getting the football ${he(p)} wants and has asked for a release so ${he(p)} can play elsewhere.`, `${p.name} has knocked, sat down and put a list of clubs on your desk. ${cap1(he(p))} wants to go to one of them.`, `${p.name}'s agent has rung three times today. ${cap1(his(p))} client is tired of watching from the stand and wants out.`, `"I have loved it here," says ${p.name}, which is how these talks always start. ${cap1(he(p))} wants to leave and play more.`]),
      choices: [['Grant the release', cap1(he(p)) + ' leaves and comes off your cap.'], ['Promise first-grade football', 'A first-grade game within four matches.'], ['Refuse', cap1(his(p)) + ' mood drops and ' + he(p) + ' stays unsettled.'], ['Only for a player in return', 'Goes on the trade list. Clubs can offer a swap until the deadline.']], def: 2 };
  },
  origin(w, r) {
    if (w.phase !== 'season') return null;
    const g = w.clubs[w.userClub].gender, n = REP.nextOrigin(w, g); if (!n || n.round !== w.round + 1) return null; // the week before the Origin game
    const ids = [...REP.likelySide(w, g, 'QLD'), ...REP.likelySide(w, g, 'NSW')].filter(id => w.players[id]?.contract.clubId === w.userClub);
    if (!ids.length) return null;
    return { ids, title: 'Origin camp', text: `${ids.length > 1 ? `${ids.length} of your players` : w.players[ids[0]].name} could be in the State of Origin squad, with Origin midweek after this round's game. You can ease their load or play them as normal.`,
      choices: [['Rest them in training', 'Fitness up, mood up a little.'], ['Treat them as normal', 'Fitness drops and a few more injuries.']], def: 1 };
  },
  inject(w, r) {
    const ps = starters(w).filter(p => p.injury && p.injury.weeks <= 2);
    if (!ps.length) return null;
    const p = r.pick(ps);
    return { pid: p.id, title: `${p.name} is racing the clock`, text: `${p.name} is injured, but the doctor says a pain-killing injection would get ${him(p)} on the field this week.`,
      choices: [['Inject and play', 'Plays next game. About one in three chance of aggravating it.'], ['Rest ' + him(p), cap1(he(p)) + ' recovers properly.']], def: 1 };
  },
  find(w, r) {
    // A local junior your youth staff have seen once. Most will never play first grade, and the report says how unsure it is.
    const F = CONFIG.finds, uc = w.clubs[w.userClub], yq = STAFF.youthQuality(w), star = clamp(F.star + (yq - 10) * F.starPer, 0.04, 0.17);
    const tier = r.weighted([[0, star], [1, F.good], [2, 1 - star - F.good]]), t = F.tiers[tier], ca = r.int(...t.ca), pa = r.int(...t.pa), age = r.int(16, 17);
    const p = genPlayer(r, { pos: r.pick(Object.keys(CONFIG.positions)), gender: uc.gender, region: uc.region, clubId: 'FA', ca, pa, age, kind: 'regen', season: w.season });
    Object.assign(p, { morale: 12, fitness: 95, injury: null, susp: null }); p.contract = { clubId: 'FA', ends: w.season, grade: 'junior', wage: 0 };
    w.players[p.id] = p; reindex(w);
    const rg = guess(r, pa, yq, 1), g = goodBad(p), at = r.pick(['a schools final', 'a Sunday morning park game', 'a country carnival', 'an under-17s trial', 'a wet Tuesday night game with forty people watching', 'a sevens day']);
    return { pid: p.id, v2: 1, rg, title: `A junior worth a look: ${p.name}`, text: `${STAFF.head(w, 'youth')?.name || 'Your youth scout'} saw ${p.name}, ${age}, a ${POSN[p.pos[0]]}, at ${at}. ${r.pick(['Best on the ground by a distance.', 'Three good moments and one very good one.', 'Quiet for an hour, then won it.'])} Strong point: ${g[0]}. Worry: ${g[1]}. Potential somewhere from ${rg[0]} to ${rg[1]}, from one look.`,
      choices: [['Offer an academy deal now', `Costs ${costs(w, F.cost)}. Nobody else gets a look in.`], ['Invite ' + him(p) + ' to train for two weeks', `Costs ${costs(w, F.trialCost)}. A much better read, but about one time in four a rival signs ${him(p)} first.`], ['Pass', `${cap1(he(p))} signs with another club.`]], def: 2 };
  },
  leaders(w, r) { return w.phase === 'season' ? LE.request(w, r) : null; },
  community(w, r) {
    return { title: 'Charity day', text: 'A local charity has asked for the squad for a training day. It means good publicity and a sponsor donation, but a lost session.',
      choices: [['Send the squad', 'A donation, a board lift and a happy squad, but a flatter week.'], ['Send a few juniors', 'A smaller donation.'], ['Decline', 'Nothing changes.']], def: 2 };
  },
};
const POSN = { FB: 'fullback', WG: 'winger', CE: 'centre', FE: 'five-eighth', HB: 'halfback', PR: 'prop', HK: 'hooker', SR: 'second-rower', LK: 'lock' };
const costs = (w, d) => money(Math.round(d * ({ SL: 0.5, F: 0.4, CH: 0.25, QC: 0.2 }[w.clubs[w.userClub].fk || w.clubs[w.userClub].gender] || 1) / 1000) * 1000);
const pays = (w, d) => CR.payout(w, Math.round(d * ({ SL: 0.5, F: 0.4, CH: 0.25, QC: 0.2 }[w.clubs[w.userClub].fk || w.clubs[w.userClub].gender] || 1) / 1000) * 1000);
// An estimate of potential. Better youth staff miss by less; a trial (near) halves the range.
const guess = (r, pa, yq, wide) => { const mid = pa + r.normal(0, (3 - Math.min(20, yq) * 0.08) * (wide ? 1 : 0.4)), h = wide ? 3 : 1.5, lo = clamp(Math.round(mid - h), 7, 18); return [lo, clamp(Math.round(mid + h), lo + 1, 20)]; };
const goodBad = p => { const w = posWeights[p.pos[0]], L = Object.keys(w).filter(a => a !== 'injProne' && w[a] > 0 && LABEL[a]).sort((a, b) => p.attr[b] - p.attr[a]); return [LABEL[L[0]].toLowerCase(), LABEL[L[L.length - 1]].toLowerCase()]; };
// Two weeks later: a rival may have moved first.
function trialWeek(w, pl) {
  const t = pl.tryout; if (!t || --t.n > 0) return null;
  delete pl.tryout;
  const p = w.players[t.id], uc = w.clubs[w.userClub]; if (!p || p.contract.clubId !== 'FA') return null;
  const r = rng(`${w.seed}|tryout|${t.id}`), rv = r.pick(w.comps.find(c => c.id === uc.comp).clubs.filter(id => id !== w.userClub && !w.clubs[id].parent));
  if (r.chance(CONFIG.finds.snatch)) { p.contract = { clubId: rv, ends: w.season + 3, grade: 'junior', wage: 0 }; reindex(w); (pl.gone || (pl.gone = [])).push({ id: p.id, y: w.season }); return `${w.clubs[rv].name} have signed ${p.name} while ${he(p)} was on trial with you.`; }
  const rg = guess(r, p.pa, STAFF.youthQuality(w), 0), mid = (rg[0] + rg[1]) / 2;
  return { pid: p.id, v2: 1, rg, kind: 'find2', title: `${p.name}: the verdict`, text: `Two weeks in, your youth staff have seen ${p.name} tired, tackled and told off. They now put ${his(p)} potential from ${rg[0]} to ${rg[1]}. ${mid >= 16 ? 'They want ' + him(p) + ' signed today.' : mid >= 13.5 ? 'They would take ' + him(p) + ', without promising anything.' : 'They like ' + him(p) + ', but they have seen better.'} ${w.clubs[rv].short} have been asking about ${him(p)}.`,
    choices: [['Offer an academy deal', `Costs ${costs(w, CONFIG.finds.cost)}.`], ['Let ' + him(p) + ' go', `${w.clubs[rv].short} will sign ${him(p)}.`]], def: 1, rival: rv };
}
// How your finds are going, once a year.
export function findReport(w) {
  const pl = ensurePl(w);
  return Object.entries(pl.px).filter(([id, x]) => x.find && w.players[id]?.contract.clubId === w.userClub && w.players[id].age <= 22 && !x.deb).map(([id, x]) => { const p = w.players[id], up = rating(p) - (x.f1 ?? x.f0); x.f1 = rating(p); return [p, up]; }).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([p, up]) => `Academy report: ${p.name}, ${p.age}, ${up >= 1.5 ? 'has jumped ahead. Your youth staff think ' + he(p) + ' is close' : up >= 0.6 ? 'is coming along steadily' : 'has stalled. It happens at that age'}.`);
}
const WEIGHT = { incident: 2, approach: 3, release: 3, origin: 4, inject: 3, community: 1.5, find: 2.5, leaders: 4, work: 6, bet: 3, venue: 9, town: 6, trip: 7, rule: 6, bye: 0 };
export const _makers = T;

export function eventWeek(w, quiet) {
  const pl = ensurePl(w), news = [];
  if (!w.userClub) return news;
  if (!quiet && pl.mt?.ch.length) { // charges from the weekend are heard before anything else
    const cr = rng(`${w.seed}|charge|${w.season}|${pl.gp}`), L = pl.mt.ch.filter(c => w.players[c[0]]?.contract.clubId === w.userClub && !w.players[c[0]].injury); pl.mt.ch = [];
    L.forEach((c, i) => {
      const ev = T.judiciary(w, cr, c);
      if (i) { news.push(`${w.players[c[0]].name} is charged as well and takes the early plea: ${ev.n} match${ev.n > 1 ? 'es' : ''}.`); return; }
      ev.id = ++pl.eid; ev.kind = 'judiciary'; ev.made = pl.gp; ev.by = pl.gp + 1; pl.events.push(ev); news.push(`A decision is waiting: ${ev.title}.`);
    });
    if (L.length) return news;
  }
  { const t = pl.events.length < 3 || pl.tryout?.n > 1 ? trialWeek(w, pl) : null; if (typeof t === 'string') news.push(t); else if (t) { t.id = ++pl.eid; t.made = pl.gp; t.by = pl.gp + 2; pl.events.push(t); news.push(`A decision is waiting: ${t.title}.`); return news; } }
  if (pl.events.length >= 2) return news;
  const r = rng(`${w.seed}|event|${w.season}|${w.round}|${w.week}|${w.fweek || 0}`);
  if (!quiet && pl.cd.origin !== w.season * 100 + w.round) { // Origin week always raises the question
    const og = T.origin(w, r);
    if (og) { og.id = ++pl.eid; og.kind = 'origin'; og.made = pl.gp; og.by = pl.gp + 2; pl.events.push(og); pl.cd.origin = w.season * 100 + w.round; news.push(`A decision is waiting: ${og.title}.`); return news; }
  }
  const off = !quiet && T.bye(w, r); // and so does a week off
  if (off) { off.id = ++pl.eid; off.kind = 'bye'; off.made = pl.gp; off.by = pl.gp + 2; pl.events.push(off); news.push(`A decision is waiting: ${off.title}.`); return news; }
  if (!r.chance(quiet ? 0.1 : 0.24)) return news;
  const kinds = Object.keys(T).filter(k => k !== 'origin' && k !== 'judiciary' && k !== 'bye' && !(k === 'find' && pl.tryout) && (!quiet || k === 'community') && !(pl.cd[k] !== undefined && pl.gp - pl.cd[k] < COOL) && !pl.events.some(e => e.kind === k));
  const calm = (LE.ensure(w).std || 0) > pl.gp;
  const order = kinds.map(k => [k, WEIGHT[k] * (calm && k === 'incident' ? 0.2 : 1) * (0.5 + r.next())]).sort((a, b) => b[1] - a[1]);
  for (const [k] of order) {
    const ev = T[k](w, r); if (!ev) continue;
    ev.id = ++pl.eid; ev.kind = k; ev.made = pl.gp; ev.by = pl.gp + 2;
    pl.events.push(ev); pl.cd[k] = pl.gp;
    news.push(`A decision is waiting: ${ev.title}${/[.?!]$/.test(ev.title) ? '' : '.'}`);
    return news;
  }
  return news;
}

// Apply a choice. Returns { text, news }.
export function resolve(w, id, idx, auto) {
  const pl = ensurePl(w), ev = pl.events.find(e => e.id === id), news = [];
  if (!ev) return { text: '', news };
  pl.events = pl.events.filter(e => e !== ev);
  const r = rng(`${w.seed}|ev|${ev.id}|${idx}`), p = w.players[ev.pid], uc = w.clubs[w.userClub], B = w.board;
  const out = t => { pl.done.unshift({ title: ev.title, text: t, gp: pl.gp }); pl.done.length = Math.min(pl.done.length, 8); news.push(auto ? `You left "${ev.title}" too long. ${t}` : t); return { text: t, news }; };
  if (ev.pid && ev.kind !== 'find' && (!p || p.contract.clubId !== w.userClub)) return out('It was overtaken by events.');
  if (ev.kind === 'story') return out(STORY.choose(w, ev, idx));
  const bd = v => { if (B) B.conf = clamp(B.conf + v, 0, 100); };
  switch (ev.kind) {
    case 'town': case 'trip': case 'bye': return out(TOWN.settle(w, ev, idx, r));
    case 'rule': return out(RB.settle(w, ev, idx, r));
    case 'venue': return out(VN.settle(w, ev, idx));
    case 'bet': return out(BET.settle(w, ev, idx));
    case 'work': return out(PTM.settle(w, ev, idx, r));
    case 'great': { // a retired player: they are off the books, so nothing here needs them on a contract
      if (idx === 0) { pays(w, CONFIG.finds.cost); honour(w, ev.rec); if (w.uni) w.uni.fans = clamp((w.uni.fans ?? 55) + 6, 0, 100); squadOf(w, w.userClub).forEach(q => { if (q.contract.grade !== 'junior') mood(w, q, 0.4, 'Club looks after its own'); }); return out(`${ev.rec.n} walks out to a full house with the family. The name goes up on the wall, and into the record book.`); }
      if (idx === 1) { const y = STAFF.head(w, 'youth'); if (!y) return out(`${ev.rec.n} would love to, but you have no youth coach to work with.`); y.a = Math.min(18, y.a + 1); return out(`${ev.rec.n} starts with the juniors on Tuesday. ${y.name} has never had so many of them turn up early.`); }
      if (idx === 3) { UNI.teach(w, { n: ev.rec.n, g: ev.sex, lead: ev.lead || 11, games: ev.rec.g }); return out(`${ev.rec.n} turns up on Monday with a whistle, a folder and eleven questions.`); }
      bd(1); return out(`You shake hands and wish ${ev.rec.n} well.`); }
    case 'judiciary':
      if (!ev.n) ev.n = 1; // charges raised before bans were set at the time of the charge
      if (idx === 0) { if (pl.gp === ev.made) p.susp = { weeks: ev.n }; return out(`${p.name} takes the early plea and misses ${ev.n === 1 ? 'a match' : `${ev.n} matches`}.`); }
      px(w, p).bk = w.season;
      if (r.chance(CONFIG.match.fight[ev.off ? 'off' : 'bin'])) { p.susp = null; mood(w, p, 1.5, 'Coach fought my charge'); return out(`Cleared. The judiciary dismisses the charge, and ${p.name} thanks you on the way out. That will count when ${he(p)} next talks contract.`); }
      p.susp = { weeks: Math.max(1, ev.n + 1 - (pl.gp - ev.made)) }; mood(w, p, 0.5, 'Coach fought my charge'); return out(`The judiciary upholds the charge. ${p.name} is banned for ${ev.n + 1} matches, but ${he(p)} won't forget that you stood up for ${him(p)}.`);
    case 'incident':
      if (idx === 0) { p.susp = { weeks: 1 }; mood(w, p, -1, 'Stood down'); bd(1.5); return out(`${p.name} is stood down for a week. The board approves.`); }
      if (idx === 1) { mood(w, p, -1.2, 'Fined'); return out(`${p.name} cops a fine and a stern word.`); }
      mood(w, p, 2, 'Coach backed me'); bd(-3); CR.headline(w, `${uc.short} coach stands by ${p.name}`, 'press'); return out(`You back ${p.name} in public. ${cap1(he(p))} will not forget it, but the board is unimpressed.`);
    case 'approach': {
      const rv = w.clubs[ev.rival];
      if (idx === 0) { mood(w, p, pers(p).amb >= 14 ? -3 : pers(p).loy >= 14 ? -1 : -2, 'Move blocked'); return out(`You tell ${rv.short} to stay away. ${p.name} is not thrilled.`); }
      if (idx === 1) { makePromise(w, p, 'resign'); mood(w, p, 1, 'Promised a new deal'); return out(`You promise ${p.name} a new contract. Get it done within eight matches.`); }
      DL.ensure(w); if (!DL.warOf(w, p.id)) DL.startWar(w, p, { first: [ev.rival, ev.wage, asking(p).years], n: 3 });
      return out(`${rv.name} table an offer of ${money(ev.wage)} a season. ${DL.agentOf(w, p).n} wants it settled within three weeks.`);
    }
    case 'release':
      if (idx === 0) { const sh = uc.sheet || [], k = sh.indexOf(p.id); if (k >= 0) sh[k] = null; p.contract = { clubId: 'FA', ends: w.season, grade: 'top30', wage: 0 }; reindex(w); return out(`${p.name} is released and leaves with your best wishes.`); }
      if (idx === 1) { makePromise(w, p, 'game'); mood(w, p, 1, 'Promise made'); return out(`${p.name} agrees to stay. A first-grade game within four matches.`); }
      if (idx === 3) { if (!DL.listed(w, p)) DL.ensure(w).block.push(p.id); return out(`You tell ${DL.agentOf(w, p).n} to find a club that will send something back. ${p.name} is on the trade list.`); }
      mood(w, p, -3, 'Release refused'); px(w, p).unhappy = true; return out(`You refuse. ${p.name} will stay, but ${he(p)} is not happy.`);
    case 'origin': {
      const ps = ev.ids.map(i => w.players[i]).filter(q => q && q.contract.clubId === w.userClub);
      if (idx === 0) { ps.forEach(q => { q.fitness = Math.min(100, q.fitness + 6); mood(w, q, 0.5, 'Eased in before Origin'); }); return out('The Origin players get a lighter week.'); }
      let hurt = 0; ps.forEach(q => { q.fitness = Math.max(40, q.fitness - 8); if (!q.injury && r.chance(0.06)) { injure(r, q); hurt++; } });
      return out(hurt ? `${hurt} player${hurt > 1 ? 's' : ''} picked up an injury in the heavy week.` : 'The Origin players do a normal week and are tired for it.');
    }
    case 'rescue': return out(WORKS.answer(w, ev, idx, bd));
    case 'mad': return out(madAnswer(w, ev, idx, r));
    case 'mad2': return out(madAfter(w, idx, r));
    case 'leaders': return out(LE.answer(w, ev, idx, r, { promise: (q, k) => makePromise(w, q, k), pay: v => CR.payout(w, v), leak: () => CR.headline(w, `Player unrest at ${uc.short}: leaders walk out of meeting`, 'press') }));
    case 'inject':
      if (idx === 0) { p.injury = null; p.fitness = Math.max(40, p.fitness - 12); px(w, p).pain = true; return out(`${p.name} gets the injection and is cleared to play.`); }
      mood(w, p, 0.3, 'Rested'); return out(`${p.name} will sit it out and heal.`);
    case 'find': case 'find2': {
      const j = w.players[ev.pid]; if (!j || j.contract.clubId !== 'FA') return out('That junior has already found a club.');
      if (idx === 0) { if (ev.v2) pays(w, CONFIG.finds.cost); j.contract = { clubId: w.userClub, ends: w.season + 3, grade: 'junior', wage: 0 }; reindex(w); Object.assign(px(w, j), { find: w.season, f0: rating(j) }); return out(`${j.name} signs a junior deal and joins the academy.`); }
      if (ev.kind === 'find' && ev.v2 && idx === 1) { pays(w, CONFIG.finds.trialCost); pl.tryout = { id: j.id, n: 2 }; return out(`${j.name} starts on Monday. You will know more in two weeks.`); }
      const to = ev.rival || r.pick(w.comps.find(c => c.id === uc.comp).clubs.filter(id => id !== w.userClub && !w.clubs[id].parent));
      j.contract = { clubId: to, ends: w.season + 3, grade: 'junior', wage: 0 }; reindex(w);
      (pl.gone || (pl.gone = [])).push({ id: j.id, y: w.season });
      return out(`You pass on ${j.name}. ${cap1(he(j))} signs with ${w.clubs[to].name}.`);
    }
    case 'community':
      if (idx === 0) { CR.income(w, 60000); bd(2); pl.lose = true; for (const q of senior(w)) mood(w, q, 0.3, 'Charity day'); return out(`The squad has a great day and the sponsor donates ${money(60000)}. It costs a training session.`); }
      if (idx === 1) { CR.income(w, 20000); bd(0.5); return out('A few juniors do the honours and a small donation arrives.'); }
      return out('You decline. The charity understands.');
  }
  return out('');
}
export const pending = w => ensurePl(w).events;

// ---------- the dressing room at a glance ----------
export function summary(w) {
  const ps = senior(w), avg = ps.reduce((s, p) => s + p.morale, 0) / Math.max(1, ps.length);
  const low = ps.filter(p => p.morale < 9).sort((a, b) => a.morale - b.morale);
  return { avg, low, n: ps.length };
}
export const whyLow = (w, p) => { const rs = reasons(w, p).filter(([, v]) => v < 0); return rs[0]?.[0] || (roleMap(w)[p.id] === 'dev' ? 'Wants more football' : 'Nothing specific'); };
