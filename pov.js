// Be a pro: a match decision seen from the field. This file puts the players in place for a moment, says where each choice
// sits on the field, and moves everyone when the choice is made. No DOM here, and nothing here can change a result:
// pro.js decides what happened, this file only shows it. pitch3d.js draws it, povui.js runs the screen.
// Metres, as in highlights.js: x runs 0 to 100 from your own try line, y runs 0 to 68 from your left touchline.
import { MEN, REF, F, ST, WIDE } from './highlights.js?v=20261224041915';
import { rng } from './rng.js?v=20261224041915';

const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot, ease = u => u * u * (3 - 2 * u), sat = v => clamp(v, 0, 1);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// Which scene a moment plays in. Anything not listed falls back on who has the ball (see sceneOf).
const SCENE = {
  oneonone: 'clear', fbline: 'clear', footrace: 'clear', centrefend: 'clear', p_line_fb: 'clear', p_yard_free: 'clear', kickback: 'open', p_left2: 'edge',
  overlap: 'edge', p_edge: 'edge', p_edge_two: 'clear', wingtouch: 'edge', crossfield: 'set', p_left: 'edge', p_line_set: 'edge', p_line_chip: 'ground', p_late_off: 'close',
  closerange: 'close', slide: 'close', p_short: 'close', edgeline: 'close', corner: 'corner', hattrick: 'edge', taptap: 'close', lasttackle: 'set', forty: 'set', seventackle: 'set', fieldgoal: 'set', goldenkick: 'set', wetball: 'set', freeplay: 'set',
  offloadwing: 'held', p_yard_arm: 'held', p_short_push: 'held', heldup: 'held', secondphase: 'support', p_edge_support: 'support', bigshort: 'carry', scrumbase: 'scrum',
  cutout: 'ruck', dummyhalf: 'ruck', hookerlate: 'ruck', aerial: 'air', p_air: 'air', p_air_tap: 'air', bomb: 'air', inthelights: 'air', kickchase: 'chasekick',
  kickon: 'ground', p_air_loose: 'ground', p_loose: 'ground', kickline: 'ground', p_kickback: 'ground', penaltyshot: 'tee',
  cover: 'last', bigfoe: 'runat', jersey: 'away', p_scramble: 'away', swingback: 'line', goalline: 'line', goalpost: 'line', p_wall: 'line', p_goal_line: 'line', goaldefend: 'line',
  read: 'two', twoonone: 'two', lateintercept: 'two', ruck: 'grip', stripcall: 'grip', p_goal_strip: 'grip', markers: 'marker', kickpressure: 'marker', coldstart: 'runat', p_foe: 'runat', p_target: 'runat',
  sledge: 'foe', debutnerves: 'foe', p_war: 'foe', scuffle: 'foe', refchat: 'ref', challenge: 'ref', p_bin: 'ref', p_plan: 'mate', debutant: 'mate', shuffle: 'mate', lasthitup: 'carry', lateplay: 'carry', p_late: 'carry', p_sore: 'help', knock: 'help', brokenboot: 'help',
  f_clear: 'clear', f_foe: 'clear', f_fast: 'ruck', f_counter: 'open', f_celebrate_steal: 'floored', f_makeup: 'away', f_head: 'mate', f_ref: 'ref', f_posts: 'group', f_party: 'party', f_party2: 'crowd', f_foeword: 'foe',
  huddle: 'group', captaincall: 'group', cruise: 'group', finalsnerves: 'crowd', reservestar: 'crowd', emptyground: 'crowd', crowdkid: 'crowd', lastten: 'crowd', kickoffcarry: 'carry',
};
export const sceneOf = mo => SCENE[mo.id] || (mo.on === 'd' ? 'runat' : mo.on === 'x' ? 'mate' : 'carry');

const last = n => n.split(' ').slice(1).join(' ') || n;
const BIG = { try: 'Try', assist: 'Try', concede: 'They score', fieldgoal: 'Field goal', pengoal: 'Two points', penalty: 'Penalty', steal: 'Your ball', error: 'Knock on', turnover: 'Their ball' };

