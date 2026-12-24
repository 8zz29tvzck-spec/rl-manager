// Jerseys: how each club's looks, and designing your own once a year before the season. Rules and drawing, no DOM.
// A kit is { body, trim, ink, pat }. club.kit = { p, a, b, y } is one you ordered (style, main colour, second colour, season); it is saved with the club.
import { rng } from './rng.js?v=20261224234028';
import { budget, income } from './career.js?v=20261224234028';

// key: [name, number the 3D shirt knows it by (looks() in body3d.js), drawing on a 200 by 200 shirt]
const row = (y, h) => `<rect y="${y}" width="200" height="${h}"/>`, col = (x, h) => `<rect x="${x}" width="${h}" height="200"/>`;
export const STYLES = {
  band: ['Chest band', 0, row(74, 24)],
  hoops: ['Hoops', 1, [20, 60, 100, 140, 180].map(y => row(y, 20)).join('')],
  thin: ['Thin hoops', 8, [30, 60, 90, 120, 150].map(y => row(y, 7)).join('')],
  vee: ['Big V', 2, '<path d="M30 30L100 118 170 30V62L100 150 30 62Z"/>'],
  sash: ['Sash', 3, '<path d="M150 10H190L50 190H14Z"/>'],
  stripes: ['Stripes', 4, [36, 72, 108, 144].map(x => col(x, 18)).join('')],
  halves: ['Halves', 5, col(100, 100)],
  yoke: ['Shoulders', 7, row(0, 58)],
  plain: ['Plain', 6, ''],
};
// Clubs known for a style. A women's side wears the men's. inv: the second colour is the main one.
const KNOWN = { SOU: 'hoops', STI: 'vee', CBY: 'vee', SYD: 'vee', WST: 'vee', CRO: 'vee', WIG: 'hoops', STH: 'vee', HUD: 'thin', HAL: 'hoops', OLD: 'hoops', HFC: 'hoops', CAT: 'vee', BRA: 'vee' }, WHITE = ['STI', 'STH'];
const men = id => (id.length === 4 && id.endsWith('W') ? id.slice(0, 3) : id);
const light = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255; };
export const make = (a, b, p = 'band') => ({ body: a, trim: b, ink: light(a) > 0.55 ? '#111111' : '#ffffff', pat: STYLES[p][1] });
export function usual(c) { // [style, main, second]
  const id = men(c.id || ''), [a, b] = c.colours, white = WHITE.includes(id); return [KNOWN[id] || 'band', white ? '#ffffff' : a, white ? (light(a) > 0.8 ? b : a) : b];
}
export const now = c => (c.kit ? [c.kit.p, c.kit.a, c.kit.b] : usual(c));
export const of = c => { const [p, a, b] = now(c); return make(a, b, p); };

export const draw = (p, a, b, cls = 'kitpic') => `<svg class="${cls}" viewBox="0 0 200 200" aria-hidden="true"><defs><clipPath id="kt"><path d="M66 14Q100 34 134 14L190 46 172 88 150 76V188H50V76L28 88 10 46Z"/></clipPath></defs><g clip-path="url(#kt)"><rect width="200" height="200" fill="${a}"/><g fill="${b}">${STYLES[p][2]}</g><path d="M66 14Q100 34 134 14" fill="none" stroke="${b}" stroke-width="12"/></g><path d="M66 14Q100 34 134 14L190 46 172 88 150 76V188H50V76L28 88 10 46Z" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="3"/></svg>`;

const EXTRA = [['#ffffff', 'White'], ['#111111', 'Black'], ['#0b1f4b', 'Navy'], ['#7cc4ea', 'Sky blue'], ['#5b1a2e', 'Maroon'], ['#c8102e', 'Red'], ['#f2b21c', 'Gold'], ['#0f5132', 'Bottle green'], ['#f3ead2', 'Cream'], ['#ff6fb0', 'Pink']];
export const colours = c => [[c.colours[0], 'Club colour'], [c.colours[1], 'Second club colour'], ...EXTRA.filter(([h]) => !c.colours.includes(h))];
export const open = w => w.phase === 'pre' && w.clubs[w.userClub]?.kit?.y !== w.season;
// How far a design is from what the supporters know, 0 to 3.
export function change(c, [p, a, b]) { const u = usual(c), own = [...c.colours, u[1], u[2]]; return (p !== u[0] ? 1 : 0) + (own.includes(a) ? 0 : 1.5) + (own.includes(b) ? 0 : 0.5); }
export const guess = n => (n === 0 ? 'The shop expects steady sales. Nobody ever wrote an angry letter about this one.' : n <= 1 ? 'The shop thinks this could go either way. Your oldest supporters will have a view.' : 'The shop manager has gone quiet, and is holding a calculator. This will be loved or it will be hated.');
export function order(w, [p, a, b]) {
  const c = w.clubs[w.userClub]; if (!open(w) || a === b) return null;
  const n = change(c, [p, a, b]), r = rng(`${w.seed}|kit|${w.season}|${c.id}|${p}|${a}|${b}`), like = r.next(); // 0 hated, 1 loved
  const sales = n ? (like - 0.42) * (0.25 + n * 0.12) : 0.04 + like * 0.06, fans = n ? Math.round((like - 0.45) * (6 + n * 3)) : 1, cash = Math.round(budget(w, c.id).merch * sales / 1000) * 1000;
  c.kit = { p, a, b, y: w.season }; if (w.uni) w.uni.fans = Math.max(0, Math.min(100, (w.uni.fans ?? 55) + fans)); income(w, cash);
  const say = !n ? 'It looks like it always has, and that is the point.' : like > 0.8 ? 'It sells out in a morning. Somebody has it as a wedding suit.' : like > 0.55 ? 'People like it. The queue goes past the ticket window.' : like > 0.35 ? 'Some like it. Some have written to you, in capitals.' : 'A supporter returns one, on fire. The shop would like you to stay away for a while.';
  return { say, fans, cash };
}
