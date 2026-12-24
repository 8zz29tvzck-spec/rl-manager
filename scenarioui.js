// Screens for scenarios. Markup only.
import { esc } from './lifeui.js?v=20261224172438';
import * as SN from './scenario.js?v=20261224172438';

const by = n => (n > 0 ? `${n} in front` : n < 0 ? `${-n} behind` : 'level');
const lead = s => { const [a, b] = s.lead; return a === b ? by(a) : a < 0 && b < 0 ? `${-b} to ${-a} behind` : a > 0 ? `${a} to ${b} in front` : a >= 0 ? `up to ${b} in front` : b <= 0 ? `up to ${-a} behind` : 'close'; };
const mark = b => (b?.ok ? `<b class="good">Done${b.ok > 1 ? `, attempt ${b.ok}` : ' first time'}</b>` : b?.n ? `${b.n} ${b.n === 1 ? 'attempt' : 'attempts'}` : 'New');
function row(W, s, badge) {
  const a = W.clubs[s.us], b = W.clubs[s.them], vs = `${a.short} ${s.away ? 'at' : 'v'} ${b.short}`;
  return `<li><button data-scn="${s.id}">${badge(a)}<span class="grow"><b>${esc(s.day ? vs : s.t)}</b><span class="sub">${s.day ? '' : `${esc(vs)} · `}${s.at === 40 ? 'half-time' : `${s.at} minutes`} · ${lead(s)}</span><span class="sub">${esc(s.x)}${s.goal ? ` ${esc(s.goal)}.` : ''}</span></span><span class="sub">${mark(SN.book()[s.id])}</span></button></li>`;
}
export function list(W, badge) {
  const n = SN.days();
  return `<div class="pc"><h1>Scenarios</h1><p>Take over a match that is already under way. It has nothing to do with your career, and you can try as often as you like.</p>
  <h2 class="h2pad">Today's match</h2><ul class="pick">${row(W, SN.daily(W), badge)}</ul><p class="sub">A new one every day, the same for everyone.${n ? ` You have done ${n}.` : ''}</p>
  <h2 class="h2pad">${SN.done()} of ${SN.LIST.length} done</h2><ul class="pick">${SN.LIST.map(s => row(W, s, badge)).join('')}</ul></div>`;
}
// After full-time. r: the result, b: what is on record.
export function after(W, s, r, ok, b) {
  return `<div class="pc"><p class="eyebrow">${esc(s.t)}</p><h1>${ok ? 'You did it' : 'Not this time'}</h1><p class="lead">${esc(W.clubs[s.us].short)} ${r.us}, ${esc(W.clubs[s.them].short)} ${r.them}.</p>
  <section class="card"><p>${esc(SN.goalOf(s))}. ${ok ? (b.ok === 1 ? 'Done at the first attempt.' : `Done on attempt ${b.ok}.`) : r.us > r.them ? 'A win, but not the one you needed.' : `That was attempt ${b.n}. It plays out differently every time.`}</p></section>
  <div class="actions dock"><button class="btn ${ok ? 'alt' : ''}" data-scn="${s.id}">Try again</button><button class="btn ${ok ? '' : 'alt'}" data-act="scenarios">More scenarios</button></div></div>`;
}
