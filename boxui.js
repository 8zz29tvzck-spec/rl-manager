// The coach's box on the match screen: markup only. Rules are in bench.js, taps in app.js.
import { SHOUTS, LAST, facts, hands, shoutBlock, callBlock, callName, askCard, left } from './bench.js?v=20261224235925';
import { PLAYS } from './playbook.js?v=20261224235925';
import { CONFIG } from './config.js?v=20261224235925';
import { esc } from './lifeui.js?v=20261224235925';
import { squadTalkScale } from './pers.js?v=20261224235925';
import * as LE from './leaders.js?v=20261224235925';

const KEY = 'rlm.asks', B = CONFIG.bench, sur = p => p.name.split(' ').slice(1).join(' ') || p.name;
let asks = null;
// Whether a match stops for your decisions. A choice about this device, so it is not in the save.
// 'big' stops for the calls that matter, true for every one, false for none.
export function asksOn() { if (asks === null) try { const v = localStorage.getItem(KEY); asks = v === 'off' ? false : v === 'all' ? true : 'big'; } catch { asks = 'big'; } return asks; }
export function setAsks(on) { asks = on; try { localStorage.setItem(KEY, on === true ? 'all' : on || 'off'); } catch {} }
// How this squad takes a rev-up, from its personalities and your leaders.
export const liftScale = W => Math.max(0.7, Math.min(1.35, squadTalkScale(W, 'fire') * LE.talkBoost(W, 'fire')));

