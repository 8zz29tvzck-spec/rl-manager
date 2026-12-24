// The last day: a coach retires. How the career is remembered, the best side they had, what people say and what happens next. Rules only, no DOM.
// State: w.uni.xiii = { pos: [[name, rating, season, club]] }, the best players you coached; w.uni.done = { s: season } once you have gone.
import { CONFIG } from './config.js?v=20261224182656';
import { rng } from './rng.js?v=20261224182656';
import { squadOf, rating } from './club.js?v=20261224182656';
import * as UNI from './universe.js?v=20261224182656';

const SPOTS = { FB: 1, WG: 2, CE: 2, FE: 1, HB: 1, PR: 2, HK: 1, SR: 2, LK: 1 }; // a side of thirteen
export const isOver = w => !!w?.uni?.done;
// Every off-season the best of your squad are written down, because retired players are forgotten by the world after a while.
export function note(w) {
  if (!w.userClub || !w.uni) return; const X = (w.uni.xiii ||= {});
  for (const p of squadOf(w, w.userClub)) {
    const pos = p.pos[0], v = rating(p); if (!SPOTS[pos] || p.contract.grade === 'junior') continue; const L = (X[pos] ||= []), old = L.find(x => x[0] === p.name);
    if (old) { if (v > old[1]) old.splice(1, 3, v, w.season, w.userClub); } else L.push([p.name, v, w.season, w.userClub]);
    L.sort((a, b) => b[1] - a[1]); L.length = Math.min(L.length, SPOTS[pos] + 1);
  }
}
export function side(w) { note(w); return Object.entries(SPOTS).flatMap(([pos, n]) => (w.uni.xiii[pos] || []).slice(0, n).map(([name, v, s, c]) => ({ pos: CONFIG.positions[pos], name, v, s, club: w.clubs[c]?.short || '' }))); }

// ---------- the record ----------
export function record(w) {
  const J = w.pl?.jobs?.hist || [], T = w.uni.tot || { g: 0, w: 0 }, H = w.honours || [], mine = (k, h) => J.some(x => x.s === h.season && x.c === h[k]);
  const flags = H.filter(h => mine('premiers', h)), minor = H.filter(h => mine('minor', h)), cups = (w.cup?.hist || []).filter(h => J.some(x => x.s === h.y && x.c === h.w));
  const by = {}; for (const s of new Set(J.map(x => x.s))) { const c = J.find(x => x.s === s).c; by[c] = (by[c] || 0) + 1; }
  const clubs = Object.keys(by).filter(id => w.clubs[id]).sort((a, b) => by[b] - by[a]), home = w.clubs[clubs[0]] || w.clubs[w.userClub];
  return { seasons: Math.max(1, new Set(J.map(x => x.s)).size), g: T.g, w: T.w, pct: T.g ? T.w / T.g : 0, flags, minor, cups, clubs, home, at: by[home.id] || 1 };
}
// Premierships count most, then how long you lasted and how often you won.
const TIERS = [
  [60, 'One of the greatest there has been', ['The {stand} at {ground} is named after you. You are asked to sit in it. The view is terrible.', 'There is a statue of you outside {ground}. It looks like somebody else, and everybody is too polite to say so.']],
  [32, 'A great coach', ['The gates at {ground} have your name on them. They stick a little in the winter.', '{club} name their best and fairest medal after you. You hand it out every year, and get the name wrong once.']],
  [14, 'A coach they will talk about', ['{club} give you a life membership and a very large framed photo of yourself.', 'There is a bar named after you at the leagues club. It does not serve your drink.']],
  [5, 'A proper coach', ['Your photo goes up in the corridor at {club}, between the first-aid box and the fire exit.', 'The parking spot nearest the door at {ground} keeps your name on it for years. Nobody will paint over it.']],
  [0, 'A short stay', ['{club} give you a clock. It runs a few minutes slow.', 'Somebody at {club} still has your mug, and will not give it back.']],
];
export function standing(w) {
  const R = record(w), score = R.flags.length * 12 + R.cups.length * 5 + R.minor.length * 4 + Math.min(20, R.seasons) + Math.max(0, R.pct - 0.45) * Math.min(1, R.g / 150) * 60, r = rng(`${w.seed}|last|${w.uni.done?.s || w.season}`);
  const i = TIERS.findIndex(t => score >= t[0]), [, title, gifts] = TIERS[i], ground = R.home.ground || 'the ground';
  return { tier: i, title, gift: r.pick(gifts).replaceAll('{club}', R.home.name).replaceAll('{ground}', ground).replaceAll('{stand}', r.pick(['eastern stand', 'northern stand', 'old stand'])) };
}

