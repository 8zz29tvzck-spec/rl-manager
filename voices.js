// The noise around your club: supporters, the press and the chair reacting to results, the deal you strike with
// the board, and the chapter written about each season. No DOM here. State lives in w.uni.
import { reserve } from './works.js?v=20261224171718';
import { CONFIG } from './config.js?v=20261224171718';
import { rng } from './rng.js?v=20261224171718';
import { squadOf, rating, money, dayIds } from './club.js?v=20261224171718';
import { ladderOf, posIn, inFinals } from './season.js?v=20261224171718';
import * as CR from './career.js?v=20261224171718';
import * as UNI from './universe.js?v=20261224171718';
import { isDerby } from './hooks.js?v=20261224171718';
import * as CO from './coach.js?v=20261224171718';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
const { surname, his, he } = UNI;

export const fanWord = f => (f >= 80 ? 'In love' : f >= 62 ? 'Behind you' : f >= 45 ? 'Watching' : f >= 30 ? 'Grumbling' : 'In revolt');

// ---------- what people say after a game ----------
// {o} opponent, {s} score, {b} your best player, {w} your worst, {c} the rival coach, {n} run of results
const FAN = {
  thrash: ['{s}. I have watched it back twice and I am watching it again.', 'Somebody check on {o}. Actually, don\'t.', '{b} should be illegal in several states.', 'My voice is gone. Worth it.', 'That is the best I have felt about this club in years and I do not trust it at all.', 'Told my boss I am sick tomorrow. I am. With joy.'],
  win: ['Two points is two points. I need a lie down.', '{b}. That is the tweet.', 'We do not do easy, do we.', 'Said it all week: {o} do not like it up the middle.', 'Ugly. Beautiful. Ours.', 'Never in doubt (I left the room four times).'],
  loss: ['{o} did not win that. We lost it.', 'Same time next week for more pain?', 'How is {w} still on the field at the end of that?', 'I have seen better kick chase at a school fete.', 'Not angry. Just sitting in the car park.', 'We were in that. We were IN that.'],
  hiding: ['{s}. I took my nan to that.', 'The bloke next to me started clapping {o}. I nearly joined in.', 'I want my Sunday back.', 'At what point do we ask what the plan is?', 'My kid asked if we can support somebody else. I had no answer.', 'Even the mascot left early.'],
  streakW: ['{n} in a row. Nobody move. Nobody change seats.', 'Do not say the P word. Do NOT say it.', '{n} straight. I am ironing the lucky shirt. I have never ironed anything.'],
  streakL: ['{n} on the bounce. I am running out of ways to be let down.', 'If it is {n} losses, is it still a "blip"?', 'The banner is half painted. Your move, coach.'],
  derby: ['A win over {o} fixes everything that is wrong with my life.', 'Cannot wait to see my brother-in-law. He follows {o}.'],
  derbyL: ['Of all the clubs to lose to. OF ALL THE CLUBS.', 'I work with {o} supporters. Pray for me.'],
};
const PRESS = {
  friend: { w: ['There is something building here. {b} is at the heart of it.', 'Credit where it is due: that was a coached performance.'], l: ['The effort was there against {o}. The answers were not.', 'A bad day, not a bad team. Yet.'] },
  cynic: { w: ['They beat {o}. We have been here before, and we know how it ends.', 'Enjoy it. The hard part of the draw is coming.'], l: ['The surprise is that anybody was surprised.', 'New season, new slogans, same second half.'] },
  hunter: { w: ['A win, but watch the bench: not everyone was celebrating.', '{b} shone. So why is {b}\'s manager so quiet?'], l: ['Sources say the sheds were silent after {o}. Sources say that is the problem.', 'Questions will be asked upstairs tonight. I will be asking them.'] },
  stats: { w: ['{s}. The numbers say it was no accident.', '{b} was the difference between a coin toss and a win, and I can prove it.'], l: ['{s}. The spreadsheet is not angry, just disappointed.', 'Everything after half-time went the wrong way. I have a chart.'] },
};
const CHAIR = {
  patient: { w: ['"Good. Same again, please."'], l: ['"It will come. Keep going."'] },
  ruthless: { w: ['"That is the minimum."'], l: ['"I do not want to hear about injuries."', '"I am reading your contract."'] },
  showman: { w: ['"Did you SEE it? I was on television!"'], l: ['"If we must lose, can we not lose entertainingly?"'] },
  miser: { w: ['"A full house and no bonuses triggered. Lovely."'], l: ['"Do you know what the lights cost?"'] },
  fan: { w: ['"I cried. Do not tell the board."'], l: ['"I have not eaten."'] },
};
const COACH = {
  gent: { w: ['"Too good for us. Fair play to them."'], l: ['"We got the bounce today. They will win plenty."'] },
  needle: { w: ['"Good for them. Everyone needs a day out."'], l: ['"I thought they would be harder to beat, to be honest."'] },
  fiery: { w: ['"Ask the referee. ASK the referee."'], l: ['"That is what happens when you run at people."'] },
  dry: { w: ['"We were outstanding in the warm-up."'], l: ['"We came, we saw, we completed our sets."'] },
};
function pickNew(w, r, key, list) { // avoids a line already used recently
  const u = w.uni, seen = u.said || (u.said = []), free = list.filter((_, i) => !seen.includes(key + i));
  const i = list.indexOf(r.pick(free.length ? free : list)); seen.push(key + i); if (seen.length > 60) seen.splice(0, seen.length - 60); return list[i];
}

