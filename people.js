// Club life, part two: the dressing room. Squad roles and morale reasons, one-to-one talks, promises,
// personality, and decisions that land on your desk. No DOM here. Text comes from templates.
import * as STORY from './stories.js?v=20261222043151';
import { CONFIG } from './config.js?v=20261222043151';
import { rng } from './rng.js?v=20261222043151';
import { squadOf, rating, available, asking, capNext, money, injure } from './club.js?v=20261222043151';
import * as CR from './career.js?v=20261222043151';
import * as HK from './hooks.js?v=20261222043151';
import * as REP from './rep.js?v=20261222043151';
import { pers, px, mood, reasons, ensurePl, traitWords } from './pers.js?v=20261222043151';
import * as STAFF from './staff.js?v=20261222043151';
import { genPlayer } from './gen.js?v=20261222043151';
import * as DL from './deals.js?v=20261222043151';
import * as WORKS from './works.js?v=20261222043151';
import * as LE from './leaders.js?v=20261222043151';
import { madAnswer, madAfter } from './scandals.js?v=20261222043151';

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
export const expects = k => (k === 'key' ? 'Expects to start every week.' : k === 'first' ? 'Expects to be in the 17.' : k === 'rot' ? 'Happy to rotate in and out.' : 'Wants to develop. Does not expect first grade yet.');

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
    const sheet = (w.clubs[w.userClub].sheet || []).slice(0, 17);
    if (sheet.includes(p.id)) return { ok: false, msg: `${first(p)} is already in your 17.` };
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
export function afterMatch(w, m) {
  const pl = ensurePl(w), news = [], side = m.t[0].clubId === w.userClub ? 0 : 1;
  const r = rng(`${m.seed}|people`);
  pl.gp++;
  const sheet = (w.clubs[w.userClub].sheet || []).slice(0, 17), roles = roleMap(w);
  for (const p of squadOf(w, w.userClub)) {
    if (p.contract.grade === 'junior') continue;
    const st = m.ps[p.id], played = !!(st && st.side === side && st.secs > 0), x = px(w, p), R = roles[p.id];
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
  pl.promises = []; pl.events = [];
  for (const x of Object.values(pl.px)) { x.mr = []; x.miss = 0; delete x.pain; }
}

// ---------- decisions ----------
const COOL = 5;
const LAST = Math.max(...Object.keys(CONFIG.season.rounds).map(c => (CONFIG.season.offset[c] || 0) + CONFIG.season.rounds[c]));
const senior = w => squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior');
const starters = w => (w.clubs[w.userClub].sheet || []).slice(0, 13).map(id => w.players[id]).filter(p => p && p.contract.clubId === w.userClub);
const weightedPick = (r, ps, f) => r.weighted(ps.map(p => [p, Math.max(0.1, f(p))]));
const T = {
  judiciary(w, r) {
    const ps = starters(w).filter(available); if (!ps.length) return null;
    const p = weightedPick(r, ps, q => 21 - pers(q).tmp);
    return { pid: p.id, title: `${p.name} is charged`, text: `The match review committee has charged ${p.name} over a high tackle. Take the early guilty plea for a one-match ban, or fight it at the judiciary and risk a longer one.`,
      choices: [['Take the early plea', 'Misses one match.'], ['Fight the charge', 'Cleared about half the time. Otherwise a three-match ban.']], def: 0 };
  },
  incident(w, r) {
    const ps = senior(w); if (!ps.length) return null;
    const p = weightedPick(r, ps, q => (21 - pers(q).pro) + (21 - pers(q).tmp));
    return { pid: p.id, title: `${p.name} in the headlines`, text: `${p.name} was out well past curfew on the weekend, and there are photos. It will be in the papers by Monday and the board is asking what you will do.`,
      choices: [['Stand ' + him(p) + ' down for a week', 'Misses next game. The board approves.'], ['Fine ' + him(p) + ' and move on', 'A quiet word and a fine. ' + cap1(his(p)) + ' mood drops a little.'], ['Back ' + him(p) + ' publicly', cap1(his(p)) + ' mood rises. The board is not impressed.']], def: 1 };
  },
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
    return { pid: p.id, title: `${p.name} wants out`, text: `${p.name} is not getting the football ${he(p)} wants and has asked for a release so ${he(p)} can play elsewhere.`,
      choices: [['Grant the release', cap1(he(p)) + ' leaves and comes off your cap.'], ['Promise first-grade football', 'A game in the 17 within four matches.'], ['Refuse', cap1(his(p)) + ' mood drops and ' + he(p) + ' stays unsettled.'], ['Only for a player in return', 'Goes on the trade list. Clubs can offer a swap until the deadline.']], def: 2 };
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
    // A local junior the youth scout has seen. Whether he is special is only known once he is signed and developed.
    const uc = w.clubs[w.userClub], yq = STAFF.youthQuality(w), hiP = Math.min(0.6, Math.max(0.2, 0.35 + (yq - 10) * 0.02));
    const high = r.chance(hiP);
    const ca = high ? r.int(11, 13) : r.int(9, 11), pa = high ? r.int(17, 19) : r.int(11, 13), age = r.int(16, 17);
    const p = genPlayer(r, { pos: r.pick(Object.keys(CONFIG.positions)), gender: uc.gender, region: uc.region, clubId: 'FA', ca, pa, age, kind: 'regen', season: w.season });
    Object.assign(p, { morale: 12, fitness: 95, injury: null, susp: null }); p.contract = { clubId: 'FA', ends: w.season, grade: 'junior', wage: 0 };
    w.players[p.id] = p;
    return { pid: p.id, title: 'A highly rated junior', text: `Your youth scout has watched a ${age}-year-old at a local club. The report rates ${him(p)} highly, but one game is not enough to tell how far ${he(p)} will go.`,
      choices: [['Offer an academy deal', `${cap1(he(p))} joins your academy on a junior contract.`], ['Pass', `${cap1(he(p))} signs with another club.`]], def: 1 };
  },
  leaders(w, r) { return w.phase === 'season' ? LE.request(w, r) : null; },
  community(w, r) {
    return { title: 'Charity day', text: 'A local charity has asked for the squad for a training day. It means good publicity and a sponsor donation, but a lost session.',
      choices: [['Send the squad', 'A donation, a board lift and a happy squad, but a flatter week.'], ['Send a few juniors', 'A smaller donation.'], ['Decline', 'Nothing changes.']], def: 2 };
  },
};
const WEIGHT = { judiciary: 3, incident: 2, approach: 3, release: 3, origin: 4, inject: 3, community: 1.5, find: 2.5, leaders: 4 };
export const _makers = T;

