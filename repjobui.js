// Screens for coaching a state or a country (rules in repjob.js).
import { CONFIG } from './config.js?v=20261224180718';
import * as RJ from './repjob.js?v=20261224180718';
import * as REP from './rep.js?v=20261224180718';
import * as MU from './matchui.js?v=20261224180718';
import { SLOTS, rating } from './club.js?v=20261224180718';

const C = CONFIG.repjob, esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), r1 = v => (Math.round(v * 10) / 10).toFixed(1), sg = v => (v > 0 ? `+${v}` : `−${-v}`);
const POS = { ...CONFIG.positions, INT: 'Interchange', RES: 'Reserve' }, day = g => 13 + (CONFIG.match.bench[g] || CONFIG.match.bench.std).named;
const lum = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; }, dark = L => (lum(L[0]) <= lum(L[1]) ? L[0] : L[1]); // white text goes on it
const btn = (a, t, alt = '') => `<button class="btn ${alt}" data-rj="${a}">${esc(t)}</button>`;
const fx = L => `<span class="fxs">${L.map(([t, s]) => `<span class="fx ${s > 0 ? 'up' : 'dn'}">${esc(t)}</span>`).join('')}</span>`;
const what = o => (o.kind === 'o' ? 'three Origin games in the middle of the season' : 'the Tests after the grand finals');
const record = j => `${j.rec.w} win${j.rec.w === 1 ? '' : 's'}, ${j.rec.l} loss${j.rec.l === 1 ? '' : 'es'}${j.rec.d ? `, ${j.rec.d} drawn` : ''}`;

