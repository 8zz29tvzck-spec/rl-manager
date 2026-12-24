// Pre-season camp: one choice a year, before the first trial. Each does one thing well and costs something. Rules only, no DOM.
// State: w.pl.camp = { y: season, k: which }.
import { rng } from './rng.js?v=20261224232616';
import { squadOf } from './club.js?v=20261224232616';
import { pers, mood, ensurePl } from './pers.js?v=20261224232616';
import * as LD from './leaders.js?v=20261224232616';

const clamp = v => Math.round(Math.max(1, Math.min(20, v)) * 10) / 10;
// at: skills everyone gains. young: only players 23 and under. mood: everyone, or only the less professional. hurt: chance somebody is injured.
export const CAMPS = {
  army: { t: 'Three nights with the army', x: 'Logs, mud and no phones', at: { work: 0.2, comp: 0.2 }, trust: 5, sulk: -1, hurt: 0.35, chips: [['Work rate and composure up a little', 1], ['Leaders trust you more', 1], ['The less professional will hate it', -1], ['35% someone gets hurt', -1]] },
  beach: { t: 'A week by the sea', x: 'Swims at dawn, cards at night', mood: 1.5, trust: 2, fit: -8, chips: [['Everyone much happier', 1], ['Leaders trust you more', 1], ['Fitness −8%', -1]] },
  hills: { t: 'Running in the mountains', x: 'Thin air and long hills', at: { stam: 0.3, natFit: 0.2 }, mood: -0.5, hurt: 0.15, chips: [['Stamina and fitness up a little', 1], ['Everyone a little less happy', -1], ['15% someone gets hurt', -1]] },
  school: { t: 'Skills school at home', x: 'Four hundred passes a day', at: { hand: 0.1, pass: 0.1 }, young: { hand: 0.3, pass: 0.3, dec: 0.2 }, chips: [['Players 23 and under learn the most', 1], ['A little better hands for everyone', 1]] },
};
export const due = w => !!w.userClub && w.phase === 'pre' && w.week <= 3 && w.pl?.camp?.y !== w.season;
const TALES = {
  army: ['{a} carries a log on their own for two kilometres, then asks if there is another log.', '{b} talks in their sleep. It is mostly tackle counts.', 'The sergeant learns every name in an hour. {b} still does not know the sergeant\'s.', '{a} gets the tent up first time. {b} is found inside a different regiment\'s.'],
  beach: ['{a} wins the sandcastle contest with a stadium that has working gates.', '{b} is stung by a jellyfish and will not let anyone help.', 'A pelican eats {b}\'s lunch, and then waits for more.', '{a} teaches forty tourists how to play the ball.'],
  hills: ['{a} finishes first and runs back down to do it again with the slow ones.', '{b} asks a goat for directions. The goat comes out of it better.', 'The bus breaks down. They push it, and {a} calls it the best session of the week.', '{b} hides behind the same tree every lap. It is a small tree.'],
  school: ['{a} throws a hundred in a row through a tyre.', '{b} breaks a window, a light and a trophy cabinet, all with the left hand.', 'By Friday the props are asking to stay back. By Saturday they are throwing cut-outs.', '{a} is caught practising with a loaf of bread at breakfast.'],
};
export function go(w, k) {
  const c = CAMPS[k]; if (!c || !due(w)) return null; ensurePl(w).camp = { y: w.season, k };
  const r = rng(`${w.seed}|camp|${w.season}|${k}`), sq = squadOf(w, w.userClub).filter(p => p.contract.grade !== 'junior'), fit = sq.filter(p => !p.injury), out = [];
  for (const p of fit) {
    for (const [a, v] of Object.entries((p.age <= 23 && c.young) || c.at || {})) p.attr[a] = clamp(p.attr[a] + v);
    if (c.fit) p.fitness = Math.max(40, p.fitness + c.fit);
    if (c.mood) mood(w, p, c.mood, 'Pre-season camp'); if (c.sulk && pers(p).pro <= 9) mood(w, p, c.sulk, 'Pre-season camp');
  }
  if (c.trust) LD.trust(w, c.trust);
  const keen = fit.filter(p => pers(p).pro >= 13), slack = fit.filter(p => pers(p).pro <= 9), a = r.pick(keen.length ? keen : fit), b = r.pick(slack.length ? slack.filter(p => p !== a) : fit.filter(p => p !== a));
  const L = TALES[k].slice().sort(() => r.next() - 0.5).slice(0, 2); if (a && b) for (const t of L) out.push(t.replaceAll('{a}', a.name).replaceAll('{b}', b.name));
  if (c.hurt && fit.length && r.chance(c.hurt)) { const p = r.pick(fit); p.injury = { type: r.pick(['Ankle sprain', 'Calf strain']), weeks: r.int(3, 6) }; out.push(`${p.name} comes home on crutches, and is out for ${p.injury.weeks} weeks.`); }
  return { k, t: c.t, say: out };
}
