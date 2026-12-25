// Be a pro: a match decision seen from the field. This file puts the players in place for a moment, says where each choice
// sits on the field, and moves everyone when the choice is made. No DOM here, and nothing here can change a result:
// pro.js decides what happened, this file only shows it. pitch3d.js draws it, povui.js runs the screen.
// Metres, as in highlights.js: x runs 0 to 100 from your own try line, y runs 0 to 68 from your left touchline.
import { SKY_SCENES } from './data/prosky.js?v=20261225000756';
import { light } from './weather.js?v=20261225000756';
import { MEN, REF, F, ST, WIDE } from './highlights.js?v=20261225000756';
import { rng } from './rng.js?v=20261225000756';

const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot, ease = u => u * u * (3 - 2 * u), sat = v => clamp(v, 0, 1);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// Which scene a moment plays in. Anything not listed falls back on who has the ball (see sceneOf).
const SCENE = {
  ...SKY_SCENES,
  oneonone: 'clear', fbline: 'clear', footrace: 'clear', centrefend: 'clear', p_line_fb: 'clear', p_yard_free: 'clear', kickback: 'open', p_left2: 'edge',
  overlap: 'edge', p_edge: 'edge', p_edge_two: 'clear', wingtouch: 'edge', crossfield: 'set', p_left: 'edge', p_line_set: 'edge', p_line_chip: 'ground', p_late_off: 'close',
  closerange: 'close', slide: 'close', p_short: 'close', edgeline: 'close', corner: 'corner', hattrick: 'edge', taptap: 'close', lasttackle: 'set', forty: 'set', seventackle: 'set', fieldgoal: 'set', longshot: 'set', goldenkick: 'set', wetball: 'set', freeplay: 'set',
  offloadwing: 'held', p_yard_arm: 'held', p_short_push: 'held', heldup: 'held', secondphase: 'support', p_edge_support: 'support', bigshort: 'carry', scrumbase: 'scrum',
  cutout: 'ruck', dummyhalf: 'ruck', hookerlate: 'ruck', aerial: 'air', p_air: 'air', p_air_tap: 'air', bomb: 'air', inthelights: 'air', kickchase: 'chasekick',
  kickon: 'ground', p_air_loose: 'ground', p_loose: 'ground', kickline: 'ground', p_kickback: 'ground', penaltyshot: 'tee',
  cover: 'last', bigfoe: 'runat', jersey: 'away', p_scramble: 'away', swingback: 'line', goalline: 'line', goalpost: 'line', p_wall: 'line', p_goal_line: 'line', goaldefend: 'line',
  read: 'two', twoonone: 'two', lateintercept: 'two', ruck: 'grip', stripcall: 'grip', p_goal_strip: 'grip', markers: 'marker', kickpressure: 'marker', coldstart: 'runat', p_foe: 'runat', p_foe_ball: 'carry', p_foe_high: 'air', p_foe_word: 'foe', p_foe_edge: 'runat', p_left_again: 'edge', p_left_help: 'edge', p_target: 'runat',
  sledge: 'foe', debutnerves: 'foe', p_war: 'foe', scuffle: 'foe', refchat: 'ref', challenge: 'ref', p_bin: 'ref', p_plan: 'mate', debutant: 'mate', shuffle: 'mate', lasthitup: 'carry', lateplay: 'carry', p_late: 'carry', p_sore: 'help', knock: 'help', brokenboot: 'help',
  f_clear: 'clear', f_foe: 'clear', f_fast: 'ruck', f_counter: 'open', f_celebrate_steal: 'floored', f_makeup: 'away', f_head: 'mate', f_ref: 'ref', f_posts: 'group', f_party: 'party', f_party2: 'crowd', f_foeword: 'foe',
  n_scramble: 'close', n_wide: 'close', n_posts: 'close', cp_ref: 'ref', cp_posts: 'group', cp_two: 'group', cp_kid: 'mate', cp_blue: 'foe', huddle: 'group', captaincall: 'group', cruise: 'group', finalsnerves: 'crowd', reservestar: 'crowd', emptyground: 'crowd', crowdkid: 'crowd', lastten: 'crowd', kickoffcarry: 'carry',
};
export const sceneOf = mo => SCENE[mo.id] || (mo.on === 'd' ? 'runat' : mo.on === 'x' ? 'mate' : 'carry');

const last = n => n.split(' ').slice(1).join(' ') || n;
const BIG = { try: 'Try', assist: 'Try', concede: 'They score', fieldgoal: 'Field goal', twopoint: 'Two points', pengoal: 'Two points', penalty: 'Penalty', steal: 'Your ball', error: 'Knock on', turnover: 'Their ball' };

// mo: the moment on screen. M: the match record from pro.js. calm: no run-up, for people who turned motion off.
export function build(M, mo, { calm = false } = {}) {
  const m = M.m, us = m.t[M.side].on, them = m.t[1 - M.side].on, r = rng(`${m.seed}|pov|${mo.id}|${Math.round(m.clock)}`), d = /(on|to|at) (your|the) left/i.test(mo.t) ? -1 : /(on|to) (your|the) right/i.test(mo.t) ? 1 : r.chance(0.5) ? 1 : -1;
  const who = []; for (const [L, s] of [[us, M.side], [them, 1 - M.side]]) for (let i = 0; i < 13; i++) { const p = L[i] && m.P[L[i]]; who.push(p ? { id: L[i], side: s, no: m.num[L[i]] || i + 1, name: last(p.name), fwd: i >= 7, look: p.look } : null); } who.push({ side: 2, no: 0, name: '' });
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
    case 'ground': { const D = mo.on === 'd'; S.X = mo.id === 'p_kickback' || mo.id === 'kickline' ? clamp(X, 4, 9) : clamp(X, D ? 8 : 10, 95); put(me, 0, 0, { h: 0, v: 5.5 }); put(foe, D ? 7.2 : 6.4, -d * 1.6, { v: 5 }); opp(D ? 9 : 8.5, d * 4, { v: 5 }, true); put(mate, -0.6, d * 4, { h: 0, v: 5 }); S.ball = { x: S.X + 3.6, y: S.Y + d * 0.3, z: 0.25, by: -1 }; S.hands = 'open'; S.pitch = -0.22; gap(8, d * 2); S.loose = 1; break; }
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
  S.clip = { n: 1, dur: 0, men: new Float32Array(MEN * F).fill(-1), ball: new Float32Array(4), cam: new Float32Array(2), cuts: [], marks: [], who, wet: m.wet, light: light(m), k: { poss: 0 }, pov: { me, look: [0, 0, 0], hands: S.hands, eye: S.eye, roll: 0 } };
  S.pins = mo.ch.map(ch => pinFor(S, ch, pins, names, mo)); S.mo = mo;
  // the last second before the choice: everyone starts where they came from
  if (!calm) { for (const p of S.men) if (p) { p.x -= Math.cos(p.h) * p.v; p.y -= Math.sin(p.h) * p.v; } if (S.air) S.ball.z += 5; if (S.loose) S.ball.x -= 3; } S.lead = calm ? 0 : 1;
  write(S); return S;
}