export function eventWeek(w, quiet) {
  const pl = ensurePl(w), news = [];
  if (pl.events.length >= 2 || !w.userClub) return news;
  const r = rng(`${w.seed}|event|${w.season}|${w.round}|${w.week}|${w.fweek || 0}`);
  if (!quiet && pl.cd.origin !== w.season * 100 + w.round) { // Origin week always raises the question
    const og = T.origin(w, r);
    if (og) { og.id = ++pl.eid; og.kind = 'origin'; og.made = pl.gp; og.by = pl.gp + 2; pl.events.push(og); pl.cd.origin = w.season * 100 + w.round; news.push(`A decision is waiting: ${og.title}.`); return news; }
  }
  if (!r.chance(quiet ? 0.1 : 0.24)) return news;
  const kinds = Object.keys(T).filter(k => k !== 'origin' && (!quiet || k === 'community') && !(pl.cd[k] !== undefined && pl.gp - pl.cd[k] < COOL) && !pl.events.some(e => e.kind === k));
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
    case 'judiciary':
      if (idx === 0) { p.susp = { weeks: 1 }; return out(`${p.name} takes the early plea and misses a match.`); }
      if (r.chance(0.5)) { mood(w, p, 0.5, 'Charge dismissed'); return out(`Cleared. The judiciary dismisses the charge against ${p.name}.`); }
      p.susp = { weeks: 3 }; mood(w, p, -1, 'Suspended'); return out(`The judiciary upholds the charge. ${p.name} is banned for three matches.`);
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
      if (idx === 0) { const sh = uc.sheet || [], k = sh.indexOf(p.id); if (k >= 0) sh[k] = null; p.contract = { clubId: 'FA', ends: w.season, grade: 'top30', wage: 0 }; return out(`${p.name} is released and leaves with your best wishes.`); }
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
    case 'find': {
      const j = w.players[ev.pid]; if (!j || j.contract.clubId !== 'FA') return out('That junior has already found a club.');
      if (idx === 0) { j.contract = { clubId: w.userClub, ends: w.season + 3, grade: 'junior', wage: 0 }; return out(`${j.name} signs a junior deal and joins the academy.`); }
      const to = r.pick(w.comps.find(c => c.id === uc.comp).clubs.filter(id => id !== w.userClub && !w.clubs[id].parent));
      j.contract = { clubId: to, ends: w.season + 3, grade: 'junior', wage: 0 };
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
