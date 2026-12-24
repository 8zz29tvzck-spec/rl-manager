// Screens for loans and game time. Markup only.
import { CONFIG } from './config.js?v=20261224134804';
import { esc } from './lifeui.js?v=20261224134804';
import { rating, money } from './club.js?v=20261224134804';
import { compRound } from './season.js?v=20261224134804';
import * as LN from './loans.js?v=20261224134804';

const n1 = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`, POSN = CONFIG.positions;
const tot = (W, p) => (p.ss?.y === W.season ? p.ss : { g: 0, t: 0, rs: 0 });
const line = (W, p) => { const s = tot(W, p); return s.g ? `${n1(s.g, 'game')}, ${s.t === 1 ? '1 try' : `${s.t} tries`}, average ${(s.rs / s.g).toFixed(1)}` : 'No games yet'; };
const until = (W, p) => (!LN.month(W) ? 'Back when the regular season ends.' : LN.canRecall(W, p) ? 'You can recall now.' : `Recall in ${n1(CONFIG.loan.weeks - p.loan.n, 'week')}.`);

// On the card of one of your own players.
export function card(W, p) {
  const young = p.age <= CONFIG.dev.gameAge, why = LN.blocked(W, p), r = compRound(W, W.clubs[W.userClub].comp);
  if (!young && why) return '';
  const rg = p.rg?.y === W.season ? p.rg.g : 0, s = tot(W, p);
  return `<section class="card"><h2>Game time</h2>${r >= 1 ? `<p>${n1(s.g, 'first-grade game')}${rg ? ` and ${rg} in reserve grade` : ''} from ${n1(Math.min(r, W.round), 'round')}.</p>` : ''}${young ? '<p class="sub">Up to the age of 23, players who get a game improve faster than players who watch.</p>' : ''}
  <div class="actions"><button class="btn alt" data-loan="${p.id}" ${why ? 'disabled' : ''}>Send out on loan</button></div>${why ? `<p class="sub">${esc(why)}</p>` : ''}</section>`;
}
// On the card of one of your players who is away.
export const away = (W, p) => `<section class="card"><h2>On loan from you</h2><p>At ${esc(W.clubs[p.contract.clubId].name)}. ${line(W, p)}.</p><p class="sub">${until(W, p)}${p.loan.short ? ` You still pay ${money(p.loan.short)} of the wage.` : ''}</p>${LN.month(W) ? `<div class="actions"><button class="btn" data-recall="${p.id}" ${LN.canRecall(W, p) ? '' : 'disabled'}>Bring back</button></div>` : ''}</section>`;

export function sheet(W, p, badge) {
  const why = LN.blocked(W, p), l = why ? [] : LN.clubs(W, p), H = p.gender === 'F' ? 'her' : 'him';
  return `<div class="pc"><p class="eyebrow">Loan</p><h1>${esc(p.name)}</h1><p>${LN.month(W) ? `For at least ${CONFIG.loan.weeks} weeks. After that you can bring ${H} back, or leave ${H} there until the regular season ends.` : `Until the regular season ends. You cannot call ${H} back early.`} Nothing stops ${H} playing against you.</p>${p.age <= CONFIG.dev.gameAge ? '<p class="sub">The stronger the competition, the more a young player learns.</p>' : ''}
  ${why ? `<p class="empty">${esc(why)}</p>` : l.length ? `<ul class="pick">${l.map(o => `<li><button data-loanto="${o.c.id}" data-pid="${p.id}">${badge(o.c)}<span class="grow"><b>${esc(o.c.name)}</b><span class="sub">${o.start ? 'Should start' : 'Bench, most weeks'} · ${esc(W.comps.find(c => c.id === o.c.comp).short || '')}${p.contract.wage ? ` · ${o.pay >= p.contract.wage ? 'they pay the wage' : o.pay ? `they pay ${money(o.pay)} of ${money(p.contract.wage)}` : 'you pay the wage'}` : ''}</span></span></button></li>`).join('')}</ul>` : `<p class="empty">No club would give ${H} a game right now.</p>`}</div>`;
}
// Everyone who is away, and the young players who are not getting a game.
export function list(W) {
  const out = LN.out(W), idle = LN.idle(W), row = (p, t) => `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${t}</span></span><b class="lv">${rating(p).toFixed(1)}</b></button></li>`;
  return `<div class="pc"><h1>Loans</h1><p class="sub">Up to ${CONFIG.loan.most} players at a time. Players up to 23 improve faster when they get a game.</p>
  <h2 class="h2pad">Away now</h2>${out.length ? `<ul class="pick">${out.map(p => row(p, `${esc(W.clubs[p.contract.clubId].short)} · ${line(W, p)}. ${until(W, p)}`)).join('')}</ul>` : '<p class="empty">Nobody is out on loan.</p>'}
  ${idle.length ? `<h2 class="h2pad">Not getting a game</h2><ul class="pick">${idle.map(p => row(p, `${POSN[p.pos[0]]}, ${p.age} · ${line(W, p)}`)).join('')}</ul>` : ''}</div>`;
}
export const summary = W => { const n = LN.out(W).length, i = n ? 0 : LN.idle(W).length; return n ? `${n} away` : i ? `${n1(i, 'young player')} not getting a game` : 'Nobody is away'; };
