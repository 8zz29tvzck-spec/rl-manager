// The trophy room: what you have done in any career, in either mode. Kept on this device (localStorage rlm.trophies), not in a save,
// so it outlives every career. A trophy is a plain test of the world; nothing here changes a result.
import * as KS from './keepsake.js?v=20261225001303';
import { rating, squadOf } from './club.js?v=20261225001303';
import * as CO from './coach.js?v=20261225001303';
import * as CP from './cup.js?v=20261225001303';
import * as SP from './prospend.js?v=20261225001303';
import * as SN from './scenario.js?v=20261225001303';
import * as CH from './challenge.js?v=20261225001303';
import { careerGames } from './hooks.js?v=20261225001303';
import { games } from './yearbook.js?v=20261225001303';

const KEY = 'rlm.trophies';
const me = w => w.userClub, coached = (w, s, c) => !!w.pl?.jobs?.hist.some(x => x.s === s && x.c === c);
const won = (w, k = 'premiers', comp) => (w.honours || []).filter(h => coached(w, h.season, h[k]) && (!comp || h.comp === comp));
const row = (w, n) => { const S = new Set(won(w).map(h => h.season)); return [...S].some(s => Array.from({ length: n }, (_, i) => S.has(s + i)).every(Boolean)); };
const cups = (w, k) => (w.cup?.hist || []).some(h => h.k === k && coached(w, h.y, h.w));
const reps = w => [...(w.rep?.job?.hist || w.rep?.jobs || [])].filter(x => x.r === 'w');
const played = w => ((w.pl?.jobs?.hist || []).filter(x => x.s === w.season).length > 1 ? [] : games(w)); // not the games a side played before you took over
const league = w => { const g = played(w).filter(x => !x.final); return g.length >= 10 && w.phase !== 'season' ? g : null; };
const aw = (w, re) => (w.pro.aw || []).filter(a => re.test(a.t)).length;
// id: [mode, name, what it takes, test, progress as [have, want] if there is a number to show]
const at = (get, n) => [w => get(w) >= n, w => [Math.min(n, get(w)), n]];
export const LIST = {
  flag: ['coach', 'Premiers', 'Win a premiership', w => won(w).length > 0],
  back2: ['coach', 'Back to back', 'Win two in a row', w => row(w, 2)],
  three: ['coach', 'Three-peat', 'Win three in a row', w => row(w, 3)],
  five: ['coach', 'Five flags', 'Win five in one career', ...at(w => won(w).length, 5)],
  minor: ['coach', 'Top of the ladder', 'Finish first after the regular season', w => won(w, 'minor').length > 0],
  double: ['coach', 'The double', 'Win the league and the Challenge Cup in one season', w => won(w).some(h => (w.cup?.hist || []).some(c => c.k === 'cc' && c.y === h.season && c.w === h.premiers))],
  cup: ['coach', 'Wembley winner', 'Win the Challenge Cup', w => cups(w, 'cc')],
  world: ['coach', 'World champions', 'Win the World Club Challenge', w => cups(w, 'wcc')],
  both: ['coach', 'Both hemispheres', 'Win the NRL and Super League in one career', w => won(w, 'premiers', 'NRL').length > 0 && won(w, 'premiers', 'SL').length > 0],
  nrlw: ['coach', 'NRLW premiers', 'Win the NRLW', w => won(w, 'premiers', 'NRLW').length > 0],
  up: ['coach', 'Going up', 'Win the Championship', w => won(w, 'premiers', 'CH').length > 0],
  spoon: ['coach', 'Rock bottom', 'Finish last. It happens', w => won(w, 'spoon').length > 0],
  rise: ['coach', 'Spoon to flag', 'Win a premiership within three seasons of coming last', w => won(w).some(h => won(w, 'spoon').some(s => h.season > s.season && h.season - s.season <= 3))],
  blow: ['coach', 'Fifty up', 'Win a game by 50 or more', w => played(w).some(g => g.us - g.them >= 50)],
  nil: ['coach', 'Shut out', 'Keep a side to nil', w => played(w).some(g => g.them === 0)],
  fort: ['coach', 'Fortress', 'Lose no home game in a regular season', w => !!league(w)?.filter(g => g.home).every(g => g.us >= g.them)],
  streak: ['coach', 'Ten straight', 'Win ten in a row', w => (w.uni?.run || 0) >= 10],
  club100: ['coach', 'One of ours', 'Take a player to 100 games for your club', ...at(w => Math.max(0, ...squadOf(w, me(w)).map(p => careerGames(w, p))), 100)],
  grad: ['coach', 'Homegrown star', 'Develop an academy junior to a rating of 15', w => squadOf(w, me(w)).some(p => p.academyGrad && rating(p) >= 15)],
  origin: ['coach', 'Series winner', 'Win an Origin series as coach', w => reps(w).some(x => /Origin/.test(x.n))],
  tests: ['coach', 'National hero', 'Win a Test series or tournament as coach', w => reps(w).some(x => !/Origin/.test(x.n))],
  coy: ['coach', 'Coach of the year', 'Be named coach of the year', w => (w.honours || []).some(h => h.coy?.you)],
  draft: ['coach', 'First pick', 'Win a premiership within three seasons of a player draft', w => !!w.uni?.draft && (w.honours || []).some(h => h.premiers === w.uni.draft.club && h.season <= w.uni.draft.y + 2) && w.userClub === w.uni.draft.club],
  scn: ['coach', 'Cool head', 'Do what a scenario asks', () => SN.done() + SN.days() > 0],
  scnall: ['coach', 'Seen it all', 'Finish every scenario', () => SN.done() === SN.LIST.length, () => [SN.done(), SN.LIST.length]],
  tips: ['coach', 'The expert', 'Win the tipping competition', w => (w.uni?.tp?.h || []).some(h => h.at === 1)],
  tips9: ['coach', 'Clean sheet', 'Tip every winner in a round', w => (w.uni?.tp?.hot || 0) > 0],
  keeps: ['coach', 'Full shelf', 'Hold every derby trophy your club plays for, at least two', w => { const L = KS.all(w, me(w)); return L.length > 1 && L.every(t => t.by === me(w) && t.log.length); }],
  nines: ['coach', 'A plastic nine', 'Win the pre-season Nines', w => (w.uni?.nn?.h || []).some(h => h.r === 3)],
  wise: ['coach', 'Master coach', 'Learn ten coaching skills', ...at(w => CO.state(w).own.length, 10)],
  long: ['coach', 'Ten-year coach', 'Coach ten seasons in one career', ...at(w => new Set((w.pl?.jobs?.hist || []).map(x => x.s)).size, 10)],
  ...Object.fromEntries(Object.entries(CH.LIST).map(([k, c]) => ['ch_' + k, ['chal', c.t, CH.text(k), w => { const c = CH.of(w); return c?.k === k && c.over === 'won'; }]])),
  p_debut: ['pro', 'First cap', 'Play first grade', w => w.pro.tot.g > 0],
  p_try: ['pro', 'Over the line', 'Score in first grade', w => w.pro.tot.t > 0],
  p_hat: ['pro', 'Hat-trick', 'Score three in one game', w => w.pro.log.some(l => /^Scored \d+ tries/.test(l.t))],
  p_nine: ['pro', 'Nine out of ten', 'Rate 9 or better in a first-grade game', w => w.pro.tot.best >= 9],
  p_100: ['pro', 'One hundred', 'Play 100 first-grade games', ...at(w => w.pro.tot.g, 100)],
  p_300: ['pro', 'Three hundred', 'Play 300 first-grade games', ...at(w => w.pro.tot.g, 300)],
  p_t100: ['pro', 'Try machine', 'Score 100 tries', ...at(w => w.pro.tot.t, 100)],
  p_pts: ['pro', 'Points on the board', 'Score 1,000 points', ...at(w => w.pro.tot.pts, 1000)],
  p_flag: ['pro', 'Premiership ring', 'Win a premiership', w => w.pro.titles > 0],
  p_three: ['pro', 'Three rings', 'Win three premierships', ...at(w => w.pro.titles, 3)],
  p_cup: ['pro', 'Cup winner', 'Win the Challenge Cup', w => aw(w, /Challenge Cup/) > 0],
  p_wcc: ['pro', 'Club world champion', 'Win the World Club Challenge', w => aw(w, /^World club/) > 0],
  p_ori: ['pro', 'Origin player', 'Play State of Origin', w => w.pro.caps.o > 0],
  p_ori10: ['pro', 'Origin regular', 'Play ten Origin games', ...at(w => w.pro.caps.o, 10)],
  p_test: ['pro', 'Test player', 'Play for your country', w => w.pro.caps.t > 0],
  p_poty: ['pro', 'Best in the game', 'Be named player of the year', w => aw(w, /player of the year/) > 0],
  p_cap: ['pro', 'Captain', 'Be made captain', w => !!w.pro.f.captain],
  p_drill: ['pro', 'Extra session', 'Get ten in a row in any drill', w => Object.values(w.pro.best || {}).some(n => n >= 10)],
  p_combo: ['pro', 'Signature play', 'Combine two abilities', w => (w.pro.ab?.mix || []).length > 0],
  p_mill: ['pro', 'Set for life', 'Have $1 million in the bank', w => w.pro.cash >= 1e6],
  p_house: ['pro', 'For Mum and Dad', 'Buy your parents a house', w => (w.pro.own || []).some(o => o.id === 'folks')],
  p_show: ['pro', 'On the air', 'Get 50,000 listeners for your podcast', w => (w.pro.show?.best || 0) >= 50000, w => [w.pro.show?.best || 0, 50000]],
  p_rich: ['pro', 'Good with money', 'Be worth two million', w => SP.worth(w) >= 2e6, w => [Math.round(SP.worth(w) / 1000), 2000]],
  p_riv: ['pro', 'Number one', 'Finish three seasons ahead of your rival', w => (w.pro.riv?.years[0] || 0) >= 3],
  p_hof: ['pro', 'Hall of fame', 'Retire as a hall of famer', w => /hall of famer|Immortal/i.test(w.pro.end?.tier || '')],
  p_tips: ['pro', 'The expert', 'Win the tipping competition', w => (w.uni?.tp?.h || []).some(h => h.at === 1)],
  p_rite: ['pro', 'It was the socks', 'Win ten in a row with the same match-day habit', w => (w.pro?.riteBest?.[0] || 0) >= 10],
  p_nines: ['pro', 'A plastic nine', 'Win the pre-season Nines', w => (w.uni?.nn?.h || []).some(h => h.r === 3)],
  p_tips9: ['pro', 'Clean sheet', 'Tip every winner in a round', w => (w.uni?.tp?.hot || 0) > 0],
  p_imm: ['pro', 'Immortal', 'Retire as an Immortal', w => w.pro.end?.tier === 'Immortal'],
};
let M = null;
export function got() { if (!M) { try { M = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { M = {}; } } return M; }
const inPro = w => !!w.pro;
export const mode = (w, k) => (inPro(w) ? k === 'pro' : k !== 'pro');
// Adds whatever this career has newly earned and returns the names.
export function award(w) {
  const G = got(), out = []; if (inPro(w) ? !w.clubs[w.players.pro?.contract.clubId] && !w.pro.end : !w.userClub) return out;
  for (const [id, [k, name, , test]] of Object.entries(LIST)) {
    if (G[id] || !mode(w, k)) continue;
    if (test(w)) { G[id] = { y: w.season, c: inPro(w) ? w.players.pro?.name || w.pro.first : w.clubs[me(w)].short }; out.push(name); }
  }
  if (out.length) try { localStorage.setItem(KEY, JSON.stringify(G)); } catch {}
  return out;
}
export const say = L => (!L.length ? '' : L.length === 1 ? `Trophy: ${L[0]}` : `${L.length} new trophies: ${L.slice(0, 2).join(', ')}${L.length > 2 ? ' and more' : ''}`);
