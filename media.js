// Media interviews: post-game questions, questions about decisions you made, and questions about contracts.
// Each interview is one question with three answers; effects are shown before you pick. Unanswered ones lapse after three weeks.
// State lives in w.pl.iv so saves need no new fields.
import { rng } from './rng.js?v=20261222101030';
import { ensurePl, noteMood } from './pers.js?v=20261222101030';
import { squadOf, rating } from './club.js?v=20261222101030';
import * as CR from './career.js?v=20261222101030';

const he = p => (p.gender === 'F' ? 'she' : 'he'), him = p => (p.gender === 'F' ? 'her' : 'him');
const S = p => p.name.split(' ').slice(1).join(' ') || p.name;

function st(w) { const pl = ensurePl(w); return pl.iv || (pl.iv = { n: 0, t: 0, list: [] }); }
export const pending = w => w.userClub ? st(w).list : [];

function add(w, it) {
  const s = st(w);
  if (it.tag) s.list = s.list.filter(x => x.tag !== it.tag); // only the latest of a kind (e.g. post-game) stays
  s.list.unshift({ ...it, id: ++s.n, until: s.t + 3 });
  s.list.length = Math.min(s.list.length, 6);
}

// effects: [kind, value, target]; kinds: mor (player id), sq (squad morale), conf (board)
function apply(w, fx) {
  const B = w.board;
  for (const [k, v, t] of fx) {
    if (k === 'conf' && B) B.conf = Math.max(0, Math.min(100, B.conf + v));
    const bump = p => { if (!p) return; p.morale = Math.max(1, Math.min(20, Math.round((p.morale + v) * 10) / 10)); noteMood(w, p, 'Media comments', v); };
    if (k === 'mor') bump(w.players[t]);
    if (k === 'sq') squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior').forEach(bump);
  }
}

export function answer(w, id, key) {
  const s = st(w), it = s.list.find(x => x.id === id); if (!it) return null;
  s.list = s.list.filter(x => x !== it);
  const a = it.a.find(x => x[0] === key); if (!a) return null;
  apply(w, a[3] || []);
  if (a[4] !== false) CR.headline(w, `${w.clubs[w.userClub].short} coach on ${it.topic}: “${a[1]}”`, 'press');
  return a;
}
export function skip(w, id) { const s = st(w); s.list = s.list.filter(x => x.id !== id); }

export function weekly(w) {
  if (!w.userClub) return;
  const s = st(w); s.t++;
  s.list = s.list.filter(x => x.until >= s.t);
}

// ---------- post-game ----------
// After a quick or simmed result: a short sideline interview about the game.
export function postGame(w, res, label) {
  const r = rng(`${w.seed}|iv|pg|${w.season}|${w.round}|${w.fweek || 0}`), opp = w.clubs[res.opp].short, m = res.for - res.against;
  const top = Object.entries(res.ratings || {}).sort((a, b) => b[1] - a[1]), best = w.players[top[0]?.[0]], worst = w.players[top.at(-1)?.[0]];
  const ids = Object.keys(res.ratings || {});
  const q = m > 0 ? `${label}: you beat ${opp} ${res.for}–${res.against}. ${best ? `${best.name} was outstanding. ` : ''}How do you rate it?` : m < 0 ? `${label}: beaten ${res.against}–${res.for} by ${opp}. What happened out there?` : `${label}: ${res.for}-all with ${opp}. Fair result?`;
  const a = m >= 0 ? [
    ['star', best ? `${S(best)} was brilliant. That's the standard.` : 'Some real standouts today.', best ? `${best.name}'s morale up. A couple of others feel overlooked.` : 'Squad morale up a little.', best ? [['mor', 1.2, best.id], ['sq', -0.1]] : [['sq', 0.3]]],
    ['team', 'That was a team effort, from one to seventeen.', 'Squad morale up a little.', [['sq', 0.35]]],
    ['more', 'There\'s plenty to fix. I won\'t get carried away.', 'Board likes the standards. Squad morale dips slightly.', [['conf', 1], ['sq', -0.2]]],
  ] : [
    ['back', 'I back this group. We\'ll turn it around.', 'Squad morale up a little. Board confidence dips slightly.', [['sq', 0.35], ['conf', -1]]],
    ['call', worst ? `Some players need to look at themselves, starting with ${S(worst)}.` : 'Some players need to look at themselves.', worst ? `${worst.name}'s morale drops. Board likes the accountability.` : 'Board likes the accountability.', worst ? [['mor', -1.5, worst.id], ['conf', 1.5]] : [['conf', 1]]],
    ['me', 'That\'s on me. I\'ll get it right.', 'Board confidence up slightly.', [['conf', 1]]],
  ];
  add(w, { kind: 'post', tag: 'post', topic: `the ${opp} game`, title: `Post-game interview: ${opp}`, q, a, ids });
  r.next();
}