const mins = (m, s) => Math.max(1, Math.ceil((s.until - m.clock) / 60));
const pips = (n, of) => `<span class="pips" aria-hidden="true">${Array.from({ length: Math.max(of, n) }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;
export const shoutName = (m, s) => (s.k === 'feed' ? `Give it to ${sur(m.P[s.id])}` : SHOUTS[s.k].n);

// The two buttons under the match. While something is running, its button says what and for how long.
export function row(m, us) {
  const T = m.t[us], s = T.sh, n = left(T, 'sh'), c = left(T, 'pl');
  const a = s ? `<button class="bx on" data-box="shout"><b>${esc(shoutName(m, s))}</b><span>${mins(m, s)} min left</span></button>`
    : `<button class="bx" data-box="shout" ${n ? '' : 'disabled'} aria-label="Shout, ${n} left this half"><b>Shout</b>${pips(n, B.shouts)}</button>`;
  const b = T.nx ? `<button class="bx on" data-act="uncall" aria-label="Cancel ${esc(callName(T, T.nx.k))}"><b>${esc(callName(T, T.nx.k))} next</b><span>Cancel</span></button>`
    : `<button class="bx" data-box="play" ${c ? '' : 'disabled'} aria-label="Call a play, ${c} left this half"><b>Call a play</b>${pips(c, B.plays)}</button>`;
  return `<div class="bxrow">${a}${b}</div>`;
}
const head = (h, t, back) => `<div class="bxh"><div><h2>${h}</h2>${t ? `<p class="sub">${t}</p>` : ''}</div><button class="only" data-box="${back || ''}">${back ? 'Back' : 'Close'}</button></div>`;
const cell = (attr, n, d, f, off) => `<button ${attr} ${off ? 'disabled' : ''}><b>${esc(n)}</b>${f ? `<i>${esc(f)}</i>` : ''}<span>${esc(d)}</span></button>`;

const FOE = { 'defence/rush': 'a rushing line', 'defence/drift': 'a drifting line', 'ruck/clean': 'a clean ruck', 'ruck/wrestle': 'wrestlers', 'attack/expansive': 'an expansive side', 'attack/structured': 'a structured side', 'tempo/patient': 'a patient side', 'tempo/fast': 'a fast side' };
export function tray(m, us, which) {
  const T = m.t[us];
  if (which === 'feed') return head('Give it to who?', 'They get more of the ball for 8 minutes.', 'shout') + `<div class="bxgrid">${hands(m, T).map(id => { const s = m.ps[id]; return cell(`data-shout="feed" data-id="${id}"`, m.P[id].name, `${s.runs} ${s.runs === 1 ? 'carry' : 'carries'}, ${s.metres} m${s.tries ? `, ${s.tries} ${s.tries === 1 ? 'try' : 'tries'}` : ''}`, `${Math.round(s.cond)}% energy`); }).join('')}</div>`;
  if (which === 'shout') {
    const why = shoutBlock(T), used = new Set(T.shl.map(q => q.k)), n = left(T, 'sh');
    return head('Shout', why || `${n} left this half. Each lasts ${B.mins} minutes, and loses punch if you repeat it.`)
      + `<div class="bxgrid">${Object.entries(SHOUTS).map(([k, s]) => cell(k === 'feed' ? 'data-box="feed"' : `data-shout="${k}"`, s.n, s.d, facts(m, T, k) + (used.has(k) ? ', used before' : ''), why)).join('')}</div>`
      + `<div class="bxask"><span id="bx-asks">Stop the match for</span><div class="seg" role="group" aria-labelledby="bx-asks">${[['big', 'Big calls'], ['all', 'Every call'], ['off', 'Nothing']].map(([k, l]) => `<button data-asks="${k}" aria-pressed="${k === (!m.asks ? 'off' : m.big ? 'big' : 'all')}">${l}</button>`).join('')}</div></div>`;
  }
  const why = callBlock(T), book = T.book || PLAYS, mine = T.tac.plays || [];
  const keys = [...mine.filter(k => book[k]), ...Object.keys(book).filter(k => !mine.includes(k))], n = left(T, 'pl');
  return head('Call a play', why || `${n} left this half. It runs at your next chance.`)
    + `<div class="bxgrid">${keys.map(k => { const p = book[k], b = p.beats && FOE[p.beats.join('/')]; return cell(`data-call="${k}"`, p.n, b ? `Good against ${b}.` : p.d, `${Math.round((T.pb?.[k] ?? 0.35) * 100)}% learned`, why); }).join('')}${Object.entries(LAST).map(([k, p]) => cell(`data-call="${k}"`, p.n, p.d, k === 'fg' ? '' : 'Last tackle', why)).join('')}</div>`;
}
// The match has stopped for you.
export function ask(m) {
  const c = askCard(m);
  return `<section class="bxstop" aria-labelledby="bx-q"><h2 id="bx-q" tabindex="-1">${esc(c.h)}</h2><p>${esc(c.t)}</p>
    <div class="bxopts">${c.o.map(([v, n, d]) => `<button data-ans="${v}"><b>${esc(n)}</b><span>${esc(d)}</span></button>`).join('')}</div>
    <button class="link" data-act="asksoff">Let my assistant make these calls</button></section>`;
}
export const askText = m => { const c = askCard(m); return `${c.h}. ${c.t}`; };

// Who is on top, in two-minute blocks: home above the line, away below, with a dot for each try and a mark for each of your shouts.
export function flow(m, W, us) {
  const C = m.t.map(T => W.clubs[T.clubId].colours[0]), n = m.gp ? 45 : 40, w = 120 / n, bars = [];
  for (let i = 0; i < n; i++) { const v = Math.max(-1, Math.min(1, (m.flow?.[i] || 0) / 3.2)); if (Math.abs(v) > 0.03) bars.push(`<rect x="${(i * w + 0.3).toFixed(2)}" y="${(v > 0 ? 9 - v * 7 : 9).toFixed(2)}" width="${(w - 0.6).toFixed(2)}" height="${(Math.abs(v) * 7).toFixed(2)}" fill="${C[v > 0 ? 0 : 1]}"/>`); }
  const at = c => Math.min(119, c / 120 * w), T = m.t[us];
  const tries = m.t.flatMap((q, i) => q.sa.map(c => `<ellipse cx="${at(c).toFixed(2)}" cy="${i ? 15.8 : 2.2}" rx=".8" ry="2.1" class="ftry"/>`));
  const marks = T.shl.filter(q => q.s !== undefined).map(q => `<path d="M${at(q.c).toFixed(2)} 0V18" class="fsh"/>`);
  const last = (m.flow || []).slice(-4).reduce((a, b) => a + (b || 0), 0);
  return `<svg class="flow" viewBox="0 0 120 18" preserveAspectRatio="none" role="img" aria-label="Match flow: ${Math.abs(last) < 1.5 ? 'even lately' : `${esc(m.t[last > 0 ? 0 : 1].name)} on top lately`}">${bars.join('')}<path d="M0 9H120M60 1V17" class="fax"/>${marks.join('')}${tries.join('')}</svg>`;
}
// For the scoreboard: what their coach has just called for.
export const rivalShout = (m, us) => { const O = m.t[1 - us]; return O.sh && !m.done ? `${O.name}: ${SHOUTS[O.sh.k].n}` : ''; };
// After the match: each of your shouts, and what happened while it was on.
export function report(m, us) {
  const L = m.t[us].shl.filter(q => q.s !== undefined); if (!L.length) return '';
  return `<section class="card"><h2>Your shouts</h2><ul class="news rev">${L.map(q => `<li><b>${Math.floor(q.c / 60) + 1}' ${esc(shoutName(m, q))}.</b> ${q.s >= 1.1 ? 'Well timed. ' : q.s < 0 ? 'It backfired. ' : q.s < 0.65 ? 'It did little. ' : ''}${esc(q.t || '')}</li>`).join('')}</ul></section>`;
}
