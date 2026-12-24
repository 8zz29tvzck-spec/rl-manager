// The Nines: the sheet and its card, for both games. Markup only. at(v): the attribute that sends a choice: a way to pick, a number, 'next', 'skip' or 'done'.
import * as N from './nines.js?v=20261224234028';
import { esc } from './lifeui.js?v=20261224234028';

const pct = p => Math.round(p * 100), chip = ([t, s]) => `<span class="fx ${s > 0 ? 'up' : s < 0 ? 'dn' : ''}">${esc(t)}</span>`, cash = v => `$${v.toLocaleString('en-AU')}`;
const score = (W, n, g, badge) => `<div class="ninesc"><span>${badge(W.clubs[n.club])}<b>${g.us}</b></span><span class="sub">${esc(W.clubs[g.o].short)}</span><span><b>${g.them}</b>${badge(W.clubs[g.o])}</span></div>`;
const row = (W, n, g, i) => `<li><span class="sub">${N.STAGES[i]}</span><b class="${g.us > g.them ? 'good' : g.us < g.them ? 'bad' : ''}">${g.us}–${g.them}</b> against ${esc(W.clubs[g.o].name)}${g.gp ? ', with a golden try' : ''}</li>`;
const tbl = (W, n, t, L) => `<h2>${t}</h2><table><thead><tr><th>Club</th><th class="num">Points</th><th class="num">+/−</th></tr></thead><tbody>${L.map((r, i) => `<tr class="${r.id === n.club ? 'mine' : ''}"><td>${i + 1}. ${esc(W.clubs[r.id].short)}</td><td class="num">${r.p}</td><td class="num">${r.d > 0 ? '+' : r.d < 0 ? '−' : ''}${Math.abs(r.d)}</td></tr>`).join('')}</tbody></table>`;

export function sheet(W, badge, at, chips) {
  const n = N.state(W);
  if (!n) {
    const club = W.pro ? W.players.pro.contract.clubId : W.userClub, P = !W.pro && N.prizes(W);
    return `<div class="pc"><p class="eyebrow">Pre-season</p><h1>The Nines</h1><p>One weekend, eight clubs, nine a side. Two short halves, drop-kicks for goal, and five points for a try in the painted box under the posts.</p>
    ${W.pro ? `<p>You have been picked, and there is a choice in every game that is yours alone.</p><div class="actions dock"><button class="btn" ${at('fast')}>Get your boots</button><button class="btn alt" ${at('skip')}>Rest instead</button></div>`
      : `<p>Win it and there is ${cash(P[3])} for the club. Go all the way and there is about a ${pct(N.risk(5))}% chance somebody gets hurt.</p><h2>Who are you sending?</h2><div class="choices">${Object.entries(N.WAYS).map(([k, x]) => { const L = N.pick(W, club, k), kids = L.filter(p => p.age <= 22).length; return `<button class="choice" ${at(k)}><b>${esc(x.t)}</b><span class="sub">${esc(x.x)}. ${L.slice(0, 4).map(p => esc(p.name)).join(', ')} and five more.</span><span class="fxs">${[kids && [`${kids} aged 22 or under ${kids > 1 ? 'learn' : 'learns'} something`, 1], x.names && [`Supporters +${N.FAN_NAMES}`, 1], x.names && ['Your best players at risk', -1]].filter(Boolean).map(chip).join('')}</span></button>`; }).join('')}</div><div class="actions"><button class="btn alt" ${at('skip')}>Stay at home this year</button></div>`}</div>`;
  }
  const M = N.moment(W, n), g = n.now || n.g.at(-1), i = n.now ? n.g.length : n.g.length - 1, last = g.t.at(-1);
  const head = `<p class="eyebrow">The Nines · ${esc(n.at)}</p><h1>${N.STAGES[i]}</h1>${score(W, n, g, badge)}`;
  const told = last ? `<section class="card"><p><b>${esc(last[0])}.</b> ${esc(last[1])}${last[2] ? ` <span class="${last[2] > 0 ? 'good' : 'bad'}">${last[2] > 0 ? `+${last[2]}` : `${-last[2]} to them`}</span>` : ''}</p></section>` : '';
  if (M) return `<div class="pc">${head}${told}<section class="card"><h2>${esc(M.t)}</h2><p>${esc(N.fill(W, M.x, M.C, g.o))}</p></section><div class="choices">${M.c.map((c, k) => `<button class="choice" ${at(k)}><b>${esc(c.n)}</b><span class="fxs">${[[`${pct(c.odds)}% chance`, 0], c.us ? [`+${c.us} points`, 1] : ['Keeps them out', 1], c.them ? [`${c.them} to them if it goes wrong`, -1] : null].filter(Boolean).map(chip).join('')}</span></button>`).join('')}</div></div>`;
  const won = g.us > g.them, over = n.end !== undefined;
  return `<div class="pc">${head}${told}<p>${g.us === g.them ? 'Honours even.' : `${won ? 'You win' : 'You lose'}, ${g.us}–${g.them}${g.gp ? ', with a golden try' : ''}.`}${g.hurt ? ` <span class="bad">${esc(g.hurt[0])} limps off, and will miss ${g.hurt[1]} weeks.</span>` : ''}</p>
  ${over ? `<section class="card"><h2>${['Home on the early bus', 'Out in the semi-final', 'One game short', 'Champions of the Nines'][n.end]}</h2><p>${['Two good hours of sunshine, at least.', 'You take a selfie with the trophy anyway.', 'You get a medal, and nobody can say what the ribbon means.', 'The trophy is a plastic nine. Somebody has already drunk from it.'][n.end]}</p>${chips || n.got?.length ? `<div class="fxs">${chips || n.got.map(chip).join('')}</div>` : ''}</section>` : ''}
  ${i >= 2 ? `<section class="card">${tbl(W, n, 'Your pool', n.pool)}${tbl(W, n, 'The other pool', n.two)}<p class="sub">The top two in each pool go through.</p></section>` : ''}
  <section class="card"><h2>So far</h2><ul class="news">${n.g.map((x, k) => row(W, n, x, k)).join('')}</ul></section>
  <div class="actions dock">${over ? `<button class="btn" ${at('done')}>Done</button>` : `<button class="btn" ${at('next')}>${N.STAGES[n.g.length]} against ${esc(W.clubs[n.g.length < 3 ? n.opp[n.g.length] : n.g.length === 3 ? n.semi : n.fin].short)}</button>`}</div></div>`;
}
export function card(W, open) {
  if (!N.due(W)) return ''; const n = N.state(W);
  return `<section class="card next"><h2>The Nines</h2><p>${n ? `You are part of the way through. Next: ${N.STAGES[n.g.length].toLowerCase()}.` : W.pro ? 'A weekend of nine-a-side before the season, and you are in the team.' : 'A weekend of nine-a-side before the season. Eight clubs, and one very light trophy.'}</p><div class="actions"><button class="btn alt" ${open}>${n ? 'Carry on' : W.pro ? 'Play in it' : 'Pick a team'}</button></div></section>`;
}
