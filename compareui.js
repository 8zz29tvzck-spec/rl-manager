// Two players side by side. Markup only. Your own players are exact; anyone else is shown the way your scouts see them, ranges and all.
import { CONFIG, LABEL } from './config.js?v=20261224183736';
import { money } from './club.js?v=20261224183736';
import * as SC from './scout.js?v=20261224183736';
import { esc } from './lifeui.js?v=20261224183736';

const show = (V, r) => (V.own && r && r[0] === r[1] ? r[0].toFixed(1) : SC.fmtR(r)); // your own players to one decimal place, like everywhere else
const mid = SC.midR, last = p => p.name.split(' ').slice(1).join(' ') || p.name;
// Who you would want to hold this player up against: the same position first, from your squad, your lists and the last few you opened.
export function options(W, p, recent) {
  const mine = Object.values(W.players).filter(q => q.contract.clubId === W.userClub && q.contract.grade !== 'junior'), ids = new Set([...mine.map(q => q.id), ...(W.short || []), ...(W.watch || []), ...recent]); ids.delete(p.id);
  const fit = q => (q.pos[0] === p.pos[0] ? 2 : q.pos.some(x => p.pos.includes(x)) ? 1 : 0);
  return [...ids].map(id => W.players[id]).filter(q => q && q.gender === p.gender && q.contract.clubId !== 'RET').sort((a, b) => fit(b) - fit(a) || mid(SC.view(W, b).ca) - mid(SC.view(W, a).ca)).slice(0, 14);
}
export function sheet(W, O, recent, badge) {
  const a = W.players[O.a], b = W.players[O.b]; if (!a) return '';
  if (!b) return `<div class="pc"><p class="eyebrow">${esc(a.name)}</p><h1>Compare with whom?</h1><ul class="pick">${options(W, a, recent).map(q => `<li><button data-cmpb="${q.id}"><span class="grow"><b>${esc(q.name)}</b><span class="sub">${esc(q.pos.map(x => CONFIG.positions[x]).join(' / '))} · ${q.age} · ${esc(W.clubs[q.contract.clubId]?.short || 'Free agent')}</span></span><span>${(V => show(V, V.ca))(SC.view(W, q))}</span></button></li>`).join('')}</ul></div>`;
  const A = SC.view(W, a), B = SC.view(W, b), ss = p => (p.ss?.y === W.season && p.ss.g ? p.ss : null), sa = ss(a), sb = ss(b), head = p => `<th class="num"><button class="link" data-player="${p.id}">${esc(last(p))}</button></th>`;
  // up: more is better (1), less is better (-1), or neither (0). x and y are what is shown, m and n what is compared.
  const row = (l, x, y, m, n, up = 1) => { const d = m == null || n == null ? 0 : (m - n) * up; return `<tr><td>${l}</td><td class="num ${up && d > 0.4 ? 'up' : ''}">${x}</td><td class="num ${up && d < -0.4 ? 'up' : ''}">${y}</td></tr>`; };
  const table = (t, rows) => `<section class="card"><h2>${t}</h2><table class="cmp"><thead><tr><th><span class="sr">Measure</span></th>${head(a)}${head(b)}</tr></thead><tbody>${rows}</tbody></table></section>`;
  const wage = p => (p.contract.clubId === 'FA' ? 'None' : money(p.contract.wage || 0)), ends = p => (p.contract.clubId === 'FA' ? '–' : p.contract.ends), at = (V, k) => (V.attr ? show(V, V.attr[k]) : '?'), am = (V, k) => (V.attr ? mid(V.attr[k]) : null);
  const st = (l, f, d = 0) => row(l, sa ? f(sa).toFixed(d) : '–', sb ? f(sb).toFixed(d) : '–', sa && f(sa) * (d ? 4 : 1), sb && f(sb) * (d ? 4 : 1));
  return `<div class="pc"><h1>${esc(last(a))} or ${esc(last(b))}?</h1><div class="cmpn">${[a, b].map(p => `<p>${W.clubs[p.contract.clubId] ? badge(W.clubs[p.contract.clubId]) : ''}<span><b>${esc(p.name)}</b><span class="sub">${esc(p.pos.map(x => CONFIG.positions[x]).join(' / '))}</span></span></p>`).join('')}</div>
  ${table('At a glance', row('Rating', show(A, A.ca), show(B, B.ca), mid(A.ca) * 2, mid(B.ca) * 2) + row('Potential', show(A, A.pa), show(B, B.pa), A.pa && mid(A.pa), B.pa && mid(B.pa)) + row('Age', a.age, b.age, 0, 0, 0) + row('Wage', wage(a), wage(b), 0, 0, 0) + row('Contract ends', ends(a), ends(b), 0, 0, 0) + row('Height and weight', `${a.heightCm} cm, ${a.weightKg} kg`, `${b.heightCm} cm, ${b.weightKg} kg`, 0, 0, 0))}
  ${sa || sb ? table(`${W.season} season`, st('Games', s => s.g) + st('Average rating', s => s.rs / s.g, 1) + st('Tries', s => s.t) + st('Metres a game', s => s.m / s.g) + st('Tackles a game', s => s.tk / s.g)) : ''}
  ${A.attr || B.attr ? Object.entries(CONFIG.groups).map(([g, L]) => table(g, Object.keys(L).map(k => row(LABEL[k], at(A, k), at(B, k), am(A, k), am(B, k), k === 'injProne' ? -1 : 1)).join(''))).join('') : ''}
  ${A.own && B.own ? '' : '<p class="sub">Ranges are your scouts\' estimates. A question mark means they have not seen enough.</p>'}
  <div class="dock"><div class="actions"><button class="btn alt" data-cmp="${a.id}">Compare ${esc(last(a))} with someone else</button></div></div></div>`;
}