// mo: the moment on screen. M: the match record from pro.js. calm: no run-up, for people who turned motion off.
export function build(M, mo, { calm = false } = {}) {
  const m = M.m, us = m.t[M.side].on, them = m.t[1 - M.side].on, r = rng(`${m.seed}|pov|${mo.id}|${Math.round(m.clock)}`), d = /(on|to|at) (your|the) left/i.test(mo.t) ? -1 : /(on|to) (your|the) right/i.test(mo.t) ? 1 : r.chance(0.5) ? 1 : -1;
  const who = []; for (const [L, s] of [[us, M.side], [them, 1 - M.side]]) for (let i = 0; i < 13; i++) { const p = L[i] && m.P[L[i]]; who.push(p ? { id: L[i], side: s, no: m.num[L[i]] || i + 1, name: last(p.name), fwd: i >= 7 } : null); } who.push({ side: 2, no: 0, name: '' });
  const me = Math.max(0, us.indexOf('pro')), used = new Set([me]), kind = sceneOf(mo), names = M.names || {};
  if (!who[me]) who[me] = { id: 'pro', side: M.side, no: me + 1, name: '', fwd: me >= 7 };
  const take = (from, wide) => { const L = []; for (let i = from; i < from + 13; i++) if (who[i] && !used.has(i)) L.push(i); const W = L.filter(i => (wide ? i - from < 7 : i - from >= 7)), i = (W.length ? W : L)[0]; if (i !== undefined) used.add(i); return i; };
  const byId = (from, f) => { for (let i = from; i < from + 13; i++) if (who[i] && !used.has(i) && f(who[i])) { used.add(i); return i; } };
  const mate = byId(0, w => w.id === M.mate) ?? byId(0, w => w.name === names.mate) ?? take(0, true), foe = byId(13, w => w.name === names.foe) ?? take(13, false);
  const S = { me, mate, foe, d, kind, who, men: Array(MEN).fill(null), ball: { x: 0, y: 0, z: 1, by: -1, f: null }, t: 0, hands: '', eye: 1.68, eye0: 1.68, roll: 0, yaw: 0, pitch: -0.13, act: null, done: false, big: '', cut: 0 };
  const X = clamp(M.spot ?? 50, 4, 96), put = (i, f, y, o = {}) => { if (i === undefined) return i; const { h = PI, v = 0, st = 0, ss = 1 } = o; S.men[i] = { x: S.X + f, y: S.Y + y, h, v, want: v, st, ss, dist: r.next() * 3, tx: null, ty: null, top: 6 }; return i; };
  const opp = (f, y, o, wide) => put(take(13, wide), f, y, o), own = (f, y, o, wide) => put(take(0, wide), f, y, { h: 0, ...o });
  S.X = X; S.Y = clamp(34 + r.normal(0, 5), 22, 46); let look = null, pins = {}; const go = { h: 0, v: 5.5 };
  const wall = (dist, n = 6, o = {}) => { const g = Math.min(dist, Math.max(1.6, 100.4 - S.X)); put(foe, g, -d * 1.6, { v: 2.2, ...o }); for (let i = 1; i < n; i++) { const s = i % 2 ? d : -d, k = Math.ceil(i / 2); opp(g + 0.3 * k + r.next() * 0.5, (s * d > 0 ? 1 : -1) * d * (k * 3.6 + (s * d > 0 ? 0.6 : 1.8)), { v: 2 + r.next(), ...o }, k > 1); } };
  const sweeper = () => opp(Math.min(20, 101.5 - S.X), -d * 5, { v: 1.4 }, true);
  const gap = (f, side = d * 1.4) => { pins.run = { x: S.X + f, y: S.Y + side, z: 0.9 }; };

  switch (kind) {
    case 'clear': S.X = Math.min(X, 88); put(me, 0, 0, { h: 0, v: 7 }); put(foe, Math.min(9, 99 - S.X), -d * 0.9, { v: 3 }); put(mate, -1.2, d * 3.7, { h: 0, v: 7 }); opp(5, d * 13, { h: PI - d * 0.5, v: 6.5 }, true); opp(-3, -d * 5, { h: d * 0.3, v: 7 }); own(-4, -d * 8, { v: 6.5 }, true); S.hands = 'ball'; gap(6, d * 2.4); break;
    case 'open': S.X = clamp(X, 12, 60); put(me, 0, 0, { h: 0, v: 4 }); put(foe, 17, -d * 5, { v: 6 }); opp(19, d * 4, { v: 6 }, true); opp(24, -d * 15, { v: 5 }); opp(27, d * 13, { v: 5 }); put(mate, -2, d * 9, { h: 0, v: 3 }); own(5, -d * 9, { h: PI, v: 2 }); S.hands = 'ball'; gap(9, -d * 0.4); break;
    case 'edge': S.Y = 34 + d * 12; put(me, 0, 0, go); put(foe, Math.min(6.5, 100 - S.X), -d * 1.3, { v: 3.2 }); opp(Math.min(7.6, 100.3 - S.X), d * 3.6, { v: 3 }, true); put(mate, -1.4, d * 5.4, { h: 0, v: 5.5 }); own(-3, -d * 5, { v: 5 }); opp(Math.min(8.5, 100.4 - S.X), -d * 6.4, { v: 3 }); sweeper(); S.hands = 'ball'; gap(6, d * 1.1); break;
    case 'close': S.X = Math.max(X, 88); put(me, 0, 0, { h: 0, v: 4.6 }); wall(Math.max(2.8, 99.6 - S.X), 6, { v: 0.8 }); put(mate, -1.3, d * 3.4, { h: 0, v: 4.6 }); own(-1.8, -d * 3.8, { v: 4.6 }); S.hands = 'ball'; gap(100 - S.X, d * 0.9); break;
    case 'corner': S.X = 94; S.Y = 34 + d * 30.6; put(me, 0, 0, { h: 0, v: 6.5 }); put(foe, 3.4, -d * 3.2, { h: PI + d * 1.0, v: 5.5 }); opp(5.4, -d * 8, { h: PI + d * 1.1, v: 5 }, true); put(mate, -2.6, -d * 4, { h: 0, v: 6.5 }); S.hands = 'ball'; pins.run = { x: 100, y: S.Y + d * 1.4, z: 0.5 }; break;
    case 'held': S.X = /line|metre/i.test(mo.t) && mo.id !== 'p_yard_arm' ? Math.max(X, 96.5) : X; put(me, 0, 0, { h: 0, v: 0.6 }); put(foe, 0.95, -d * 0.55, { v: 0.4, st: ST.GRIP }); opp(1.15, d * 0.75, { v: 0.4, st: ST.GRIP }); opp(3.2, -d * 2.4, { v: 1.5 }); opp(3.8, d * 3.6, { v: 1.5 }, true); put(mate, -1, d * 2.6, { h: 0, v: 1.5 }); S.hands = 'ball'; if (mo.id === 'heldup') { S.eye0 = 0.75; S.X = 100.8; S.men[me].x = 100.8; } gap(3.5, 0); break;
    case 'support': put(me, 0, 0, { h: 0, v: 7 }); put(mate, 4.6, d * 4.6, { h: 0, v: 5.5 }); put(foe, Math.min(9, 100 - S.X), d * 3, { v: 4 }); opp(Math.min(7.5, 100 - S.X), d * 7, { h: PI + d * 0.5, v: 4 }, true); opp(3, -d * 6, { h: PI / 2 * d, v: 5 }); S.ball.by = mate; gap(6.5, d * 1.2); S.hands = 'open'; look = 'mate'; break;
    case 'ruck': case 'marker': {
      const D = kind === 'marker'; S.X = clamp(X, 5, 95); put(me, 0, 0, { h: 0, v: 0 });
      if (D) { const p = opp(1.5, 0, { st: ST.DOWN }); put(foe, 3, d * 0.2, { v: 0.4 }); S.ball = { x: S.X + 2.1, y: S.Y, z: 0.13, by: -1 }; opp(6.5, d * 6, { v: 2 }, true); opp(8, -d * 5, { v: 2 }); opp(9, d * 11, { v: 2 }, true); put(mate, 0.2, -d * 1.2, { h: 0 }); own(-1, d * 7, { v: 0 }); S.hands = 'open'; S.pt = p; }
      else { put(mate, -0.6, d * 4.6, { h: 0, v: 2 }); const p = own(1.5, 0, { st: ST.UP, ss: 0.4 }); put(foe, 3, -d * 0.4, { v: 0 }); opp(4.4, d * 0.8, { h: d * 2.4, v: 1.5 }); const g = Math.min(9, 100 - S.X); for (const [k, y] of [[0, 4], [1, -5], [2, 8.5], [3, -9.5]]) opp(g + k * 0.2, d * y, { v: 1.5 }, k > 1); S.ball = { x: S.X + 0.9, y: S.Y, z: 0.13, by: -1 }; S.hands = 'open'; S.pt = p; }
      gap(4.6, d * 2.6); break;
    }
    case 'scrum': S.X = clamp(X, 8, 92); put(me, 0, 0, { h: 0 }); for (const [f, y] of [[2.2, -0.6], [2.2, 0.7], [3.3, -1], [3.3, 0], [3.3, 1]]) own(f, y, { st: ST.TACKLE, ss: 0.12 }); for (const y of [-1, 0, 1]) opp(4.6, y, { st: ST.TACKLE, ss: 0.12 }); put(foe, 6, d * 3.4, { v: 0.5 }); opp(8, d * 8, { v: 0.5 }, true); opp(8, -d * 7, { v: 0.5 }, true); put(mate, -2, d * 4.6, { h: 0 }); S.hands = 'ball'; gap(6, -d * 3.4); break;
    case 'set': put(me, 0, 0, { h: 0, v: 2 }); { const g = Math.min(9.5, Math.max(3, 100.2 - S.X)); put(foe, g - 1.6, -d * 1.4, { v: 4 }); for (const [k, y] of [[0, 3.2], [1, -5.6], [2, 7.4], [3, -10], [4, 12.5]]) opp(g + k * 0.15, d * y, { v: 2.4 }, k > 1); sweeper(); } put(mate, -2, d * 6.5, { h: 0, v: 3 }); own(-2.4, -d * 5, { v: 3 }); S.hands = 'ball'; gap(7, d * 1.2); break;
    case 'air': { const D = mo.on === 'd'; S.X = D ? clamp(X, 8, 40) : clamp(X, 84, 97); put(me, 0, 0, { h: 0, v: 3 }); put(foe, D ? 6.5 : 3.2, -d * 1, { v: D ? 5 : 2 }); opp(D ? 9 : 5, d * 4.5, { v: D ? 5 : 1.5 }, true); put(mate, D ? -1.5 : -1, d * 4.2, { h: 0, v: 2.4 }); S.ball = { x: S.X + 1.9, y: S.Y - d * 0.3, z: 7.4, by: -1 }; S.hands = 'up'; S.pitch = 0.3; pins.run = { x: S.X + 2.4, y: S.Y, z: 0.4 }; S.air = 1; break; }
    case 'chasekick': S.X = clamp(X, 30, 80); put(me, 0, 0, { h: 0, v: 7.5 }); put(foe, 9, -d * 0.6, { v: 0.4 }); opp(8, d * 7, { v: 2 }, true); own(0.6, d * 5, { v: 7 }, true); put(mate, 0.4, -d * 5, { h: 0, v: 7 }); S.ball = { x: S.X + 8.6, y: S.Y - d * 0.5, z: 6.5, by: -1 }; S.hands = 'open'; S.pitch = 0.02; gap(5, d * 3); S.air = 1; break;
    case 'ground': { const D = mo.on === 'd'; S.X = clamp(X, D ? 3 : 10, 95); put(me, 0, 0, { h: 0, v: 5.5 }); put(foe, D ? 7.2 : 6.4, -d * 1.6, { v: 5 }); opp(D ? 9 : 8.5, d * 4, { v: 5 }, true); put(mate, -0.6, d * 4, { h: 0, v: 5 }); S.ball = { x: S.X + 3.6, y: S.Y + d * 0.3, z: 0.25, by: -1 }; S.hands = 'open'; S.pitch = -0.22; gap(8, d * 2); S.loose = 1; break; }
    case 'tee': { const x = clamp(X, 60, 68), y = 34 + d * 15, a = Math.atan2(34 - y, 100 - x); S.X = x; S.Y = y; put(me, -2 * Math.cos(a), -2 * Math.sin(a), { h: a }); S.ball = { x, y, z: 0.22, by: -1 }; put(mate, -1, d * 3.5, { h: a }); put(foe, 10, -d * 4, {}); for (const q of [-9, 2, 7]) opp(10.5, d * q, {}); S.hands = ''; S.pitch = -0.02; pins.run = { x: x + 9, y: y - d, z: 0.6 }; break; }
    case 'last': S.X = clamp(X, 8, 40); put(me, 0, 0, { h: 0, v: 2 }); put(foe, 8, -d * 1.2, { v: 7 }); put(take(13, true), 9.6, d * 5, { v: 7 }); own(11.5, -d * 3, { h: PI, v: 7 }); own(13, d * 7, { h: PI, v: 7 }); put(mate, 7, -d * 8, { h: PI + d * 0.6, v: 7 }); S.ball.by = foe; S.hands = 'open'; break;
    case 'runat': put(me, 0, 0, { h: 0, v: 2 }); put(foe, 6.6, -d * 0.5, { v: 6 }); opp(9, d * 5, { v: 5 }, true); opp(10, -d * 6, { v: 5 }); put(mate, 0.2, d * 2.6, { h: 0, v: 2 }); own(0.1, -d * 3.2, { v: 2 }); S.ball.by = foe; S.hands = 'open'; break;
    case 'away': S.X = clamp(X, 10, 45); put(me, 0, 0, { h: PI, v: 7.6 }); put(foe, -2.7, d * 0.8, { h: PI, v: 7.6 }); own(-13, -d * 3, { h: d * 0.2, v: 3 }, true); put(mate, -5, -d * 6, { h: PI - d * 0.7, v: 6.5 }); opp(-1, d * 6, { h: PI, v: 7 }, true); S.ball.by = foe; S.hands = 'open'; break;
    case 'line': S.X = clamp(X, 1.4, 9); put(me, 0, 0, { h: 0, v: 1.4 }); put(foe, 6.4, -d * 0.7, { v: 5 }); opp(8.4, d * 3.4, { v: 4 }); opp(9.4, -d * 5, { v: 4 }); opp(10.5, d * 9, { v: 4 }, true); put(mate, 0.1, d * 2, { h: 0, v: 1.4 }); own(0, -d * 2.2, { v: 1.4 }); own(0.1, d * 4.4, { v: 1.4 }); S.ball.by = foe; S.hands = 'open'; break;
    case 'two': S.X = clamp(X, 8, 60); S.Y = 34 + d * 14; put(me, 0, 0, { h: 0, v: 1.5 }); { const c = put(take(13, false), 6, -d * 2.4, { v: 5.5 }); if (c !== undefined) S.ball.by = c; else S.ball.by = foe; } put(foe, 7.4, d * 3, { v: 5.8 }); put(mate, 0.3, -d * 4.8, { h: 0, v: 3 }); opp(10, -d * 7, { v: 5 }); S.hands = 'open'; break;
    case 'grip': put(me, 0, 0, { h: 0 }); put(foe, 1.5, 0, { st: ST.HELD }); put(mate, 1.55, d * 0.95, { h: -d * 1.9, st: ST.GRIP }); opp(5, d * 4, { v: 2 }); opp(6, -d * 5, { v: 2 }); S.ball.by = foe; S.hands = 'open'; S.pitch = -0.16; break;
    case 'foe': S.X = clamp(X, 15, 85); put(me, 0, 0, { h: 0 }); put(foe, 1.8, 0, {}); opp(4.2, d * 2.4, {}); put(mate, 3.4, -d * 3.3, { h: d * 0.8 }); put(REF, 7, d * 5, { h: 0.6 }); own(6.5, -d * 6, { h: 2 }); S.pitch = -0.1; if (mo.id === 'p_war') { S.eye0 = 0.7; S.pitch = 0.22; } break;
    case 'ref': S.X = clamp(X, 15, 85); put(me, 0, 0, { h: 0 }); put(REF, 2.1, 0, {}); put(foe, 4.6, d * 2.6, { h: PI }); put(mate, 1.2, -d * 1.9, { h: d * 0.9 }); opp(6, -d * 4, {}); S.pitch = -0.1; break;
    case 'mate': S.X = clamp(X, 15, 85); put(me, 0, 0, { h: 0 }); put(mate, 1.95, 0, { h: PI }); own(4.6, -d * 2.5, { h: 2.4 }); put(foe, 9, d * 5, { h: PI }); opp(11, -d * 3, { h: 2.8 }); opp(12, d * 1, {}); S.pitch = -0.1; break;
    case 'help': S.X = clamp(X, 15, 85); put(me, 0, 0, { h: 0 }); S.eye0 = 0.95; put(mate, 1.7, -d * 0.7, { h: PI }); own(2.5, d * 1.3, { h: PI }); put(foe, 8, d * 3, {}); opp(9, -d * 3, {}); put(REF, 6, -d * 2, {}); S.pitch = 0.08; break;
    case 'floored': S.X = clamp(X, 8, 85); put(me, 0, 0, { h: 0 }); put(foe, 1.9, 0, { st: ST.DOWN }); put(mate, 1.4, d * 1.7, { h: -d * 2, st: ST.JOY }); own(2.8, -d * 1.6, { h: 2.6, st: ST.JOY }); own(4, d * 2.5, { h: PI, st: ST.JOY }); opp(7, -d * 3, { st: ST.SAD }); S.pitch = -0.24; break;
    case 'group': case 'party': S.X = clamp(X, 8, 85); put(me, 0, 0, { h: 0 }); put(mate, 2.6, d * 0.5, { h: PI }); for (const [f, y] of [[2.4, -1.1], [1.6, 2.1], [1.3, -2.2], [3.4, 1.7], [3.5, -0.5], [0.3, -2.3], [0.3, 2.4]]) own(f, y, { h: Math.atan2(-y, 1 - f), st: kind === 'party' ? ST.JOY : 0, ss: r.next() }); put(foe, 11, d * 4, { st: kind === 'party' ? ST.SAD : 0 }); S.pitch = -0.12; break;
    case 'crowd': S.X = clamp(X, 20, 80); S.Y = d > 0 ? 58 : 10; put(me, 0, 0, { h: d * PI / 2 }); put(mate, d * 0 + 2.6, d * 2.6, { h: -d * 1.9 }); put(foe, -4, d * 3.5, { h: d * 1.2 }); own(-2, d * 5, { h: d * 1.4 }); S.pitch = 0.06; break;
    default: put(me, 0, 0, { h: 0, v: 5.4 }); wall(6.8, 7); put(mate, -1.2, d * 3.5, { h: 0, v: 5.4 }); own(-2, -d * 4, { v: 5.2 }); S.hands = 'ball'; gap(7, d * 1);
  }
  if (S.hands === 'ball') S.ball.by = me;
  S.yaw = S.men[me].h; S.eye = S.eye0;
  if (look === 'mate' && S.men[mate]) S.yaw = Math.atan2(S.men[mate].y - S.Y, S.men[mate].x - S.X) * 0.8;
  S.clip = { n: 1, dur: 0, men: new Float32Array(MEN * F).fill(-1), ball: new Float32Array(4), cam: new Float32Array(2), cuts: [], marks: [], who, wet: m.wet, k: { poss: 0 }, pov: { me, look: [0, 0, 0], hands: S.hands, eye: S.eye, roll: 0 } };
  S.pins = mo.ch.map(ch => pinFor(S, ch, pins, names, mo)); S.mo = mo;
  // the last second before the choice: everyone starts where they came from
  if (!calm) { for (const p of S.men) if (p) { p.x -= Math.cos(p.h) * p.v; p.y -= Math.sin(p.h) * p.v; } if (S.air) S.ball.z += 5; if (S.loose) S.ball.x -= 3; } S.lead = calm ? 0 : 1;
  write(S); return S;
}

