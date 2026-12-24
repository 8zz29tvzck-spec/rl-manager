// Screens for getting back under the salary cap. Pure functions that return markup; app.js owns state and clicks.
import * as CF from './capfix.js?v=20261224163413';
import * as LE from './leaders.js?v=20261224163413';
import * as IMU from './impactui.js?v=20261224163413';
import { rating, money } from './club.js?v=20261224163413';
import { esc } from './lifeui.js?v=20261224163413';

const r1 = v => (Math.round(v * 10) / 10).toFixed(1);
export const headline = (W, n) => [n.now ? `${money(n.now)} over this season` : '', n.next ? `${money(n.next)} over in ${W.season + 1}` : ''].filter(Boolean).join(' and ');
export const button = '<button class="btn" data-act="capfix">Fix the cap</button>';

function line(W, m) {
  const p = W.players[m.pid], c = m.club && W.clubs[m.club];
  if (m.k === 'recut') return `New deal at ${money(m.wage)}, down from ${money(p.contract.wage)}. Runs to ${p.contract.ends + m.years}.`;
  if (m.k === 'release') return `Released now. You pay out ${money(-m.cash)}.`;
  return `To ${c.short} ${m.d.when === 'now' ? 'now' : `in ${W.season + 1}`}${m.cash > 0 ? ` for ${money(m.cash)}` : ''}.${m.d.eat ? ` You keep paying ${Math.round(m.d.eat * 100)}% of the wage until ${p.contract.ends}.` : ''}`;
}
function planCard(W, x, i) {
  const gone = x.moves.filter(m => m.k !== 'recut').length, room = [CF.short(W).now || W.phase !== 'post' ? `${money(x.now)} this season` : '', `${money(x.next)} in ${W.season + 1}`].filter(Boolean).join(', ');
  return `<section class="card capplan"><h2>${x.name}</h2>
   <ul class="capmoves">${x.moves.map(m => { const p = W.players[m.pid], role = LE.roleName(W, p.id); return `<li><div><b>${esc(p.name)}</b><span class="sub">${esc(p.pos.join('/'))} · ${p.age} · rated ${r1(rating(p))} · on ${money(p.contract.wage)}${role ? ` · ${role}` : ''}</span><span>${esc(line(W, m))}</span></div>${m.k === 'recut' ? '' : `<button class="btn alt" data-capkeep="${p.id}" aria-label="Keep ${esc(p.name)} and find another way">Keep</button>`}</li>`; }).join('')}</ul>
   <dl class="kv"><div><dt>Cap room after</dt><dd class="${x.done ? 'good' : 'bad'}">${room}</dd></div><div><dt>Best 17, average rating</dt><dd>${gone ? `${r1(x.was)} to ${r1(x.is)}` : 'No change'}</dd></div><div><dt>Bank</dt><dd class="${x.cash < 0 ? 'bad' : x.cash > 0 ? 'good' : ''}">${x.cash ? `${x.cash > 0 ? '+' : ''}${money(x.cash)}` : 'No change'}</dd></div></dl>
   <button class="btn" data-capdo="${i}">${x.done ? 'Do this' : 'Do this first'}</button></section>`;
}
export function sheet(W, O) {
  const { need, list } = O.plans, kept = O.keep.map(id => W.players[id]).filter(Boolean);
  if (!need.any) return `<div class="pc"><h1>You're under the cap</h1><p>Nothing needs fixing.</p></div>`;
  return `<div class="pc"><p class="eyebrow">Salary cap</p><h1>Get back under the cap</h1><p>You're ${headline(W, need)}. The other clubs and players below have already agreed.</p>
  ${kept.length ? `<p class="sub">Staying: ${kept.map(p => esc(p.name)).join(', ')}. <button class="link" data-act="capkeepclear">Start again</button></p>` : ''}
  ${O.msg ? `<div class="alert" role="status">${esc(O.msg)}</div>` : ''}
  ${list.length ? list.map((x, i) => planCard(W, x, i)).join('') : `<p class="empty">${kept.length ? 'There is no way under the cap without the players you are keeping.' : 'No club will take on enough wages right now, and the bank cannot cover the payouts. Try again next week.'}</p>`}
  ${list.length && !list[0].done ? '<p class="sub">This does not clear the whole amount. Nobody will take on more wages this week, so check back next week.</p>' : ''}</div>`;
}
export function doneSheet(W, O) {
  const n = CF.short(W);
  return `<div class="pc"><p class="eyebrow">Salary cap</p><h1>${n.any ? 'Closer to the cap' : 'Back under the cap'}</h1>${n.any ? `<p>You're still ${headline(W, n)}.</p>` : ''}
  <section class="card"><ul class="news">${[...O.said, ...O.failed].map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>
  ${O.imp ? IMU.card(W, O.imp) : ''}
  <div class="actions"><button class="btn alt" data-act="capundo">Undo</button>${n.any ? button : '<button class="btn" data-close="1">Done</button>'}</div></div>`;
}
