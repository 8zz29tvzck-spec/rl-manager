// The club grading page. Markup only.
import * as GR from './grading.js?v=20261224235221';
import { PILLARS, A, B } from './data/grading.js?v=20261224235221';
import { money } from './club.js?v=20261224235221';
import { esc } from './lifeui.js?v=20261224235221';

const pts = v => v.toFixed(2);
const NOPE = { done: 'Done this season', 'none left': 'No time left this season', full: 'Already full marks', money: 'Not enough in the bank' };
function mine(W) {
  const s = GR.score(W, W.userClub), c = W.clubs[W.userClub], low = GR.lowest(W);
  const say = c.comp === 'CH' ? (() => { const v = GR.asChampions(W), d = v - low.v; return `Win the Championship and you would score about <b>${pts(v)}</b>. ${esc(W.clubs[low.id].name)} are lowest in Super League on <b>${pts(low.v)}</b>, so ${d > 0 ? 'that would send you up.' : `you would still be ${pts(Math.max(0.01, -d))} short.`}`; })()
    : low.id === W.userClub ? '<b>You are the lowest in Super League.</b> The Championship winners take your place if they score more than you.'
      : `${esc(W.clubs[low.id].name)} are lowest in Super League on ${pts(low.v)}. The Championship winners take the lowest club's place if they score more.`;
  return `<section class="card"><h2>Grade ${GR.grade(s.total)}, ${pts(s.total)} of 20</h2><p>${say}</p>
  ${PILLARS.map(([k, n, max, d]) => `<div class="pillar"><h3>${n}<span>${pts(s[k])} of ${max}</span></h3><div class="meter" role="img" aria-label="${pts(s[k])} of ${max}"><i style="width:${Math.round(s[k] / max * 100)}%"></i></div><p class="sub">${d}</p></div>`).join('')}</section>`;
}
function jobs(W) {
  const n = GR.left(W);
  return `<section class="card"><h2>Jobs for the office</h2><p class="sub">${n ? `Pick ${n === 1 ? 'one more' : `up to ${n}`} this season.` : 'That is all the office can take on this season.'} The points stay with the club.</p>
  ${GR.offers(W).map(j => { const no = GR.why(W, j), p = PILLARS.find(x => x[0] === j.p)[1]; return `<div class="work"><h3>${esc(j.n)}</h3><p class="sub">${esc(j.d)}</p><p class="fxs">${j.gain > 0 ? `<span class="fx up">${p} +${pts(j.gain)}</span>` : ''}${j.cost ? `<span class="fx">Costs ${money(j.cost)}</span>` : ''}${j.board ? `<span class="fx dn">Board −${-j.board}</span>` : ''}</p>${no ? `<p class="sub">${NOPE[no]}.</p>` : `<button class="btn alt" data-gradejob="${j.id}">Do it<span class="sr">: ${esc(j.n)}</span></button>`}</div>`; }).join('')}</section>`;
}
export function page(W, badge) {
  const T = GR.table(W), uk = GR.inUK(W), w = W.gr;
  return `${uk ? mine(W) + jobs(W) : `<p class="sub">Super League places go to the best-run clubs. The Championship winners take the place of the lowest-graded Super League club if they score more. Grade A is ${A} points or more, and grade B is ${B}.</p>`}
  <h2>If the season ended today</h2><ol class="power">${T.map((r, i) => { const c = W.clubs[r.id]; return `<li class="${r.id === W.userClub ? 'mine' : ''}"><b class="pn">${i + 1}</b>${badge(c)}<span class="grow"><b>${esc(c.short)}</b><span class="sub">${r.comp === 'SL' ? 'Super League' : 'Championship'}${w.last?.v?.[r.id] ? `, ${pts(w.last.v[r.id])} last year` : ''}</span></span><b>${GR.grade(r.v)} ${pts(r.v)}</b></li>`; }).join('')}</ol>
  <p class="sub">Clubs start from their published 2026 scores where there is one. How each score splits between the pillars is our estimate.</p>`;
}
