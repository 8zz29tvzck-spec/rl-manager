// Plays you draw yourself. Pure rules, no DOM: where everyone starts, where the ball goes, and what the drawing is worth.
// A design is { id, n, path, run }. path = the players who get the ball after dummy-half, in order. run = where each player
// involved finishes. Anyone in run but not in path is a decoy. compile() turns it into the same shape as a play in playbook.js,
// so the engine, training, scouting tags and reviews treat it like any other.
// Spots are [metres out from the ruck, metres past it], drawn for the right side. On the left the matching players swap in.
export const MAX = 6, LINE = 9; // designs you can keep, and how far off the defence stands
export const START = { 8: [0, -1.5], 9: [5, -5], 12: [-4.5, -6], 7: [-9, -4.5], 4: [-10.5, -10.5], 6: [9.5, -7.5], 0: [8.5, -13.5], 5: [15, -10.5], 11: [17, -5.5], 2: [23.5, -9], 1: [29.5, -11.5] };
export const WALL = [-9.5, -4, 1.5, 6.5, 11.5, 16.5, 22, 28];
export const BOX = { x0: -14, x1: 33, y0: -17, y1: 13 };
const FLIP = { 1: 4, 4: 1, 2: 3, 3: 2, 5: 6, 6: 5, 7: 9, 9: 7, 10: 11, 11: 10 };
export const flip = s => FLIP[s] ?? s;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
export const LINES = { straight: 'Straight', in: 'Cut in', out: 'Swing wide' };
export const lineTo = (slot, how) => spot([START[slot][0] + ({ in: -7, out: 8 }[how] || 0), 7]);
export const spot = ([x, y]) => [Math.round(clamp(x, -13, 31.5) * 10) / 10, Math.round(clamp(y, 2, 11.5) * 10) / 10];
export const lineOf = d => slot => { const e = d.run[slot]; return Object.keys(LINES).find(h => dist(lineTo(slot, h), e) < 0.2) || ''; };
export const decoys = d => Object.keys(d.run).map(Number).filter(s => !d.path.includes(s));

// ---------- drawing ----------
export const blank = () => ({ id: '', n: '', path: [], run: {} });
export const copy = d => ({ ...d, path: d.path.slice(), run: Object.fromEntries(Object.entries(d.run).map(([k, v]) => [k, v.slice()])) });
export function addBall(d, slot) {
  if (slot === 8 || d.path.includes(slot) || d.path.length >= 4) return false;
  if (!d.run[slot]) { // a full-back coming from behind swings around the last man; everyone else runs straight until told otherwise
    const last = d.path.at(-1); d.run[slot] = slot === 0 && last != null ? spot([Math.max(START[last][0] + 8, 22), 7]) : lineTo(slot, 'straight');
  }
  d.path.push(slot); return true;
}
export function setRun(d, slot, to) { if (slot === 8) return false; d.run[slot] = spot(to); return true; }
export function setDecoy(d, slot) { d.path = d.path.filter(s => s !== slot); d.run[slot] = d.run[slot] || lineTo(slot, 'straight'); }
export function drop(d, slot) { d.path = d.path.filter(s => s !== slot); delete d.run[slot]; }
export function valid(d) {
  return !!d && Array.isArray(d.path) && d.path.length >= 1 && d.path.length <= 4 && new Set(d.path).size === d.path.length && !!d.run
    && d.path.every(s => START[s] && s !== 8 && d.run[s]) && Object.entries(d.run).every(([s, e]) => START[s] && +s !== 8 && Array.isArray(e) && e.length === 2 && e.every(Number.isFinite));
}

// Where each man takes the ball and lets it go. Every pass goes backwards, whatever was drawn.
export function legs(d) {
  let from = START[8]; const out = [];
  d.path.forEach((s, i) => {
    const a = START[s], b = d.run[s], along = y => mix(a, b, clamp((y - a[1]) / Math.max(0.1, b[1] - a[1]), 0, 0.85));
    const get = along(Math.min(from[1] - 0.8, i ? 9 : -3.2)), nx = d.path[i + 1];
    const give = nx == null ? null : along(clamp(Math.max(get[1] + 2.5, START[nx][1] + 1.6), get[1], b[1]));
    out.push({ s, from, get, give, end: b }); if (give) from = give;
  });
  return out;
}