// What a choice does with the ball or the body. Drives both the tag's place on the field and the movement afterwards.
export function verb(S, ch, names, mo) {
  const a = ch[1], has = (...k) => k.some(x => a.includes(x)), named = names.mate && ch[0].includes(names.mate), k = S.kind;
  if (['foe', 'ref', 'mate', 'help', 'group', 'party', 'floored', 'crowd'].includes(k)) return 'talk';
  if (k === 'tee' && has('kickGoal')) return 'goal'; if (ch[3] === 'fieldgoal' || ch[3] === 'twopoint') return has('pass') ? 'pass' : 'goal'; if (ch[3] === 'pengoal' && has('kickGoal')) return 'goal';
  if (S.air) return has('jump', 'acc') || (mo.on !== 'd' && has('hand')) || /chest|full/i.test(ch[0]) ? 'jump' : has('tack') ? 'tackle' : 'wait';
  if (mo.on === 'd' && !S.loose || ['last', 'runat', 'away', 'line', 'two', 'grip', 'marker'].includes(k)) return has('tack', 'str', 'acc') || (has('pace') && ch[3] !== 'save') ? 'tackle' : ['steal', 'try'].includes(ch[3]) ? 'tackle' : 'wait';
  if (S.loose) return has('kickGen') || /soccer|toe it/i.test(ch[0]) ? 'kick' : /mate|wrap/i.test(ch[0]) || named ? 'pass' : /roll dead|goes/i.test(ch[0]) ? 'wait' : 'ground';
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
    if (!p) return; p.ss += dt; if (DOWNISH.includes(p.st) && !p.slide) { p.v *= Math.exp(-5 * dt); } else if (p.st === ST.HELD || p.st === ST.GRIP) { p.v *= Math.exp(-7 * dt); }
    else if (p.tx !== null) { const h = Math.atan2(p.ty - p.y, p.tx - p.x), far = hyp(p.tx - p.x, p.ty - p.y); p.h += clamp(wrap(h - p.h), -7 * dt, 7 * dt); p.v += clamp(Math.min(p.top, far * 3) - p.v, -14 * dt, 10 * dt); if (far < 0.12) { p.v = 0; } }
    else if (A && !p.slide) p.v *= Math.exp(-2.2 * dt); // nowhere to be: ease up
    p.x += Math.cos(p.h) * p.v * dt; p.y += Math.sin(p.h) * p.v * dt; p.dist += Math.abs(p.v) * dt;
    if (p !== a && p.st === 0 && hyp(p.x - a.x, p.y - a.y) < 0.75) { const k = Math.atan2(p.y - a.y, p.x - a.x); p.x = a.x + Math.cos(k) * 0.75; p.y = a.y + Math.sin(k) * 0.75; }
  });
  a.x = clamp(a.x, -5, S.cap ?? 106.5); a.y = clamp(a.y, 0.4, 67.6); if (S.capMate && b.by === S.mate) { const q = S.men[S.mate]; q.x = Math.min(q.x, S.capMate); } // short of the line means short of the line
  if (b.f) { b.f.t += dt; const u = sat(b.f.t / b.f.T); b.x = b.f.x0 + (b.f.x1() - b.f.x0) * u; b.y = b.f.y0 + (b.f.y1() - b.f.y0) * u; b.z = b.f.z0 + (b.f.z1 - b.f.z0) * u + b.f.up * 4 * u * (1 - u); if (u >= 1) { const e = b.f.end; b.f = null; e?.(); } }
  else if (b.by < 0 && !A) { if (S.air) b.z = Math.max(2.2, b.z - 5 * dt); if (S.loose) b.x += 3 * dt; }
  write(S);
}
function write(S) {
  const c = S.clip; S.men.forEach((p, i) => { const q = i * F; if (!p) { c.men[q + 4] = -1; return; } c.men[q] = p.x; c.men[q + 1] = p.y; c.men[q + 2] = p.h; c.men[q + 3] = p.v; c.men[q + 4] = p.st; c.men[q + 5] = p.ss; c.men[q + 6] = p.dist; });
  const b = S.ball, h = b.by >= 0 && S.men[b.by]; c.ball[0] = h ? h.x : b.x; c.ball[1] = h ? h.y : b.y; c.ball[2] = h ? 1 : b.z; c.ball[3] = h ? b.by : -1; c.pov.hands = b.by === S.me ? 'ball' : S.hands === 'ball' ? 'open' : S.hands; c.pov.eye = S.eye; c.pov.roll = S.roll; c.pov.arms = S.arms || ''; c.pov.swing = S.swing || 0; c.pov.boot = S.boot || 0; c.pov.kickYaw = S.yaw; c.pov.zoom = S.zoom || 0; c.pov.tee = S.kind === 'tee' && !S.act?.kicked;
}
// Where a choice is right now, for its tag.
export function pinAt(S, p) { if (p.ball) return [S.ball.x, S.ball.y, S.ball.z + 0.35]; if (p.slot !== undefined && S.men[p.slot]) { const m = S.men[p.slot]; return [m.x, m.y, m.st === ST.DOWN ? 1 : 2.02]; } return [p.x, p.y, p.z]; }