// ---------- after each of your games ----------
export function afterGame(w, res) {
  const u = UNI.ensureUniverse(w), news = [], my = res.for, th = res.against, m = my - th, won = m > 0, lost = m < 0, B = w.board;
  const r = rng(`${w.seed}|voices|${w.season}|${w.round}|${w.fweek || 0}`), opp = w.clubs[res.opp], uc = w.clubs[w.userClub];
  const derby = isDerby(w, w.userClub, res.opp), rc = UNI.coachOf(w, res.opp);
  const T = u.tot || (u.tot = { g: 0, w: 0 }); T.g++; if (won) T.w++;
  u.run = won ? Math.max(1, (u.run || 0) + 1) : lost ? Math.min(-1, (u.run || 0) - 1) : 0;
  const n = Math.abs(u.run);
  // supporters
  const fav = CR.squadRank(w, res.opp) - CR.squadRank(w, w.userClub); // positive: you were expected to win
  let d = won ? 2 + (m >= 24 ? 1.5 : 0) + (fav < -3 ? 1.5 : 0) : lost ? -(1.8 + (m <= -24 ? 2 : 0) + (fav > 3 ? 1.2 : 0)) : 0;
  if (derby) d *= 2; if (res.final) d *= 2; else if (res.occ?.crowd >= 1.3) d *= 1.4; if (lost && UNI.past(w, 'bush')) d *= 0.7; if (d > 0) d *= 1 + CO.has(w, 'fans');
  u.fans = Math.round(clamp((u.fans ?? 55) + d + (55 - (u.fans ?? 55)) * 0.02, 0, 100) * 10) / 10;
  // the rival bench remembers
  if (rc) { if (won) rc.l++; else if (lost) rc.w++; if (won && m >= 20) rc.rel = clamp((rc.rel || 0) - 1, -5, 5); }
  if (res.final && lost) u.riv[res.opp] = (u.riv[res.opp] || 0) + 2;
  // voices: two or three, never the same mix
  const top = Object.entries(res.ratings || {}).sort((a, b) => b[1] - a[1]), nmOf = x => (w.players[x?.[0]] ? surname(w.players[x[0]].name) : 'someone');
  const fill = t => t.replace(/\{o\}/g, opp.short).replace(/\{s\}/g, `${my}–${th}`).replace(/\{b\}/g, nmOf(top[0])).replace(/\{w\}/g, nmOf(top.at(-1))).replace(/\{c\}/g, rc?.n || 'their coach').replace(/\{n\}/g, n);
  const V = [], fans = u.cast.fans, say = (who, sub, key, list) => V.push([who, sub, fill(pickNew(w, r, key, list))]);
  const fk = derby && won ? 'derby' : derby && lost ? 'derbyL' : n >= 3 && r.chance(0.7) ? (won ? 'streakW' : 'streakL') : m >= 20 ? 'thrash' : won ? 'win' : m <= -20 ? 'hiding' : 'loss';
  if (m !== 0) {
    say(r.pick(fans), 'Supporter', fk, FAN[fk]);
    const others = [['press', 3], ['chair', 1.3]]; if (rc) others.push(['coach', 2]);
    const k = r.weighted(others);
    if (k === 'press') say(u.cast.press.n, u.cast.press.at, 'p' + u.cast.press.k, PRESS[u.cast.press.k][won ? 'w' : 'l']);
    else if (k === 'chair') say(u.cast.chair.n, 'Your chair', 'c' + u.cast.chair.k, CHAIR[u.cast.chair.k][won ? 'w' : 'l']);
    else say(rc.n, `${opp.short} coach`, 'r' + rc.tm, COACH[rc.tm][won ? 'w' : 'l']);
  }
  u.voices = V;
  // the history book
  const F = u.firsts || (u.firsts = {}), R = u.rec || (u.rec = {});
  if (won && !F.win) { F.win = 1; UNI.note(w, 'first', `First win as ${uc.name} coach: ${my}–${th} against ${opp.name}.`); }
  if (won && m >= 20 && m > (R.big?.[0] || 0)) { if (R.big) UNI.note(w, 'record', `Biggest win of your career: ${my}–${th} over ${opp.name}.`); R.big = [m, `${my}–${th} v ${opp.short}`, w.season]; }
  if (lost && m <= -20 && -m > (R.bad?.[0] || 0)) { if (R.bad) UNI.note(w, 'record', `Your heaviest defeat: ${my}–${th} against ${opp.name}.`); R.bad = [-m, `${my}–${th} v ${opp.short}`, w.season]; }
  if (u.run > (R.run || 4)) { R.run = u.run; if (u.run % 5 === 0 || u.run === 6) UNI.note(w, 'streak', `${u.run} wins in a row, your best run yet.`); }
  if (u.run === -6) UNI.note(w, 'streak', 'Six straight defeats. The longest month of your life.');
  if (derby && won && m >= 13) UNI.note(w, 'derby', `Put ${my} on ${opp.name} in the derby.`);
  if (res.final) UNI.note(w, 'final', `${won ? 'Won' : 'Lost'} a final, ${my}–${th} against ${opp.name}.`);
  if (B && UNI.chairX(w, 'big') > 1 && m >= 20) B.conf = clamp(B.conf + 1, 0, 100);
  return news;
}

