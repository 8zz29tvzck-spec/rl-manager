// Presentation night: the club's own awards at the end of a season. You choose them, and the room reacts. Rules only, no DOM.
// It comes while contracts are being sorted out, so a player you lift or let down tonight is easier or harder to keep.
import { rng } from './rng.js?v=20261225001303';
import { squadOf, rating } from './club.js?v=20261225001303';
import { pers, mood } from './pers.js?v=20261225001303';
import { posIn } from './season.js?v=20261225001303';
import * as LD from './leaders.js?v=20261225001303';

const nights = w => { const pl = w.pl; pl.nights = pl.nights || []; return pl.nights; };
const seen = w => squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior' && p.ss?.y === w.season && p.ss.g > 0);
const avg = p => p.ss.rs / p.ss.g, dice = (w, k) => rng(`night|${w.seed}|${w.season}|${w.userClub}|${k}`);
export const last = w => nights(w).find(n => n.y === w.season && n.c === w.userClub) || null;
export const ready = w => w.phase === 'post' && !!w.userClub && !last(w) && contenders(w).length === 3;

// The three best seasons, best first. Games count for something: a great month is not a great year.
export function contenders(w) {
  const most = Math.max(1, ...seen(w).map(p => p.ss.g)), v = p => avg(p) * (0.75 + 0.25 * p.ss.g / most);
  return seen(w).filter(p => p.ss.g >= most * 0.4).sort((a, b) => v(b) - v(a)).slice(0, 3);
}

// The coach's award: one player for each reason, never one of the three above.
const WHY = {
  tough: ['For the work nobody claps', p => p.ss.tk, p => `${p.ss.tk} tackles`, () => true],
  up: ['For getting better', p => rating(p) - (p.history?.at(-1)?.ca ?? 99), p => `Up ${(rating(p) - p.history.at(-1).ca).toFixed(1)} since last season`, (p, w) => p.history?.at(-1)?.season === w.season - 1 && rating(p) - p.history.at(-1).ca >= 0.3],
  old: ['For still being here', p => p.age * 10 + p.ss.g, p => `${p.age}, and ${p.ss.g} games this year`, p => p.age >= 30],
  kid: ['For not looking nervous', p => avg(p), p => `${p.age}, with ${p.ss.g} games`, p => p.age <= 21 && p.ss.g >= 3],
  bench: ['For never complaining', p => pers(p).pro - p.ss.g, p => `${p.ss.g} ${p.ss.g === 1 ? 'game' : 'games'}, and first to training`, p => p.ss.g <= 8 && p.age > 21],
};
export function reasons(w) {
  const out = [], used = new Set(contenders(w).map(p => p.id));
  for (const [k, [t, v, x, ok]] of Object.entries(WHY)) {
    const p = seen(w).filter(q => !used.has(q.id) && ok(q, w)).sort((a, b) => v(b) - v(a))[0]; if (!p) continue;
    used.add(p.id); out.push({ k, t, p, x: x(p) });
  }
  return out.slice(0, 4);
}

// The speech. fx: what the screen promises, read by the rules below, so the two always agree.
export const SPEECH = {
  thanks: { t: 'Thank everyone by name', x: 'It takes forty minutes. The gear steward cries.', all: 0.4 },
  bar: { t: 'Say this was not good enough', x: 'You say what next year has to look like.', pros: 0.9, rest: -0.4 },
  jokes: { t: 'Go for laughs', x: 'You have eleven jokes. Four are about people in the room.', win: 0.9, lose: -0.4, p: 0.6 },
  short: { t: 'Two minutes, then the bar', x: 'Nobody remembers a short speech badly.', trust: 3 },
};
const isPro = p => pers(p).pro >= 12;
const WINS = ['forgets to thank the club, then thanks the club for eleven minutes.', 'thanks a parent, a partner, a barber and nobody who plays football.', 'keeps the speech to nine words, and one of them is a swear word.', 'drops the trophy. It bounces.', 'has clearly written nothing down, and says so.'];
const PASSED = ['claps four times and checks the time.', 'smiles in the photo with everything except the eyes.', 'leaves before dessert.'];
const FINE = ['is first on their feet.', 'yells something kind and unprintable.', 'lifts the winner off the ground, against medical advice.'];
const COACHS = { tough: 'looks like somebody who has never been read out before.', up: 'says the extra sessions were not that bad. They were that bad.', old: 'says there is another year in it. The physio looks at the ceiling.', kid: 'has to be told which way the stage is.', bench: 'gets the loudest cheer of the night.' };
const ODD = ['The raffle is won by the person selling the tickets.', 'The slideshow includes eleven photos of the assistant coach eating.', 'A sponsor asks for a selfie and films four minutes of video.', 'The microphone works for everybody except the chair.', 'The bus is booked for eleven. It leaves at two.', 'Somebody has put a traffic cone on the club statue.', 'The dance floor opens at nine. It should not have.', 'The chicken runs out. The props are asked some questions.'];