// ---------- what they say ----------
export function voices(w) {
  const u = w.uni, R = record(w), r = rng(`${w.seed}|said|${u.done?.s || w.season}`), out = [], sq = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior'), S = standing(w).tier, best = [...sq].sort((a, b) => rating(b) - rating(a))[0];
  if (best) out.push([best.name, CONFIG.positions[best.pos[0]].toLowerCase(), r.pick(best.morale >= 12 ? ['I would have run through a wall. Some weeks I was asked to.', 'I got told the truth every Monday. I hated it, and I needed it.', 'I have still got the note from before my first game. It says "relax". It did not work.'] : ['We did not always agree. We did not always talk. We won a few, though.', 'I will say this: training was never late to finish. It was always late to finish. You know what I mean.'])]);
  const kid = sq.filter(p => p.age <= 22 && p !== best).sort((a, b) => rating(b) - rating(a))[0]; if (kid) out.push([kid.name, `${kid.age} years old`, r.pick(['I had this speech ready about how you gave me a go. Then I just cried on your jacket.', 'You told me I was ready when I was not. Then I was.', 'Who do I ring now?'])]);
  const rv = Object.values(u.coaches || {}).filter(c => c && c.w + c.l >= 3).sort((a, b) => Math.abs(b.rel || 0) + (b.w + b.l) * 0.2 - Math.abs(a.rel || 0) - (a.w + a.l) * 0.2)[0];
  if (rv) out.push([rv.n, `rival coach: you won ${rv.l} and lost ${rv.w}`, (rv.rel || 0) <= -2 ? r.pick(['I will miss beating you. I will not miss the handshake.', 'Good. Finally. Send me your playbook.']) : r.pick(['I looked up at your box every time we scored. You never looked back. It drove me mad.', 'Dinner is on me. You still owe me for the last one.'])]);
  const pr = u.cast?.press; if (pr) out.push([pr.n, pr.at, (pr.rel || 0) <= -2 ? 'For years I got one word at a time. I have added them all up, and it comes to a short article.' : r.pick(['Always rang back. Sometimes at five in the morning, on purpose.', 'Never once gave me the team early. I respected that, and I hated it.'])]);
  if (u.cast?.fans?.length) out.push([u.cast.fans[0], 'supporter', S <= 1 ? 'My dog is named after you. So is my son. In that order.' : S <= 3 ? 'I called for you to be sacked eleven times, and I would like to take back nine of them.' : 'I had only just learned the song about you.']);
  return out;
}
// ---------- what happened next ----------
export function later(w) {
  const r = rng(`${w.seed}|later|${w.uni.done?.s || w.season}`), y = w.uni.done?.s || w.season, R = record(w), sq = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior'), out = [], S = standing(w).tier;
  const kid = sq.filter(p => p.age <= 23).sort((a, b) => b.pa - a.pa)[0], old = sq.filter(p => p.age >= 28).sort((a, b) => b.attr.lead + b.attr.vis - a.attr.lead - a.attr.vis)[0];
  out.push([y + 1, r.pick(['You last eleven weeks before you draw a set play on a restaurant tablecloth.', 'You take up golf. You coach the other three.', 'You go to a game as a spectator. By half-time six people are taking notes.'])]);
  if (kid) out.push([y + r.int(3, 5), kid.pa >= 15 ? `${kid.name} captains a premiership side, and thanks you from the stage. You are at home, pretending to have dust in your eye.` : `${kid.name} plays a hundredth game, and sends you the jersey.`]);
  if (old) out.push([y + r.int(6, 8), `${old.name} becomes a head coach, and uses your warm-up, your sayings and your exact tone of voice.`]);
  out.push([y + r.int(9, 11), S <= 2 ? 'They ask you to come back. You say no. You already have a team list in your pocket.' : r.pick(['Someone recognises you at the airport, and gets your name nearly right.', 'You coach the under-9s. It is the hardest job you have ever had, and you lose the first four.'])]);
  if (R.flags.length) { const f = R.flags[0]; out.push([y + r.int(18, 22), `The ${f.season} premiers have a reunion. Everybody is slower and louder. The try gets a little longer every time it is told.`]); }
  return out.sort((a, b) => a[0] - b[0]);
}
export function finish(w) { note(w); w.uni.done = { s: w.season }; UNI.note(w, 'job', `Retired from coaching after ${record(w).g} games.`); }
export function comeBack(w) { delete w.uni.done; UNI.note(w, 'job', 'Came out of retirement. It lasted about as long as anyone expected.'); }