// ---------- decisions ----------
export function afterEvent(w, ev, idx) {
  const p = w.players[ev.pid], k = ev.kind;
  const r = rng(`${w.seed}|iv|ev|${ev.id}`);
  if (!r.chance(k === 'incident' || k === 'release' || k === 'judiciary' ? 0.9 : 0.5)) return;
  let q, a, topic;
  if (k === 'incident' && p) {
    topic = `${p.name}`;
    q = idx === 2 ? `You've backed ${p.name} after the weekend incident. Is that the right message?` : `What's the latest with ${p.name} after the weekend?`;
    a = [['support', `${S(p)} has my support. We deal with it in house.`, `${p.name}'s morale up. Board confidence down a little.`, [['mor', 1, p.id], ['conf', -2]]],
      ['standards', 'Our standards are clear. There are consequences.', `Board confidence up. ${p.name}'s morale down a little.`, [['conf', 2], ['mor', -0.8, p.id]]],
      ['none', 'I won\'t be adding anything today.', 'No effect.', [], false]];
  } else if (k === 'judiciary' && p) {
    topic = `${p.name}'s charge`;
    q = `Your thoughts on the charge against ${p.name}?`;
    a = [['defend', `It was a footy act. ${S(p)} isn't a dirty player.`, `${p.name}'s morale up. Board confidence down slightly.`, [['mor', 1, p.id], ['conf', -1]]],
      ['accept', 'We accept the process and we move on.', 'Board confidence up slightly.', [['conf', 1]]],
      ['ref', 'The game needs consistency from the MRC.', 'Squad morale up a little. Board confidence down slightly.', [['sq', 0.2], ['conf', -1.5]]]];
  } else if (k === 'release' && p) {
    topic = `${p.name}'s release request`;
    q = idx === 0 ? `Why did you let ${p.name} go?` : `${p.name} wants out. Where does that leave things?`;
    a = idx === 0 ? [['thanks', `We wish ${S(p)} all the best. ${he(p)[0].toUpperCase() + he(p).slice(1)} gave us everything.`, 'Squad morale up a little.', [['sq', 0.2]]],
      ['cap', 'It frees up cap space for the squad we want.', 'Board confidence up slightly.', [['conf', 1]]],
      ['none', 'It was the right call for everyone.', 'No effect.', [], false]]
      : [['value', `${S(p)} is valued here and ${he(p)}'ll get chances.`, `${p.name}'s morale up.`, [['mor', 1.2, p.id]]],
        ['club', 'Nobody is bigger than the club.', `Board confidence up. ${p.name}'s morale down.`, [['conf', 1.5], ['mor', -1.2, p.id]]],
        ['none', 'That stays between me and the player.', 'No effect.', [], false]];
  } else if (k === 'approach' && p) {
    topic = `${p.name}'s future`;
    q = `Reports say ${w.clubs[ev.rival]?.short || 'a rival'} want ${p.name}. Will ${he(p)} be here next year?`;
    a = contractAnswers(p);
  } else if (k === 'inject' && p) {
    topic = `${p.name}'s fitness`;
    q = idx === 0 ? `Is it wise to play ${p.name} with a needle?` : `When is ${p.name} back?`;
    a = idx === 0 ? [['ready', `${S(p)} is ready. The medical staff cleared ${him(p)}.`, 'No effect.', [], true],
      ['tough', `${S(p)} is as tough as they come.`, `${p.name}'s morale up a little.`, [['mor', 0.6, p.id]]],
      ['none', 'Medical matters stay inside the club.', 'No effect.', [], false]]
      : [['careful', 'We\'re not taking risks with players\' health.', 'Squad morale up a little.', [['sq', 0.2]]],
        ['soon', `${S(p)} will be back before you know it.`, `${p.name}'s morale up a little.`, [['mor', 0.5, p.id]]],
        ['none', 'Week to week.', 'No effect.', [], false]];
  } else if (k === 'community') {
    topic = 'the charity day';
    q = idx === 2 ? 'Some fans are upset you turned down the charity day. Your response?' : 'What did the charity day mean to the players?';
    a = [['proud', 'Days like that are what this club is about.', 'Board confidence up slightly.', [['conf', 1]]],
      ['footy', 'Our job is to win footy games first.', 'Board confidence down slightly.', [['conf', -1]]],
      ['none', 'It was a good day for everyone involved.', 'No effect.', [], false]];
  } else return;
  add(w, { kind: 'event', topic, title: `Media: ${topic}`, q, a, pid: p?.id });
}