// What a choice does with the ball or the body. Drives both the tag's place on the field and the movement afterwards.
export function verb(S, ch, names, mo) {
  const a = ch[1], has = (...k) => k.some(x => a.includes(x)), named = names.mate && ch[0].includes(names.mate), k = S.kind;
  if (['foe', 'ref', 'mate', 'help', 'group', 'party', 'floored', 'crowd'].includes(k)) return 'talk';
  if (k === 'tee' && has('kickGoal')) return 'goal'; if (ch[3] === 'fieldgoal') return has('pass') ? 'pass' : 'goal'; if (ch[3] === 'pengoal' && has('kickGoal')) return 'goal';
  if (S.air) return has('jump', 'acc') || (mo.on !== 'd' && has('hand')) || /chest|full/i.test(ch[0]) ? 'jump' : has('tack') ? 'tackle' : 'wait';
  if (mo.on === 'd' && !S.loose || ['last', 'runat', 'away', 'line', 'two', 'grip', 'marker'].includes(k)) return has('tack', 'str', 'acc') || (has('pace') && ch[3] !== 'save') ? 'tackle' : ['steal', 'try'].includes(ch[3]) ? 'tackle' : 'wait';
  if (S.loose) return has('kickGen') ? 'kick' : /mate|wrap/i.test(ch[0]) || named ? 'pass' : /roll dead|goes/i.test(ch[0]) ? 'wait' : 'ground';
  if (k === 'support') return 'run';
  if (has('kickGen')) return 'kick'; if (has('offl') || has('pass') || (named && ['assist', 'break'].includes(ch[3]))) return 'pass';
  return 'run';
}
function pinFor(S, ch, pins, names, mo) {
  const v = verb(S, ch, names, mo), named = names.mate && ch[0].includes(names.mate), M = i => S.men[i], me = M(S.me), fwd = (f, y, z) => ({ x: me.x + Math.cos(me.h) * f - Math.sin(me.h) * y, y: me.y + Math.sin(me.h) * f + Math.cos(me.h) * y, z });
  const P = { v }; if (v === 'pass' && M(S.mate)) return { ...P, slot: S.mate }; if (v === 'goal') return { ...P, x: 100, y: 34, z: 4.5 };
  if (v === 'talk') return named ? { ...P, slot: S.mate } : { ...P, slot: ({ foe: S.foe, ref: REF, mate: S.mate, help: S.mate, floored: S.foe })[S.kind] ?? S.mate };
  if (named && M(S.mate)) return { ...P, slot: S.mate };
  if (v === 'run' && M(S.foe) && ['clear', 'corner', 'edge', 'carry', 'open'].includes(S.kind) && (S.kind === 'clear' && ch[3] !== 'metres' && ch[3] !== 'on' || (names.foe && ch[0].includes(names.foe)) || /over them|fend|bump/i.test(ch[0]))) return { ...P, slot: S.foe };
  if (v === 'kick') { const f = Math.min(16, 104 - me.x); return { ...P, ...fwd(Math.max(6, f), S.d * 3.4, 2.6) }; }
  if (v === 'jump') return { ...P, ball: 1 }; if (v === 'ground') return { ...P, ball: 1 };
  if (v === 'tackle') return { ...P, slot: S.foe }; if (v === 'wait') return { ...P, ...fwd(3.4, S.d * 1.3, 0.1) };
  if (ch[3] === 'metres' || ch[3] === 'rest' || ch[3] === 'on' && ch[1].includes('ptb')) return { ...P, ...fwd(4.6, -S.d * 0.8, 0.1) };
  return { ...P, ...(pins.run || fwd(7, S.d, 0.9)) };
}

