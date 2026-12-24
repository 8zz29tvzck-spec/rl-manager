// Be a pro: what your money can buy. Homes, gifts, businesses and savings. Rules only, no DOM.
// State: w.pro.own = [{ id, y, paid, v }] (what you have, and what it is worth), w.pro.fund (savings), w.pro.once = { id: week } (treats).
import { rng } from './rng.js?v=20261224182656';
import { CONFIG } from './config.js?v=20261224182656';
import { me, clubOf, say, log, bump } from './pro.js?v=20261224182656';

const C = CONFIG.pro.spend;
// once: effects the day you buy it. week: every week. sell: it keeps a price. cool: a treat you can repeat after that many weeks.
// biz: weekly profit, [fixed, for each point of the fans' mood, swing].
export const THINGS = [
  ['car', 'A proper car', 45000, 'Goodbye to the hatchback', { mor: 1, fans: 1 }, { sell: 0.6, log: 'Bought a proper car.' }],
  ['folks', 'A house for {parents}', 240000, 'The deposit, and a bow on the door', { fam: 25, mor: 1.5 }, { week: { fam: 0.2 }, log: 'Bought {parents} a house.' }],
  ['home', 'Your own place', 260000, 'Your bed, your fridge, your rules', { mor: 1, fam: 4 }, { week: { fam: 0.12 }, sell: 1, log: 'Bought a first home.' }],
  ['bath', 'A recovery room', 70000, 'Ice bath, sauna and a very good chair', {}, { week: { body: 0.2 }, needs: 'home', x: 'Less wear on the body every week' }],
  ['cafe', 'A café with a teammate', 130000, 'Half of it is yours. So is half of the washing-up', { mates: 6 }, { biz: [150, 4, 900], sell: 1, log: 'Opened a café with a teammate.' }],
  ['label', 'A clothing label', 90000, 'It sells when people like you', { fans: 3 }, { biz: [-900, 22, 500], sell: 1, log: 'Started a clothing label.' }],
  ['field', 'A clubhouse for the {town} juniors', 200000, 'With your name above the door', { fans: 10, fam: 6, mor: 1 }, { week: { fans: 0.1 }, log: 'Built a new clubhouse for the {town} juniors.' }],
  ['kids', 'A scholarship in your name', 60000, 'Boots, books and bus fares for four kids a year', { fans: 5, fam: 3 }, { week: { fans: 0.08 }, log: 'Started a scholarship.' }],
  ['trip', 'Take the whole family away', 25000, 'Ten days, no football', { fam: 14, mor: 1.5, body: 5 }, { cool: 40, off: 1 }],
  ['feed', 'Dinner for the whole squad', 4000, 'You pay. Somebody orders two mains', { mates: 7 }, { cool: 8 }],
].map(([id, n, price, d, now, o]) => ({ id, n, price, d, now, ...o }));
const thing = id => THINGS.find(t => t.id === id);
const words = (w, t) => t.replace('{parents}', `${w.pro.mum.name.split(' ')[0]} and ${w.pro.dad.name.split(' ')[0]}`).replace('{town}', w.pro.town);
export const nameOf = (w, id) => words(w, thing(id).n);
// Wages differ a lot between competitions, so prices do too.
const scale = w => (w.pro.g === 'F' ? C.scale.F : C.scale[clubOf(w)?.comp] || 1);
const step = v => Math.round(v / 500) * 500;
export const priceOf = (w, t) => step(t.price * scale(w));
export const owned = (w, id) => (w.pro.own || []).find(o => o.id === id);
export function why(w, t) { // why you cannot buy it now, or ''
  const P = w.pro; if (!t.cool && owned(w, t.id)) return 'Yours';
  if (t.needs && !owned(w, t.needs)) return `Needs ${nameOf(w, t.needs).toLowerCase()} first`;
  if (t.off && w.phase === 'season') return 'Between seasons only'; if (t.off && w.phase === 'finals') return 'Between seasons only';
  if (t.cool && P.once?.[t.id] > P.wk - t.cool) return 'Done lately';
  return P.cash < priceOf(w, t) ? 'Not enough in the bank' : '';
}
export function buy(w, id) {
  const P = w.pro, t = thing(id), c = t && priceOf(w, t); if (!t || why(w, t)) return false;
  P.cash -= c; bump(w, t.now); if (t.now.mor) { const p = me(w); p.morale = Math.min(20, p.morale + t.now.mor); }
  if (t.cool) (P.once || (P.once = {}))[id] = P.wk; else (P.own || (P.own = [])).push({ id, y: w.season, paid: c, v: t.sell ? step(c * t.sell) : 0 });
  if (t.log) log(w, words(w, t.log)); return true;
}
export function sell(w, id) { const P = w.pro, o = owned(w, id); if (!o?.v) return false; P.cash += o.v; P.own = P.own.filter(x => x !== o && thing(x.id).needs !== id); return true; }
export const unit = w => step(C.unit * scale(w));
export function save(w, on) { const P = w.pro, u = unit(w); if (on) { if (P.cash < u) return false; P.cash -= u; P.fund = (P.fund || 0) + u; } else { if (!P.fund) return false; P.cash += Math.round(P.fund); P.fund = 0; } return true; }
export const worth = w => Math.round(w.pro.cash + (w.pro.fund || 0) + (w.pro.own || []).reduce((s, o) => s + o.v, 0));

const GOOD = { cafe: ['A famous food writer had two breakfasts at your café.', 'There was a queue at the café before it opened.', 'The café won best bacon roll in the district.', 'A wedding booked the whole café, and invited you.'], label: ['Somebody on television wore one of your hoodies, and they sold out by lunchtime.', 'The caps are everywhere. You saw one on a dog.', 'A school wants your label on its sports day shirts.', 'Your hoodies turned up in a music video. Nobody asked, and nobody minds.'] };
const BAD = { cafe: ['The café coffee machine blew up. Nobody was hurt, and nobody had coffee.', 'Your café partner ordered nine hundred spoons by mistake.', 'A rat got into the café kitchen and ate the profits.', 'The café fridge died on the hottest day of the year.'], label: ['Five hundred shirts arrived with your name spelt wrong.', 'The new shorts shrink. All of them.', 'A bigger label says it thought of your logo first.', 'A box of your caps is at the wrong end of the country.'] };
export function week(w) {
  const P = w.pro; if (!P.own?.length && !P.fund) return;
  const r = rng(`${w.seed}|spend|${w.season}|${P.wk}`), k = scale(w);
  for (const o of P.own || []) {
    const t = thing(o.id); if (t.week) bump(w, t.week);
    if (!t.biz) { if (t.sell === 1) o.v = Math.round(o.v * (1 + C.house / 45)); continue; }
    const [base, fan, swing] = t.biz, luck = r.normal(0, 1), got = Math.round((base + fan * P.st.fans + luck * swing) * k); P.cash += got; o.got = (o.got || 0) + got;
    o.v = Math.max(0, Math.round(o.v + got * 0.5));
    const L = (luck > 0 ? GOOD : BAD)[o.id].filter(x => !P.news.some(n => n.t === x)); if (Math.abs(luck) > 2 && L.length) say(w, r.pick(L));
  }
  if (P.fund) P.fund = Math.max(0, P.fund * (1 + C.fund / 45 + r.normal(0, C.jump)));
  if (owned(w, 'kids') && P.wk % 45 === 20) say(w, r.pick(['One of your scholarship kids made the state under-16 side.', 'A letter from a scholarship kid: "Dear sir or madam, the boots are too good to wear."', 'A scholarship kid passed every exam, and asked if you ever did.']));
}
