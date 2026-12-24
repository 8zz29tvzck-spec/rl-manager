// Yearly development: growth to potential, peak, decline, retirement.
import { CONFIG, ATTRS } from './config.js?v=20261224231954';
import { posWeights, rateAt } from './gen.js?v=20261224231954';
import { rng } from './rng.js?v=20261224231954';
import * as STAFF from './staff.js?v=20261224231954';
import { compRound } from './season.js?v=20261224231954';
import { pers } from './pers.js?v=20261224231954';

const D = CONFIG.dev;
const PHYS = ['pace', 'acc', 'agi', 'stam', 'jump', 'natFit', 'str'];
const MENT = Object.keys(CONFIG.groups.Mental);
const clamp = v => Math.max(1, Math.min(20, v));
const lookup = (table, age) => { let v = 0; for (const [a, x] of table) if (age >= a) v = x; return v; };

// Growth for one step. frac is the share of a year's growth this step carries; in-season ticks and the off-season share one year.
function grow(r, p, mult, frac, pot, find) {
  const pos = p.pos[0], w = posWeights[pos];
  const ca = rateAt(p, pos);
  // potential can move while young: busts and late bloomers (once a year, in the off-season)
  if (pot && p.age < 22) {
    if (r.chance(find ? CONFIG.finds.bust : D.paBust)) p.pa = Math.max(ca, p.pa - r.int(1, 3));
    else if (r.chance(find ? CONFIG.finds.boom : D.paBoom)) p.pa = Math.min(20, p.pa + r.int(1, 2));
  }
  if (p.age <= D.peakEnd) {
    const rate = p.age < 17 ? 0.35 : lookup(D.growth, p.age);
    let g = Math.max(-0.4, (p.pa - ca) * rate + r.normal(0, D.noise * Math.sqrt(frac)));
    if (g > 0) g *= (1 + (pers(p).pro - 11.5) * 0.008) * mult * frac; // professionals make the most of their talent; development staff help
    else g *= frac;
    const avgW = ATTRS.reduce((s, a) => s + w[a], 0) / (ATTRS.length - 1);
    for (const a of ATTRS) {
      if (a === 'injProne') continue;
      p.attr[a] = clamp(p.attr[a] + g * (w[a] / avgW) * (0.6 + r.next() * 0.8));
    }
  }
  for (const a of ATTRS) p.attr[a] = Math.round(p.attr[a] * 10) / 10;
}

// One in-season step: a share of the year's growth, so the squad visibly improves between rounds.
export function seasonTick(r, p, mult = 1) { if (p.age <= D.peakEnd) grow(r, p, mult, D.inFrac, false); }

// The off-season: the rest of the year's growth (the boost), then the decline, ageing and retirement step.
export function developPlayer(r, p, mult = 1, find = false) {
  const pos = p.pos[0], w = posWeights[pos];
  grow(r, p, mult, D.offFrac, true, find);
  if (p.age > D.peakEnd) {
    const loss = lookup(D.declinePhys, p.age);
    for (const a of PHYS) p.attr[a] = clamp(p.attr[a] - loss * (0.5 + r.next()));
    for (const a of MENT) p.attr[a] = clamp(p.attr[a] + D.declineMent * r.next());
    p.attr.injProne = clamp(p.attr.injProne + 0.3);
  }
  for (const a of ATTRS) p.attr[a] = Math.round(p.attr[a] * 10) / 10;
  // juniors fill out
  if (p.age < 22) { p.weightKg += r.int(1, 3); if (p.age < 19) p.heightCm += r.int(0, 2); }
  else if (p.age > 31) p.weightKg += r.int(-1, 1);
  p.age += 1;
}

export function retires(r, p) {
  const R = CONFIG.retire;
  if (p.age >= R.hardAge) return true;
  if (p.age < R.minAge) return false;
  const ca = rateAt(p, p.pos[0]);
  const chance = R.base + R.perYear * (p.age - R.minAge) + (ca < 11 ? R.lowCaBonus : 0) + (ca > 15 ? R.starBonus : 0);
  return r.chance(Math.max(0, chance));
}

// Regular football brings a young player on, and sitting out holds them back. Reserve grade is worth something too.
// Counts games since the last step. Clubs whose season has not started are left alone, and so is your own pro.
export function gameTime(w, p) {
  if (p.age > D.gameAge || p.id === 'pro') return 1;
  const comp = w.clubs[p.contract.clubId]?.comp; if (!comp || compRound(w, comp) < D.tickEvery) return 1;
  const ss = p.ss?.y === w.season ? p.ss.g : 0, rg = p.rg?.y === w.season ? p.rg.g : 0, was = p.gt?.[0] === w.season ? p.gt : [0, 0, 0];
  const a = Math.min(1, Math.max(0, ss - was[1]) / D.tickEvery), b = Math.min(1 - a, Math.max(0, rg - was[2]) / D.tickEvery);
  const down = p.loan && (w.clubs[p.contract.clubId].level || 0) < (w.clubs[p.loan.from]?.level || 0) - 1; // on loan in a weaker competition
  return D.games.none + ((down ? D.games.lower : D.games.first) - D.games.none) * a + (D.games.reserve - D.games.none) * b;
}
// In-season development: every few rounds, each player under the peak age takes a share of a year's growth.
// Your young players who gain a whole rating point get a line in the news.
export function inSeasonDev(w) {
  const r = rng(`${w.seed}|indev|${w.season}|${w.round}`), up = [];
  for (const p of Object.values(w.players)) {
    if (p.contract.clubId === 'RET' || p.age > D.peakEnd) continue;
    const mine = !!w.userClub && p.contract.clubId === w.userClub, before = Math.round(rateAt(p, p.pos[0]));
    seasonTick(r, p, (mine ? STAFF.growth(w, p) : 1) * gameTime(w, p));
    if (p.age <= D.gameAge) p.gt = [w.season, p.ss?.y === w.season ? p.ss.g : 0, p.rg?.y === w.season ? p.rg.g : 0];
    const after = Math.round(rateAt(p, p.pos[0]));
    if (mine && p.age <= 23 && after > before) up.push([p.name, after]);
  }
  if (!up.length) return [];
  const t = up.sort((a, b) => b[1] - a[1]).map(([n, v], i) => `${n} to ${i ? '' : 'a rating of '}${v}`);
  return [`Training has lifted ${t.length > 1 ? `${t.slice(0, -1).join(', ')} and ${t.at(-1)}` : t[0]}.`];
}