export function offerSheet(W) {
  const o = W.rep.offer, S = C.series, c = W.clubs[W.userClub];
  return `<div class="pc"><p class="eyebrow">A second job</p><h1>${esc(RJ.title(o))} want you</h1><p class="lead">You would pick the side and coach ${what(o)}. You keep your job at ${esc(c.name)}.</p>
  <div class="choices"><button class="choice" data-rj="yes"><b>Take the job</b><span class="sub">The board at ${esc(c.short)} would rather have all of you.</span>${fx([[`Board ${sg(C.accept)} now`, -1]])}<span class="fxs"><em>Win the series</em></span>${fx([[`Board ${sg(S.board)}`, 1], [`Fans ${sg(S.fans)}`, 1], [`Experience ${sg(S.xp)}`, 1]])}<span class="fxs"><em>Lose it</em></span>${fx([[`Board ${sg(C.lost.board)}`, -1]])}</button>
  <button class="choice" data-rj="no"><b>Turn it down</b><span class="sub">They will find someone else. They may ask again another year.</span></button></div><p class="sub">Lose ${C.patience === 2 ? 'two' : C.patience} series in a row and you are out, unless the other side was far too strong.</p></div>`;
}
// Home: the job on offer, or the game that is on now.
export function homeCard(W) {
  const o = W.rep?.offer, j = RJ.job(W), d = RJ.due(W);
  if (o) return `<section class="card next"><h2>${esc(RJ.title(o))} want you as coach</h2><p>You would keep your club job, and coach ${what(o)}.</p><div class="actions"><button class="btn alt" data-act="repoffer">Hear them out</button></div></section>`;
  return d ? `<section class="card next"><p class="eyebrow">${esc(d)}</p><h2>You are coaching ${esc(RJ.title(j))}</h2><p>${j.kind === 'o' ? 'The game is midweek. Your club game follows.' : 'The club season is done. This one is for your country.'}</p></section>` : '';
}
// On the Representative page.
export function pageCard(W) {
  const j = RJ.job(W), H = j?.hist || W.rep?.jobs || [], line = H.slice(0, 8).map(h => `<li><span class="sub">${h.y} · ${esc(h.t)}</span>${esc(h.n)}: ${h.r === 'w' ? 'won' : h.r === 'd' ? 'drawn' : 'lost'}${h.sc ? ` ${h.sc}` : ''}</li>`).join('');
  if (!j) return W.rep?.offer ? homeCard(W) : `<section class="card"><h2>Coaching a side</h2><p>States choose a coach in the pre-season and countries late in the season. Trophies, years in the job and a happy board all help your name come up.</p>${line ? `<ul class="news">${line}</ul>` : ''}</section>`;
  return `<section class="card next"><h2>You coach ${esc(RJ.title(j))}</h2><p>Since ${j.since}: ${record(j)}. ${j.ser[0] + j.ser[1] ? `Series won ${j.ser[0]} of ${j.ser[0] + j.ser[1]}.` : ''}${j.last ? ` Go without a win again and you are out.` : ''}</p>${line ? `<ul class="news">${line}</ul>` : ''}<div class="actions">${RJ.due(W) ? '<button class="btn" data-act="repcamp">Pick your side</button>' : ''}<button class="btn alt" data-rj="quit">Stand down</button></div></section>`;
}
export function camp(W, O, badge, seg) {
  const S = O.S, j = RJ.job(W), code = j.code, foe = S.h === code ? S.a : S.h, me = S.wx.clubs[code], opp = S.wx.clubs[foe], n = day(S.g), L = S.sheets[code], P = id => W.players[id];
  if (O.i != null) return slot(W, O);
  const av = s => s.slice(0, n).reduce((t, id) => t + (P(id) ? rating(P(id)) : 0), 0) / n, d = av(L) - av(S.sheets[foe]), view = O.view || 'side', best = S.sheets[foe].slice(0, n).map(P).filter(Boolean).sort((a, b) => rating(b) - rating(a)).slice(0, 3);
  const row = (id, i) => { const p = P(id); return `<li><button data-rjslot="${i}"><span class="rno">${i + 1}</span><span class="grow"><b>${p ? esc(p.name) : 'Nobody'}</b><span class="sub">${esc(POS[SLOTS[i]])}${p ? ` · ${esc(W.clubs[p.contract.clubId]?.short || '')} · fitness ${Math.round(p.fitness ?? 95)}%` : ''}</span></span><span class="big">${p ? r1(rating(p)) : ''}</span></button></li>`; };
  return `<div class="pc"><section class="hero repday" style="background:${dark(me.colours)};border-bottom-color:${me.colours.find(x => x !== dark(me.colours))}"><p>${S.e ? 'Test football' : S.g === 'F' ? "Women's State of Origin" : 'State of Origin'}</p><h1>${esc(S.label)}</h1><div class="phead">${badge(me)}<b>${esc(me.name)}</b><span>v</span><b>${esc(opp.name)}</b>${badge(opp)}</div>${S.ground ? `<p>${esc(S.ground)}</p>` : ''}</section>
  <section class="card next"><p>${esc(REP.stake(W, S, code))} ${d > 0.35 ? 'You are the stronger side on paper.' : d < -0.35 ? 'They are the stronger side on paper.' : 'There is nothing between the sides on paper.'}</p><p class="sub">Watch ${best.map(p => `${esc(p.name)} (${r1(rating(p))})`).join(', ')}.</p></section>
  ${seg('rjview', [['side', 'Your side'], ['tac', 'Tactics']], view)}
  ${view === 'tac' ? `<section class="card">${MU.tacControls(O.tac, 'rjtac')}</section>` : `<ul class="pick">${L.slice(0, n).map(row).join('')}</ul><button class="link" data-rj="auto">Pick the strongest side</button>`}
  <div class="actions dock">${btn('quick', 'Quick play', 'alt')}${btn('live', `Coach ${S.e ? 'the Test' : S.label}`)}</div></div>`;
}
function slot(W, O) {
  const { pos, cur, L } = RJ.options(W, O.S, O.i);
  return `<div class="pc"><h1>${O.i + 1}. ${esc(POS[pos])}</h1><p class="sub">Rated for this spot. Picking someone already named swaps the two.</p><ul class="pick slots">${L.map(({ p, v, at }) => `<li><button data-rjpick="${p.id}" ${p.id === cur ? 'aria-current="true"' : ''}><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(p.pos.map(x => POS[x]).join(', '))} · ${esc(W.clubs[p.contract.clubId]?.short || '')}${at >= 0 ? ` · named at ${at + 1}` : ''} · fitness ${Math.round(p.fitness ?? 95)}%</span></span><span class="big">${r1(v)}</span></button></li>`).join('')}</ul></div>`;
}
export function night(W, O) {
  const { r } = O;
  return `<div class="pc"><p class="eyebrow">${esc(r.label)}</p><h1>${r.us > r.th ? 'Win' : r.us < r.th ? 'Loss' : 'Draw'}, ${r.us}–${r.th}</h1><p class="lead">${esc(r.me)} v ${esc(r.foe)}.${r.motm ? ` Best on ground: ${esc(r.motm)}.` : ''}</p>${r.news.length ? `<ul class="news">${r.news.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${r.next ? `<p>Next: ${esc(r.next)}.</p>` : ''}<div class="actions dock"><button class="btn" data-close="1">Continue</button></div></div>`;
}
