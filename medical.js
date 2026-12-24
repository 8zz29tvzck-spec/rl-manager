// Injury treatment: you choose how each injury is handled. One plan per injury; the choice is stored on the injury (tx).
import { rng } from './rng.js?v=20261224174433';
import * as STAFF from './staff.js?v=20261224174433';
import { money } from './club.js?v=20261224174433';
import * as CR from './career.js?v=20261224174433';
import { px } from './pers.js?v=20261224174433';

const MUSCLE = /hamstring|calf|pectoral|aggravated/i, STRUCT = /knee|shoulder|arm|acl|pectoral/i, HEAD = /concussion/i;
const SCALE = { M: 1, F: 0.4, SL: 0.7, CH: 0.35, QC: 0.3 }; // medical costs follow the size of the competition's budgets

// [name, base cost A$, what it does, when it is allowed]
export const TREAT = {
  rest: ['Rest and rehab', 0, 'Standard recovery with the club physio. No extra cost and no extra risk.', () => true],
  physio: ['Intensive physio', 15000, 'Daily sessions with the senior physio. Back about a quarter sooner.', i => i.weeks >= 2],
  needle: ['Dry needling and soft tissue', 6000, 'Works on muscle injuries. Three times in four it saves a week.', i => MUSCLE.test(i.type) && i.weeks >= 2],
  prp: ['PRP injection', 22000, 'Platelet-rich plasma for muscle and tendon damage. Back about 30% sooner.', i => MUSCLE.test(i.type) && i.weeks >= 3],
  surgery: ['Specialist surgery', 45000, 'A leading surgeon repairs the damage. Cuts about a third off a structural injury.', i => STRUCT.test(i.type) && i.weeks >= 4],
  rush: ['Rush back', 0, 'Return a week early. About a one in three chance of aggravating it in the first game back.', i => !HEAD.test(i.type) && i.weeks >= 2],
  inject: ['Pain-killing injection', 3000, 'Plays this week. Fitness takes a hit and about a one in three chance of making it worse.', i => !HEAD.test(i.type) && i.weeks <= 2],
};

export const cost = (w, k) => Math.round(TREAT[k][1] * (SCALE[w.clubs[w.userClub]?.fk || w.clubs[w.userClub]?.gender] ?? 1) / 1000) * 1000;
export const options = (w, p) => p.injury && !p.injury.tx ? Object.keys(TREAT).filter(k => TREAT[k][3](p.injury)) : [];
export const untreated = (w, ids) => ids.filter(p => p.injury && !p.injury.tx);

export function treat(w, p, k) {
  const inj = p.injury;
  if (!inj || inj.tx || !TREAT[k] || !TREAT[k][3](inj)) return { ok: false, msg: 'That treatment isn\'t available.' };
  const r = rng(`${w.seed}|tx|${p.id}|${w.season}|${w.week}|${w.round}|${k}`), c = cost(w, k), was = inj.weeks;
  if (c) CR.payout(w, c);
  inj.tx = k;
  let msg;
  if (k === 'rest') msg = `${p.name} will rest and rehab. Expected back in ${was} week${was > 1 ? 's' : ''}.`;
  else if (k === 'physio') { inj.weeks = Math.max(1, Math.round(was * 0.75)); msg = `${p.name} starts intensive physio.`; }
  else if (k === 'needle') { if (r.chance(0.75)) { inj.weeks = Math.max(1, was - 1); msg = `The needling helps. ${p.name} is ahead of schedule.`; } else msg = `The needling doesn't make much difference for ${p.name}.`; }
  else if (k === 'prp') { inj.weeks = Math.max(1, Math.round(was * 0.7)); msg = `${p.name} has the PRP injection.`; }
  else if (k === 'surgery') { inj.weeks = Math.max(2, Math.round(was * 0.65)); msg = `${p.name}'s surgery goes well.`; }
  else if (k === 'rush') { inj.weeks = Math.max(1, was - 1); px(w, p).pain = true; msg = `${p.name} will be rushed back.`; }
  else { p.injury = null; p.fitness = Math.max(40, p.fitness - 12); px(w, p).pain = true; return { ok: true, msg: `${p.name} gets the injection and is available this week.${c ? ` Cost ${money(c)}.` : ''}` }; }
  if (k !== 'rest' && p.injury && inj.weeks < was) inj.weeks = Math.max(1, Math.round(inj.weeks * STAFF.treatBoost(w)));
  if (k !== 'rest' && p.injury) msg += ` Now expected back in ${inj.weeks} week${inj.weeks > 1 ? 's' : ''}${inj.weeks < was ? ` (was ${was})` : ''}.`;
  if (c) msg += ` Cost ${money(c)}.`;
  return { ok: true, msg };
}