// ---------- the deal with the board ----------
// A goal over one to three seasons that you choose. test(w) is read at the end of each season: true, false or null (not yet).
export const DEALS = {
  title: { t: 'Win the premiership within three seasons', years: 3, up: 25, down: 14, test: w => won(w) || null },
  finals: { t: 'Make the finals two seasons running', years: 2, up: 14, down: 9, test(w, d) { const f = inFinals(w, w.userClub); d.n = f ? (d.n || 0) + 1 : 0; return d.n >= 2 ? true : f ? null : false; } },
  kids: { t: 'Give four players aged 21 or under eight games or more in a season', years: 2, up: 14, down: 7, test: w => kids(w) >= 4 || null, prog: w => `${kids(w)} of 4 so far this season` },
  bank: { t: null, years: 2, up: 12, down: 8, test: (w, d) => w.fin.bal >= d.bal || null, prog: (w, d) => `${money(w.fin.bal)} of ${money(d.bal)}` },
  fans: { t: 'Win the supporters over: fan mood of 75 at the end of a season', years: 2, up: 12, down: 7, test: w => (w.uni.fans >= 75) || null, prog: w => `Fan mood ${Math.round(w.uni.fans)}` },
  points: { t: 'Average 26 points a game across a season', years: 1, up: 12, down: 6, test: w => ppg(w) >= 26 || null, prog: w => (ppg(w) ? `Averaging ${ppg(w).toFixed(1)}` : '') },
  wall: { t: 'Concede fewer than 19 points a game across a season', years: 1, up: 12, down: 6, test: w => (conc(w) && conc(w) < 19) || null, prog: w => (conc(w) ? `Conceding ${conc(w).toFixed(1)}` : '') },
  climb: { t: null, years: 1, up: 13, down: 8, test: (w, d) => posIn(w, w.userClub) <= d.pos || null, prog: w => `Currently ${ord(posIn(w, w.userClub))}` },
};
const won = w => (w.honours || []).some(h => h.season === w.season && h.premiers === w.userClub);
const kids = w => squadOf(w, w.userClub).filter(p => p.age <= 21 && p.ss?.y === w.season && p.ss.g >= 8).length;
const row = w => ladderOf(w, w.userClub).find(r => r.id === w.userClub);
const ppg = w => { const r = row(w); return r?.p ? r.pf / r.p : 0; }, conc = w => { const r = row(w); return r?.p ? r.pa / r.p : 0; };
export function dealOptions(w) {
  const r = rng(`${w.seed}|deal|${w.season}|${w.userClub}`), rank = CR.squadRank(w, w.userClub), n = ladderOf(w, w.userClub).length;
  const pool = Object.keys(DEALS).filter(k => (k !== 'title' || rank <= n * 0.5) && (k !== 'climb' || rank > 3) && (k !== 'finals' || rank <= n * 0.7) && (k !== 'bank' || w.fin.bal < reserve(w) * 0.6));
  return pool.sort(() => r.next() - 0.5).slice(0, 3).map(k => {
    const d = { k, from: w.season, until: w.season + DEALS[k].years - 1 };
    if (k === 'bank') { d.bal = Math.min(reserve(w), Math.round((w.fin.bal + Math.max(200000, Math.abs(w.fin.bal) * 0.6)) / 1e5) * 1e5); d.t = `Have ${money(d.bal)} in the bank within two seasons`; }
    else if (k === 'climb') { d.pos = Math.max(1, rank - (rank > 8 ? 4 : 2)); d.t = `Finish ${ord(d.pos)} or better this season`; }
    else d.t = DEALS[k].t;
    return d;
  });
}
export const takeDeal = (w, d) => { w.uni.deal = d; UNI.note(w, 'deal', `Told the board: ${d.t[0].toLowerCase() + d.t.slice(1)}.`); };
export const dealLine = w => { const d = w.uni?.deal; if (!d) return null; const p = DEALS[d.k].prog?.(w, d); return { t: d.t, sub: [d.until === w.season ? 'Due this season' : `Due by the end of ${d.until}`, p].filter(Boolean).join(' · ') }; };
function dealReview(w, news) {
  const u = w.uni, d = u.deal; if (!d) return;
  const x = DEALS[d.k], ok = x.test(w, d), B = w.board;
  if (ok === true) { B.conf = clamp(B.conf + x.up, 0, 100); news.push(`You kept your word to the board: ${d.t[0].toLowerCase() + d.t.slice(1)}. Confidence up ${x.up}.`); UNI.note(w, 'deal', `Kept your word to the board: ${d.t[0].toLowerCase() + d.t.slice(1)}.`); u.deal = null; u.kept = (u.kept || 0) + 1; }
  else if (ok === false && d.k !== 'finals' || w.season >= d.until) { B.conf = clamp(B.conf - x.down, 0, 100); news.push(`You told the board you would ${d.t[0].toLowerCase() + d.t.slice(1)}. It did not happen. Confidence down ${x.down}.`); UNI.note(w, 'deal', 'Fell short of what you promised the board.'); u.deal = null; }
}

