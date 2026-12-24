// Backroom staff: one head of each department. Ability 1-20; 10 is an average club, so a 10 changes nothing,
// better staff help and poor ones hurt. Wages come out of the club's bank balance, not the salary cap.
// State lives in w.pl.staff so saves need no new fields.
import * as PTM from './parttime.js?v=20261224181208';
import * as AC from './academy.js?v=20261224181208';
import { boost as mentored } from './mentors.js?v=20261224181208';
import * as WORKS from './works.js?v=20261224181208';
import { past } from './universe.js?v=20261224181208';
import { rng } from './rng.js?v=20261224181208';
import { nameFor } from './gen.js?v=20261224181208';
import { ensurePl } from './pers.js?v=20261224181208';
import * as CO from './coach.js?v=20261224181208';

// role: [title, short, what better staff do]
export const ROLES = {
  med: ['Head of medical', 'Medical', 'Injured players heal faster, and treatments go further.'],
  perf: ['Head of performance', 'Fitness', 'Fitness comes back faster between games and there are fewer training injuries.'],
  dev: ['Skills and development coach', 'Skills', 'Players aged 24 and under improve more each off-season, and everyone learns new positions faster.'],
  asst: ['Assistant coach', 'Assistant', 'Sharper on game day and new tactics are learned faster.'],
  anal: ['Performance analyst', 'Analysis', 'Better opposition reports and more from the tactical match-ups you win.'],
  well: ['Welfare and wellbeing manager', 'Welfare', 'Morale recovers faster after setbacks.'],
  youth: ['Youth development coach', 'Youth', 'Academy juniors develop faster, and your scouts find better local juniors.'],
  dof: ['Director of football', 'Recruitment', 'Runs contract talks when you hand them over. A better one pays less, reads rivals better and knows what each player wants.'],
};
const KEYS = Object.keys(ROLES);
const WAGE = { M: [60000, 420000], SL: [40000, 260000], F: [15000, 90000], CH: [12000, 70000], QC: [8000, 40000] };
const fkOf = w => { const c = w.clubs[w.userClub]; return WAGE[c.fk] ? c.fk : c.gender; };
const d = a => (a - 10) / 10; // -0.9 .. +1

function make(r, w, role, lo, hi, n) {
  const a = r.int(lo, hi), [wl, wh] = WAGE[fkOf(w)] || WAGE.M, g = w.clubs[w.userClub].gender;
  return { id: `st${n}${r.int(100, 999)}`, role, name: nameFor(r, ['SL', 'CH'].includes(w.clubs[w.userClub].comp) ? 'ENG' : 'AUS', r.chance(0.4) ? 'F' : 'M'), a,
    wage: Math.round((wl + (wh - wl) * Math.pow((a - 4) / 16, 1.6)) / 5000) * 5000 };
}

export function ensure(w) {
  if (!w.userClub) return null;
  const pl = ensurePl(w);
  if (!pl.staff || pl.staff.club !== w.userClub) {
    const r = rng(`${w.seed}|staff|${w.userClub}|${w.season}`), rep = w.clubs[w.userClub].rep || 12;
    const lo = Math.max(5, Math.round(rep / 2) + 1), hi = Math.min(16, lo + 5);
    pl.staff = { club: w.userClub, list: KEYS.map((k, i) => make(r, w, k, lo, hi, i)), pool: null, dof: 1 };
  }
  const s = pl.staff;
  if (!s.dof) { // careers from before this post existed
    const r = rng(`${w.seed}|dofpost|${w.userClub}`), lo = Math.max(5, Math.round((w.clubs[w.userClub].rep || 12) / 2) + 1), i = KEYS.indexOf('dof');
    s.dof = 1; s.list.push(make(r, w, 'dof', lo, Math.min(16, lo + 5), i));
    if (s.pool) s.pool.list.push(make(r, w, 'dof', 6, 12, 20 + i * 3), make(r, w, 'dof', 9, 16, 21 + i * 3), make(r, w, 'dof', 12, 20, 22 + i * 3));
  }
  if (!s.pool || s.pool.season !== w.season) {
    const r = rng(`${w.seed}|staffpool|${w.season}`);
    s.pool = { season: w.season, list: KEYS.flatMap((k, i) => [make(r, w, k, 6, 12, 20 + i * 3), make(r, w, k, 9, 16, 21 + i * 3), make(r, w, k, 12, 20, 22 + i * 3)]) };
  }
  return s;
}
export const head = (w, role) => ensure(w)?.list.find(x => x.role === role) || null;
const ab = (w, role) => head(w, role)?.a ?? 7; // an empty post is worse than an average one
export const wages = w => (ensure(w)?.list || []).reduce((s, x) => s + x.wage, 0);