// ---------- movement ----------
const DOWNISH = [ST.DOWN, ST.TACKLE, ST.DIVE, ST.GRIP, ST.HELD];
export function tick(S, dt) { // dt in match seconds
  S.t += dt; const A = S.act; if (A) A.step(dt, (A.t += dt));
  const a = S.men[S.me], b = S.ball;
  S.men.forEach(p => {
    if (!p) return; p.ss += dt; if (DOWNISH.includes(p.st) && !p.slide) { p.v *= Math.exp(-5 * dt); }
    else if (p.tx !== null) { const h = Math.atan2(p.ty - p.y, p.tx - p.x), far = hyp(p.tx - p.x, p.ty - p.y); p.h += clamp(wrap(h - p.h), -7 * dt, 7 * dt); p.v += clamp(Math.min(p.top, far * 3) - p.v, -14 * dt, 10 * dt); if (far < 0.12) { p.v = 0; } }
    p.x += Math.cos(p.h) * p.v * dt; p.y += Math.sin(p.h) * p.v * dt; p.dist += Math.abs(p.v) * dt;
    if (p !== a && p.st === 0 && hyp(p.x - a.x, p.y - a.y) < 0.75) { const k = Math.atan2(p.y - a.y, p.x - a.x); p.x = a.x + Math.cos(k) * 0.75; p.y = a.y + Math.sin(k) * 0.75; }
  });
  if (b.f) { b.f.t += dt; const u = sat(b.f.t / b.f.T); b.x = b.f.x0 + (b.f.x1() - b.f.x0) * u; b.y = b.f.y0 + (b.f.y1() - b.f.y0) * u; b.z = b.f.z0 + (b.f.z1 - b.f.z0) * u + b.f.up * 4 * u * (1 - u); if (u >= 1) { const e = b.f.end; b.f = null; e?.(); } }
  else if (b.by < 0 && !A) { if (S.air) b.z = Math.max(2.2, b.z - 5 * dt); if (S.loose) b.x += 3 * dt; }
  write(S);
}
function write(S) {
  const c = S.clip; S.men.forEach((p, i) => { const q = i * F; if (!p) { c.men[q + 4] = -1; return; } c.men[q] = p.x; c.men[q + 1] = p.y; c.men[q + 2] = p.h; c.men[q + 3] = p.v; c.men[q + 4] = p.st; c.men[q + 5] = p.ss; c.men[q + 6] = p.dist; });
  const b = S.ball, h = b.by >= 0 && S.men[b.by]; c.ball[0] = h ? h.x : b.x; c.ball[1] = h ? h.y : b.y; c.ball[2] = h ? 1 : b.z; c.ball[3] = h ? b.by : -1; c.pov.hands = b.by === S.me ? 'ball' : S.hands === 'ball' ? 'open' : S.hands; c.pov.eye = S.eye; c.pov.roll = S.roll;
}
// Where a choice is right now, for its tag.
export function pinAt(S, p) { if (p.ball) return [S.ball.x, S.ball.y, S.ball.z + 0.35]; if (p.slot !== undefined && S.men[p.slot]) { const m = S.men[p.slot]; return [m.x, m.y, m.st === ST.DOWN ? 1 : 2.02]; } return [p.x, p.y, p.z]; }