// ---------- contracts ----------
function contractAnswers(p) {
  return [['want', `We want ${S(p)} here long term. Talks are going well.`, `${p.name}'s morale up. ${p.name} may ask for a little more.`, [['mor', 1.2, p.id]]],
    ['business', 'Every player has a value. We won\'t overpay.', `Board confidence up. ${p.name}'s morale down.`, [['conf', 1.5], ['mor', -1, p.id]]],
    ['none', 'Contract talks stay private.', 'No effect.', [], false]];
}
// kind: signed (re-signed or new signing), bid (rival offer for your player), running (star with no deal)
export function contract(w, p, kind, extra = {}) {
  if (!w.userClub || !p) return;
  const r = rng(`${w.seed}|iv|ct|${p.id}|${kind}|${w.season}|${w.round}`);
  if (kind === 'signed') {
    if (rating(p) < 12.5 && !r.chance(0.3)) return;
    const newbie = extra.newbie;
    add(w, { kind: 'contract', topic: `${p.name}'s ${newbie ? 'signing' : 'new deal'}`, title: `Media: ${p.name}'s ${newbie ? 'signing' : 'new deal'}`,
      q: newbie ? `You've signed ${p.name}. What does ${he(p)} bring?` : `${p.name} has re-signed. How big is that for the club?`,
      a: [['big', `${S(p)} is a huge signing for us.`, `${p.name}'s morale up. Board confidence up slightly.`, [['mor', 1, p.id], ['conf', 1]]],
        ['earn', `${S(p)} has to earn a spot like everyone else.`, `Squad morale up a little. ${p.name}'s morale down slightly.`, [['sq', 0.2], ['mor', -0.4, p.id]]],
        ['none', 'It\'s good business for the club.', 'No effect.', [], false]], pid: p.id });
  } else if (kind === 'bid') {
    add(w, { kind: 'contract', tag: 'bid' + p.id, topic: `${p.name}'s future`, title: `Media: ${p.name}'s future`, q: `${w.clubs[p.offer?.clubId]?.short || 'A rival'} have tabled an offer for ${p.name}. Will you match it?`, a: contractAnswers(p), pid: p.id });
  } else if (kind === 'letgo') {
    if (rating(p) < 12 && !r.chance(0.4)) return;
    add(w, { kind: 'contract', tag: 'go' + p.id, topic: `${p.name}'s exit`, title: `Media: ${p.name} not re-signed`, q: `Word is ${p.name} won't be offered a new deal. Why let ${him(p)} go?`,
      a: [['thanks', `${S(p)} has been great for us. We wish ${him(p)} well.`, `${p.name}'s morale recovers a little. Squad morale up slightly.`, [['mor', 0.8, p.id], ['sq', 0.1]]],
        ['reason', `${extra.why || 'It'} was the deciding factor. It's a footy decision.`, 'Board confidence up slightly.', [['conf', 1]]],
        ['none', 'That\'s between the club and the player.', 'No effect.', [], false]], pid: p.id });
  } else if (kind === 'running') {
    add(w, { kind: 'contract', tag: 'run' + p.id, topic: `${p.name}'s future`, title: `Media: ${p.name}'s contract`, q: `${p.name} is off contract at the end of the year. Is a new deal close?`, a: contractAnswers(p), pid: p.id });
  }
}

// Weekly look for contract stories worth a question: new rival bids and stars running down their deal.
export function scanContracts(w) {
  if (!w.userClub) return;
  const s = st(w), seen = s.seen || (s.seen = []), r = rng(`${w.seed}|iv|scan|${w.season}|${w.round}|${w.week}`);
  for (const p of squadOf(w, w.userClub)) {
    const key = p.offer ? `b${p.id}${p.offer.clubId}${w.season}` : null;
    if (key && !seen.includes(key)) { seen.push(key); contract(w, p, 'bid'); }
  }
  if (w.phase === 'season' && r.chance(0.12)) {
    const ps = squadOf(w, w.userClub).filter(p => p.contract.ends <= w.season && !p.next && rating(p) >= 14 && !seen.includes(`r${p.id}${w.season}`));
    if (ps.length) { const p = r.pick(ps); seen.push(`r${p.id}${w.season}`); contract(w, p, 'running'); }
  }
  if (seen.length > 60) seen.splice(0, seen.length - 60);
}