// ---------- effects ----------
export const healChance = w => Math.max(0, 0.1 + 0.25 * d(ab(w, 'med'))) + CO.has(w, 'heal');        // extra week of recovery per week
export const treatBoost = w => 1 - 0.15 * d(ab(w, 'med'));                         // multiplies weeks left after a treatment
export const fitBonus = w => 3 * d(ab(w, 'perf')) + WORKS.fitness(w) + CO.has(w, 'fresh');                                // fitness points per week
export const trainInjMult = w => Math.max(0.4, (1 - 0.35 * d(ab(w, 'perf'))) * WORKS.injuries(w));
export const devMult = (w, p) => p.age <= 20 && p.contract?.grade === 'junior' ? Math.max(0.7, 1 + 0.25 * d(ab(w, 'youth')))
  : p.age <= 24 ? Math.max(0.7, 1 + 0.25 * d(ab(w, 'dev'))) : 1;
export const retrainBoost = w => 1 + 0.3 * d(ab(w, 'dev')) + CO.has(w, 'utility'); // how fast players learn a new position
export const growth = (w, p) => devMult(w, p) * PTM.growth(w, p) * AC.boost(w, p) * mentored(w, p) * (p.age <= 24 ? WORKS.develop(w, p.age <= 20 && p.contract?.grade === 'junior') : 1) * (p.age <= 24 ? 1 + 0.12 * past(w, 'teacher') + CO.has(w, 'youth') : 1 + CO.has(w, 'late')); // with your own background and skills
export const youthQuality = w => ab(w, 'youth') + WORKS.finds(w);
export const sharp = w => 0.004 * d(ab(w, 'asst'));                                 // match sharpness (1 = 1% on attributes)
export const famBoost = w => Math.max(0.5, 1 + 0.4 * d(ab(w, 'asst')) + 0.35 * past(w, 'analyst') + CO.has(w, 'quick'));
export const reportBonus = w => ab(w, 'anal') >= 15 ? 1 : 0;                       // one level better scouting report
export const counterMult = w => Math.max(0.6, 1 + 0.4 * d(ab(w, 'anal')) + 0.3 * past(w, 'analyst') + CO.has(w, 'film'));
export const moraleLift = w => 0.15 * d(ab(w, 'well'));                             // morale per week towards normal

export function effects(w) {
  const pct = v => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}%`;
  return {
    med: `${Math.round(healChance(w) * 100)}% chance each week that an injured player is back a week early. Treatments ${Math.abs(1 - treatBoost(w)) < 0.005 ? 'work as normal' : treatBoost(w) <= 1 ? `${Math.round((1 - treatBoost(w)) * 100)}% more effective` : `${Math.round((treatBoost(w) - 1) * 100)}% less effective`}.`,
    perf: `${fitBonus(w) >= 0 ? '+' : ''}${fitBonus(w).toFixed(1)} fitness a week. Training injuries ${pct(trainInjMult(w) - 1)}.`,
    dev: `Young players' development ${pct(devMult(w, { age: 20 }) - 1)}.`,
    youth: `Academy juniors' development ${pct(devMult(w, { age: 20, contract: { grade: 'junior' } }) - 1)}. Your scouts find better local juniors.`,
    asst: `Game-day sharpness ${sharp(w) >= 0 ? '+' : ''}${(sharp(w) * 100).toFixed(1)}%. Learning new tactics ${pct(famBoost(w) - 1)}.`,
    anal: `${reportBonus(w) ? 'Full opposition reports even without a scout on them. ' : ''}The match-ups you win count ${pct(counterMult(w) - 1)}.`,
    well: `Morale ${moraleLift(w) >= 0 ? 'recovers' : 'sags'} ${Math.abs(moraleLift(w)).toFixed(2)} a week.`,
    dof: head(w, 'dof') ? `Opening offers ${head(w, 'dof').a >= 17 ? 'land close to the best price' : head(w, 'dof').a >= 11 ? 'are a little generous' : 'are often too generous'}. Only counts when you hand over contract talks.` : 'Contract talks stay with you.',
  };
}

// ---------- hiring ----------
export function hire(w, id) {
  const s = ensure(w), i = s.pool.list.findIndex(x => x.id === id), x = s.pool.list[i];
  if (!x) return { ok: false, msg: 'That candidate is no longer available.' };
  const old = s.list.find(y => y.role === x.role), pay = old ? Math.round(old.wage / 2) : 0;
  s.list = s.list.filter(y => y.role !== x.role); s.list.push(x); s.pool.list.splice(i, 1);
  return { ok: true, pay, msg: `${x.name} is your new ${ROLES[x.role][0].toLowerCase()}.${old ? ` ${old.name} leaves with a payout.` : ''}` };
}
export function fire(w, id) {
  const s = ensure(w), x = s.list.find(y => y.id === id); if (!x) return { ok: false, msg: '' };
  s.list = s.list.filter(y => y !== x);
  return { ok: true, pay: Math.round(x.wage / 2), msg: `${x.name} has left the club. The post is empty until you hire someone.` };
}