// ---------- the season as a chapter ----------
export function endSeason(w) {
  const u = UNI.ensureUniverse(w), news = [], pos = posIn(w, w.userClub), start = w.board?.rank || pos, uc = w.clubs[w.userClub], n = ladderOf(w, w.userClub).length;
  const h = (w.honours || []).find(x => x.season === w.season && x.comp === uc.comp), r = rng(`${w.seed}|chapter|${w.season}`), L = row(w), up = start - pos;
  const t = h?.premiers === w.userClub ? (up >= 5 ? ['The Miracle', 'Nobody Saw It Coming'] : ['Champions', 'The Summit', 'Our Year'])
    : h?.runnerUp === w.userClub ? ['Eighty Minutes Short', 'So Close'] : pos === n ? ['Rock Bottom', 'The Long Winter'] : up >= 6 ? ['The Great Leap', 'Who Are These People?'] : up >= 3 ? ['On the Rise', 'Better Than Billed']
    : up <= -6 ? ['The Collapse', 'How Did It Come to This?'] : up <= -3 ? ['The Hangover', 'Less Than the Sum'] : inFinals(w, w.userClub) ? ['In the Fight', 'A Seat at the Table'] : ['Holding Pattern', 'The Year Between', 'Nearly Men'];
  const best = squadOf(w, w.userClub).filter(p => p.ss?.y === w.season && p.ss.g >= 6).sort((a, b) => b.ss.rs / b.ss.g - a.ss.rs / a.ss.g)[0];
  const title = r.pick(t);
  UNI.note(w, 'chapter', `${title}${/[?!]$/.test(title) ? '' : '.'} Tipped to finish ${ord(start)}, you came ${ord(pos)} with ${L.w} win${L.w === 1 ? '' : 's'} and ${L.l} loss${L.l === 1 ? '' : 'es'}${h?.premiers === w.userClub ? ', and won the premiership' : h ? `. ${w.clubs[h.premiers].name} took the title` : ''}.${best ? ` ${best.name} was your player of the year.` : ''}`);
  if (h?.premiers === w.userClub) { UNI.note(w, 'title', `${w.season} premiers with ${uc.name}.`); u.fans = clamp(u.fans + 20, 0, 100); }
  dealReview(w, news);
  return news;
}