// ---------- what happens next ----------
// i: the choice. o: the result pro.js returned. Returns once the play is over (S.done), about two to three seconds in.
export function act(S, i, o, names) {
  const ch = S.mo.ch[i], v = S.pins[i].v, ok = o.ok, k = o.kind, me = S.men[S.me], mate = S.men[S.mate], foe = S.men[S.foe], b = S.ball, d = S.d, score = k === 'try' || k === 'assist';
  const to = (p, x, y, top = 7) => { if (p) { p.tx = x; p.ty = y; p.top = top; if (DOWNISH.includes(p.st)) { p.st = 0; p.ss = 0; } } }, st = (p, s) => { if (p && p.st !== s) { p.st = s; p.ss = 0; } }, stopMan = p => { if (p) { p.tx = null; p.v *= 0.2; } };
  const fly = (x1, y1, z1, T, up, end) => { b.by = -1; const g = v => (typeof v === 'function' ? v : () => v); b.f = { x0: S.clip.ball[0], y0: S.clip.ball[1], z0: Math.max(0.2, S.clip.ball[2]), x1: g(x1), y1: g(y1), z1, T, up, t: 0, end }; };
  const opps = () => S.men.slice(13, 26).filter(Boolean).sort((p, q) => hyp(p.x - me.x, p.y - me.y) - hyp(q.x - me.x, q.y - me.y));
  const eye = (z, rate, dt) => { S.eye += (z - S.eye) * Math.min(1, rate * dt); }, turn = (x, y, rate, dt) => { S.yaw += wrap(Math.atan2(y - me.y, x - me.x) - S.yaw) * Math.min(1, rate * dt); }, tilt = (p, dt, rate = 5) => { S.pitch += (p - S.pitch) * Math.min(1, rate * dt); };
  const lean = (r, dt) => { S.roll += (r - S.roll) * Math.min(1, 6 * dt); }, A = { t: 0 }; let T = 2.2, hit = false, over = false; S.big = '';
  const say = t => { if (!S.big) S.big = t ?? BIG[k] ?? ''; }, down = (dt, p) => { eye(0.42, 7, dt); lean(d * 0.42, dt); tilt(0.12, dt, 4); if (p) turn(p.x, p.y, 3, dt); };
  // from a long way out, skip the middle of the run
  const near = x0 => { const by = x0 - me.x; if (by <= 0) return; for (const p of S.men) if (p) { p.x += by; if (p.tx !== null) p.tx = Math.min(p.tx + by, 104); } S.cut++; };
  const celebrate = () => { S.men.slice(0, 13).forEach(p => { if (p && p !== me) { st(p, ST.JOY); stopMan(p); } }); S.men.slice(13, 26).forEach(p => { if (p) { st(p, ST.SAD); stopMan(p); } }); };
  const lost = () => { S.men.slice(0, 13).forEach(p => { if (p && p !== me) { st(p, ST.SAD); stopMan(p); } }); };

  const run = () => {
    const pin = S.pins[i], side = Math.sign((pin.y ?? me.y + d) - me.y) || d, tgt = ok && ['try', 'break', 'on', 'assist'].includes(k); T = k === 'try' ? 3 : 2.1; b.by = b.by < 0 || S.kind === 'support' ? b.by : S.me; let step = 0;
    if (S.kind === 'support') { T = 2.6; fly(() => me.x + 0.5, () => me.y, 1.1, 0.45, 0.4, () => { if (ok || k === 'held') { b.by = S.me; S.hands = 'ball'; } }); } else if (b.by !== S.me) { b.by = S.me; S.hands = 'ball'; }
    const [n1, n2] = opps();
    return (dt, t) => {
      if (over) return; if (k === 'try' && t > 1.05 && me.x < 86) near(90);
      if (tgt || (ok && k === 'metres' && t < 0.8)) { // through: a sharp step, then away
        if (t < 0.42) { to(me, me.x + 3, me.y + side * 2.6, 7.5); lean(-side * 0.12, dt); } else { to(me, 104, me.y + side * 0.2, 9); lean(0, dt); }
        for (const p of [n1, n2]) if (p && !p.beat) { const g = hyp(p.x - me.x, p.y - me.y); if (g < 1.9 && t > 0.18) { p.beat = 1; p.h = Math.atan2(me.y - side * 1.5 - p.y, me.x + 0.4 - p.x); st(p, ST.TACKLE); p.tx = null; } else if (g < 9) to(p, me.x + 1.5, me.y - side * 1.2, 5.5); }
        S.yaw += wrap(me.h * 0.6 - S.yaw) * Math.min(1, 5 * dt); tilt(-0.1, dt);
        if (k === 'try' && me.x > 97.6) { eye(0.36, 9, dt); tilt(-0.35, dt, 7); if (me.x > 100.6) { over = true; me.tx = null; me.v *= 0.3; st(me, ST.DIVE); say(); celebrate(); T = t + 1.1; } }
      } else { // stopped
        if (!hit) { to(me, me.x + 4, me.y + side * 0.6, 5.5); [n1, n2].forEach((p, q) => p && to(p, me.x + 0.5, me.y + (q ? -1 : 1) * 0.45, 6)); if (n1 && hyp(n1.x - me.x, n1.y - me.y) < 1.25 && t > 0.25) { hit = true; me.tx = null; me.v = 0.7; [n1, n2].forEach(p => { if (p && hyp(p.x - me.x, p.y - me.y) < 2.4) { st(p, ST.GRIP); p.tx = null; } }); if (k === 'error' || k === 'turnover') { fly(me.x + 1.8, me.y + d * 1.6, 0.14, 0.5, 0.5); S.hands = 'open'; say(); } } if (t > 1.2) hit = true; }
        else { down(dt, n1); [n1, n2].forEach(p => { if (p && p.st === ST.GRIP && p.ss > 0.5) st(p, ST.DOWN); }); if (t > 1.1 && ok && k === 'pengoal') say(); }
      }
    };
  };
  const pass = () => {
    T = k === 'assist' ? 3 : 2.2; const good = ok || k === 'held', p = mate; let gone = 0;
    if (S.loose || S.kind === 'ruck') { b.by = S.me; S.hands = 'ball'; }
    return (dt, t) => {
      if (!p) return; if (t < 0.28) { turn(p.x, p.y, 9, dt); return; }
      if (!gone) { gone = 1; S.hands = 'open'; if (good) fly(() => p.x + 0.4, () => p.y, 1.15, clamp(hyp(p.x - me.x, p.y - me.y) / 15, 0.24, 0.6), 0.25, () => { b.by = S.mate; }); else fly(() => p.x - 1.2, () => p.y + d * 1.4, 0.14, 0.55, 0.9, () => { stopMan(p); st(p, ST.SAD); say(); }); }
      if (over) { turn(p.x, p.y, 5, dt); return; }
      if (good && b.by === S.mate) { to(p, 104, p.y + d * 0.4, 8.5); const c = opps()[0]; if (k === 'assist') { if (t > 1.1 && p.x < 88) near(me.x + 91 - p.x); if (c && p.x < 97) to(c, p.x - 1.5, p.y - d * 1.5, 7); if (p.x > 98.4) { st(p, ST.DIVE); p.slide = 1; } if (p.x > 100.4) { over = true; p.slide = 0; p.tx = null; say(); celebrate(); st(p, ST.DOWN); T = t + 1.1; } } else if (k === 'metres' && p.st === 0 && t > 1.2) { stopMan(p); st(p, ST.DOWN); if (c) { c.x = p.x + 0.7; c.y = p.y; st(c, ST.TACKLE); } } to(me, p.x - 3, p.y - d * 3, 7.5); }
      turn(p.x + 1, p.y, 7, dt); tilt(-0.1, dt);
    };
  };
  const kick = () => {
    T = k === 'assist' || k === 'try' ? 3.1 : 2.6; const high = /high|bomb|corner|cross|winger|spiral|long|40|quick chip|chip|field|grass|back/i.test(ch[0]), len = S.loose ? 9 : Math.min(high ? 24 : 12, 97 - me.x > 4 ? 100 - me.x : 5), y1 = clamp(me.y + d * (k === 'try' ? 1 : 6), 3, 65), x1 = me.x + len; let gone = 0, get = 0; const c = opps().find(p => p !== foe) || foe;
    return (dt, t) => {
      if (t < 0.26) { tilt(-0.5, dt, 9); return; }
      if (!gone) { gone = 1; S.hands = ''; if (b.by === S.me || S.loose) { b.by = -1; } fly(x1, y1, ok ? 0.5 : 1.2, high ? 1.5 : 0.95, high ? 7 : 0.5, () => { if (ok && ['assist', 'try'].includes(k)) { get = 1; } else if (ok) say(k === 'break' ? '' : undefined); else { if (c) { c.x = b.x + 0.3; c.y = b.y; b.by = S.men.indexOf(c); c.tx = null; c.v = 0; } if (k === 'turnover') say(); } }); if (k === 'assist') to(mate, x1 - 0.4, y1, 10.5); if (c) to(c, x1 + (ok ? 2.5 : 0.3), y1, 7); }
      if (k === 'try') { to(me, get ? 104 : x1, y1, 9.5); if (get) { if (me.x < 90 && b.by !== S.me) near(93); b.by = S.me; S.hands = 'ball'; if (me.x > 98) { eye(0.36, 9, dt); tilt(-0.35, dt, 6); } if (me.x > 100.5 && !over) { over = true; me.tx = null; me.v *= 0.3; say(); celebrate(); T = t + 1; } } }
      if (k === 'assist' && get && mate && !over) { b.by = S.mate; if (mate.x < 90) near(me.x + 93 - mate.x); to(mate, 104, mate.y, 9); if (mate.x > 98.4) { st(mate, ST.DIVE); mate.slide = 1; } if (mate.x > 100.4) { over = true; mate.tx = null; mate.slide = 0; st(mate, ST.DOWN); say(); celebrate(); T = t + 1; } }
      if (!get || k === 'assist') { const x = S.clip.ball[0], y = S.clip.ball[1]; turn(x, y, 8, dt); tilt(clamp(Math.atan2(S.clip.ball[2] - S.eye, hyp(x - me.x, y - me.y)), -0.25, 0.6), dt, 7); } else tilt(-0.1, dt, 5);
    };
  };
  const goal = () => {
    T = 3; let gone = 0; const far = hyp(100 - me.x, 34 - me.y);
    return (dt, t) => {
      if (t < 0.55) { if (S.kind === 'tee') to(me, S.X - 0.3, S.Y, 4); tilt(-0.35, dt, 7); S.yaw += wrap(Math.atan2(34 - me.y, 100 - me.x) - S.yaw) * Math.min(1, 7 * dt); return; }
      if (!gone) { gone = 1; stopMan(me); S.hands = ''; const u = 1.7, wide = ok ? r2(S) * 1.3 : (r2(S) > 0 ? 1 : -1) * 4.6, ex = 8; fly(100 + ex, 34 + wide * (1 + ex / far), 5.5, u, 7, () => { say(ok ? undefined : 'Missed'); S.men.slice(0, 13).forEach(p => p && p !== me && st(p, ok ? ST.JOY : ST.SAD)); }); }
      turn(100, 34 + (S.clip.ball[1] - 34) * 0.4, 6, dt); tilt(clamp(Math.atan2(S.clip.ball[2] - S.eye, Math.max(12, hyp(S.clip.ball[0] - me.x, S.clip.ball[1] - me.y))), -0.1, 0.5), dt, 6);
    };
  };
  const tackle = () => {
    const c = S.ball.by >= 13 ? S.men[S.ball.by] : foe, away = S.kind === 'away'; T = k === 'concede' ? 2.7 : 2.1; if (S.air) { b.f = null; b.by = S.men.indexOf(c); if (c) st(c, 0); }
    return (dt, t) => {
      if (!c) return; const g = hyp(c.x - me.x, c.y - me.y);
      if (!hit) { to(me, c.x, c.y, away ? 10 : 6.5); if (!away && c.st === 0) to(c, me.x - 0.2, me.y + (ok ? 0 : d * 1.6), 6.5); turn(c.x, c.y, 8, dt); if (g < 1.05 || t > 0.9) { hit = true; A.at = t; me.tx = null; if (ok) { me.v = 0.5; st(c, ST.HELD); c.tx = null; } else { me.v = 1; if (k !== 'concede' && k !== 'pressure') { st(c, ST.HELD); c.tx = null; } } } return; }
      const u = t - A.at; if (ok) { eye(0.62, 6, dt); lean(-d * 0.22, dt); turn(c.x, c.y, 6, dt); tilt(-0.12, dt); if (u > 0.35) st(c, ST.DOWN); if (u > 0.5 && ['steal', 'try'].includes(k) && b.by !== S.me) { b.by = S.me; S.hands = 'ball'; if (k === 'steal') say(); else { over = true; } } if (k === 'loose' && u > 0.45 && !A.x) { A.x = 1; fly(c.x + 1, c.y + d, 0.14, 0.45, 0.6); } if (over && k === 'try') { st(c, ST.DOWN); eye(1.68, 6, dt); lean(0, dt); if (me.x < 86) near(90); to(me, 104, me.y, 9.5); S.yaw += wrap(-S.yaw) * Math.min(1, 6 * dt); if (me.x > 100.4 && !A.y) { A.y = 1; me.tx = null; me.v = 0.4; say(); celebrate(); T = t + 1; } else if (!A.y) T = t + 1; } }
      else if (k === 'penalty') { eye(1.1, 5, dt); turn(c.x, c.y, 6, dt); if (u > 0.5) { st(c, ST.DOWN); const f = S.men[REF] || (S.men[REF] = { x: c.x + 2, y: c.y + d * 1.5, h: PI, v: 0, st: 0, ss: 0, dist: 0, tx: null, ty: null, top: 5 }); st(f, ST.SIGNAL); say(); } }
      else if (k === 'error') { down(dt, c); say(); } else { c.st = 0; to(c, -3, c.y + d * 0.6, 8.5); if (u > 0.12) down(dt, c); if (k === 'concede' && u > 0.9) { say(); lost(); } }
    };
  };
  const wait = () => {
    const c = S.ball.by >= 13 ? S.men[S.ball.by] : foe, h = mate; T = k === 'concede' ? 2.6 : 2;
    return (dt, t) => {
      if (S.loose || S.air) { if (b.by < 0 && !b.f && !A.x) { A.x = 1; if (S.air) fly(ok ? b.x : me.x + 2.4, b.y, ok ? 0.3 : 1.2, 0.5, 0, () => { if (!ok && c) { c.x = b.x + 0.4; c.y = b.y; b.by = S.men.indexOf(c); st(c, 0); to(c, -3, c.y, 8); say(); } else if (ok && k === 'steal') say(); }); else fly(-6, b.y, 0.14, 1.2, 0, () => { if (ok) say(); }); } turn(S.clip.ball[0], S.clip.ball[1], 5, dt); tilt(S.clip.ball[2] > 2 ? 0.25 : -0.18, dt, 4); return; }
      if (!c) return; turn(c.x, c.y, 6, dt); tilt(-0.1, dt);
      if (ok) { if (h && !hit) { to(h, c.x, c.y, 9); to(c, me.x + 1.5, me.y + d * 0.8, 4.5); if (hyp(h.x - c.x, h.y - c.y) < 1.3 || t > 1) { hit = true; h.tx = null; st(h, ST.TACKLE); st(c, ST.HELD); c.tx = null; A.at = t; } } else if (hit && t - A.at > 0.35) { st(c, ST.DOWN); if (k === 'steal' || k === 'try') { b.by = S.me; S.hands = 'ball'; say(); } } to(me, me.x + 1.5, me.y, 2); }
      else { to(c, -3, me.y - d * 2.4, 8.5); if (k === 'penalty') say(); else if (k === 'concede' && t > 1.3) { say(); lost(); } }
    };
  };
  const jump = () => {
    T = k === 'try' ? 2.5 : 2; const grab = ok || k === 'error'; fly(() => (grab ? me.x + 0.35 : foe ? foe.x : me.x + 1), () => (grab ? me.y : foe ? foe.y : me.y), 2.15, 0.62, 0, () => { if (ok && !['assist', 'on'].includes(k)) { b.by = S.me; S.hands = 'ball'; } else if (ok && mate) { fly(() => mate.x + 0.3, () => mate.y, 1.1, 0.4, 0.5, () => { b.by = S.mate; if (k === 'assist') { near(me.x + Math.max(0, 97 - mate.x)); to(mate, 104, mate.y, 7); setT(); } }); } else if (grab) { fly(me.x + 1.2, me.y + d, 0.14, 0.6, 0.1); say(); } else if (foe) { b.by = S.foe; st(foe, 0); } });
    const setT = () => { A.late = 1; };
    return (dt, t) => {
      const u = sat((t - 0.12) / 1.0); S.eye = S.eye0 + Math.sin(u * PI) * 0.75; to(me, me.x + 1, me.y, 2.5); if (foe && t < 0.7) { st(foe, ST.JUMP); foe.tx = null; foe.v = 0.8; } else if (foe && foe.st === ST.JUMP) st(foe, 0);
      tilt(b.f && S.clip.ball[2] > 1.9 ? 0.42 : -0.08, dt, 7); if (b.by === S.foe && t > 1) to(foe, k === 'concede' ? -3 : foe.x - 3, foe.y + d, 7); if (k === 'concede' && t > 1.4) { say(); lost(); }
      if (k === 'try' && b.by === S.me) { me.x = Math.max(me.x, 98.6); eye(0.36, 9, dt); if (t > 1.3) { say(); celebrate(); } } if (A.late && mate && mate.x > 100 && !over) { over = true; mate.tx = null; st(mate, ST.DOWN); say(); celebrate(); T = t + 1; } if (b.by === S.mate) turn(mate.x, mate.y, 6, dt);
    };
  };
  const ground = () => {
    T = k === 'try' ? 2.6 : 2; let got = 0;
    return (dt, t) => {
      const g = hyp(b.x - me.x, b.y - me.y); if (!got) { to(me, b.x, b.y, 8.5); turn(b.x, b.y, 7, dt); tilt(-0.45, dt, 5); eye(g < 2 ? 0.55 : 1.4, 7, dt); if (g < 0.9 || t > 0.9) { got = 1; A.at = t; if (ok || k === 'held') { b.by = S.me; S.hands = 'ball'; } else { fly(b.x + 2, b.y - d * 1.5, 0.14, 0.4, 0.3, () => { if (foe) { b.by = S.foe; } }); say(k === 'concede' ? undefined : ''); } } else if (foe) to(foe, b.x + (ok ? 1.6 : 0.6), b.y, 6); return; }
      if (k === 'try') { eye(1.6, 5, dt); if (me.x < 88) near(91); to(me, 104, me.y, 9); tilt(-0.12, dt); S.yaw += wrap(-S.yaw) * Math.min(1, 5 * dt); if (me.x > 98) eye(0.36, 12, dt); if (me.x > 100.4 && !over) { over = true; me.tx = null; me.v = 0.3; say(); celebrate(); T = t + 1; } }
      else if (ok && ['metres', 'break', 'on'].includes(k)) { eye(1.65, 6, dt); tilt(-0.1, dt); to(me, me.x + 5, me.y + d, 8); S.yaw += wrap(-S.yaw) * Math.min(1, 5 * dt); } else { me.tx = null; me.v *= 0.9; eye(0.4, 6, dt); lean(d * 0.25, dt); tilt(-0.05, dt, 3); if (ok && k === 'steal') say(); }
    };
  };
  const talk = () => { T = 1.6; const c = S.men[S.pins[i].slot]; return (dt, t) => { if (c) turn(c.x, c.y, 6, dt); if (S.eye0 < 1.5 && ok) eye(1.68, 3, dt); if (t > 0.3 && !A.x) { A.x = 1; if (k === 'penalty') { const f = S.men[REF]; if (f) { st(f, ST.SIGNAL); f.h = Math.atan2(me.y - f.y, me.x - f.x); } say(); } else if (ok) { if (k === 'lift') S.men.slice(0, 13).forEach(p => p && p !== me && st(p, ST.JOY)); if (S.kind === 'foe' && c && c === foe) st(c, ST.SAD); if (k === 'steal') say(); } else if (c && c !== foe) st(c, ST.SAD); } }; };
  A.step = ({ run, pass, kick, goal, tackle, wait, jump, ground, talk })[v](); const base = A.step, late = score ? 0.25 : 0.9; A.step = (dt, t) => { base(dt, t); if (BIG[k] && t > T - late) say(); }; A.end = () => T; S.act = A; S.over = () => A.t >= T; S.pitch0 = S.pitch;
}
const r2 = S => Math.sin(S.X * 12.9 + S.Y * 78.2);
export const point = (S, dy = 0, dp = 0) => { const p = S.men[S.me], a = S.yaw + dy, e = clamp(S.pitch + dp, -1.2, 1.1); return [p.x + Math.cos(a) * 10 * Math.cos(e), p.y + Math.sin(a) * 10 * Math.cos(e), S.eye + Math.sin(e) * 10]; };
