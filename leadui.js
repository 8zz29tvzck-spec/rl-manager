// Screens for the leadership group: the Leaders view, picking someone, calling a meeting, and what they think of a deal.
import * as LE from './leaders.js?v=20261222121259';
import * as PLAN from './plan.js?v=20261222121259';
import { rating, moraleLabel, squadOf } from './club.js?v=20261222121259';
import { esc } from './lifeui.js?v=20261222121259';

const dot = v => (v >= 13 ? 'g' : v >= 10 ? '' : v >= 6 ? 'w' : 'b');
const face = p => `<span class="mood"><i class="dot ${dot(p.morale)}" aria-hidden="true"></i>${moraleLabel(p.morale)}</span>`;
const line = (W, p) => `${p.pos[0]} · ${p.age} · ${esc(LE.voiceName(p))}`;

export function leadersView(W) {
  const g = LE.ensure(W), circ = LE.circles(W), gap = LE.gaps(W), no = LE.canMeet(W), of = LE.onField(W);
  const row = (slot, id, role) => { const p = W.players[id]; return `<li><button data-leadpick="${slot}"><span class="grow"><span class="sub cap">${role}</span><b>${p ? esc(p.name) : 'Choose a player'}</b>${p ? `<span class="sub">${line(W, p)}</span><span class="sub">${esc(LE.weightWord(LE.influence(W, p)))} · ${circ[p.id].length} look to ${p.gender === 'F' ? 'her' : 'him'}</span>` : ''}</span>${p ? face(p) : '<span aria-hidden="true">›</span>'}</button></li>`; };
  return `<section class="card"><h2>What they make of you</h2><div class="meter" role="img" aria-label="Trust ${Math.round(g.trust)} out of 100"><i style="width:${g.trust}%"></i></div><p><b>${LE.trustWord(g.trust)}.</b> <span class="sub">Trust ${Math.round(g.trust)} of 100. It rises when you listen, win and keep promises.</span></p>
    <div class="actions"><button class="btn" data-act="leadmeet" ${no ? 'disabled' : ''}>Call a meeting</button>${gap ? '<button class="btn alt" data-act="leadfill">Fill the gaps for me</button>' : ''}</div>${no ? `<p class="sub">${esc(no)}</p>` : ''}</section>
  <section class="card"><h2>The group</h2>${g.auto ? '<p class="sub">Your assistant picked these five. Tap a name to change it.</p>' : ''}<ul class="pick lead">${row('cap', g.cap, 'Captain')}${row('vice', g.vice, 'Vice-captain')}${g.g.map((id, i) => row(i, id, 'Leadership group')).join('')}</ul>
    <p class="sub">${of.p ? `${esc(of.p.name)} leads the side out this week.` : 'Nobody from the group is in your side this week, and the side will feel it.'}</p></section>
  <section class="card"><h2>What they bring</h2><ul class="news">${[...new Set(LE.list(W).map(LE.voiceOf))].map(k => `<li><b>${LE.VOICES[k][0]}</b><span class="sub">${LE.VOICES[k][1]}</span></li>`).join('')}</ul></section>
  ${g.log.length ? `<section class="card"><h2>Lately</h2><ul class="news">${g.log.slice(0, 6).map(l => `<li><span class="sub">${l.s} · ${esc(l.r)}</span>${esc(l.t)}</li>`).join('')}</ul></section>` : ''}`;
}
export function pickSheet(W, O) {
  const slot = O.slot, cur = LE.ensure(W), now = slot === 'cap' ? cur.cap : slot === 'vice' ? cur.vice : cur.g[slot], name = slot === 'cap' ? 'captain' : slot === 'vice' ? 'vice-captain' : 'leader';
  return `<div class="pc"><h1>Choose a ${name}</h1><p class="sub">Sorted by how much the others listen. ${slot === 'cap' ? 'Taking the captaincy off someone hurts, a little less in pre-season.' : 'Someone already in the group swaps places.'}</p>
  <ul class="pick">${LE.eligible(W).slice(0, 18).map(p => `<li><button data-leadset="${p.id}" ${p.id === now ? 'aria-current="true"' : ''}><span class="grow"><b>${esc(p.name)}</b><span class="sub">${line(W, p)}${LE.roleName(W, p.id) ? ` · ${LE.roleName(W, p.id)}` : ''}</span></span><span class="big">${Math.round(LE.influence(W, p))}</span></button></li>`).join('')}</ul></div>`;
}
export function meetSheet(W, O, extra = '') {
  if (O.msg) return `<div class="pc"><h1>The meeting</h1><p>${esc(O.msg)}</p>${extra}<div class="actions"><button class="btn" data-close="1">Done</button></div></div>`;
  return `<div class="pc"><h1>What is it about?</h1><p class="sub">You can meet once every ${LE.MEET_GAP} games. Trust is ${Math.round(LE.ensure(W).trust)} of 100.</p><ul class="pick">${Object.entries(LE.AGENDA).map(([k, [n, d]]) => `<li><button data-leadagenda="${k}"><span class="grow"><b>${esc(n)}</b><span class="sub">${esc(d)}</span></span><span aria-hidden="true">›</span></button></li>`).join('')}</ul></div>`;
}
// What the leaders think: three strongest voices and the overall mood. call: show the option to ring the target.
export function opinions(W, mv, call) {
  if (!(mv.in || []).length && !(mv.out || []).length) return '';
  const V = LE.views(W, mv); if (!V.all.length) return '';
  const seen = new Set(), srt = V.all.slice().sort((a, b) => Math.abs(b.v) - Math.abs(a.v)), top = srt.filter(x => !seen.has(x.t) && seen.add(x.t)).slice(0, 3), p = call && W.players[call], c = p && LE.caller(W, p), rang = p && LE.ensure(W).call[p.id] === W.season;
  return `<section class="card"><h2>What the leaders think</h2><p><b>${V.word}</b></p><ul class="news views">${top.map(x => `<li><span class="${x.v > 0.3 ? 'good' : x.v < -0.3 ? 'bad' : 'sub'}" aria-label="${x.v > 0.3 ? 'For' : x.v < -0.3 ? 'Against' : 'Neutral'}">${x.v > 0.3 ? '▲' : x.v < -0.3 ? '▼' : '•'}</span> <b>${esc(x.p.name)}:</b> “${esc(x.t)}”</li>`).join('')}</ul>${rang ? '<p class="sub">One of your leaders has already called. Your offer counts for more.</p>' : c ? `<button class="btn alt" data-leadcall="${p.id}">Ask ${esc(c.name)} to ring ${p.gender === 'F' ? 'her' : 'him'}</button>` : ''}</section>`;
}
