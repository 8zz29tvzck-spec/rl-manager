// Be a pro: a match-day habit, for luck. Rules only, no DOM.
// State: w.pro.rite = { id, n: wins in a row with it, l: losses in a row, g: games, w: wins, y: since }, w.pro.riteBest = [longest run, id].
import { CONFIG } from './config.js?v=20261225000756';
import { RITES } from './data/prorite.js?v=20261225000756';

const C = CONFIG.pro.rite;
export const KEYS = Object.keys(RITES);
export const now = w => w.pro.rite || null;
export const name = w => RITES[now(w)?.id]?.[0] || '';
// What it adds to every choice in a match. Belief grows with each win in a row, and one loss takes it all away.
export const worth = w => Math.min(C.max, (now(w)?.n || 0) * C.up);
export function start(w, id) { if (RITES[id] && now(w)?.id !== id) w.pro.rite = { id, n: 0, l: 0, g: 0, w: 0, y: w.season }; }
export function stop(w) { delete w.pro.rite; w.pro.riteNo = w.season; }
// After a first-grade game you played in. Returns { say, ask }: a line of news, and the question to send.
export function after(w, won, lost) {
  const P = w.pro, x = now(w), out = {}; P.riteRun = won ? (P.riteRun || 0) + 1 : 0;
  if (!x) { if (P.riteRun === 2 && P.riteNo !== w.season && P.tot.g >= 5) out.ask = 'rite_ask'; return out; }
  x.g++; if (won) { x.w++; x.n++; x.l = 0; if (x.n > (P.riteBest?.[0] || 0)) P.riteBest = [x.n, x.id]; if (x.n === 5 || x.n === 10) out.say = RITES[x.id][x.n === 5 ? 2 : 3]; }
  else if (lost) { x.n = 0; x.l++; if (x.l === C.doubt) out.ask = 'rite_bad'; }
  return out;
}