// ---------- what happens next ----------
// i: the choice. o: the result pro.js returned. Sets S.act; S.over() turns true when the play is over.
// Two rules keep it honest. The ball only changes hands when someone reaches it (get) or it is thrown to them (send), and
// ground is only skipped behind a dip to black (skip), with whoever has the ball already running.
export function act(S, i, o, names) {
  const ch = S.mo.ch[i], v = S.pins[i].v, ok = o.ok, k = o.kind, me = S.men[S.me], mate = S.men[S.mate], foe = S.men[S.foe], b = S.ball, d = S.d;
  const A = { t: 0, T: Infinity }; S.big = ''; S.fade = 0; S.act = A; S.over = () => A.t >= A.T;
  S.cap = k === 'try' ? 106.5 : Math.max(98.4, me.x); S.capMate = ok && !['try', 'assist'].includes(k) && mate ? Math.max(98.4, mate.x) : 0;
  const idx = p => S.men.indexOf(p), gap = (p, q) => hyp(p.x - q.x, p.y - q.y), foes = () => S.men.slice(13, 26).filter(Boolean), closest = (q, not = []) => foes().filter(p => !not.includes(p)).sort((p, c) => gap(p, q) - gap(c, q))[0];
  const to = (p, x, y, top = 7) => { if (p) { p.tx = x; p.ty = y; p.top = top; if (DOWNISH.includes(p.st) || p.st === ST.JUMP) { p.st = 0; p.ss = 0; } } }, st = (p, s) => { if (p && p.st !== s) { p.st = s; p.ss = 0; } }, halt = p => { if (p) { p.tx = null; p.slide = 0; } };
  const say = t => { if (!S.big) S.big = t ?? BIG[k] ?? ''; }, finish = (extra = 0.9) => { if (A.T === Infinity) { if (BIG[k]) say(); A.T = A.t + extra; } };
  // the camera
  const eye = (z, rate, dt) => { S.eye += (z - S.eye) * Math.min(1, rate * dt); }, turn = (x, y, rate, dt) => { S.yaw += wrap(Math.atan2(y - me.y, x - me.x) - S.yaw) * Math.min(1, rate * dt); }, tilt = (p, dt, rate = 5) => { S.pitch += (p - S.pitch) * Math.min(1, rate * dt); }, lean = (r, dt) => { S.roll += (r - S.roll) * Math.min(1, 6 * dt); };
  const ahead = (dt, rate = 5) => { S.yaw += wrap(-S.yaw) * Math.min(1, rate * dt); }, watch = (dt, rate = 6) => { const c = S.clip.ball, far = hyp(c[0] - me.x, c[1] - me.y); A.look = b.by === S.me ? 0 : sat((far - 6) / 15); if (far > 0.8) { turn(c[0], c[1], rate, dt); tilt(clamp(Math.atan2(c[2] - S.eye, Math.max(1.5, far)), -0.4, 0.62), dt, rate); } };
  const floor = (dt, p) => { eye(0.42, 7, dt); lean(d * 0.4, dt); tilt(0.1, dt, 4); if (p && gap(p, me) > 0.6) turn(p.x, p.y, 3, dt); }, stand = dt => { eye(1.68, 5, dt); lean(0, dt); };
  // the ball
  const hands = () => [me.x + Math.cos(S.yaw) * 0.55, me.y + Math.sin(S.yaw) * 0.55, Math.max(0.3, S.eye - 0.5)];
  const send = (x1, y1, z1, T, up, end) => { const h = b.by >= 0 && S.men[b.by], g = f => (typeof f === 'function' ? f : () => f), [x0, y0, z0] = h === me ? hands() : h ? [h.x + Math.cos(h.h) * 0.4, h.y + Math.sin(h.h) * 0.4, 1.05] : [b.x, b.y, b.z]; b.by = -1; b.x = x0; b.y = y0; b.z = z0; b.f = { x0, y0, z0, x1: g(x1), y1: g(y1), z1, T, up, t: 0, end }; };
  const give = p => { b.f = null; b.by = idx(p); if (p === me) S.hands = 'ball'; }, throwTo = (p, T, up = 0.25, z = 1.1) => send(() => p.x + Math.cos(p.h) * 0.4, () => p.y + Math.sin(p.h) * 0.4, z, T, up, () => give(p));
  // p goes after a ball that is on the ground or coming down, and has it once it is in reach
  const get = (p, top = 8.5) => { if (!p || b.by === idx(p)) return true; const x = b.f ? b.f.x1() : b.x, y = b.f ? b.f.y1() : b.y; if (hyp(p.x - x, p.y - y) > 0.35) to(p, x, y, top); else if (b.f) p.tx = null; if (hyp(p.x - b.x, p.y - b.y) < 0.95 && b.z < 2.3) { give(p); return true; } return false; };
  const settle = dt => { if (b.by < 0 && !b.f && b.z > 0.14) b.z = Math.max(0.14, b.z - 4 * dt); };
  // a dip to black that carries everyone `dx` metres down the field with p, for the long middle of a run
  const skip = (p, x) => { if (!A.veil) A.veil = { t: 0, p, x }; };
  const veil = dt => { const q = A.veil; if (!q || q.off) { S.fade = 0; return; } q.t += dt; S.fade = q.t < 0.2 ? q.t / 0.2 : Math.max(0, 1 - (q.t - 0.26) / 0.24);
    if (q.t >= 0.2 && !q.done) { q.done = 1; S.cut++; const dx = q.x - q.p.x, way = Math.sign(dx); S.men.forEach((m, j) => { if (!m) return; m.x += dx; if (m.tx !== null) m.tx = clamp(m.tx + dx, -4, 104); if (m !== q.p && m !== me && (m.x - q.p.x) * way > -1) { m.x = q.p.x - way * (3 + (j % 5) * 1.3); if (way > 0 ? j < 13 : j >= 13) m.x -= way; m.h = way > 0 ? 0 : PI; m.v = 6; st(m, 0); } if (m === q.p || DOWNISH.includes(m.st)) return; to(m, q.p.x + way * 12, m.y + (q.p.y - m.y) * 0.4, 6.6); }); b.x += dx; }
    if (q.t > 0.5) q.off = 1; };
  const cheer = us => { S.men.forEach((p, j) => { if (!p || p === me || j === REF || p.st === ST.DOWN) return; halt(p); st(p, (j < 13) === us ? ST.JOY : ST.SAD); }); };
  // p runs it in and grounds the ball. way: 1 at their line, -1 at yours
  const runIn = (p, way) => { let on = 0; return dt => {
    if (A.T < Infinity) return; const line = way > 0 ? 100 : 0, left = (line - p.x) * way; if (!on) on = A.t; if (left > 37 - on * 6 && A.t - on > 0.75) skip(p, line - way * 14);
    if (left > 1.3) to(p, line + way * 4, p.y + (p === me ? 0 : d * 0.3), p === me ? 9.6 : 9.2); else if (p !== me && p.st !== ST.DIVE && left > -0.4) { st(p, ST.DIVE); p.slide = 1; p.v = Math.max(p.v, 6); }
    if (p === me && left < 2.4) { eye(0.38, 10, dt); tilt(-0.3, dt, 7); S.arms = 'ground'; }
    if (left < -0.7) { halt(p); p.v = 0.4; if (p !== me) st(p, ST.DOWN); cheer(way > 0); finish(1.2); }
  }; };
  const beaten = c => { const r = runIn(c, -1); return dt => { r(dt); watch(dt, 5); }; };
  const chasers = (p, side = 1) => { for (const c of (side > 0 ? foes() : S.men.slice(0, 13).filter(q => q && q !== me))) if (c !== p && !c.beat && c.st === 0 && gap(c, p) < 16) to(c, p.x - side * 1.5, p.y + (c.y - p.y) * 0.5, 6.6); };
  // someone is brought to ground by the nearest man, who has to get there first
  const drag = (p, men) => { let at = 0; return () => { if (!at) { men.forEach((c, j) => c && to(c, p.x + 0.35, p.y + (j ? -0.5 : 0.45), 7.2)); if (men.some(c => c && gap(c, p) < 1.2)) { at = A.t; halt(p); men.forEach(c => { if (c && gap(c, p) < 2) { halt(c); st(c, ST.GRIP); } }); if (p !== me) st(p, ST.HELD); } } else if (A.t - at > 0.4) { men.forEach(c => { if (c && c.st === ST.GRIP) st(c, ST.TACKLE); }); if (p !== me) st(p, ST.DOWN); } return at && A.t - at; }; };

  // ----- the ball in your hands
  const run = () => {
    const pin = S.pins[i], side = Math.sign((pin.slot !== undefined ? me.y + d : pin.y ?? me.y + d) - me.y) || d, away = ok && ['try', 'break', 'near', 'on', 'assist'].includes(k), stop = ok && k !== 'try' ? Math.min(98.4, Math.max(95, me.x + 1.6)) : 200; let mine = b.by === S.me, tk = null, home = null, t0 = 0, thrown = 0;
    return (dt, t) => {
      if (!mine) { // it has to come to you first
        if (b.by === S.mate && mate) { S.hands = 'open'; if (!thrown && t > 0.2) { thrown = 1; if (ok || k === 'held') throwTo(me, 0.5, 0.35); else send(Math.min(me.x + 4, S.cap - 0.4), me.y - d * 2, 0.14, 0.6, 0.6); } if (thrown && !ok && k !== 'held' && t > 1) { watch(dt); finish(0.7); } to(me, me.x + 4, me.y + d * 0.4, 7); watch(dt, 8); }
        else { get(me, 5.5); tilt(-0.5, dt, 6); eye(1.15, 6, dt); }
        if (b.by === S.me) { mine = true; t0 = t; S.hands = 'ball'; } return;
      }
      const u = t - t0; if (A.T < Infinity && !home) return;
      if (away && me.x > stop - 1.6) { if (!tk) { const low = foes().filter(q => DOWNISH.includes(q.st) || q.st === ST.TACKLE), n1 = closest(me, low) || closest(me), n2 = closest(me, [...low, n1]); tk = drag(me, [n1, n2]); A.late = u; A.n = n1; } const h = tk(); if (!h) { to(me, stop, me.y, 4); ahead(dt); if (u - A.late > 1.8) finish(0.4); } else { S.arms = 'hug'; floor(dt, A.n); if (h > 0.9) finish(0.4); } return; } // up to their line, and no further
      if (away) {
        stand(dt); if (u < 0.45) { to(me, me.x + 3, me.y + side * 2.4, 7.5); lean(-side * 0.13, dt); } else if (!home) to(me, 104, me.y + side * 0.2, 9);
        for (const p of foes()) if (!p.beat && p.st === 0) { const g = gap(p, me), front = p.x > me.x - 0.3; if (front && g < 1.9 && u > 0.12) { p.beat = 1; halt(p); p.h = Math.atan2(me.y - side * 1.3 - p.y, me.x - p.x); st(p, ST.TACKLE); } else if (front && g < 10) to(p, me.x + 1.2, me.y - side * 1.1, 5.6); else if (!front) to(p, me.x, me.y, 6.6); }
        if (!A.T || A.T === Infinity) { S.yaw += wrap(clamp(wrap(me.h), -0.5, 0.5) * 0.6 - S.yaw) * Math.min(1, 5 * dt); if (S.arms !== 'ground') tilt(-0.1, dt); }
        if (k === 'try') { if (u > 0.9) { home ||= runIn(me, 1); home(dt); } } else if (u > 1.7) finish(0.4);
      } else if (ok && u < (k === 'pengoal' ? 0.5 : 0.75) && u + 0.01 > 0) { stand(dt); to(me, me.x + 3, me.y + side * 0.6, 6.5); ahead(dt); foes().slice(0, 3).forEach(p => gap(p, me) < 9 && p.x > me.x && to(p, me.x + 0.8, me.y, 4)); }
      else {
        if (!tk) { const n1 = closest(me), n2 = closest(me, [n1]); tk = drag(me, [n1, n2]); A.n = n1; } const h = tk();
        if (!h) { to(me, me.x + 3, me.y + side * 0.4, 5); ahead(dt, 3); if (u > 2.6) finish(0.5); return; }
        S.arms = 'hug'; floor(dt, A.n); if ((k === 'error' || k === 'turnover') && !A.x && h > 0.12) { A.x = 1; S.hands = 'open'; send(me.x + 1.9, me.y + d * 1.5, 0.14, 0.5, 0.5); say(); } if (h > 1) finish(0.45);
      }
    };
  };
  const pass = () => {
    const p = mate, side = Math.sign(wrap(Math.atan2((p?.y ?? 0) - me.y, (p?.x ?? 0) - me.x) - S.yaw)) || d; let gone = 0, mine = b.by === S.me, t0 = 0, inn = null, tk = null, ran = 0;
    return (dt, t) => {
      if (!p) return finish(0.4); if (!mine) { get(me, 6); watch(dt, 6); eye(1.2, 6, dt); if (b.by === S.me) { mine = true; t0 = t; } return; }
      const u = t - t0; stand(dt); if (!ran) { ran = 1; p.top = 7; } if (b.by !== S.mate && !A.miss) to(p, p.x + 3, p.y + (p.y > me.y ? 0.2 : -0.2), 6.5); if (me.tx === null || u < 0.4) to(me, me.x + 3, me.y, 4.5);
      if (u < 0.34) { S.swing = side * sat(u / 0.34); turn(p.x, p.y, 10, dt); tilt(-0.12, dt); return; }
      if (!gone) { gone = 1; S.hands = 'open'; const far = gap(p, me); if (ok || k === 'held') throwTo(p, clamp(far / 14, 0.28, 0.75), clamp(far / 16, 0.15, 0.6)); else send(p.x + 1.2, p.y + side * 1.9, 0.14, clamp(far / 12, 0.4, 0.8), 0.7, () => { A.miss = t; say(); }); }
      S.swing = side * Math.max(0, 1 - (u - 0.34) * 2.2); if (u > 1 && S.hands === 'open') S.hands = ''; if (A.T === Infinity || !inn) watch(dt, 7);
      if (A.miss) { const c = closest(b, []); settle(dt); if (k === 'concede') { if (get(c)) { inn ||= beaten(c); inn(dt); } } else { to(p, b.x, b.y, 4); get(c, 6.5); if (A.t - A.miss > 1.1 || b.by >= 0) finish(0.7); } return; }
      if (b.by !== S.mate) return; A.c0 ||= t; const w = t - A.c0;
      if (k === 'assist') { chasers(p); if (w < 0.35) { to(p, p.x + 4, p.y, 7.5); return; } inn ||= runIn(p, 1); inn(dt); to(me, p.x - 3, p.y - side * 3, 7.5); }
      else if (['metres', 'held', 'nothing'].includes(k)) { tk ||= drag(p, [closest(p)]); const h = tk(); if (!h) to(p, p.x + 4, p.y, 6); if (h > 0.9 || w > 2.8) finish(0.4); }
      else if (p.x > 93.5) { tk ||= drag(p, [closest(p)]); const h = tk(); if (!h) to(p, Math.min(98, p.x + 3), p.y, 3.5); if (h > 0.9 || w > 3.4) finish(0.4); }
      else { to(p, 96, p.y + side * 0.3, 8.5); for (const c of foes()) if (!c.beat && gap(c, p) < 2 && c.x > p.x - 0.5) { c.beat = 1; halt(c); st(c, ST.TACKLE); } to(me, p.x - 2, p.y - side * 3, 7.5); if (w > 1.5) finish(0.4); }
    };
  };
  const kick = () => {
    const score = k === 'assist' || k === 'try', out = ok && /40\/20|for the line/i.test(ch[0]), far = /40\/20/.test(ch[0]), got = k === 'try' ? me : mate, high = !S.loose && /high|bomb|corner|cross|winger|spiral|long|40|chip|field|early kick|back|over|away/i.test(ch[0]), room = Math.max(3, 101 - me.x), T = out ? 2.3 : high ? 1.9 : 1.15;
    // it comes down where the chaser can be, not where it looks best
    const reach = high ? 14 : 8.5, len = Math.min(score ? reach : high ? 24 : 12, room), x1 = out ? (far ? Math.max(82, me.x + 40) : 89) : me.x + len, y1 = out ? (far ? 34 + d * 29 : 34 + d * 36.5) : clamp(k === 'assist' && mate ? mate.y + Math.sign(mate.y - me.y || d) * 0.8 : me.y + d * (score ? 0.8 : 5), 2.5, 65.5); let gone = 0, X1 = x1, Y1 = y1, mine = b.by === S.me || S.loose || S.kind === 'tee', c = null, inn = null, t0 = 0;
    return (dt, t) => {
      if (!mine) { get(me, 6); if (b.by === S.me) { mine = true; t0 = t; } return; } const u = t - t0;
      if (!gone && S.loose && hyp(b.x - me.x, b.y - me.y) > 0.8) { to(me, b.x, b.y, 7.5); watch(dt, 6); t0 = t; return; } // run up to a ball on the ground
      if (out && !gone) turn(x1, y1, 9, dt); if (u < 0.24) { tilt(-0.62, dt, 11); if (b.by === S.me && !A.drop) { A.drop = 1; const h = [Math.cos(S.yaw), Math.sin(S.yaw)]; S.hands = 'open'; send(() => me.x + h[0] * 0.75, () => me.y + h[1] * 0.75, 0.35, 0.24, 0); } S.boot = u / 0.24 * 0.5; return; }
      S.boot = u < 0.62 ? 0.5 + (u - 0.24) / 0.38 * 0.5 : 0; if (!gone) { gone = 1; b.f = null; if (!ok) { c = foes().filter(p => p !== foe || k !== 'concede').sort((p, q) => hyp(p.x - x1, p.y - y1) - hyp(q.x - x1, q.y - y1))[0]; const q = hyp(x1 - c.x, y1 - c.y), m = Math.min(1, 6.5 * T * 0.8 / Math.max(0.1, q)); X1 = clamp(c.x + (x1 - c.x) * m, me.x + 4, 104); Y1 = clamp(c.y + (y1 - c.y) * m, 2, 66); } send(X1, Y1, out ? 0.16 : high ? (score ? 1.5 : 1.4) : 0.16, T, out ? 11 : high ? 7.5 : 0.35, () => { A.land = A.t; }); if (score) to(got, x1, y1, 10.5); c ||= foes().sort((p, q) => hyp(p.x - x1, p.y - y1) - hyp(q.x - x1, q.y - y1)).find(p => p !== foe) || foe; S.hands = ''; }
      if (k === 'try') { if (!A.has) { if (A.land && b.z > 0.16) settle(dt); if (u < T * 0.7 ? to(me, x1, y1, 9.5) : get(me, 10.5)) { A.has = t; S.hands = 'ball'; } else { S.hands = u > T * 0.75 ? 'open' : ''; watch(dt, 7); if (b.z < 0.5 && gap(me, b) < 2) eye(1.05, 6, dt); } if (c) to(c, x1 + 1.5, y1 - d * 2.5, 6); } else { if (t - A.has < 0.35) { stand(dt); ahead(dt); tilt(-0.1, dt); to(me, me.x + 5, me.y, 8); } else { inn ||= runIn(me, 1); if (S.arms !== 'ground') { stand(dt); ahead(dt); tilt(-0.1, dt); } inn(dt); chasers(me); } } return; }
      watch(dt, 7);
      if (k === 'assist') { if (!A.has) { settle(dt); if (high && u > T - 0.32 && u < T + 0.1 && gap(got, { x: x1, y: y1 }) < 2.5) got.lift = 1; if (get(got, 10.5)) A.has = t; if (c) to(c, x1 + 0.6, y1 - d * 1.8, 7); } else if (t - A.has < 0.55) to(got, got.x + 4, got.y, 5.5); else { inn ||= runIn(got, 1); inn(dt); chasers(got); } to(me, x1 - 6, me.y, 6); return; }
      if (out) { if (u > T * 0.45) A.look = 2; // one bounce in the field and over the sideline for a 40/20; straight over it from a penalty
        if (c) to(c, x1 + 9, clamp(y1 - d * 8, 3, 65), 6); if (A.land && !A.roll) { A.roll = 1; send(x1 + (far ? 5 : 1.5), 34 + d * (far ? 36.4 : 38.5), 0.14, far ? 0.95 : 0.6, far ? 1.7 : 0.5, () => { say(far ? '40/20' : 'Touch'); cheer(true); finish(1.1); }); } else if (A.roll) settle(dt); return; }
      if (ok) { settle(dt); if (A.land && !A.roll) { A.roll = 1; send(clamp(x1 + 5, 5, k === 'metres' ? 104 : 96), clamp(y1 + d * 2, 2, 66), 0.14, 0.9, 0.7); } if (k === 'break' || k === 'near' || k === 'on') { if (mate && A.roll && t - A.land > 0.2) get(mate, 9); else to(mate, x1 + 2, y1, 9.5); if (b.by === S.mate || (A.land && t - A.land > 2)) finish(0.8); } else { to(c, x1 + 5, y1 + d * 2, 5.5); if (A.land && t - A.land > 1) finish(0.5); } }
      else { settle(dt); if (high && !A.has && c && u > T - 0.3 && u < T && gap(c, { x: X1, y: Y1 }) < 1.5) c.tx = null; if (get(c, 8.6)) { A.has ||= t; if (t - A.has > 0.15) { if (k === 'concede') { inn ||= beaten(c); inn(dt); } else { to(c, c.x - 5, c.y, 5); finish(0.8); } } } if (u > 5) finish(0.3); }
    };
  };
  const goal = () => {
    let gone = 0; const tee = S.kind === 'tee' || b.by < 0, far = hyp(100 - me.x, 34 - me.y), aim = Math.atan2(34 - me.y, 100 - me.x);
    return (dt, t) => {
      const near = hyp(b.x - me.x, b.y - me.y); if (!gone) { S.yaw += wrap(aim - S.yaw) * Math.min(1, 8 * dt); tilt(-0.72, dt, 7); }
      if (!gone && b.by >= 0 && b.by !== S.me) { if (!A.fed) { A.fed = 1; throwTo(me, 0.45); } return; }
      if (!gone && tee && !A.drop && near > 0.95 && t < 1.6) { to(me, b.x, b.y, 4.2); A.kk = t + 0.02; return; }
      if (!tee && b.by === S.me && !A.drop) { A.drop = 1; A.kk = t + 0.26; S.hands = 'open'; send(() => me.x + Math.cos(aim) * 0.75, () => me.y + Math.sin(aim) * 0.75, 0.22, 0.24, 0); return; }
      const u = t - (A.kk || 0); if (u < 0) return; if (tee) { me.tx = null; me.v *= 0.8; } S.boot = u < 0.16 ? 0.2 + u / 0.16 * 0.3 : u < 0.55 ? 0.5 + (u - 0.16) / 0.39 * 0.5 : 0; if (u < 0.16) return;
      if (!gone) { gone = 1; halt(me); S.hands = ''; b.f = null; const T = clamp(far / 17, 1.5, 2.6), wide = ok ? r2(S) * 1.3 : (r2(S) > 0 ? 1 : -1) * 4.8, ex = 7, a = Math.atan2(34 + wide - b.y, 100 - b.x), L = hyp(34 + wide - b.y, 100 - b.x) + ex; send(b.x + Math.cos(a) * L, b.y + Math.sin(a) * L, 5.6, T, clamp(far / 6, 4, 8), () => { say(ok ? undefined : 'Missed'); cheer(ok); finish(1); }); }
      watch(dt, 6);
    };
  };

  // ----- them with the ball
  const tackle = () => {
    let c = b.by >= 13 ? S.men[b.by] : foe, hit = 0, inn = null, home = null; const away = S.kind === 'away', caught = b.by >= 13;
    return (dt, t) => {
      if (!c) return finish(0.4);
      if (!caught && !A.has) { if (!A.fall) { A.fall = 1; if (b.z > 2) throwTo(c, 0.7, 0, 1.9); } if (b.by !== S.foe && !b.f) get(c, 7); if (b.f && c.st !== ST.JUMP && b.f.t > 0.3) { halt(c); st(c, ST.JUMP); } if (b.by === S.foe) { A.has = t; st(c, 0); } to(me, c.x - 1.6, c.y, 6); watch(dt, 6); return; } // hit them once they have it, not before
      const g = gap(c, me); if (A.T < Infinity && !home) { if (ok) floorT(dt); return; }
      if (!hit) { S.arms = g < 2.6 ? 'hug' : ''; to(me, c.x, c.y, away ? 10.5 : 6.5); if (!away && c.st === 0) to(c, me.x - 0.2, me.y + (ok ? 0 : d * 1.5), 6.2); else if (away) to(c, -3, c.y, 7.2); turn(c.x, c.y, 8, dt); tilt(-0.14, dt); if (g < (ok ? 1.05 : 1.5) || t - (A.has || 0) > 2) { hit = t; halt(me); me.v = 0.5; if (ok || k === 'penalty' || k === 'error') { halt(c); st(c, ST.HELD); } } return; }
      const u = t - hit; if (g > 2 && S.arms === 'hug') { S.arms = ''; if (S.hands === 'open') S.hands = ''; } if (ok || k === 'error') { const a = Math.atan2(c.y - me.y, c.x - me.x); c.h += clamp(wrap(a + d * 0.5 - c.h), -6 * dt, 6 * dt); if (g < 1.45) { c.x += Math.cos(a) * 2.6 * dt; c.y += Math.sin(a) * 2.6 * dt; } } // driven back and turned, so he falls away from you
      if (ok) {
        if (!home) floorT(dt); if (u > 0.4) st(c, ST.DOWN);
        if (k === 'steal' || k === 'try') { if (u > 0.55 && !A.x) { A.x = 1; send(() => hands()[0], () => hands()[1], 0.7, 0.28, 0.25, () => give(me)); } if (b.by === S.me) { A.mine ||= t; if (k === 'steal') finish(1); else { if (S.arms !== 'ground') { stand(dt); ahead(dt, 6); tilt(-0.1, dt); } if (t - A.mine > 0.4) { home ||= runIn(me, 1); home(dt); chasers(me); } else to(me, me.x + 4, me.y, 8); } } }
        else if (k === 'loose') { if (u > 0.5 && !A.x) { A.x = 1; send(c.x + 1, c.y + d * 1.1, 0.14, 0.45, 0.5); } if (u > 1.2) finish(0.4); }
        else if (u > 1) finish(0.4);
      } else if (k === 'penalty') { eye(1.1, 5, dt); turn(c.x, c.y, 6, dt); if (u > 0.5) { st(c, ST.DOWN); if (!S.men[REF]) S.men[REF] = { x: c.x + 5, y: c.y + d * 4, h: PI, v: 4, st: 0, ss: 0, dist: 0, tx: null, ty: null, top: 5 }; const f = S.men[REF]; if (u < 1.1) to(f, c.x + 2.4, c.y + d * 1.6, 6); else { halt(f); f.v = 0; f.h = Math.atan2(me.y - f.y, me.x - f.x); st(f, ST.SIGNAL); turn(f.x, f.y, 5, dt); finish(1); } } }
      else if (k === 'error') { floor(dt, c); finish(1); }
      else { if (!inn) { if (u < 0.3) st(me, 0); } floor(dt); if (k === 'concede') { c.beat = 1; inn ||= beaten(c); inn(dt); } else { to(c, c.x - 6, c.y + d * 0.5, 7.5); turn(c.x, c.y, 5, dt); if (u > 1.2) finish(0.3); } }
      function floorT(q) { eye(0.68, 6, q); lean(-d * 0.2, q); if (gap(c, me) > 0.5) turn(c.x, c.y, 6, q); tilt(-0.12, q); }
    };
  };
  const wait = () => {
    const h = mate; let c = b.by >= 13 ? S.men[b.by] : foe, inn = null, tk = null;
    return (dt, t) => {
      if (b.by < 13 && !A.has) { // a ball nobody has yet
        if (S.air && !A.x) { A.x = 1; send(ok ? b.x + 0.4 : b.x + 0.9, b.y, ok ? 0.2 : 1.6, 0.75, 0, () => { if (ok) send(clamp(b.x - 5, -6, 104), b.y + d, 0.14, 0.9, 1); }); }
        else if (S.loose && ok && !A.x) { A.x = 1; send(Math.max(-5, b.x - 9), b.y + d * 0.6, 0.14, 1.5, 0); }
        watch(dt, 5); if (ok) { to(c, b.x + 1.5, b.y, 5); if (t > 1.9) finish(0.6); } else { settle(dt); to(me, me.x + 0.5, me.y, 2); if (get(c, 8)) { A.has = t; c.beat = 1; } if (t > 4) finish(0.2); } return;
      }
      if (!c) return finish(0.4);
      if (ok) { turn(c.x, c.y, 6, dt); tilt(-0.1, dt); tk ||= drag(c, [h || me]); const u = tk(); if (!u) { to(c, me.x + 1.6, me.y + d * 0.8, 4.6); to(me, me.x + 0.8, me.y, 2); } if (u > 0.5 && (k === 'steal' || k === 'try') && !A.x) { A.x = 1; send(() => hands()[0], () => hands()[1], 1, 0.4, 0.4, () => give(me)); } if (k === 'try' && b.by === S.me) { inn ||= runIn(me, 1); if (S.arms !== 'ground') { ahead(dt, 6); } inn(dt); } else if (u > 1.1) finish(0.5); if (t > 3.2 && k !== 'try') finish(0.2); }
      else if (k === 'concede') { inn ||= beaten(c); inn(dt); } else { if (!A.side) A.side = Math.sign(c.y - me.y) || -d; to(c, me.x - 8, me.y + A.side * 2.2, 7.6); turn(c.x, c.y, 6, dt); tilt(-0.1, dt); if (t - (A.has || 0) > 1.4) finish(0.4); }
    };
  };

  // ----- the ball belongs to nobody
  const jump = () => {
    const mine = ok || k === 'error'; let inn = null, up = 0;
    return (dt, t) => {
      if (S.kind === 'chasekick' && !A.near) { to(me, b.x, b.y, 9); watch(dt, 7); if (hyp(b.x - me.x, b.y - me.y) < 2.4 || t > 1.4) A.near = t; else return; }
      if (!up) { up = t; send(() => (mine ? hands()[0] : foe ? foe.x : me.x + 1), () => (mine ? hands()[1] : foe ? foe.y : me.y), 2.25, 0.6, 0, () => { if (k === 'error') { S.hands = 'open'; send(me.x + 1.4, me.y + d * 1.1, 0.14, 0.6, 0.15); say(); } else if (!ok) { if (foe) give(foe); } else if ((k === 'assist' || k === 'on') && mate) { throwTo(mate, 0.5, 0.5); } else give(me); }); }
      const u = t - up, w = sat(u / 1.05); if (S.arms !== 'ground') S.eye = S.eye0 + Math.sin(w * PI) * 0.8; if (w < 1) to(me, me.x + 1.2, me.y, 2.6);
      if (foe && u < 0.85) { halt(foe); foe.v = Math.min(foe.v, 1); st(foe, ST.JUMP); } else if (foe && foe.st === ST.JUMP) st(foe, 0);
      if (b.by === S.me) { A.has ||= t; S.hands = 'ball'; if (k === 'try') { if (w >= 1) { inn ||= runIn(me, 1); inn(dt); ahead(dt); } } else { tilt(-0.1, dt); if (w >= 1) { ahead(dt); if (['metres', 'break', 'near'].includes(k)) to(me, Math.min(98, me.x + 4), me.y, 6); finish(0.8); } } return; }
      if (b.by === S.mate && mate) { A.has ||= t; watch(dt, 7); chasers(mate); if (k === 'assist') { if (t - A.has > 0.3) { inn ||= runIn(mate, 1); inn(dt); } else to(mate, mate.x + 3, mate.y, 6); } else { to(mate, mate.x + 5, mate.y, 7); if (t - A.has > 0.8) finish(0.3); } return; }
      if (b.by === S.foe && foe && !ok) { A.has ||= t; if (w < 1) { watch(dt, 5); return; } if (k === 'concede') { inn ||= beaten(foe); inn(dt); } else { watch(dt, 5); to(foe, foe.x - 4, foe.y + d, 6); if (k === 'penalty') say(); finish(0.9); } return; }
      watch(dt, 7); settle(dt); if (k === 'error' && u > 1.6) finish(0.6); if (t > 5) finish(0.2);
    };
  };
  const ground = () => {
    const mine = ok || k === 'held', bend = /up|run|scoop|kick/i.test(ch[0]) || ['try', 'metres', 'break', 'near', 'on'].includes(k); let inn = null;
    return (dt, t) => {
      if (!A.has) {
        const g = hyp(b.x - me.x, b.y - me.y); watch(dt, 7); tilt(-0.5, dt, 5); eye(g < 2.2 ? (bend ? 0.95 : 0.45) : 1.5, 7, dt); S.arms = g < 1.8 ? 'hug' : '';
        if (mine) { if (get(me, 8.8)) A.has = t; if (foe) to(foe, b.x + 1.7, b.y - d * 0.8, 6); }
        else { if (g > 0.8 && !A.x) to(me, b.x, b.y, 8.5); else if (!A.x) { A.x = t; halt(me); S.hands = 'open'; if (k === 'error') say(); send(b.x + 1.8, b.y - d * 1.3, 0.14, 0.4, 0.35); } else if (!b.f) { settle(dt); const c = closest(b); if (get(c, 7.5)) { A.has = t; A.c = c; } } if (foe && !A.x) to(foe, b.x + 1.8, b.y - d * 1.3, 6); }
        if (t > 4) finish(0.2); return;
      }
      const u = t - A.has;
      if (!mine) { if (k === 'concede') { eye(0.5, 5, dt); inn ||= beaten(A.c); inn(dt); } else { floor(dt, A.c); to(A.c, A.c.x + (S.mo.on === 'd' ? -4 : -3), A.c.y, 5); finish(0.9); } return; }
      S.hands = 'ball'; if (k === 'try' || ['metres', 'break', 'near', 'on'].includes(k)) { S.arms = S.arms === 'ground' ? 'ground' : ''; if (S.arms !== 'ground') { eye(1.65, 6, dt); tilt(-0.1, dt); ahead(dt, 5); } chasers(me); if (k === 'try' && u > 0.35) { inn ||= runIn(me, 1); inn(dt); } else to(me, me.x + 5, me.y + d * 0.3, 8); if (k !== 'try' && u > 1.1) finish(0.3); }
      else { halt(me); eye(0.4, 6, dt); lean(d * 0.25, dt); tilt(-0.05, dt, 3); if (u > 0.3) finish(0.9); }
    };
  };
  const talk = () => { const c = S.men[S.pins[i].slot]; return (dt, t) => { if (c) turn(c.x, c.y, 6, dt); if (S.eye0 < 1.5 && ok) { eye(1.68, 3, dt); tilt(-0.08, dt, 3); } if (t > 0.3 && !A.x) { A.x = 1; if (k === 'penalty') { const f = S.men[REF]; if (f) { st(f, ST.SIGNAL); f.h = Math.atan2(me.y - f.y, me.x - f.x); } say(); } else if (ok) { if (k === 'lift') S.men.slice(0, 13).forEach(p => p && p !== me && st(p, ST.JOY)); if (S.kind === 'foe' && c && c === foe) st(c, ST.SAD); } else if (c && c !== foe) st(c, ST.SAD); finish(1.2); } }; };
  const go = ({ run, pass, kick, goal, tackle, wait, jump, ground, talk })[v]();
  A.step = (dt, t) => { A.look = 0; go(dt, t); veil(dt); S.zoom = (S.zoom || 0) + (A.look - (S.zoom || 0)) * Math.min(1, 2.6 * dt); if (t > 9) finish(0); };
}
const r2 = S => Math.sin(S.X * 12.9 + S.Y * 78.2);
export const point = (S, dy = 0, dp = 0) => { const p = S.men[S.me], a = S.yaw + dy, e = clamp(S.pitch + dp, -1.2, 1.1); return [p.x + Math.cos(a) * 10 * Math.cos(e), p.y + Math.sin(a) * 10 * Math.cos(e), S.eye + Math.sin(e) * 10]; };
