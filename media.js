// Media interviews: post-game questions, questions about decisions you made, and questions about contracts.
// Each interview is one question with three answers; effects are shown before you pick. Unanswered ones lapse after three weeks.
// State lives in w.pl.iv so saves need no new fields.
import { rng } from './rng.js?v=20261224225409';
import { ensurePl } from './pers.js?v=20261224225409';
import { squadOf, rating } from './club.js?v=20261224225409';
import * as CR from './career.js?v=20261224225409';
import * as PR from './press.js?v=20261224225409';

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

// Answers are written as [key, [ways to say it], effects, false to keep it out of the papers].
const build = (w, r, L) => L.map(([k, say, fx, print]) => [k, r.pick(say), PR.describe(w, fx), fx, print]);

export function answer(w, id, key) {
  const s = st(w), it = s.list.find(x => x.id === id); if (!it) return null;
  s.list = s.list.filter(x => x !== it);
  const a = it.a.find(x => x[0] === key); if (!a) return null;
  PR.applyFx(w, a[3], 'Media comments');
  if (it.tone) PR.said(w, key);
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
// After a quick or simmed result: a short sideline interview, from the same questions as the full press conference but with smaller effects.
export function postGame(w, res, label) {
  const P = PR.question(w, res, { size: 0.6, tag: 'iv|pg' }), opp = w.clubs[res.opp].short;
  add(w, { kind: 'post', tag: 'post', topic: `the ${opp} game`, title: `Post-game interview: ${opp}`, by: P.by, q: `${label}, ${res.for}–${res.against}. ${P.q}`, a: P.a, tone: 1 });
}

// ---------- decisions ----------
export function afterEvent(w, ev, idx) {
  const p = w.players[ev.pid], k = ev.kind;
  const r = rng(`${w.seed}|iv|ev|${ev.id}`);
  if (!r.chance(k === 'incident' || k === 'release' || k === 'judiciary' ? 0.9 : 0.5)) return;
  let q, a, topic;
  if (k === 'incident' && p) {
    topic = `${p.name}`;
    q = idx === 2 ? [`You've backed ${p.name} after the weekend incident. Is that the right message?`, `Some people think ${p.name} got off lightly. Did ${he(p)}?`, `Would you have backed a fringe player the way you backed ${p.name}?`]
      : [`What's the latest with ${p.name} after the weekend?`, `Has ${p.name} said sorry to the group?`, `Is ${p.name} on a last warning?`];
    a = [['support', [`${S(p)} has my support. We deal with it in house.`, `${S(p)} made a mistake. I made plenty at that age.`, 'I am not going to hang one of my players out to dry.'], [['mor', 1, p.id], ['conf', -2]]],
      ['standards', ['Our standards are clear. There are consequences.', `${S(p)} knows ${he(p)} let the jersey down.`, 'Nobody gets a free pass here. Nobody.'], [['conf', 2], ['mor', -0.8, p.id]]],
      ['none', ['I won\'t be adding anything today.', 'Next question.', 'We put out a statement. I would only make it worse.'], [], false]];
  } else if (k === 'judiciary' && p) {
    topic = `${p.name}'s charge`;
    q = [`Your thoughts on the charge against ${p.name}?`, `Is ${p.name} getting a reputation with the match review committee?`, `Did you see anything wrong with the tackle from ${p.name}?`];
    a = [['defend', [`It was a footy act. ${S(p)} isn't a dirty player.`, `${S(p)} has never gone out to hurt anyone in ${p.gender === 'F' ? 'her' : 'his'} life.`, 'It happened in a split second. Slow motion makes everyone look guilty.'], [['mor', 1, p.id], ['conf', -1]]],
      ['accept', ['We accept the process and we move on.', 'The rules are there to look after players. We support that.'], [['conf', 1]]],
      ['ref', ['The game needs consistency from the match review committee.', 'I saw three worse than that on the weekend. Where are their charges?'], [['sq', 0.2], ['conf', -1.5]]]];
  } else if (k === 'release' && p) {
    topic = `${p.name}'s release request`;
    q = idx === 0 ? [`Why did you let ${p.name} go?`, `Could you have done more to keep ${p.name}?`] : [`${p.name} wants out. Where does that leave things?`, `Can a player who asked to leave still play for you?`, `Is ${p.name} the only one looking around?`];
    a = idx === 0 ? [['thanks', [`We wish ${S(p)} all the best. ${he(p)[0].toUpperCase() + he(p).slice(1)} gave us everything.`, `${S(p)} deserves regular footy, and I could not promise it.`], [['sq', 0.2]]],
      ['cap', ['It frees up cap space for the squad we want.', 'It was a decision for the next three years, not the next three weeks.'], [['conf', 1]]],
      ['none', ['It was the right call for everyone.', 'We shook hands. That is all there is to say.'], [], false]]
      : [['value', [`${S(p)} is valued here and ${he(p)}'ll get chances.`, `I want ${S(p)} in my squad, and I have told ${him(p)} so.`], [['mor', 1.2, p.id]]],
        ['club', ['Nobody is bigger than the club.', 'There is a contract with a signature on it.'], [['conf', 1.5], ['mor', -1.2, p.id]]],
        ['none', ['That stays between me and the player.', 'You will have to ask somebody else.'], [], false]];
  } else if (k === 'approach' && p) {
    const rv = w.clubs[ev.rival]?.short || 'a rival';
    topic = `${p.name}'s future`;
    q = [`Reports say ${rv} want ${p.name}. Will ${he(p)} be here next year?`, `${p.name} was linked with ${rv} this morning. Did that surprise you?`];
    a = contractAnswers(p);
  } else if (k === 'inject' && p) {
    topic = `${p.name}'s fitness`;
    q = idx === 0 ? [`Is it wise to play ${p.name} with a needle?`, `Who made the call to play ${p.name}?`] : [`When is ${p.name} back?`, `Was ${p.name} close to playing this week?`];
    a = idx === 0 ? [['ready', [`${S(p)} is ready. The medical staff cleared ${him(p)}.`, 'The doctor made the call. I only asked the question.'], [], true],
      ['tough', [`${S(p)} is as tough as they come.`, `You would have to lock ${S(p)} in the car park to stop ${him(p)} playing.`], [['mor', 0.6, p.id]]],
      ['none', ['Medical matters stay inside the club.', 'I am a coach, not a doctor.'], [], false]]
      : [['careful', ['We\'re not taking risks with players\' health.', 'There is a long life after footy. We look after them.'], [['sq', 0.2]]],
        ['soon', [`${S(p)} will be back before you know it.`, `${S(p)} is flying. The hard part is holding ${him(p)} back.`], [['mor', 0.5, p.id]]],
        ['none', ['Week to week.', 'You will see the team list on Tuesday like everyone else.'], [], false]];
  } else if (k === 'community') {
    topic = 'the charity day';
    q = idx === 2 ? ['Some fans are upset you turned down the charity day. Your response?', 'Was the charity day really too much to ask?'] : ['What did the charity day mean to the players?', 'Did the charity day cost you a training session you needed?'];
    a = [['proud', ['Days like that are what this club is about.', 'We belong to this community. It is not the other way round.'], [['conf', 1]]],
      ['footy', ['Our job is to win footy games first.', 'I would rather talk about our last tackle options.'], [['conf', -1]]],
      ['fans', ['Anyone who wants to meet the players can come to training on Thursday.', 'Our supporters know what these players do for them.'], [['fans', 1]]]];
  } else return;
  add(w, { kind: 'event', topic, title: `Media: ${topic}`, q: r.pick(q), a: build(w, r, a), pid: p?.id });
}

// ---------- contracts ----------
function contractAnswers(p) {
  return [['want', [`We want ${S(p)} here long term. Talks are going well.`, `I cannot picture this side without ${S(p)}.`, `${S(p)} knows exactly what I think of ${him(p)}.`], [['mor', 1.2, p.id]]],
    ['business', ['Every player has a value. We won\'t overpay.', 'I have a salary cap and thirty mouths to feed.', `If ${S(p)} wants to be here, it will get done.`], [['conf', 1.5], ['mor', -1, p.id]]],
    ['none', ['Contract talks stay private.', 'I only coach them. Ring the office.', 'You will know when there is something to know.'], [], false]];
}
// kind: signed (re-signed or new signing), bid (rival offer for your player), running (star with no deal)
export function contract(w, p, kind, extra = {}) {
  if (!w.userClub || !p) return;
  const r = rng(`${w.seed}|iv|ct|${p.id}|${kind}|${w.season}|${w.round}`);
  const put = (it, q, a) => add(w, { kind: 'contract', ...it, q: r.pick(q), a: build(w, r, a), pid: p.id });
  if (kind === 'signed') {
    if (rating(p) < 12.5 && !r.chance(0.3)) return;
    const newbie = extra.newbie, t = `${p.name}'s ${newbie ? 'signing' : 'new deal'}`;
    put({ topic: t, title: `Media: ${t}` },
      newbie ? [`You've signed ${p.name}. What does ${he(p)} bring?`, `Where does ${p.name} fit in your best side?`, `How long have you been chasing ${p.name}?`] : [`${p.name} has re-signed. How big is that for the club?`, `Was there ever a chance ${p.name} would leave?`, `What convinced ${p.name} to stay?`],
      [['big', [`${S(p)} is a huge signing for us.`, `Other clubs wanted ${S(p)}. ${he(p)[0].toUpperCase() + he(p).slice(1)} chose us.`], [['mor', 1, p.id], ['conf', 1]]],
        ['earn', [`${S(p)} has to earn a spot like everyone else.`, 'A contract gets you a locker. The jersey is a separate conversation.'], [['sq', 0.2], ['mor', -0.4, p.id]]],
        ['fans', ['This one is for the supporters. They have been asking me about it for weeks.', 'I hope the club shop has enough letters for the jerseys.'], [['fans', 1.5]]]]);
  } else if (kind === 'bid') {
    const rv = w.clubs[p.offer?.clubId]?.short || 'A rival';
    put({ tag: 'bid' + p.id, topic: `${p.name}'s future`, title: `Media: ${p.name}'s future` }, [`${rv} have tabled an offer for ${p.name}. Will you match it?`, `${rv} think they can get ${p.name}. Are they right?`, `How worried are you about losing ${p.name} to ${rv}?`], contractAnswers(p));
  } else if (kind === 'letgo') {
    if (rating(p) < 12 && !r.chance(0.4)) return;
    put({ tag: 'go' + p.id, topic: `${p.name}'s exit`, title: `Media: ${p.name} not re-signed` }, [`Word is ${p.name} won't be offered a new deal. Why let ${him(p)} go?`, `How did ${p.name} take the news?`, `Will you regret letting ${p.name} leave?`],
      [['thanks', [`${S(p)} has been great for us. We wish ${him(p)} well.`, `${S(p)} will always be welcome here. I told ${him(p)} that to ${p.gender === 'F' ? 'her' : 'his'} face.`], [['mor', 0.8, p.id], ['sq', 0.1]]],
        ['reason', [`${extra.why || 'It'} was the deciding factor. It's a footy decision.`, 'Hard calls are what they pay me for.'], [['conf', 1]]],
        ['none', ['That\'s between the club and the player.', 'Ask me about the players who are staying.'], [], false]]);
  } else if (kind === 'running') {
    put({ tag: 'run' + p.id, topic: `${p.name}'s future`, title: `Media: ${p.name}'s contract` }, [`${p.name} is off contract at the end of the year. Is a new deal close?`, `Every week without a deal, ${p.name} gets more expensive. Why wait?`, `Has ${p.name} told you what ${he(p)} wants to do?`], contractAnswers(p));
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