// ---------- what it is worth ----------
// Three kinds of play. beats and fails match the rules for the five standard plays; lb, err, near and m were set by simulation
// so that a good drawing for the right men is worth about as much as a standard play, and a poor one costs you.
const KIND = {
  wide: { t: 'Wide ball', beats: ['defence', 'rush'], fails: ['defence', 'drift'], use: ['pace', 'hand'], own: { pace: 0.35, run: 0.2, hand: 0.25, agi: 0.2 }, lb: 1.22, err: 1.2, near: 0.95, m: 0.2 },
  inside: { t: 'Inside ball', beats: ['defence', 'drift'], fails: ['defence', 'rush'], use: ['agi', 'acc'], own: { agi: 0.35, acc: 0.3, dec: 0.15, hand: 0.2 }, lb: 1.5, err: 1, near: 1.1, m: 0.5 },
  close: { t: 'Power play', beats: ['ruck', 'clean'], fails: ['ruck', 'wrestle'], use: ['run', 'str'], own: { run: 0.4, str: 0.35, acc: 0.25 }, lb: 1.2, err: 0.9, near: 1.5, m: 0.6 },
};
// How closely defences watch each jersey. Everyone looks for the full-back and the halves; nobody expects a prop out there.
const WATCH = { 0: 0.46, 5: 0.65, 6: 0.65, 7: 1.4, 9: 1.4, 12: 1.4, 10: 1.15, 11: 1.15 };
export function kindOf(d) {
  const L = legs(d), z = L.at(-1), cut = z.end[0] - START[z.s][0], back = L.length > 1 && z.get[0] < z.from[0] - 1;
  return back || cut <= -4 ? 'inside' : z.end[0] <= 19 ? 'close' : 'wide';
}
// How well the drawing hangs together, about -0.35 to 0.22, and the one thing most worth fixing.
export function shape(d) {
  const L = legs(d), z = L.at(-1), kind = kindOf(d), n = d.path.length, D = decoys(d); let q = 0, tip = '';
  const fix = (v, t) => { q -= v; tip = tip || t; };
  const ends = [z.end, ...D.map(s => d.run[s])], clash = ends.some((a, i) => ends.some((b, j) => j > i && dist(a, b) < 2.6));
  if (clash) fix(0.2, 'Two runners finish in the same spot. Drag one of them away.');
  const hold = D.filter(s => Math.abs(d.run[s][0] - z.end[0]) >= 2.4 && Math.abs(d.run[s][0] - z.end[0]) <= 11 && d.run[s][1] >= 4).length;
  if (kind === 'close' && n > 2) fix(0.08 * (n - 2), 'A power play works best with one or two passes.');
  if (kind !== 'close' && n === 1) fix(0.14, 'One long pass is easy to read. Put another player in between.');
  if (n > 3) fix(0.1, 'Four passes give the defence time to slide across.');
  if (dist(z.get, z.end) < 5) fix(0.1, 'Your runner gets the ball too late. Drag their run further forward.');
  if (!hold) tip = tip || (D.length ? 'Your decoy is too far from the runner to fool anyone. Drag their run closer.' : 'Add a decoy: drag a player who isn\'t getting the ball.');
  if (D.length > 2) tip = tip || 'Three decoys is a crowd. More bodies in the way means more mistakes.';
  q += hold ? 0.14 + (hold > 1 ? 0.08 : 0) : 0;
  return { q: clamp(q, -0.35, 0.22), tip, hold, clash };
}
const no = s => s + 1, list = a => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
export function compile(d) {
  const k = kindOf(d), K = KIND[k], n = d.path.length, D = decoys(d), z = d.path.at(-1), w = WATCH[z] || 1, x = d.run[z][0];
  const zone = x < 6 ? 7 : x < 13 ? 12 : x < 19 ? 10 : x < 26 ? 3 : 4; // the defender they run at, on the right
  return {
    n: d.n || K.t, kind: k, d: `${K.t}: ${[9, ...d.path.map(no)].join(' to ')}${D.length ? `, with ${list(D.map(no))} as ${D.length > 1 ? 'decoys' : 'a decoy'}` : ''}.`,
    mine: true, path: d.path.slice(), run: d.run, slots: { left: [flip(z)], right: [z] }, spot: { left: flip(zone), right: zone },
    use: K.use, own: K.own, feed: 'pass', beats: K.beats, fails: K.fails, near: K.near * Math.sqrt(w), m: K.m, q: shape(d).q,
    lb: K.lb * w * (zone === 4 ? 0.82 : 1) * [0.94, 1, 1, 1][n - 1], err: K.err * [0.92, 1, 1.12, 1.26][n - 1] + D.length * 0.04,
  };
}
export const compileAll = L => Object.fromEntries((L || []).filter(valid).map(d => [d.id, compile(d)]));
// Has this become a different play? If so the squad has some relearning to do, and the tape on it is out of date.
export const sameCall = (a, b) => a.path.join() === b.path.join() && decoys(a).sort().join() === decoys(b).sort().join() && kindOf(a) === kindOf(b);