// ---------- starting out ----------
// Applies the situation you walk into and your background. Called once, when a career starts.
export function begin(w, you) {
  const u = UNI.ensureUniverse(w), uc = w.clubs[w.userClub], key = UNI.briefKey(w, uc.id), r = rng(`${w.seed}|begin|${uc.id}`), B = w.board, news = [];
  u.you = { n: you.n || 'Coach', past: UNI.PASTS[you.past] ? you.past : 'bush' }; u.brief = key;
  const sq = squadOf(w, uc.id).filter(p => p.contract.grade !== 'junior'), top = sq.slice().sort((a, b) => rating(b) - rating(a));
  const mor = (ps, d) => ps.forEach(p => { p.morale = clamp(Math.round((p.morale + d) * 10) / 10, 1, 20); });
  const kidsOf = squadOf(w, uc.id).filter(p => p.age <= 20).sort((a, b) => b.pa - a.pa);
  let star = null;
  if (key === 'split') mor(top.slice(0, 16).sort(() => r.next() - 0.5).slice(0, 7), -5);
  if (key === 'broke') { w.fin.bal = Math.round(w.fin.bal * 0.45); u.fans = 48; }
  if (key === 'rich') { w.fin.bal = Math.round(w.fin.bal * 1.8); B.conf -= 8; }
  if (key === 'golden') kidsOf.slice(0, 6).sort(() => r.next() - 0.5).slice(0, 3).forEach(p => { p.pa = Math.round(clamp(Math.max(p.pa, 13) + r.int(2, 4), 1, 19.5) * 10) / 10; });
  if (key === 'wantaway') { star = top[0]; star.morale = 4; }
  if (key === 'trial') B.conf -= 14;
  if (key === 'honeymoon') { mor(sq, 2.5); B.conf += 6; u.fans = 70; }
  if (key === 'knees') { star = top[r.int(0, 1)]; star.attr.injProne = Math.min(20, star.attr.injProne + 7); }
  if (key === 'restless') u.fans = 30;
  if (key === 'sweep') { const s = w.pl?.staff; if (s) for (const x of s.list) if (r.chance(0.6)) { x.a = Math.max(4, x.a - 3); x.wage = Math.round(x.wage * 0.7 / 1000) * 1000; } }
  if (key === 'late') top.slice(16, 30).sort(() => r.next() - 0.5).slice(0, 2).forEach(p => { UNI.shift(p, 1.4 + r.next()); p.pa = Math.max(p.pa, rating(p)); });
  if (you.past === 'legend') mor(sq, 1.2);
  if (you.past === 'teacher') mor(sq.filter(p => p.age >= 28), -1.5);
  B.conf = clamp(Math.round(B.conf), 20, 100); u.star = star?.id || null;
  UNI.note(w, 'job', `${u.you.n} takes over at ${uc.name}. ${UNI.BRIEFS[key][0]}.`);
  CR.headline(w, `${uc.short} hand the job to ${u.you.n}, a ${UNI.PASTS[u.you.past][0].toLowerCase()}`);
  UNI.sitLines(w).forEach(h => CR.headline(w, h));
  news.push(...UNI.preseasonLines(w));
  return news;
}
export const briefText = w => { const b = UNI.BRIEFS[w.uni.brief], p = w.players[w.uni.star]; return p ? b[1].replace('Your best player', p.name) : b[1]; };

