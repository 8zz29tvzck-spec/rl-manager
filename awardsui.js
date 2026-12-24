// Screens for the medal race, stat leaders, medal night and the record book. Both games use them, so nothing here knows how taps are handled:
// each caller passes its own attribute for buttons.
import { CONFIG } from './config.js?v=20261224133729';
import { compRound } from './season.js?v=20261224133729';
import * as AW from './awards.js?v=20261224133729';
import * as BK from './records.js?v=20261224133729';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const POSN = CONFIG.positions, r1 = v => (Math.round(v * 10) / 10).toFixed(1);
const clubOf = (W, p) => W.clubs[p.contract.clubId]?.short || '';
const nm = (W, p, tap) => (tap && p.id !== 'pro' ? `<button class="link plain" ${tap(p.id)}>${esc(p.name)}</button>` : `<b>${esc(p.name)}</b>`);
const row = (W, p, v, i, mine, tap, note = '') => `<li class="${mine(p) ? 'me' : ''}"><span class="rk">${i}</span><span class="grow">${nm(W, p, tap)}<span class="sub">${esc(clubOf(W, p))} · ${esc(POSN[p.pos[0]])}${note}</span></span><b class="lv">${v}</b></li>`;
const n1 = (v, one, many = one + 's') => `${v} ${v === 1 ? one : many}`;
// Equal scores share a place.
const places = L => L.map(([, v], i) => (i && L[i - 1][1] === v ? null : i + 1)).reduce((a, x) => [...a, x ?? a.at(-1)], []);
const list = (W, L, mine, tap, f = v => v, note = () => '') => { const P = places(L); return `<ol class="lead10">${L.map(([p, v], i) => row(W, p, f(v), P[i], mine, tap, note(p))).join('')}</ol>`; };

// o: { comp, stat, mine: p => is it yours, tap: id => attribute for a player button, seg: markup for the stat picker }
export function race(W, o) {
  const comp = W.comps.find(c => c.id === o.comp), name = esc(comp.short || comp.name), cut = AW.cutRound(o.comp), r = compRound(W, o.comp), key = o.stat;
  const L = key === 'medal' ? AW.standing(W, o.comp) : AW.leaders(W, o.comp, key), shut = AW.hidden(W, o.comp), late = L.length > 0 && !AW.counted(W, o.comp);
  const none = `<p class="empty">${r < 1 ? 'This season has not started yet.' : 'Nobody has a number here yet.'}</p>`, tm = W.aw?.y === W.season && W.aw.c === o.comp ? W.aw.tm : null;
  const why = key !== 'medal' ? '' : late ? 'Votes started partway through this season, so this year\'s award goes on average match rating.' : shut ? `The count was sealed after round ${cut}. This is how it stood then. The rest is opened on medal night.` : `The best three players in each match get 3, 2 and 1 votes. The count is sealed after round ${cut}. Missing two games through suspension rules a player out.`;
  return `${o.seg}<section class="card"><h2>${key === 'medal' ? `${name} medal race` : `${name} ${AW.STATS[key][0].toLowerCase()}`}</h2>${why ? `<p class="sub">${why}</p>` : ''}
  ${L.length ? list(W, L, o.mine, o.tap, key === 'avg' ? r1 : v => v.toLocaleString('en-AU'), p => (key === 'medal' && AW.barred(p) ? ' · <span class="bad">ruled out</span>' : '')) : none}</section>
  ${tm?.L.length ? `<section class="card"><h2>Team of the round</h2><p class="sub">Best rated in each position, round ${tm.r}.</p>${xiii(W, tm.L.map(([id, v], i) => [i, W.players[id], r1(v)]).filter(x => x[1]), o.mine, o.tap)}</section>` : ''}`;
}
const xiii = (W, L, mine, tap) => `<ol class="lead10">${L.map(([i, p, v]) => row(W, p, v, i + 1, mine, tap)).join('')}</ol>`;

