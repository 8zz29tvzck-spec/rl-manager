// The back page after your match: a headline, the score, who scored, and some news that nobody asked for. Drawn by card.js. No DOM here.
import { rng } from './rng.js?v=20261225001303';
import { NAMES, HEADS, FILLERS } from './data/papers.js?v=20261225001303';

const sur = p => p.name.slice(p.name.indexOf(' ') + 1), fit = (t, v) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');
const list = L => (L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L.at(-1)}`);
// What kind of day it was, the most unusual thing first.
function kind(m, T, F, three, r) {
  const d = T.score - F.score, gaps = m.log.map(l => l.sc[T.i] - l.sc[F.i]), low = Math.min(0, ...gaps), high = Math.max(0, ...gaps);
  if (!d) return 'draw'; if (d > 0 && m.trophy) return 'final'; if (m.gp) return d > 0 ? 'golden' : 'goldenL'; if (three) return d > 0 ? 'threeWin' : 'threeLoss';
  if (d > 0 && low <= -12) return 'back'; if (d < 0 && high >= 12) return 'threw'; if (d >= 28) return 'thrash'; if (d <= -28) return 'thrashed'; if (d > 0 && !F.score) return 'nil';
  if (Math.abs(d) <= 4) return d > 0 ? 'close' : 'closeL'; const sky = m.wet ? 'wet' : m.sky?.k === 'heat' ? 'hot' : ''; return sky && r.chance(0.5) ? sky + (d > 0 ? 'Win' : 'Loss') : d > 0 ? 'win' : 'loss';
}
export const title = f => !!f && ((f.final && f.wk === 4) || (!!f.cup && (f.k === 4 || f.k < 0))); // is this game for a trophy
// side: 0 or 1, yours. label: "Round 4". trophy: this win is a title. Returns what card.js draws.
export function page(w, m, side, label, trophy) {
  const T = m.t[side], F = m.t[1 - side], c = w.clubs[T.clubId], o = w.clubs[F.clubId], r = rng(m.seed + '|paper'), d = T.score - F.score;
  const ours = Object.entries(m.ps).filter(([, x]) => x.side === side && x.rating != null).sort((a, b) => b[1].rating - a[1].rating), three = ours.find(([, x]) => x.tries >= 3), star = three || ours.slice(0, 4).find(([id]) => id === 'pro') || ours[0]; // you, if you are a player and had a good day
  const k = kind({ ...m, trophy }, T, F, three, r), s = star ? sur(m.P[star[0]]) : c.short, v = { us: c.short, them: o.short, n: T.score, s };
  const by = i => Object.entries(m.ps).filter(([, x]) => x.side === i && x.tries).sort((a, b) => b[1].tries - a[1].tries).map(([id, x]) => `${sur(m.P[id])}${x.tries > 1 ? ` ${x.tries}` : ''}`);
  const x = star?.[1], n = (v, one, many) => (v === 1 ? one : `${v} ${many}`), did = x ? [x.tries && `scored ${n(x.tries, 'a try', 'tries')}`, x.ta && `set up ${n(x.ta, 'a try', 'tries')}`, x.metres >= 90 && `ran ${Math.round(x.metres)} metres`, x.tk >= 20 && `made ${x.tk} tackles`].filter(Boolean).slice(0, 3) : [];
  const best = x ? `${m.P[star[0]].name} ${did.length ? list(did) : 'was the best of them'}.` : '';
  const L = FILLERS.slice(), small = [0, 1].map(() => L.splice(Math.floor(r.next() * L.length), 1)[0]);
  return {
    id: 'back-page', page: 1, colours: c.colours, title: fit(r.pick(HEADS[k]), v), over: NAMES[c.region] || NAMES.NSW, line: `${c.name} ${d > 0 ? 'beat' : d < 0 ? 'lost to' : 'drew with'} ${o.name}, ${T.score}–${F.score}.${best ? ' ' + best : ''}`,
    when: `${w.season}. ${label}`, sides: [T, F].map((t, i) => ({ name: t.name, score: t.score, colours: (i ? o : c).colours, tries: list(by(t.i)) || 'No tries' })), small, foot: '', facts: [],
  };
}