// ---------- before kick-off ----------
// One or two lines for the commentary: what is riding on this game.
export function opening(w, f) {
  if (!f || !w.uni) return [];
  const opp = f.home === w.userClub ? f.away : f.home, O = w.clubs[opp], uc = w.clubs[w.userClub], u = w.uni, rc = UNI.coachOf(w, opp), L = [];
  const r = rng(`${w.seed}|open|${w.season}|${w.round}|${w.fweek || 0}`), pos = posIn(w, w.userClub), them = posIn(w, opp), pl = row(w)?.p || 0;
  if (f.final) L.push([9, f.tag === 'Grand final' ? `Grand final day. ${uc.short} and ${O.short}, eighty minutes, one trophy.` : `${f.tag}. Everything since the first day of pre-season comes down to this.`]);
  if (f.cup) L.push([9, f.k < 0 ? `${uc.short} against ${O.short}, for the right to call themselves the best club side in the world.` : f.k === 4 ? `Cup final day at Wembley. ${uc.short} and ${O.short}, and one famous old trophy.` : r.pick([`${f.tag}. No ladder tonight, no second chance.`, `${f.tag}. One of these clubs goes home with nothing.`])]);
  if (isDerby(w, w.userClub, opp)) L.push([7, r.pick([`${uc.short} against ${O.short}. Families do not sit together today.`, `Derby day. Form goes out the window, and so does common sense.`])]);
  if (rc && rc.rel <= -2) L.push([6, `${rc.n} and ${u.you?.n || 'the home coach'} did not shake hands before the game. Everyone noticed.`]);
  if (rc && rc.rel >= 3) L.push([5, `A long hug between the coaches. ${rc.n} used to sit on the ${uc.short} bench.`]);
  if (u.run >= 4) L.push([5, `${uc.short} come in on a run of ${u.run} straight wins.`]);
  if (u.run <= -4) L.push([5, `${uc.short} have lost ${-u.run} in a row. ${u.you?.n || 'The coach'} looks like someone who has not slept.`]);
  if (pl >= 6 && pos <= 4 && them <= 4) L.push([5, `${ord(Math.min(pos, them))} against ${ord(Math.max(pos, them))}. This is what you buy a ticket for.`]);
  if (u.fans < 30) L.push([4, `Banners in the ${uc.short} end tonight, and not the friendly kind.`]); else if (u.fans > 82) L.push([3, `The ${uc.short} fans have been singing since the gates opened.`]);
  const kid = dayIds(w).map(i => w.players[i]).find(p => p && p.age <= 20 && !(p.ss?.y === w.season && p.ss.g) && !p.career?.g && !p.history.length);
  if (kid && !f.final && w.season > 2027) L.push([6, `A debut for ${kid.name}, ${kid.age}.`]);
  if (w.uni.sits?.[opp] === 'crisis') L.push([3, `It has been a rotten month at ${O.short}, and the empty seats in their end say so.`]);
  return L.sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]);
}