// Medal night: one envelope at a time. btn(label, last) is the caller's button.
export function night(W, step, mine, tap, btn) {
  const comp = W.aw.c, S = AW.nightSteps(comp), last = step >= S.length - 1, at = S[Math.min(step, S.length - 1)], T = AW.countTo(W, at), was = step ? AW.countTo(W, S[step - 1]) : [], c = W.comps.find(x => x.id === comp);
  const W1 = last ? AW.winner(W, comp) : null, top = T.slice(0, 8), old = Object.fromEntries(was.map((x, i) => [x.p.id, [i, x.v]])), max = top[0]?.v || 1, you = T.findIndex(x => mine(x.p));
  const rk = places(top.map(x => [x.p, x.v]));
  const tie = W1 && T.filter(x => x.v === W1.v && !AW.barred(x.p)).length > 1, lead = T.filter(x => x.v === top[0].v).length;
  return `<div class="pc"><p class="eyebrow">${W.season} ${esc(c.short || c.name)} medal night</p><h1>${last ? `${esc(W1.p.name)} wins the medal` : step ? `After round ${at}` : 'The votes are in'}</h1>
  <p>${last ? `${W1.v} votes for the ${esc(clubOf(W, W1.p))} ${esc(POSN[W1.p.pos[0]].toLowerCase())}${tie ? ', on a countback of average rating' : ''}.` : step ? `${lead > 1 ? `${lead} players share the lead` : `${esc(top[0].p.name)} leads by ${top[0].v - (top[1]?.v || 0)}`}. ${S.length - 1 - step} envelope${S.length - 1 - step === 1 ? '' : 's'} to open.` : `This is the count after round ${at}, when it was sealed. The remaining rounds are in ${S.length - 1} envelopes.`}</p>
  <ol class="lead10 count">${top.map((x, i) => { const o = old[x.p.id], up = step ? x.v - (o?.[1] || 0) : 0; return `<li class="${mine(x.p) ? 'me' : ''}"><span class="rk">${rk[i]}</span><span class="grow"><b>${esc(x.p.name)}</b><span class="sub">${esc(clubOf(W, x.p))}${last && AW.barred(x.p) ? ' · <span class="bad">ruled out by suspension</span>' : ''}</span><i class="vb" aria-hidden="true"><i style="width:${(x.v - up) / max * 100}%"></i><em style="width:${up / max * 100}%"></em></i></span><b class="lv">${x.v}</b><span class="sub up">${up ? `+${up}` : ''}</span></li>`; }).join('')}</ol>
  ${you >= 8 ? `<p class="sub">${T[you].p.id === 'pro' ? 'You are' : `Your best is ${esc(T[you].p.name)},`} ${ord(you + 1)} with ${T[you].v}.</p>` : ''}
  ${last ? `<section class="card"><h2>Team of the year</h2>${xiii(W, AW.teamOfYear(W, comp).map(([, p], i) => [i, p, r1(p.ss.rs / p.ss.g)]), mine, tap)}<p class="sub">Average match rating, helped by votes.</p></section>` : ''}
  <div class="actions dock">${btn(last ? 'Done' : step === S.length - 2 ? 'Open the last envelope' : 'Open the next envelope', last)}</div></div>`;
}
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');

// The coach's record book.
export function recordBook(W, key, seg) {
  const c = W.clubs[W.userClub], comp = W.comps.find(x => x.id === c.comp), B = BK.clubBook(W), l = BK.league(W, c.comp), L = BK.allTime(W, key, 10), rk = places(L.map(x => [x, x[key]]));
  const line = (t, r, word) => `<div><dt>${t}</dt><dd>${r ? `${r[0]} ${word}<span class="sub">${esc(r[1])}${W.clubs[r[2]] && r[2] !== c.id ? `, ${esc(W.clubs[r[2]].short)}` : ''}, ${r[3]}</span>` : '<span class="sub">Set at the end of your first season</span>'}</dd></div>`;
  return `<section class="card"><h2>Season records</h2><h3>${esc(c.short)} under you</h3><dl class="kv">${line('Tries', B.T, '')}${line('Points', B.P, '')}</dl><h3 class="h2pad">${esc(comp.short || comp.name)}</h3><dl class="kv">${line('Tries', l.T, '')}${line('Points', l.P, '')}</dl>${BK.REAL[c.comp] ? '<p class="sub">League records start from the real ones, up to 2026.</p>' : ''}</section>
  <section class="card"><h2>${esc(c.short)} all-time, this career</h2>${seg}${L.length ? `<ol class="lead10">${L.map((x, i) => `<li class="${x.here ? '' : 'gone'}"><span class="rk">${rk[i]}</span><span class="grow">${x.here ? `<button class="link plain" data-player="${x.id}">${esc(x.name)}</button>` : `<b>${esc(x.name)}</b>`}<span class="sub">${n1(x.g, 'game')} · ${n1(x.t, 'try', 'tries')} · ${n1(x.pts, 'point')}${x.here ? '' : ` · left after ${x.last}`}</span></span><b class="lv">${x[key]}</b></li>`).join('')}</ol>` : '<p class="empty">Play a few rounds and your squad shows up here.</p>'}</section>
  <section class="card"><h2>Club greats</h2>${B.greats.length ? `<ul class="news">${B.greats.map(g => `<li><b>${esc(g.n)}</b><span class="sub">${esc(POSN[g.pos])}. ${n1(g.g, 'game')}, ${n1(g.t, 'try', 'tries')}, ${n1(g.pts, 'point')}. Retired after ${g.y}.</span></li>`).join('')}</ul>` : `<p class="empty">When a player retires after ${CONFIG.records.great[0]} games for you, you choose how to send them off. The ones you honour are listed here.</p>`}</section>`;
}