// Decide the night. auto: your staff ran it, so the best season wins and nobody's mood moves.
export function hold(w, { poy, coa, speech }, auto) {
  const T = contenders(w), R = reasons(w), a = T.find(p => p.id === poy) || T[0], c = R.find(x => x.k === coa) || R[0], sq = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior'); if (!a) return null;
  const n = { y: w.season, c: w.userClub, poy: [a.id, a.name], coa: c ? [c.p.id, c.p.name, c.t] : null, pos: posIn(w, w.userClub) }, L = [];
  nights(w).unshift(n); nights(w).splice(20); if (auto) return n;
  const r = dice(w, 'room'), top = T[0], say = (p, t) => L.push([p.id, `${p.name} ${t}`]);
  mood(w, a, 1.6, 'Named player of the year'); say(a, r.pick(WINS));
  if (a !== top) { if (sulks(top)) { mood(w, top, -1.2, 'Passed over for player of the year'); say(top, r.pick(PASSED)); } else say(top, r.pick(FINE)); }
  if (c) { mood(w, c.p, 2, 'Won the coach\'s award'); say(c.p, COACHS[c.k]); }
  const s = SPEECH[speech] || SPEECH.thanks; let t = '';
  if (s.all) { sq.forEach(p => mood(w, p, s.all, 'Your speech')); t = 'You thank every single person. By the end they are thanking you.'; }
  else if (s.pros) { sq.forEach(p => mood(w, p, isPro(p) ? s.pros : s.rest, 'Your speech')); t = 'The room goes quiet. Half of them are nodding. The other half are looking at the bar.'; }
  else if (s.p) { const ok = r.chance(s.p); sq.forEach(p => mood(w, p, ok ? s.win : s.lose, 'Your speech')); t = ok ? 'All eleven land. The chair has to sit down.' : 'The first one is about the chair\'s car. You do not get to the second.'; }
  else { LD.trust(w, s.trust); t = 'You sit down before the soup is cold. The leaders buy you a drink.'; }
  n.say = [...L.map(x => x[1]), t, r.pick(ODD)]; return n;
}
const sulks = p => pers(p).amb >= 11 || pers(p).tmp <= 7;
// What a choice does, for the buttons: [words, sign].
export const effects = (w, k, v) => {
  if (k === 'poy') { const T = contenders(w); return [['Happier', 1], ...(v !== T[0].id && sulks(T[0]) ? [[`${T[0].name.split(' ').at(-1)} will not like it`, -1]] : [])]; }
  if (k === 'coa') return [['Much happier', 1]];
  const s = SPEECH[v], N = seen(w), n = N.filter(isPro).length;
  return s.all ? [['Everyone a little happier', 1]] : s.pros ? [[`${n} of ${N.length} fired up`, 1], ['The rest less happy', -1]] : s.p ? [[`${Math.round(s.p * 100)}% it works`, 0], ['Everyone happier', 1], ['Or a long night', -1]] : [['Leaders trust you more', 1]];
};
// Before the season is put away: if nobody held a night, the awards are still written down.
export function close(w) { if (ready(w)) hold(w, {}, true); }
// Awards a player has won at your clubs, newest first.
export const won = (w, id) => (w.pl?.nights || []).flatMap(n => [n.poy[0] === id && [n.y, n.c, 'Player of the year'], n.coa?.[0] === id && [n.y, n.c, 'Coach\'s award']].filter(Boolean));