// ---------- a starting point ----------
const IDEAS = [
  { path: [6, 0], run: { 6: [11, 5], 0: [23, 7], 11: [17, 7] } },
  { path: [6, 5, 2], run: { 6: [11, 5], 5: [17, 5], 2: [27, 7], 11: [18.5, 8] } },
  { path: [6, 5, 0], run: { 6: [11, 5], 5: [17, 5], 0: [27, 7], 11: [18, 8], 2: [22, 7] } },
  { path: [6, 5, 2], run: { 6: [11, 5], 5: [18, 5], 2: [16.5, 8], 1: [25, 7] } },
  { path: [6, 0], run: { 6: [13, 5], 0: [4, 7], 11: [13, 7] } },
  { path: [6, 12], run: { 6: [10, 5], 12: [-1, 7], 9: [6, 7] } },
  { path: [6, 11], run: { 6: [9, 5], 11: [16, 8], 5: [22, 6] } },
  { path: [9], run: { 9: [5, 8], 6: [12, 6] } },
  { path: [7], run: { 7: [-9, 8], 12: [-3, 7] } },
  { path: [12, 9], run: { 12: [1, 4], 9: [7, 8], 6: [13, 6] } },
];
export const ideas = () => IDEAS.map(x => copy({ id: '', n: '', ...x }));
const CALLS = ['Magpie', 'Ironbark', 'Red eye', 'Sidewinder', 'Lamington', 'Bluebottle', 'Night train', 'Postcode', 'Kelpie', 'Brickworks', 'Southerly', 'Pickpocket', 'Roundabout', 'Dropbear', 'Early mark', 'Jacaranda'];
export const freshName = L => CALLS.find(c => !L.some(d => d.n === c)) || `Play ${L.length + 1}`;
export const cleanName = s => String(s || '').replace(/[<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24);

// ---------- watching it ----------
// The whole play as a function of time, so the picture can be drawn at any moment.
export function film(d) {
  const L = legs(d), RUN = 7, tracks = {}, ball = []; let t = 0.9, by = 8;
  const key = (s, at, p) => { (tracks[s] = tracks[s] || [[0, START[s]]]).push([at, p]); };
  for (const g of L) {
    const f = clamp(dist(g.from, g.get) / 16, 0.18, 0.8), got = t + f, need = dist(START[g.s], g.get) / (RUN + 1);
    if (got - need > 0.05) key(g.s, got - need, START[g.s]);
    key(g.s, got, g.get); ball.push([t, got, by, g.s]); by = g.s;
    if (g.give) { t = got + Math.max(0.18, dist(g.get, g.give) / RUN); key(g.s, t, g.give); key(g.s, t + dist(g.give, g.end) / RUN, g.end); }
    else { t = got + dist(g.get, g.end) / RUN; key(g.s, t, g.end); }
  }
  const z = L.at(-1), v = dist(z.get, z.end) || 1, on = [clamp(z.end[0] + (z.end[0] - z.get[0]) / v * 4, -13, 32), Math.min(12.4, z.end[1] + 4)], dur = t + 0.6; key(z.s, dur, on);
  for (const s of decoys(d)) { key(s, 0.45, START[s]); key(s, 0.45 + dist(START[s], d.run[s]) / RUN, d.run[s]); }
  const at = (s, x) => { const K = tracks[s]; if (!K) return START[s]; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= x) i++; const a = K[i], b = K[i + 1]; return b ? mix(a[1], b[1], clamp((x - a[0]) / Math.max(0.01, b[0] - a[0]), 0, 1)) : a[1]; };
  const ballAt = x => { let who = 8; for (const [a, b, p, q] of ball) { if (x < a) break; if (x < b) return [mix(at(p, a), at(q, b), (x - a) / (b - a)), null]; who = q; } return [at(who, x), who]; };
  const D = decoys(d), bite = WALL.map(w => D.find(s => Math.abs(d.run[s][0] - w) < 3));
  // the line comes up and slides with the ball, except the men a decoy has fooled
  const wall = x => WALL.map((w, i) => { const u = clamp((x - 0.7) / (dur - 0.7), 0, 1), b = ballAt(x)[0][0]; return bite[i] != null ? mix([w, LINE], [d.run[bite[i]][0], Math.max(d.run[bite[i]][1] + 1.2, 6)], u) : [w + clamp(b - w, -7, 7) * 0.4 * u, LINE - 2.6 * u]; });
  return { dur, at, ballAt, wall };
}
