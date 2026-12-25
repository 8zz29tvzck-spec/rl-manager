// Screens for Be a pro. Pure functions that return markup; proapp.js owns state and taps (data-p="action:argument").
import { SAY } from './weather.js?v=20261225000756';
import * as PLAN from './plan.js?v=20261225000756';
import { posWeights } from './gen.js?v=20261225000756';
import * as DR from './drills.js?v=20261225000756';
import * as NG from './nextgen.js?v=20261225000756';
import * as RITE from './rite.js?v=20261225000756';
import { RITES } from './data/prorite.js?v=20261225000756';
import * as TPU from './tipsui.js?v=20261225000756';
import * as NEW from './whatsnew.js?v=20261225000756';
import * as KK from './kick.js?v=20261225000756';
import * as AW from './awards.js?v=20261225000756';
import * as AU from './awardsui.js?v=20261225000756';
import { CONFIG } from './config.js?v=20261225000756';
import * as SH from './shelf.js?v=20261225000756';
import { OTHER } from './data/proother.js?v=20261225000756';
import * as NNU from './ninesui.js?v=20261225000756';
import * as KS from './keepsake.js?v=20261225000756';
import * as NK from './nick.js?v=20261225000756';
import * as RH from './rehab.js?v=20261225000756';
import * as IV from './interview.js?v=20261225000756';
import * as CH from './chat.js?v=20261225000756';
import * as SWU from './proshowui.js?v=20261225000756';
import * as SHU from './shelfui.js?v=20261225000756';
import * as SP from './prospend.js?v=20261225000756';
import * as SB from './sibling.js?v=20261225000756';
import * as P from './pro.js?v=20261225000756';
import * as UNI from './universe.js?v=20261225000756';
import * as CP from './cup.js?v=20261225000756';
import { badgeInk, badgeText } from './theme.js?v=20261225000756';
import * as SEC from './second.js?v=20261225000756';
import * as REP from './rep.js?v=20261225000756';
import { TOWNS, LANDS } from './data/prolife.js?v=20261225000756';
import { rating, money, exact, squadOf } from './club.js?v=20261225000756';
import { overall } from './gen.js?v=20261225000756';
import { ladderOf, compRound, posIn, eliminated } from './season.js?v=20261225000756';
import { esc } from './lifeui.js?v=20261225000756';
import * as RV from './prorival.js?v=20261225000756';
import { champsSheet } from './yearui.js?v=20261225000756';

const POS = CONFIG.positions, r1 = v => (Math.round(v * 10) / 10).toFixed(1), sg = v => `${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}`;
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
export const badge = c => `<span class="badge" style="--c1:${c.colours[0]};--c2:${c.colours[1]}${badgeInk(c.colours[0])}">${esc(badgeText(c))}</span>`;
const btn = (p, label, cls = '') => `<button class="btn ${cls}" data-p="${p}">${label}</button>`;
const seg = (p, opts, cur, cls = '') => `<div class="seg ${cls}" role="group">${opts.map(([v, l]) => `<button data-p="${p}:${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`;
const NAT = { IND: 'Indigenous Australian', AUS: 'Australian' };
const nat = n => NAT[n] || ({ NZL: 'New Zealand', SAM: 'Samoan', TON: 'Tongan', FIJ: 'Fijian', ENG: 'English', PNG: 'Papua New Guinean' })[n] || n;
const grade = v => (v >= 17.5 ? 'Once in a generation' : v >= 16.7 ? 'Rep star' : v >= 15.9 ? 'First-grade star' : v >= 15 ? 'Good first-grader' : 'Has to earn it');
const lvl = v => (v >= 75 ? 'good' : v < 20 ? 'bad' : '');

// ---------- creating a player ----------
export const shelfAt = (a, id) => `data-p="shelf:${a}.${id}"`;
// Only worth a line when the weather will change the game. Representative and cup days are played from other seeds, so they get none.
const sky = (W, f) => { const k = f && !f.tag && !f.res && PLAN.forecast(W, f); return k && k !== 'dry' ? `<p class="sub"><b>Forecast: ${SAY[k][0].toLowerCase()}.</b> ${SAY[k][1]}</p>` : ''; };
export function start(saved, hall) {
  return `<section class="intro"><h1>Be a pro</h1><p>One player, one career. Choose the parents, grow up, get signed, and see how far it goes.</p></section>
  ${saved ? btn('resume', 'Carry on with your career') : ''}${btn('new', saved ? 'Start a new pro' : 'Create your player', saved ? 'alt' : '')}
  ${SHU.card('pro', shelfAt)}
  ${hall.length ? `<section class="card"><h2>Your retired pros</h2><p class="sub">They can turn up as a parent for your next player.</p><ul class="news">${hall.map(h => `<li><b>${esc(h.name)}</b><span class="sub">${esc(h.line)}</span></li>`).join('')}</ul></section>` : ''}
  <p class="foot"><button class="link" data-p="coach">Back to the coach's game</button></p>`;
}
const steps = (d, title) => `<p class="eyebrow">Step ${d.step} of 8</p><h1>${title}</h1>`;
const nav = (d, ok = true, label = 'Next') => `<div class="sticky-cta">${btn('back', 'Back', 'sim')}<button class="btn" data-p="next" ${ok ? '' : 'disabled'}>${label}</button></div>`;
export function who(d) {
  return `<section class="intro">${steps(d, 'Who are you?')}</section>
  <section class="card"><div class="proname"><label>First name<input id="p-first" value="${esc(d.first)}" placeholder="${esc(d.hint[0])}" maxlength="14" autocomplete="off"></label><label>Last name<input id="p-last" value="${esc(d.last)}" placeholder="${esc(d.hint[1])}" maxlength="18" autocomplete="off"></label></div><button class="link" data-p="anyname">Pick a name for me</button></section>
  <section class="card"><h2>Competition</h2>${seg('g', [['M', 'Men'], ['F', 'Women']], d.g)}<p class="sub">${d.g === 'F' ? 'The NRLW: a shorter season, from July. When you are not picked you train, or play State football.' : d.state === 'ENG' ? 'You start in the Super League, and Australian clubs may come for you. If you are not picked, you play in the reserves.' : 'You start in the NRL. If you are not picked for first grade, you play in reserve grade.'}</p></section>
  <section class="card"><h2>Position</h2><div class="chips" role="group">${Object.entries(POS).map(([k, l]) => `<button data-p="pos:${k}" aria-pressed="${d.pos === k}">${l}</button>`).join('')}</div></section>
  <section class="card"><h2>Home</h2>${seg('state', Object.entries(LANDS).map(([k, [n]]) => [k, n]), d.state)}<p class="sub">You grew up in <b>${esc(d.town)}</b>. <button class="link inl" data-p="town">Somewhere else</button></p><p class="sub">${['NSW', 'QLD'].includes(d.state) ? `You could play State of Origin for ${LANDS[d.state][0]}, and Tests for Australia.` : d.state === 'ENG' && d.g === 'F' ? 'England\'s women play no Tests in this game. If a parent comes from Australia or New Zealand, you could play for them.' : `You could play Tests for ${LANDS[d.state][0]}, but not State of Origin.`}</p></section>
  <section class="card"><h2>Your other sport</h2><div class="chips" role="group">${[['', ['None']], ...Object.entries(OTHER)].map(([k, [l]]) => `<button data-p="other:${k}" aria-pressed="${(d.other || '') === k}">${l}</button>`).join('')}</div>${d.other ? `<p class="sub">${esc(OTHER[d.other][1])}</p><p class="genes">${bent(OTHER[d.other][2])}</p>` : '<p class="sub">Nobody could get you off the footy field.</p>'}</section>
  ${nav(d)}`;
}
const bent = up => Object.entries(up).sort((a, b) => b[1] - a[1]).map(([a, v]) => `<span class="gene ${v > 0 ? 'up' : 'dn'}">${esc(P.attrName(a))} ${v > 0 ? '+' : '−'}${Math.abs(v)}</span>`).join('');
const archCard = (a, p, on) => `<button class="parent" data-p="${p}:${a.id}" aria-pressed="${on}"><b>${esc(a.n)}</b><span>${esc(a.line || a.x)}</span><span class="genes">${bent(a.up)}</span><span class="sub"><b>${esc(a.sig.n)}.</b> ${esc(a.sig.x)}.</span></button>`;
export function archetype(d) {
  return `<section class="intro">${steps(d, 'What kind of player?')}<p>Your archetype moves your ceilings and gives you a signature that always works.</p></section><div class="parents">${P.archetypes(d.pos).map(a => archCard(a, 'arch', d.arch === a.id)).join('')}</div>${nav(d, !!d.arch)}`;
}
const chips = up => Object.entries(up).sort((a, b) => b[1] - a[1]).map(([a, v]) => { const good = a === 'injProne' ? v < 0 : v > 0; return `<span class="gene ${good ? 'up' : 'dn'}">${a === 'injProne' ? (v < 0 ? 'Fewer injuries' : 'More injuries') : `${esc(P.attrName(a))} ${v > 0 ? '+' : '−'}${Math.abs(v)}`}</span>`; }).join('');
const size = b => { const x = [b[0] >= 3 ? 'tall' : b[0] <= -3 ? 'short' : '', b[1] >= 4 ? 'heavy' : b[1] <= -4 ? 'light' : ''].filter(Boolean); return x.length ? `Family build: ${x.join(' and ')}.` : ''; };
export function parent(d, side, list) {
  const cur = d[side], other = side === 'mum' ? d.dad : null, both = P.geneFit([cur, other].filter(Boolean), d.pos);
  return `<section class="intro">${steps(d, list.length === 1 ? (side === 'dad' ? 'Your father' : 'Your mother') : side === 'dad' ? 'Choose your father' : 'Choose your mother')}<p>What they were good at raises how good you can become. It lasts your whole career.</p></section>
  <div class="parents">${list.map((p, i) => { const x = P.parentInfo(p), h = P.homeText(p), f = P.geneFit([p], d.pos); return `<button class="parent" data-p="${side}:${i}" aria-pressed="${cur === p}"><span class="phead"><b>${esc(p.name)}</b><span class="fit ${f > 0.3 ? 'good' : f < 0 ? 'bad' : ''}">${sg(f)} <small>as a ${esc(POS[d.pos].toLowerCase())}</small></span></span>
   <span>${esc(x.job)}. ${esc(x.line)}</span><span class="genes">${chips(x.up)}</span><span class="sub"><b>${esc(h[0])}.</b> ${esc(h[1])} ${size(x.body)}${p.nat === 'AUS' ? '' : ` ${nat(p.nat)} family.`}</span></button>`; }).join('')}</div>
  ${list.length > 1 ? `<p class="foot"><button class="link" data-p="reroll:${side}">Meet four others</button></p>` : '<p class="sub center">You know this one.</p>'}
  ${cur ? `<p class="sub center">${other ? 'Both parents together' : 'This parent'}: ${sg(both)} to your natural ceiling as a ${esc(POS[d.pos].toLowerCase())}.</p>` : ''}${nav(d, !!cur)}`;
}
// What a choice will do, good in green and bad in red, with the odds when it is a gamble.
const chipRow = L => L.map(([t, s]) => `<span class="fx ${s > 0 ? 'up' : s < 0 ? 'dn' : ''}">${esc(t)}</span>`).join('') || '<span class="fx">No change</span>';
function fxOf(W, e) {
  const v = P.preview(W, e); if (v.none) return ''; const note = v.note ? `<span class="sub">${esc(v.note)}</span>` : '', skill = v.skill ? ` <small>uses ${esc(v.skill.toLowerCase())}</small>` : '';
  if (v.pct == null) return `<span class="fxs">${v.ok.length || !note ? chipRow(v.ok) : ''}</span>${note}`;
  return `<span class="fxs"><em>${v.pct}% it works${skill}</em>${chipRow(v.ok)}</span><span class="fxs"><em>If it does not</em>${chipRow(v.no)}</span>${note}`;
}
const youthFx = e => chipRow([...P.chipsOf({ ...e, body: 0, ...(e.st || {}) }), ...(e.body && Array.isArray(e.body) ? [[`${e.body[0] ? `Taller by ${e.body[0]} cm` : ''}${e.body[0] && e.body[1] ? ', ' : ''}${e.body[1] ? `heavier by ${e.body[1]} kg` : ''}`, 0]] : [])]);
export function youth(d, i, y) {
  return `<section class="intro">${steps(d, esc(y[1]))}<p class="eyebrow">Age ${y[0]}</p><p>${esc(y[2])}</p></section>
  <div class="choices">${y[3].map(([t, h, e], k) => `<button class="choice" data-p="youth:${k}" aria-pressed="${d.youth[i] === k}"><b>${esc(t)}</b><span class="fxs">${youthFx(e)}</span></button>`).join('')}</div>${nav(d, d.youth[i] != null, i === 3 ? 'Turn 18' : 'Next')}`;
}
export function offersPage(W, O) {
  const now = !!W.pro.offers?.some(o => o.now || o.loan), loan = !!W.pro.offers?.[0]?.loan, X = W.pro, p = P.me(W), first = X.stage === 'offers', pot = P.potential(W);
  return `<div class="pc">${first ? `<p class="eyebrow">Eighteen years old</p><h1>${esc(p.name)}</h1><p>${esc(X.town)}, ${p.heightCm} cm, ${p.weightKg} kg. Rated ${r1(rating(p))} today. The scouts' view of how far you could go: <b>${grade(pot)}</b>.</p>${best(W)}<h2 class="h2pad">Three clubs want you</h2>` : `<p class="eyebrow">Contract</p><h1>${X.offers?.length ? 'Your agent has offers' : 'No offers yet'}</h1><p>${loan ? 'These clubs would take you on loan until the end of the season. Your wage stays the same.' : now ? 'You have been released. These start today.' : W.phase === 'post' ? `Your deal is up. These start in ${W.season + 1}.` : `Your deal ends this season. These start in ${W.season + 1}. You can wait, but the offers will change.`}</p>`}
  ${O.msg ? `<div class="alert ${O.no ? '' : 'ok'}" role="status">${esc(O.msg)}</div>` : ''}
  ${(X.offers || []).map((o, i) => { const c = W.clubs[o.club], rv = P.rivalFor(W, c.id, p.pos[0]), k = UNI.coachOf(W, c.id), gap = rv ? rating(p) - rating(rv) : 1, comp = W.comps.find(x => x.id === c.comp); return `<section class="card offer"><div class="phead">${badge(c)}<span class="grow"><b>${esc(c.name)}</b><span class="sub">${esc(comp.short || comp.name)}${o.own ? ' · your club' : ''}${k ? ` · coach ${esc(k.n)}, ${esc(UNI.STYLES[k.st][0].toLowerCase())}` : ''}</span></span></div>
   <dl class="kv3"><div><dt>Wage</dt><dd>${money(o.wage)}</dd></div><div><dt>${o.loan ? 'Until' : 'Years'}</dt><dd>${o.loan ? 'Season end' : o.years}</dd></div><div><dt>Squad</dt><dd>${strengthWord(W, c)}</dd></div></dl>
   <p>${rv ? `In your way: <b>${esc(rv.name)}</b>, ${rv.age}, rated ${r1(rating(rv))}. ${gap > 0.3 ? 'You should start.' : gap > -1 ? 'You would be close.' : gap > -2.5 ? 'You would have to earn it.' : 'You would start in the reserves.'}` : 'Nobody is in your way.'}</p>
   ${o.cash || o.vow ? `<p class="fxs">${chipRow([...(o.cash ? [[`${money(o.cash)} when you sign`, 1]] : []), ...(o.vow ? [['A fair go for five weeks', 1]] : [])])}</p>` : ''}${O.ask === o.club && !(o.asks >= 2) ? askList(W, o, i) : ''}<div class="actions">${o.first || o.loan ? '' : `<button class="btn alt" data-p="askfor:${o.club}" ${o.asks >= 2 ? 'disabled' : ''} aria-expanded="${O.ask === o.club}">${o.asks >= 2 ? 'Asked twice' : O.ask === o.club ? 'Leave it' : 'Ask for more'}</button>`}${btn(`sign:${i}`, o.loan ? 'Go on loan' : 'Sign')}</div></section>`; }).join('')}
  ${first ? '' : now ? btn('wait', `Stay at ${esc(P.clubOf(W).short)}`, 'alt') : W.phase === 'post' ? (X.f.market && p.contract.ends > W.season ? btn('stay', `Stay at ${esc(P.clubOf(W).short)}`, 'alt') : '') : btn('wait', 'Wait until the end of the season', 'alt')}</div>`;
}
const askList = (W, o, i) => `<div class="choices">${Object.entries(P.ASKS).filter(([k]) => P.canAsk(W, o, k)).map(([k, [t, d]]) => { const [yes, stay] = P.askOdds(W, o, k), pull = Math.round((1 - yes - stay) * 100); return `<button class="choice odds" data-p="push:${i}.${k}"><span class="pct">${Math.round(yes * 100)}%</span><span class="grow"><b>${t}</b><span class="sub">${d}</span>${pull > 0 ? `<span class="fxs">${chipRow([[`${pull}% they pull out`, -1]])}</span>` : ''}</span></button>`; }).join('')}</div>`;
const strengthWord = (W, c) => { const comp = W.comps.find(x => x.id === c.comp), s = id => { const t = squadOf(W, id).map(rating).sort((a, b) => b - a).slice(0, 17); return t.reduce((a, b) => a + b, 0) / (t.length || 1); }; const L = comp.clubs.map(id => [id, s(id)]).sort((a, b) => b[1] - a[1]); return `${ord(L.findIndex(x => x[0] === c.id) + 1)} of ${L.length}`; };
function best(W) { const X = W.pro, L = Object.entries(X.cap).filter(([a]) => a !== 'injProne').sort((a, b) => b[1] - a[1]); return `<p class="genes"><span class="sub">Could be great at</span>${L.slice(0, 5).map(([a]) => `<span class="gene up">${esc(P.attrName(a))}</span>`).join('')}</p>`; }

// ---------- home ----------
const ROLE = { start: 'Starting', bench: 'On the bench', reserve: 'Reserve grade', out: 'Not playing', none: 'No club' };
function feel(W) {
  const s = W.pro.st, rows = [['coach', 'Coach', s.coach], ['mates', 'Teammates', s.mates], ['fans', 'Fans', s.fans], ['fam', 'Family', s.fam], ['body', 'Body', s.body]];
  return `<div class="feels">${rows.map(([k, l, v]) => `<div><span>${l}</span><i class="pmeter ${lvl(v)}" role="img" aria-label="${l} ${Math.round(v)} out of 100"><i style="width:${Math.round(v)}%"></i></i><b>${Math.round(v)}</b></div>`).join('')}</div>`;
}
// What moves the career on, for the button at the top of every page but Home: [tap, label].
export function step(W, g) {
  if (W.phase === 'post') return ['nextseason', 'Next season'];
  const me = W.pro && P.sideId(W, g), o = g?.fix ? W.clubs[g.fix.home === me ? g.fix.away : g.fix.home] : null;
  return o ? ['play', `Play ${esc(o.short)}`] : ['week', 'Next week'];
}
// The players' group chat: a line on Home, and the thread with what you can say.
function chatCard(W) {
  const c = CH.now(W); if (!c || c.said) return ''; const [who, t] = c.says[0];
  return `<section class="card"><h2>Group chat</h2><p><b>${esc(who)}</b> ${esc(t)}</p>${btn('chat', 'Open the chat', 'alt')}</section>`;
}
const bubble = (who, t, mine) => `<li class="${mine ? 'mine' : ''}">${who ? `<b>${esc(who)}</b>` : ''}<span>${esc(t)}</span></li>`;
export function chat(W) {
  const c = CH.now(W); if (!c) return '<div class="pc"><h1>Group chat</h1><p>Nothing new.</p></div>'; const S = c.said;
  const lines = c.says.map(([who, t], i) => bubble(who === c.says[i - 1]?.[0] ? '' : who, t)).join('') + (S?.t ? bubble('You', S.t, 1) : S ? '<li class="quiet">You read it and put the phone down.</li>' : '') + (S?.back ? bubble(...S.back) : '');
  return `<div class="pc"><h1>Group chat</h1><ul class="chat">${lines}</ul>${S ? `${S.ch.length ? deltas(S.ch) : ''}<div class="actions">${btn('close', 'Done')}</div>` : `<h2>Your answer</h2><div class="choices">${c.reply.map(([t, e], i) => `<button class="choice" data-p="chatsay:${i}"><b>${esc(t)}</b>${fxOf(W, e)}</button>`).join('')}</div>`}</div>`;
}
// Out injured: one thing a week, and what came of it.
function rehabCard(W) {
  if (!RH.open(W)) return ''; const i = P.me(W).injury, r = RH.done(W), left = `${i.weeks} ${i.weeks === 1 ? 'week' : 'weeks'}`;
  if (r) return `<section class="card"><h2>Out for ${left}</h2><p><b>${esc(r.n)}.</b> ${esc(r.t)}</p>${r.ch.length ? deltas(r.ch) : ''}</section>`;
  return `<section class="card"><h2>Out for ${left}</h2><p>${esc(i.type)}. How will you spend the week?</p><div class="choices">${RH.ways(W).map(x => `<button class="choice" data-p="rehab:${x.id}"><b>${esc(x.n)}</b><span class="sub">${esc(x.x)}</span>${fxOf(W, x.e)}</button>`).join('')}</div></section>`;
}
export function home(W, g) {
  const X = W.pro, p = P.me(W), c = P.clubOf(W), post = W.phase === 'post', opp = g?.fix ? W.clubs[g.fix.home === P.sideId(W, g) ? g.fix.away : g.fix.home] : null, at = g?.fix && g.fix.home === P.sideId(W, g);
  const sel = g?.sel, rv = sel?.rival, why = !sel ? '' : sel.role === 'start' ? (rv ? `You have the jersey ahead of ${esc(rv.name)}.` : 'The jersey is yours.') : sel.role === 'bench' ? `${rv ? `${esc(rv.name)} starts. ` : ''}You will come on during the game.` : sel.role === 'reserve' ? (rv ? `${esc(rv.name)} is ahead of you, rated ${r1(rating(rv))}${sel.gap > -0.8 ? '. It is close' : ''}.` : 'The coach has gone another way.') : esc(sel.why || '');
  const D = CONFIG.positions, tk = P.FOCUS[X.plan.focus];
  return `<section class="hero" style="--c1:${c?.colours[0] || '#333'}"><h1>${esc(p.name)}</h1><p>${NK.name(W) ? `“${esc(NK.name(W))}” · ` : ''}${esc(D[p.pos[0]])} · ${p.age} · ${esc(c?.name || 'No club')}${X.f.captain ? ' · Captain' : ''}</p><div class="kpis"><div><b>${r1(rating(p))}</b><span>Rating</span></div><div><b>${X.tot.g}</b><span>First-grade games</span></div><div><b>${money(X.cash)}</b><span>In the bank</span></div></div></section>
  ${post ? '' : W.phase === 'pre' ? `<section class="card next"><p class="eyebrow">Pre-season week ${W.week} of ${CONFIG.season.preWeeks}</p><h2>Getting ready</h2><p>Training only. The season starts after week ${CONFIG.season.preWeeks}.</p></section>`
    : `<section class="card next"><p class="eyebrow">${esc(P.when(W))}${g?.fix?.tag ? ` · ${esc(g.fix.tag)}` : g?.fix?.occ ? ` · ${esc(g.fix.occ.name)}` : ''}</p>${opp ? `<div class="phead">${badge(opp)}<span class="grow"><b>${g.fix.neutral ? 'Against' : at ? 'Home to' : 'Away to'} ${esc(opp.name)}</b><span class="sub">${g.fix.lead ? 'A lead-in to the NRLW season' : g.reserve ? 'Reserve grade' : g.fix.cup ? `${esc(g.fix.ground)}. Midweek, with a league game to follow` : g.fix.ground ? esc(g.fix.ground) : 'First grade'}</span></span><span class="tag role ${sel.role}">${ROLE[sel.role]}</span></div>${!g.reserve && !g.fix.cup && !g.fix.tag && KS.stake(W, c.id, opp.id) ? `<p class="sub"><b>Derby.</b> ${esc(KS.stake(W, c.id, opp.id))}</p>` : ''}${sky(W, g.fix)}<p>${why}</p>` : `<h2>${W.phase === 'finals' && !g?.senior ? !eliminated(W, c.id) ? 'A week off before your next final' : 'Season finished for your club' : g?.senior ? ROLE[sel.role] : compRound(W, P.compId(W)) < 1 ? 'Your season has not started' : 'No game this week'}</h2><p>${g?.senior ? why : 'Training continues.'}</p>`}</section>`}
  ${NNU.card(W, 'data-p="nines"')}${rehabCard(W)}${NEW.card('pro', 'data-p="seennew"', 'data-p="allnew"')}
  ${post ? '' : `<section class="card"><div class="actions three">${btn('moves', 'Make a move', 'alt')}${btn('drills', 'Drills', 'alt')}${btn('abilities', `Abilities${P.points(W) > 0 ? ` (${P.points(W)})` : ''}`, 'alt')}</div><p class="sub">${X.moved === X.wk ? 'You have made your move this week.' : 'You can make one move a week.'}${X.rel ? ' You are pushing for a release.' : ''}${X.learn ? ` Learning ${esc(CONFIG.positions[X.learn.pos].toLowerCase())}: ${X.learn.n} weeks to go.` : ''}${X.loan ? ` On loan from ${esc(W.clubs[X.loan.from].short)}.` : ''}</p>${X.arch ? '' : `<p>You have not chosen an archetype yet.</p>${btn('archs', 'Choose your archetype')}`}</section>`}
  ${post && AW.nightReady(W) ? `<section class="card next"><h2>Medal night</h2><p>The sealed votes are ready to open.</p>${btn('night', 'Open the votes', 'alt')}</section>` : ''}${post ? '' : goalCard(W)}
  ${TPU.card(W, P.compId(W), p.contract.clubId, 'data-p="tips"')}${chatCard(W)}${SWU.card(W, true)}${rivalCard(W, g?.reserve ? null : opp?.id)}
  <section class="card"><h2>How things are</h2>${feel(W)}<p class="sub">Fitness ${p.fitness}%. ${p.injury ? `Injured, ${p.injury.weeks} weeks.` : ''} Form ${r1((p.form ?? 10) / 2)} out of 10. Coach: ${esc(P.coachName(W))}.</p></section>
  ${post ? '' : `<section class="card"><h2>Your week</h2><p class="sub">These stay the same until you change them.</p><h3>Work on</h3><div class="chips">${Object.entries(P.FOCUS).map(([k, [l]]) => `<button data-p="focus:${k}" aria-pressed="${X.plan.focus === k}">${l}</button>`).join('')}</div><p class="sub">${tk[1].map(P.attrName).join(', ')}</p>
  <h3>Spare time</h3><div class="chips">${Object.entries(P.LIFE).map(([k, [l]]) => `<button data-p="life:${k}" aria-pressed="${X.plan.life === k}">${l}</button>`).join('')}</div><p class="sub">${esc(P.LIFE[X.plan.life][1])}.</p><p class="fxs">${chipRow([...P.chipsOf({ fit: P.LIFE[X.plan.life][2].fit, ...P.LIFE[X.plan.life][2].st }), ...(P.LIFE[X.plan.life][2].grow ? [['Training +30%', 1]] : [])])}<span class="sub">a week</span></p></section>`}
  <section class="card"><h2>Lately</h2>${newsList(X.news.slice(0, 6))}</section>
  ${post ? `<div class="sticky-cta">${btn('nextseason', `Start the ${W.season + 1} pre-season`)}</div>` : `<div class="sticky-cta">${P.waiting(W) ? btn('week', 'Next week', 'sim') : btn('simmenu', 'Sim ahead', 'sim')}${P.waiting(W) ? btn('sim:round1', 'Skip to your first game') : opp ? btn('play', `Play ${esc(opp.short)}`) : btn('week', 'Next week')}</div>`}`;
}
const newsList = L => (L.length ? `<ul class="news">${L.map(n => `<li><span class="sub">${n.s}${n.r ? ` · ${esc(n.r)}` : ''}</span>${esc(n.t)}</li>`).join('')}</ul>` : '<p class="empty">Nothing yet.</p>');

// ---------- you ----------
const chg = v => (v ? `<b class="chg ${v > 0 ? 'good' : 'bad'}">${v > 0 ? '+' : '−'}${r1(Math.abs(v))}</b>` : '<b class="chg none" aria-label="No change">–</b>');
const movers = d => Object.entries(d).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
// ---------- a match-day habit ----------
const streak = W => { const x = RITE.now(W); return x.n ? `${x.n} win${x.n === 1 ? '' : 's'} in a row with it, so every choice in a match is ${Math.round(RITE.worth(W) * 100)}% better.` : x.g ? 'It did not work last time. The next win starts it again.' : 'You have not played with it yet.'; };
const riteCard = W => { const x = RITE.now(W); return `<section class="card"><h2>Match-day habit</h2>${x ? `<p><b>${esc(P.fill(W, RITE.name(W)))}.</b> ${esc(streak(W))}</p>` : '<p class="sub">Something you do before every game, for luck. You do not have one.</p>'}<button class="link" data-p="rite">${x ? 'Change it' : 'Pick one'}</button></section>`; };
export function riteList(W) {
  const x = RITE.now(W), best = W.pro.riteBest, C = CONFIG.pro.rite;
  return `<div class="pc"><h1>Match-day habit</h1><p>Each win in a row makes every choice in a match ${C.up * 100}% better, up to ${C.max * 100}%. One loss and you start again. So does changing it.</p>${x ? `<p><b>${esc(P.fill(W, RITE.name(W)))}.</b> ${esc(streak(W))}${x.g ? ` Won ${x.w} of ${x.g} since ${x.y}.` : ''}</p>` : ''}${best ? `<p class="sub">Your longest run: ${best[0]} win${best[0] === 1 ? '' : 's'} (${esc(P.fill(W, RITES[best[1]][0]))}).</p>` : ''}
  <div class="choices">${RITE.KEYS.map(k => `<button class="choice" data-p="riteset:${k}" aria-pressed="${x?.id === k}"><b>${esc(P.fill(W, RITES[k][0]))}</b><span class="sub">${esc(P.fill(W, RITES[k][1]))}</span></button>`).join('')}</div>${x ? btn('riteset:off', 'Give it up', 'alt') : ''}</div>`;
}
export function you(W, span = 'season') {
  const G = P.gains(W, span), career = span === 'career', top = movers(G.d).slice(0, 5), A = P.archOf(W), X = W.pro, p = P.me(W), par = [X.dad, X.mum].map(x => [x, P.parentInfo(x)]);
  return `<header class="pagehead"><h1>You</h1><p class="sub">${p.heightCm} cm, ${p.weightKg} kg. ${esc(X.town)}. Contract to ${p.contract.ends} on ${money(p.contract.wage)} a season.</p><button class="link" data-p="look">Your look</button></header>
  <section class="card"><h2>${A ? esc(A.n) : 'Archetype'}</h2>${A ? `<p><b>${esc(A.sig.n)}.</b> ${esc(A.sig.x)}.</p>` : `<p class="sub">What kind of player are you? You choose once.</p>${btn('archs', 'Choose your archetype')}`}
  ${X.ab.on.length ? `<p class="genes"><span class="sub">Abilities</span>${[...P.combos(), ...P.abilities()].filter(a => X.ab.on.includes(a.id)).map(a => `<span class="gene up">${esc(a.n)}</span>`).join('')}</p>` : ''}<div class="actions">${btn('abilities', `Abilities${P.points(W) > 0 ? ` (${P.points(W)})` : ''}`, 'alt')}${btn('people', 'Your money', 'alt')}</div></section>
  ${SWU.card(W)}${sibCard(W)}
  ${riteCard(W)}
  <section class="card"><h2>Skills</h2>${seg('span', [['season', 'This season'], ['career', 'Career']], span)}
  <div class="growth"><b class="${G.rt > 0 ? 'good' : G.rt < 0 ? 'bad' : ''}">${G.rt ? `${G.rt > 0 ? '+' : '−'}${r1(Math.abs(G.rt))}` : '0.0'}</b><span>Rating ${r1(rating(p) - G.rt)} to ${r1(rating(p))}<span class="sub">${career ? 'since you turned 18' : G.since ? `since tracking began (${esc(G.since)}, ${W.season})` : `since pre-season ${W.season}`}</span></span></div>
  ${top.length ? `<p class="genes"><span class="sub">Most improved</span>${top.map(([a, v]) => `<span class="gene up">${esc(P.attrName(a))} +${r1(v)}</span>`).join('')}</p>` : '<p class="sub">No change yet. Train for a few weeks and your gains will show here.</p>'}
  <p class="sub">Green is gained, red is lost. The mark is your natural ceiling, set by your parents, childhood and choices.</p>
  ${Object.entries(CONFIG.groups).map(([n, o]) => `<h3 class="h2pad">${n}</h3>${Object.entries(o).filter(([a]) => a !== 'injProne').map(([a, l]) => `<div class="skill"><span>${l}</span><i class="pbar" role="img" aria-label="${l} ${r1(p.attr[a])}, ceiling ${r1(X.cap[a])}"><i style="width:${Math.min(p.attr[a], G.from[a]) * 5}%"></i>${G.d[a] ? `<em class="${G.d[a] > 0 ? 'up' : 'dn'}" style="left:${Math.min(p.attr[a], G.from[a]) * 5}%;width:${Math.abs(G.d[a]) * 5}%"></em>` : ''}<u style="left:${X.cap[a] * 5}%"></u></i><b>${r1(p.attr[a])}</b>${chg(G.d[a])}</div>`).join('')}`).join('')}</section>
  <section class="card"><h2>What you would rate elsewhere</h2><div class="chips static">${Object.keys(POS).map(k => [k, overall(p.attr, k)]).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="gene ${p.pos.includes(k) ? 'up' : ''}">${POS[k]} ${r1(v)}</span>`).join('')}</div></section>
  <section class="card"><h2>Family</h2>${par.map(([x, i], k) => `<p><b>${esc(x.name)}</b>, your ${k ? 'mother' : 'father'}. ${esc(i.job)}.<span class="genes">${chips(i.up)}</span></p>`).join('')}${X.f.married ? '<p>Married.</p>' : X.f.partner ? '<p>In a relationship.</p>' : ''}${X.f.child ? '<p>You have a child.</p>' : ''}</section>`;
}
// ---------- career ----------
export function career(W) {
  const X = W.pro, p = P.me(W), L = P.legacy(W), ss = p.ss?.y === W.season ? p.ss : null, now = { s: W.season, club: p.contract.clubId, g: ss?.g || 0, t: ss?.t || 0, avg: ss?.g ? ss.rs / ss.g : null, rg: X.sea.rg, to: rating(p) }, rows = [...(W.phase === 'post' ? [] : [now]), ...(X.review ? [X.review] : []), ...(X.rows || [])];
  return `<header class="pagehead"><h1>Career</h1></header>
  <div class="facts"><div><b>${X.tot.g}</b><span>Games</span></div><div><b>${X.tot.t}</b><span>Tries</span></div><div><b>${X.tot.pts}</b><span>Points</span></div><div><b>${X.titles}</b><span>Premierships</span></div><div><b>${X.caps.o}</b><span>Origins</span></div><div><b>${X.caps.t}</b><span>Tests</span></div></div>
  <section class="card"><h2>If you stopped today</h2><p><b>${L.tier}</b>, on ${L.v} legacy points.</p><p class="sub">Games, tries, rep football, titles, awards and the captaincy all count. 340 makes the hall of fame. Immortals need 500 and at least eight rep games.</p>${X.tot.cap ? `<p>Captain in ${X.tot.cap.g} game${X.tot.cap.g === 1 ? '' : 's'}, and won ${X.tot.cap.w}.</p>` : ''}<div class="actions">${btn('trophies', 'Trophy room', 'alt')}${btn('pic', 'Make a picture', 'alt')}</div></section>
  ${NK.name(W) ? `<section class="card"><h2>“${esc(NK.name(W))}”</h2><p>Since ${X.nk.y}. ${X.nk.n ? `You have lived up to it in ${X.nk.n} game${X.nk.n === 1 ? '' : 's'}.` : 'You have yet to live up to it.'}</p></section>` : ''}
  <section class="card"><h2>Season by season</h2><table><thead><tr><th>Year</th><th>Club</th><th class="num">Gms</th><th class="num">Tries</th><th class="num">Avg</th><th class="num">Rtg</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.s}</td><td>${esc(W.clubs[r.club]?.short || '')}${r.rg ? `<span class="sub">${r.rg} in reserves</span>` : ''}</td><td class="num">${r.g}</td><td class="num">${r.t}</td><td class="num">${r.avg ? r1(r.avg) : '–'}</td><td class="num">${r1(r.to)}</td></tr>`).join('')}</tbody></table></section>
  ${X.aw.length ? `<section class="card"><h2>Honours</h2><ul class="news">${X.aw.slice().reverse().map(a => `<li><span class="sub">${a.s}</span>${esc(a.t)}</li>`).join('')}</ul></section>` : ''}
  <section class="card"><h2>Your story</h2>${X.log.length ? `<ul class="news">${X.log.map(n => `<li><span class="sub">${n.s} · age ${n.a}</span>${esc(n.t)}</li>`).join('')}</ul>` : '<p class="empty">It starts here.</p>'}</section>
  ${W.phase === 'post' || W.phase === 'pre' ? `<section class="card"><h2>Finish</h2><p class="sub">You can retire between seasons.</p>${btn('askretire', 'Retire', 'alt')}</section>` : ''}`;
}
// ---------- league and more ----------
const isMe = p => p.id === 'pro';
export const nightBtn = (l, last) => btn(last ? 'nightdone' : 'envelope', l);
export const night = (W, step) => AU.night(W, step, isMe, null, nightBtn);
// You against your rival, side by side. foe: the club you play next.
function sibCard(W) {
  const S = W.pro.sib, p = SB.player(W); if (!S) return ''; const c = p && W.clubs[p.contract.clubId], s = p?.ss?.y === W.season ? p.ss : null, [a, b] = S.vs;
  return `<section class="card"><h2>Your ${SB.word(W)}</h2>${S.due ? `<p><b>${esc(S.name)}</b> is finishing school, and counting the days.</p>` : !c ? `<p><b>${esc(S.name)}</b> ${p ? 'is looking for a club' : 'has finished playing'}.</p>` : `<p><b>${esc(p.name)}</b>, ${p.age}, ${esc(CONFIG.positions[p.pos[0]].toLowerCase())}. ${esc(c.name)}.</p><div class="facts"><div><b>${r1(rating(p))}</b><span>Rating</span></div><div><b>${s?.g || 0}</b><span>Games this season</span></div><div><b>${s?.t || 0}</b><span>Tries</span></div></div>${a + b ? `<p class="sub">Against each other: you ${a}, ${esc(S.name.split(' ')[0])} ${b}.</p>` : ''}`}</section>`;
}
function rivalCard(W, foe) {
  const x = RV.compare(W); if (!x) return ''; const [gw, gl] = x.V.games, [yw, yl] = x.V.years, f = (v, d) => (d ? (v ? r1(v) : '–') : v);
  return `<section class="card duel"><h2>You and ${esc(x.p.name)}</h2><p class="sub">${foe === x.club.id && W.phase !== 'post' ? `<b class="warn">You meet this week.</b> ` : ''}${esc(x.club.name)}, ${x.p.age}.${x.p.injury && W.phase !== 'post' ? ` Injured, ${x.p.injury.weeks} week${x.p.injury.weeks === 1 ? '' : 's'}.` : ''} ${gw + gl ? `Head to head ${gw}–${gl}.` : 'You have not met yet.'}${yw + yl ? ` Seasons ${yw}–${yl}.` : ''}</p>
  <table><thead><tr><th><span class="sr">Measure</span></th><th class="num">You</th><th class="num">${esc(x.p.name.split(' ').slice(1).join(' ') || x.p.name)}</th></tr></thead><tbody>${x.rows.map(([l, a, b, d]) => `<tr><td>${l}</td><td class="num ${a > b ? 'up' : ''}">${f(a, d)}</td><td class="num ${b > a ? 'up' : ''}">${f(b, d)}</td></tr>`).join('')}</tbody></table></section>`;
}
export const champs = W => champsSheet(W, W.pro.review.club, { line: `${W.pro.titles > 1 ? `That is ${W.pro.titles} rings.` : 'Your first ring.'} Your name goes on the trophy with the rest.`, btn: btn('pic:flag', 'Make a picture', 'alt') + btn('nextq', 'Continue') });
const goalCard = W => { const g = P.goalNow(W); if (!g) return ''; const v = g.seen ?? null; return `<section class="card goal"><h2>Season goal</h2><p><b>${esc(g.t)}.</b> ${g.hide ? `The count is sealed.${v != null ? ` You had ${v} when it closed.` : ''}` : g.done ? '<b class="good">Done.</b>' : `${g.got.toLocaleString('en-AU')} so far.`}</p>${g.hide ? '' : `<i class="pmeter good" role="img" aria-label="${g.got} of ${g.n}"><i style="width:${Math.min(100, Math.round(g.got / g.n * 100))}%"></i></i>`}</section>`; };
export function raceSheet(W, key) {
  const comp = P.compId(W); return `<div class="pc"><h1>Medal race and leaders</h1>${AW.nightReady(W) ? btn('night', 'Medal night: open the votes') : ''}${AU.race(W, { comp, stat: key, mine: isMe, tap: null, seg: seg('stat', [['medal', 'Medal'], ...Object.entries(AW.STATS).map(([k, [l]]) => [k, l])], key, 'seg3') })}</div>`;
}
export function league(W, all) {
  const c = P.clubOf(W); if (!c) return '<h1>League</h1>'; const L = ladderOf(W, c.id), comp = W.comps.find(x => x.id === c.comp), fx = (W.fx[c.comp] || []).map((rd, i) => [i + 1, rd.find(g => g[0] === c.id || g[1] === c.id)]).filter(x => x[1]);
  const st = REP.stateOf(W, P.me(W)), og = W.rep?.origin?.[W.pro.g] || [], played = fx.filter(([, g]) => g[2]).length, show = all ? fx : fx.slice(Math.max(0, Math.min(played - 3, fx.length - 5)), Math.max(5, played + 2)); // the last three and the next two
  return `<header class="pagehead"><h1>${esc(comp.name)}</h1></header><div class="tiles gap">${[['race', AW.nightReady(W) ? 'Medal night: open the votes' : 'Medal race and leaders'], ['power', 'Power rankings'], ['tips', 'Tipping competition'], ['keeps', 'Derby trophies'], ['rules', 'Rulebook']].map(([k, t]) => `<button data-p="${k}">${t}</button>`).join('')}</div><section class="card"><table><thead><tr><th>Club</th><th class="num">P</th><th class="num">W</th><th class="num">L</th><th class="num">+/−</th><th class="num">Pts</th></tr></thead><tbody>${L.map((r, i) => `<tr class="${r.id === c.id ? 'mine' : ''}"><td>${i + 1}. ${r.id === c.id ? `<b>${esc(W.clubs[r.id].short)}</b>` : esc(W.clubs[r.id].short)}</td><td class="num">${r.p}</td><td class="num">${r.w}</td><td class="num">${r.l}</td><td class="num">${r.pf - r.pa}</td><td class="num">${r.pts}</td></tr>`).join('')}</tbody></table></section>
  ${og.length ? `<section class="card"><h2>State of Origin</h2><ul class="news">${og.map(g => `<li>${esc(REP.teamName(g.h))} ${g.hs}–${g.as} ${esc(REP.teamName(g.a))}${st && g.sheets[st]?.includes('pro') ? `<span class="sub">${g.pro === 'off' ? 'On the bench, not used' : g.pro === 'on' ? 'You played' : 'You were in the side'}</span>` : ''}</li>`).join('')}</ul></section>` : ''}
  <section class="card"><h2>${esc(c.short)} games</h2><ul class="news">${show.map(([n, g]) => { const h = g[0] === c.id, o = W.clubs[h ? g[1] : g[0]], r = g[2]; return `<li><span class="sub">Round ${n}</span>${g[1] === 'BYE' ? 'Bye' : `${h ? 'v' : 'at'} ${esc(o.short)}${r ? `, ${(h ? r[0] > r[1] : r[1] > r[0]) ? 'won' : r[0] === r[1] ? 'drew' : 'lost'} ${h ? `${r[0]}–${r[1]}` : `${r[1]}–${r[0]}`}` : ''}`}</li>`; }).join('')}</ul>${fx.length > show.length ? btn('allfx', `All ${fx.length} rounds`, 'alt') : ''}</section>
  <section class="card"><h2>Around the league</h2>${newsList(W.pro.media.slice(0, 8))}</section>`;
}
export function more(theme, saved) {
  return `<header class="pagehead"><h1>More</h1></header>
  <section class="card"><h2>Saved game</h2><p>${esc(saved)}</p><div class="actions">${btn('export', 'Back up', 'alt')}<label class="btn alt filebtn">Load a backup<input type="file" id="p-file" accept=".txt,text/plain"></label></div></section>
  <section class="card"><h2>Appearance</h2>${seg('theme', [['', 'Match device'], ['light', 'Light'], ['dark', 'Dark']], theme)}</section>
  <section class="card"><h2>Coach's game</h2><p>Your coaching career has its own save and is waiting where you left it.</p>${btn('coach', 'Go to the coach\'s game', 'alt')}</section>
  ${SHU.card('pro', shelfAt, true)}
  ${NEW.page('pro')}
  <section class="card"><h2>Start again</h2><p class="sub">This ends the current career for good.</p>${btn('asknew', 'New pro', 'danger')}</section>`;
}

// ---------- training drills ----------
export function drills(W, O) {
  const B = W.pro.best || {}, L = DR.LIST[O.id], r = O.res, open = P.drillOpen(W), J = posWeights[P.me(W).pos[0]]; // the skills your position leans on come first
  if (O.id && !r) return `<div class="pc"><p class="eyebrow">Drill</p><h1>${L.n}</h1><p>${L.x}</p><div data-drill><p class="lead" data-say role="status">Ready</p><div data-stage></div><div class="dock"><div class="actions" data-bar></div></div></div></div>`;
  if (r) return `<div class="pc"><p class="eyebrow">${L.n}</p><h1>${r.n ? `${r.n} in a row` : 'Missed the first one'}</h1><p class="lead">${r.record ? 'Your best yet.' : `Your best is ${r.was}.`}</p><section class="card"><p>${r.counts ? (r.up ? `${esc(P.attrName(r.a))} +${r.up.toFixed(2)}. ` : r.full ? `${esc(P.attrName(r.a))} is already as good as it will get. ` : 'Nothing learned this time. ') + `Fitness ${CONFIG.pro.drill.fit}%.` : 'Just for fun. The first run of each week is the one that teaches you something.'}</p></section><div class="dock"><div class="actions">${btn('drills', 'Other drills', 'alt')}${btn(`drill:${O.id}`, 'Go again')}</div></div></div>`;
  return `<div class="pc"><h1>Drills</h1><p>Each one goes until your first miss. ${open ? 'Your first run this week teaches you a little.' : W.players.pro.injury ? 'You are injured, so today is only for fun.' : 'You have done this week\'s work, so this is for fun.'}</p><div class="choices">${Object.entries(DR.LIST).sort((a, b) => J[b[1].a] - J[a[1].a]).map(([k, d]) => `<button class="choice" data-p="drill:${k}"><b>${d.n}</b><span class="sub">${d.x}</span><span class="fxs">${chipRow([[P.attrName(d.a), open ? 1 : 0], [B[k] ? `Best: ${B[k]} in a row` : 'Not tried yet', 0]])}</span></button>`).join('')}</div></div>`;
}
// ---------- sheets ----------
const deltas = L => (L.length ? `<ul class="reasons">${L.map(([k, v, s]) => `<li><span>${esc(k)}</span><b class="${s === 'n' ? 'bad' : v > 0 ? 'good' : 'bad'}">${s === '$' ? `${v > 0 ? '+' : ''}${money(v)}` : s === 'n' ? v : sg(v) + (s || '')}</b></li>`).join('')}</ul>` : '<p class="sub">Nothing changes.</p>');
export function event(W, x) {
  const e = P.eventOf(x.id, W);
  return `<div class="pc"><p class="eyebrow">${W.season} · ${esc(P.when(W))}</p><h1>${esc(P.fill(W, e.t, x.v))}</h1><p class="lead">${esc(P.fill(W, e.x, x.v))}</p><div class="choices">${e.ch.map(([t, f], i) => `<button class="choice" data-p="choose:${i}"><b>${esc(P.fill(W, t, x.v))}</b>${fxOf(W, f)}</button>`).join('')}</div></div>`;
}
export const outcome = (W, o) => `<div class="pc"><p class="eyebrow">${esc(P.fill(W, o.pick || '', {}))}</p><h1>${esc(P.fill(W, o.t, {}))}</h1><p class="lead">${esc(o.txt || '')}</p><section class="card">${deltas(o.ch)}</section>${btn('close', 'Continue')}</div>`;
export function after(W, x) { const { q, ch } = IV.question(W, x); return `<div class="pc"><p class="eyebrow">After the game</p><h1>In front of the cameras</h1><p class="lead">${esc(q)}</p><div class="choices">${ch.map(([t, e], i) => `<button class="choice" data-p="after:${i}"><b>${esc(t)}</b>${fxOf(W, e)}</button>`).join('')}</div></div>`; }
// Where the ball is, with your side always running to the right.
const strip = (W, M) => { const m = M.m, mine = M.now.on === 'x' ? m.poss === M.side : M.now.on !== 'd', x = clampX(M.spot), c = (M.clubs || W.clubs)[M.id] || P.clubOf(W); return `<div class="pfield" role="img" aria-label="${mine ? 'Your side has the ball' : 'They have the ball'}, ${Math.round(x)} metres from your line" style="--c1:${c.colours[0]}"><i style="left:${x}%" class="${mine ? 'us' : ''}"></i></div>`; };
const clampX = x => Math.max(3, Math.min(97, x));
const MODS = { a: 'With the ball', d: 'Defending', x: 'Off the ball', late: 'Late in a tight game' };
const planChips = e => { const L = Object.entries(MODS).filter(([k]) => e[k]).map(([k, l]) => [`${l} ${e[k] > 0 ? '+' : '−'}${Math.round(Math.abs(e[k]) * 100)}%`, e[k]]); if (e.more) L.push(['One more big moment', 1]); if (e.legs) L.push([`Energy ${e.legs > 0 ? '+' : '−'}${Math.abs(e.legs)}%`, e.legs]); return [...L, ...P.chipsOf({ ...e, later: 0 }), ...(e.later ? [['Comes back later', 0]] : [])]; };
const feelChips = f => P.chipsOf(f || {});
function option(W, M, mo, ch, i) {
  if (mo.plan) return `<button class="choice" data-p="moment:${i}"><b>${esc(ch[0])}</b><span class="fxs">${chipRow(planChips(ch[1]))}</span></button>`;
  const c = Math.round(P.chance(W, M, mo, ch) * 100), up = P.boosts(W, M, mo, ch), x = ch[8] || {}, [fy, fn] = ch[7] || [], on = (k, l) => (k ? [['Then you choose again', 0]] : l ? [['Comes back later', 0]] : []);
  return `<button class="choice odds" data-p="moment:${i}"><span class="grow"><b>${esc(ch[0])}</b><span class="sub">Uses ${esc(ch[1].map(P.attrName).join(', ').toLowerCase())}</span>
   <span class="fxs"><em>Works</em>${chipRow([[won(ch), 1], ...feelChips(fy), ...on(['on', 'near', 'loose'].includes(ch[3]) ? 0 : x.ok, x.okL)])}</span><span class="fxs"><em>Fails</em>${chipRow([[LOSE[ch[4]], ['nothing', 'held', 'flat'].includes(ch[4]) ? 0 : -1], ...feelChips(fn), ...on(x.no, x.noL)])}</span>
   ${up.length ? `<span class="why">${up.map(([n, v]) => `<span class="${v > 0 ? 'up' : 'dn'}">${esc(n)} ${v > 0 ? '+' : '−'}${Math.max(1, Math.round(Math.abs(v) * 100))}%</span>`).join('')}</span>` : ''}</span><span class="pct ${c >= 65 ? 'good' : c < 35 ? 'bad' : ''}">${c}%</span></button>`;
}
// The same facts for the view from the field: a short tag on the grass, and the detail once it is picked.
export const povHead = (W, M) => { const [h, a] = M.m.t; return `${badge((M.clubs || W.clubs)[h.clubId])}<b>${h.score}</b><span>${Math.min(80, Math.floor(M.m.clock / 60) + 1)}'</span><b>${a.score}</b>${badge((M.clubs || W.clubs)[a.clubId])}`; };
export const povPct = (W, M, mo, ch) => Math.round(P.chance(W, M, mo, ch) * 100);
export function povPick(W, M, mo, ch) {
  const up = P.boosts(W, M, mo, ch), x = ch[8] || {}, [fy, fn] = ch[7] || [], on = (k, l) => (k ? [['Then you choose again', 0]] : l ? [['Comes back later', 0]] : []);
  return `<p class="fxs"><em>Works</em>${chipRow([[won(ch), 1], ...feelChips(fy), ...on(['on', 'near', 'loose'].includes(ch[3]) ? 0 : x.ok, x.okL)])}</p><p class="fxs"><em>Fails</em>${chipRow([[LOSE[ch[4]], ['nothing', 'held', 'flat'].includes(ch[4]) ? 0 : -1], ...feelChips(fn), ...on(x.no, x.noL)])}</p>
  <p class="pv-why">Uses ${esc(ch[1].map(P.attrName).join(', ').toLowerCase())}${up.map(([n, v]) => ` <span class="${v > 0 ? 'up' : 'dn'}">${esc(n)} ${v > 0 ? '+' : '−'}${Math.max(1, Math.round(Math.abs(v) * 100))}%</span>`).join('')}</p>`;
}
export const povSig = M => (!M.now.free && M.sig > 0 ? `<button class="pv-sig" data-p="sig" aria-pressed="${!!M.armed}">${M.armed ? 'Signature play is on' : `Use a signature play: +${Math.round(CONFIG.pro.sig.add * 100)}%`} <span>${M.sig} left</span></button>` : '');
export const povSkip = m => `<div class="pv-skip"><p>Skip ahead, with sensible choices made for you</p><div><button data-p="msim:skip">This one</button>${m.clock < 2400 ? '<button data-p="msim:half">2nd half</button>' : ''}${m.clock < 3900 ? '<button data-p="msim:late">Last 15</button>' : ''}<button data-p="simrest">Full-time</button></div></div>`;
export const povDone = o => `<p class="pv-how ${o.ok ? 'ok' : 'miss'}">${o.ok ? 'It comes off' : 'It does not come off'}${o.hot >= 2 ? ` · ${o.hot} in a row` : ''}</p><p class="pv-txt">${esc(o.txt)}</p>${o.feel?.length ? `<p class="fxs">${chipRow(o.feel.map(([k, v]) => [`${k} ${v > 0 ? '+' : '−'}${Math.abs(v)}`, v]))}</p>` : ''}`;
const doneCard = (o, small) => (o.plan ? `<section class="card result win small"><p class="eyebrow">Your call</p><p>${esc(o.txt)}</p></section>` : `<section class="card result ${o.ok ? 'win' : 'miss'}${small ? ' small' : ''}"><p class="eyebrow">${o.ok ? 'It comes off' : 'It does not come off'}${o.hot >= 2 ? ` · ${o.hot} in a row` : ''}</p><p class="${small ? '' : 'lead'}">${esc(o.txt)}</p>${o.feel?.length ? `<p class="fxs">${chipRow(o.feel.map(([k, v]) => [`${k} ${v > 0 ? '+' : '−'}${Math.abs(v)}`, v]))}</p>` : ''}</section>`);
// Kicking for goal: tap when the marker is where you want it.
function kickSheet(W, O) {
  const M = O.M, m = M.m, [h, a] = m.t, k = M.now.k, B = c => badge((M.clubs || W.clubs)[c]);
  return `<div class="pc promatch"><div class="pscore">${B(h.clubId)}<b>${h.score}</b><span>${Math.min(80, Math.floor(m.clock / 60) + 1)}'</span><b>${a.score}</b>${B(a.clubId)}</div><h1 class="sr">Kick for goal</h1>
  ${O.prev ? doneCard(O.prev, 1) : ''}<section class="card moment"><p class="eyebrow">Your kick</p><p class="lead">${esc(M.now.t)}</p><div data-tee>${KK.scene(k)}</div><p>${esc(KK.windText(k))}</p><p class="sub">Tap Kick when the marker is where you want it. A better kicker gets a wider gap, and composure slows the marker.</p></section>
  <div class="dock"><div class="actions">${btn('kickauto', `Leave it to chance: ${Math.round(k.p * 100)}%`, 'alt')}${btn('kick', 'Kick')}</div></div></div>`;
}
export function match(W, O, field) { // field: this phone can show the view from the field
  const M = O.M; if (M.now?.kick && !O.last) return kickSheet(W, O);
  const m = M.m, [h, a] = m.t, mo = M.now, min = Math.min(80, Math.floor(m.clock / 60) + 1), L = m.log.filter(l => l.k >= 2 && l.txt).slice(-7).reverse(), last = O.last;
  const mine = m.ps.pro, sc = `${mine.tries ? `${mine.tries} tr${mine.tries > 1 ? 'ies' : 'y'}, ` : ''}${mine.metres} m, ${mine.tk} tackle${mine.tk === 1 ? '' : 's'}`, pre = mo?.plan === 1;
  const eye = !mo ? '' : pre ? 'Before kick-off' : mo.plan ? 'Half-time' : mo.back ? 'You started this earlier' : mo.step ? `It is still on · step ${mo.step + 1}` : mo.on === 'x' ? 'In the middle of it' : mo.on === 'd' ? 'Defending' : mo.on === 'late' ? 'The game is on the line' : 'With the ball';
  return `<div class="pc promatch"><div class="pscore">${badge((M.clubs || W.clubs)[h.clubId])}<b>${h.score}</b><span>${m.done ? 'Full-time' : pre ? 'Kick-off' : mo?.plan ? 'Half-time' : `${min}'`}</span><b>${a.score}</b>${badge((M.clubs || W.clubs)[a.clubId])}</div>
  <h1 class="sr">Match</h1><p class="sub center">${esc(h.name)} v ${esc(a.name)}${pre ? '' : ` · You: ${sc}`}</p>${!mo || mo.plan || last ? '' : `${strip(W, M)}${field ? '<button class="link pv-open" data-p="pov:on">See it through your eyes</button>' : ''}`}
  ${last ? doneCard(last) : `${O.prev ? doneCard(O.prev, 1) : ''}${mo ? `<section class="card moment${mo.step ? ' chain' : ''}"><p class="eyebrow">${eye}</p><p class="lead">${esc(mo.t)}</p>${mo.plan ? `<p class="sub">This lasts until ${pre && M.role !== 'bench' ? 'half-time' : 'full-time'}.</p>` : ''}${!mo.plan && !mo.free && M.sig > 0 ? `<button class="sigbtn" data-p="sig" aria-pressed="${!!M.armed}"><b>Signature play</b><span>${M.armed ? 'On. Pick your choice' : `+${Math.round(CONFIG.pro.sig.add * 100)}% on one choice. ${M.sig} left`}</span></button>` : ''}<div class="choices">${mo.ch.map((ch, i) => option(W, M, mo, ch, i)).join('')}</div></section>` : ''}`}
  ${pre ? '' : `<h2 class="h2pad">The game so far</h2><ul class="news feedp">${L.map(l => `<li class="${l.me ? 'mine' : ''}"><span class="sub">${Math.min(80, Math.floor(l.c / 60) + 1)}'</span>${esc(l.txt)}</li>`).join('')}</ul>`}${last ? `<div class="actions dock">${btn('playon', 'Play on')}</div>` : ''}${mo && !last ? `<div class="dock skipto"><p class="sub">Skip ahead, with sensible choices made for you</p><div class="chips fit"><button data-p="msim:skip">This one</button>${m.clock < 2400 ? '<button data-p="msim:half">2nd half</button>' : ''}${m.clock < 3900 ? '<button data-p="msim:late">Last 15</button>' : ''}<button data-p="simrest">Full-time</button></div></div>` : ''}</div>`;
}
const won = ch => (ch[3] !== 'break' ? WIN[ch[3]] : /40\/20/.test(ch[0]) ? '40/20, your ball' : /for the line/i.test(ch[0]) ? 'Into touch, ten metres out' : WIN.break);
const WIN = { near: 'Right up to their line', try: 'You score', assist: 'Sets up a try', break: 'Big metres', metres: 'Solid metres', nothing: 'Danger over', save: 'Stops them', steal: 'Wins the ball', fieldgoal: 'One point', twopoint: 'Two points', pengoal: 'Two points', held: 'Keep the ball', lift: 'Lifts the team', rest: 'Settles you and saves energy', pressure: 'Buys time', on: 'Still on, choose again', loose: 'Slows them, choose again' };
const LOSE = { held: 'You are tackled', error: 'You lose the ball', turnover: 'They get the ball', nothing: 'The chance goes', concede: 'They score', pressure: 'The pressure builds', penalty: 'A penalty', flat: 'It falls flat' };
// The darker of a side's two colours, so white words read on it.
const dark = c => { const l = h => { const n = parseInt(h.slice(1), 16); return (n >> 16) * 0.3 + (n >> 8 & 255) * 0.59 + (n & 255) * 0.11; }; return l(c[0]) <= l(c[1]) ? c[0] : c[1]; };
// Picked for your state or your country: who you play, who you play with, and what is at stake.
export function repSheet(W, R) {
  const { S, code, foe, slot, role, test, caps } = R, me = S.wx.clubs[code], opp = S.wx.clubs[foe], n = 13 + (CONFIG.match.bench[W.pro.g] || CONFIG.match.bench.std).named, name = c => REP.teamName(c), first = !(test ? caps.t : caps.o), L = S.sheets[code].slice(0, n).filter(id => id && id !== 'pro').map(id => W.players[id]), mates = L.filter(p => p.contract.clubId === P.me(W).contract.clubId);
  const foes = S.sheets[foe].slice(0, n).filter(Boolean).map(id => W.players[id]), top = a => a.slice().sort((x, y) => rating(y) - rating(x)).slice(0, 3), av = a => { const v = a.slice(0, 13); return v.reduce((t, p) => t + rating(p), 0) / v.length; }, d = av(L) - av(foes);
  const stake = REP.stake(W, S, code);
  const who = L => L.map(p => `${esc(p.name)} (${r1(rating(p))})`).join(', ');
  return `<div class="pc"><section class="hero repday" style="background:${dark(me.colours)};border-bottom-color:${me.colours.find(x => x !== dark(me.colours))}"><p>${test ? 'Test football' : S.g === 'F' ? "Women's State of Origin" : 'State of Origin'}</p><h1>${esc(test ? S.label : `Origin ${S.i + 1}`)}</h1><div class="phead">${badge(me)}<b>${esc(me.name)}</b><span>v</span><b>${esc(opp.name)}</b>${badge(opp)}</div>${S.ground ? `<p>${esc(S.ground)}</p>` : ''}</section>
  <section class="card next"><p class="lead">${first ? `Your first ${test ? 'Test' : 'Origin'}. ` : ''}You ${role === 'start' ? `start at ${esc(CONFIG.positions[['FB', 'WG', 'CE', 'CE', 'WG', 'FE', 'HB', 'PR', 'HK', 'PR', 'SR', 'SR', 'LK'][slot]].toLowerCase())}` : 'are on the bench'} for ${esc(name(code))}.</p><p>${stake} ${d > 0.35 ? 'You are the stronger side on paper.' : d < -0.35 ? 'They are the stronger side on paper.' : 'There is nothing between the sides on paper.'}</p></section>
  <section class="card"><h2>In your corner</h2><p>${who(top(L))}. Coached by ${esc(P.repCoach(W, code))}.</p>${mates.length ? `<p class="sub">From your club: ${mates.map(p => esc(p.name)).join(', ')}.</p>` : ''}<h2>In your way</h2><p>${who(top(foes))}.</p></section>
  <div class="actions dock">${btn('repsim', 'Sim it', 'alt')}${btn('repplay', test ? 'Play the Test' : `Play Origin ${S.i + 1}`)}</div></div>`;
}
export function result(W, s) {
  const N = { coach: 'Coach', mates: 'Teammates', fans: 'Fans', fam: 'Family', body: 'Body' };
  return `<div class="pc"><p class="eyebrow">${s.rep ? esc(s.title) : s.final && s.reserve ? esc(s.final) : s.reserve ? 'Reserve grade' : s.final ? esc(s.final) : 'Full-time'}</p><h1>${s.won ? 'Win' : s.lost ? 'Loss' : 'Draw'}, ${s.us}–${s.them}</h1>
  ${s.played ? `<div class="facts"><div><b>${r1(s.rating)}</b><span>Your rating</span></div><div><b>${s.s.tries}</b><span>Tries</span></div><div><b>${s.s.ta}</b><span>Try assists</span></div><div><b>${s.s.metres}</b><span>Metres</span></div><div><b>${s.s.tk}</b><span>Tackles</span></div><div><b>${s.mins}</b><span>Minutes</span></div></div>${s.best ? '<p class="good lead">Best player on the field.</p>' : ''}${s.honour ? `<p class="good lead">${esc(s.honour)}.</p>` : s.cup ? `<p>${s.won ? s.cup.k >= 0 && s.cup.k < 4 ? `Through to the ${CP.roundName(s.cup.k + 1)}.` : '' : s.cup.k >= 0 ? s.cup.k === 4 ? 'Beaten in the final.' : 'Out of the cup.' : ''} Your league game is still to come this week.</p>` : s.series ? `<p>The series is ${s.series.QLD === s.series.NSW ? `level at ${s.series.QLD}–${s.series.NSW}` : `${s.series.QLD > s.series.NSW ? 'Queensland' : 'New South Wales'} ${Math.max(s.series.QLD, s.series.NSW)}–${Math.min(s.series.QLD, s.series.NSW)}`}.</p>` : ''}${s.votes ? `<p><b>${s.votes} medal vote${s.votes > 1 ? 's' : ''}.</b></p>` : ''}<p class="sub">+${s.xp} experience. ${100 - W.pro.xp % 100} more for your next ability point.</p>` : '<p>You did not get on the field.</p>'}
  ${s.tee ? `<p>You kicked ${s.tee[0]} from ${s.tee[1]} at goal.</p>` : ''}${s.calls?.length ? `<section class="card"><h2>Your big moments</h2><ul class="calls">${s.calls.map(c => `<li class="${c.ok ? 'up' : 'dn'}${c.step ? ' then' : ''}"><span class="sub">${c.min}'</span><span>${esc(c.pick)}</span><b>${c.ok ? ({ try: 'Try', assist: 'Try assist', fieldgoal: 'Field goal', twopoint: 'Two points', pengoal: 'Two points', steal: 'Won the ball', save: 'Saved it', break: 'Break' })[c.kind] || 'Came off' : ({ concede: 'They scored', error: 'Lost the ball', penalty: 'Penalty' })[c.kind] || 'Missed'}</b></li>`).join('')}</ul></section>` : ''}
  ${s.duel ? `<section class="gain ${s.duel.ok ? 'ok' : s.duel.ok === 0 ? 'miss' : ''}"><p><b>${s.duel.ok ? `You outplayed ${esc(s.duel.name)}` : s.duel.ok === 0 ? `${esc(s.duel.name)} had the better of you` : `Nothing between you and ${esc(s.duel.name)}`}</b>, ${r1(s.duel.me)} to ${r1(s.duel.them)}.${s.duel.xp ? ` +${s.duel.xp} experience.` : ''}</p></section>` : ''}
  ${s.inj ? `<div class="alert" role="status">You are injured: ${esc(s.inj.type.toLowerCase())}. Out for ${s.inj.weeks} week${s.inj.weeks === 1 ? '' : 's'}.</div>` : ''}
  <section class="card"><h2>What it changed</h2>${deltas(Object.entries(s.st).filter(([k, v]) => N[k] && Math.abs(v) >= 0.1).map(([k, v]) => [N[k], v, '']))}</section>${s.page ? '<button class="link" data-p="pic:page">See the back page</button>' : ''}<div class="actions dock">${btn(s.rep ? `repdone:${s.rep}` : s.cup ? 'cupdone' : 'week', 'Continue')}</div></div>`;
}
export function review(W) {
  const r = W.pro.review, c = W.clubs[r.club];
  return `<div class="pc"><p class="eyebrow">${r.s} season</p><h1>${r.won.length ? 'A year to remember' : r.g >= 15 ? 'A full season' : r.g ? 'A foot in the door' : 'Still waiting'}</h1><p>${esc(c.name)} finished ${ord(r.pos)}.${r.prem ? ` ${esc(W.clubs[r.prem].name)} won the premiership.` : ''}</p>
  <div class="facts"><div><b>${r.g}</b><span>First grade</span></div><div><b>${r.t}</b><span>Tries</span></div><div><b>${r.avg ? r1(r.avg) : '–'}</b><span>Average</span></div><div><b>${r.rg}</b><span>Reserves</span></div><div><b>${r.ms[0] ? Math.round(r.ms[1] / r.ms[0] * 100) : 0}%</b><span>Moments won</span></div><div><b>${r1(r.to)}</b><span>Rating${r.from ? `, from ${r1(r.from)}` : ''}</span></div></div>
  ${r.goal ? `<section class="card"><h2>Season goal ${r.goal.ok ? 'met' : 'missed'}</h2><p>${esc(r.goal.t)}. You got to ${r.goal.got.toLocaleString('en-AU')}.</p><p class="sub">${r.goal.ok ? `+${r.goal.xp} experience, coach up ${r.goal.coach}.` : `Coach down ${-r.goal.coach}.`}</p></section>` : ''}
  ${r.riv ? `<section class="card"><h2>You and ${esc(r.riv.name)}</h2><p>${r.riv.ok === null ? 'One of you did not play enough for the season to count.' : `${r.riv.ok ? 'Your year.' : `${esc(r.riv.name)} had the better year.`} You averaged ${r1(r.riv.me.avg)} to ${r1(r.riv.them.avg)}${r.riv.xp ? `, worth ${r.riv.xp} experience` : ''}.`}${r.riv.years[0] + r.riv.years[1] ? ` Seasons ${r.riv.years[0]}–${r.riv.years[1]}.` : ''}</p></section>` : ''}
  ${r.up && movers(r.up).length ? `<section class="card"><h2>Most improved</h2><p class="genes">${movers(r.up).slice(0, 5).map(([a, v]) => `<span class="gene up">${esc(P.attrName(a))} +${r1(v)}</span>`).join('')}</p></section>` : ''}
  ${r.won.length ? `<section class="card"><h2>Honours</h2><ul class="news">${r.won.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}${btn('nextq', 'Continue')}</div>`;
}
export function simMenu(W) { return `<div class="pc"><h1>Sim ahead</h1><p>Your games play themselves, with sensible choices. Contracts and the biggest choices always stop it.</p><div class="choices">${P.simPoints(W).map(([k, t, x]) => `<button class="choice" data-p="sim:${k}"><b>${esc(t)}</b><span class="sub">${esc(x)}</span></button>`).join('')}</div></div>`; }
export function moveList(W) {
  const L = P.moves(W), G = [...new Set(L.map(m => m.g))];
  return `<div class="pc"><h1>Make a move</h1><p>One a week. Some take time before you can do them again.</p>${G.map(g => `<h2 class="h2pad">${esc(g)}</h2><div class="choices">${L.filter(m => m.g === g).sort((a, b) => !!a.why - !!b.why).map(m => `<button class="choice" data-p="move:${m.id}" ${m.why ? 'disabled' : ''}><b>${esc(m.n)}</b><span class="sub">${esc(m.why || m.d)}</span></button>`).join('')}</div>`).join('')}</div>`;
}
export function archList(W) { const pos = W.pro.pos0; return `<div class="pc"><h1>What kind of player?</h1><p>This moves your ceilings and gives you a signature that always works. You choose once.</p><div class="parents">${P.archetypes(pos).map(a => archCard(a, 'setarch', false)).join('')}</div></div>`; }
export function abilityList(W, view = 'mine') {
  const A = W.pro.ab, n = P.points(W), sl = P.slots(W), nx = P.nextSlot(W), full = A.on.length >= sl, L = P.abilities(), K = P.combos(), sig = P.signatures(W);
  const use = (id, name) => { const on = A.on.includes(id); return `<button class="btn ${on ? '' : 'alt'}" data-p="equip:${id}" aria-pressed="${on}" aria-label="${on ? 'Stop using' : 'Use'} ${esc(name)}" ${!on && full ? 'disabled' : ''}>${on ? 'In use' : 'Use'}</button>`; };
  const row = (a, right, why = '') => `<div class="perk"><span class="grow"><b>${esc(a.n)}</b><span class="sub">${esc(a.x)}.</span>${why}</span>${right}</div>`, warn = t => (t ? `<span class="sub warnish">${esc(t)}</span>` : '');
  const mine = L.filter(a => A.own.includes(a.id) && !P.comboWith(W, a.id)), mixed = K.filter(c => A.mix.includes(c.id)), learn = L.filter(a => !A.own.includes(a.id)), can = learn.filter(a => !P.buyBlock(W, a.id));
  const teach = a => { const b = P.buyBlock(W, a.id), fits = K.filter(c => c.a.id === a.id || c.b.id === a.id).map(c => (c.a.id === a.id ? c.b : c.a)).filter(o => A.own.includes(o.id)); return row(a, `<button class="btn alt" data-p="buy:${a.id}" aria-label="Learn ${esc(a.n)} for ${a.cost} point${a.cost > 1 ? 's' : ''}" ${b ? 'disabled' : ''}>${a.cost} pt${a.cost > 1 ? 's' : ''}</button>`, `${fits.length ? `<span class="sub good">Combines with your ${esc(fits.map(o => o.n).join(' and '))}</span>` : ''}${warn(b.replace(/^Costs.*/, ''))}`); };
  const pairRow = c => { const b = P.mixBlock(W, c.id), has = x => A.own.includes(x.id), done = A.mix.includes(c.id); return `<div class="combo ${done ? 'made' : ''}"><p class="pair"><span class="${has(c.a) ? 'have' : ''}">${esc(c.a.n)}</span><i>+</i><span class="${has(c.b) ? 'have' : ''}">${esc(c.b.n)}</span></p><div class="perk"><span class="grow"><b>${esc(c.n)}</b><span class="sub">${esc(c.a.x)}. ${esc(c.b.x)}.</span><span class="sub good">Added: ${esc(c.x.charAt(0).toLowerCase() + c.x.slice(1))}.</span>${done ? '' : warn(b)}</span>${done ? `<button class="btn alt" data-p="unmix:${c.id}" aria-label="Take ${esc(c.n)} apart">Undo</button>` : `<button class="btn ${b ? 'alt' : ''}" data-p="mix:${c.id}" aria-label="Combine into ${esc(c.n)}" ${b ? 'disabled' : ''}>Combine</button>`}</div></div>`; };
  const rank = c => (A.mix.includes(c.id) ? 0 : !P.mixBlock(W, c.id) ? -1 : 3 - [c.a, c.b].filter(x => A.own.includes(x.id)).length), order = [...K].sort((a, b) => rank(a) - rank(b)), ready = K.filter(c => !A.mix.includes(c.id) && !P.mixBlock(W, c.id)).length;
  const page = view === 'learn' ? `${can.length ? `<section class="card"><h2>Ready to learn</h2>${can.map(teach).join('')}</section>` : `<p class="sub">Nothing you can afford yet. Every game earns experience.</p>`}${[...new Set(learn.map(a => a.g))].map(g => { const x = learn.filter(a => a.g === g && !can.includes(a)); return x.length ? `<section class="card"><h2>${g}</h2>${x.map(teach).join('')}</section>` : ''; }).join('')}`
    : view === 'mix' ? `<p>Two abilities become one. It does both jobs, takes one slot, and gives you a <b>signature play</b>: once a game, add 20% to a choice. It costs ${CONFIG.pro.combo} points, and you get them back if you undo it.</p><section class="card">${order.map(pairRow).join('')}</section>`
    : `${mixed.length ? `<section class="card"><h2>Combinations</h2>${mixed.map(c => row({ n: c.n, x: `${c.a.n} and ${c.b.n}. ${c.x}` }, use(c.id, c.n))).join('')}</section>` : ''}${mine.length ? `<section class="card"><h2>Abilities</h2>${mine.map(a => row(a, use(a.id, a.n))).join('')}</section>` : mixed.length ? '' : '<p class="empty">You have none yet. Learn your first one.</p>'}<p class="sub">${full ? 'Your slots are full. Stop using one to swap another in. ' : ''}${nx ? `You get another slot at ${nx} first-grade games.` : 'You have every slot.'}${sig ? ` You have ${sig} signature play${sig > 1 ? 's' : ''} a game.` : ''}</p>`;
  return `<div class="pc"><h1>Abilities</h1><div class="facts"><div><b>${n}</b><span>Points to spend</span></div><div><b>${A.on.length}/${sl}</b><span>In use</span></div><div><b>${W.pro.xp % 100}/100</b><span>Next point</span></div></div>${seg('abview', [['mine', 'Yours'], ['learn', `Learn${can.length ? ` (${can.length})` : ''}`], ['mix', `Combine${ready ? ` (${ready})` : ''}`]], view)}${page}</div>`;
}
const spent = exact;
export function people(W, view = 'buy') {
  const X = W.pro, pay = P.weekPay(W), out = P.staffCost(W), own = X.own || [], u = SP.unit(W);
  const EF = t => [...Object.entries(t.now || {}).filter(([k]) => k !== 'price').map(([k, v]) => `${P.effectName(k)} +${v}`), t.x || '', t.week && !t.x ? 'a little more every week' : '', t.biz ? 'makes or loses money every week' : ''].filter(Boolean).join(', ');
  const item = t => { const no = SP.why(W, t), have = no === 'Yours'; return `<div class="perk"><span class="grow"><b>${esc(SP.nameOf(W, t.id))}</b><span class="sub">${esc(t.d)}.</span><span class="sub">${esc(EF(t))}</span>${no && !have ? `<span class="sub">${esc(no)}.</span>` : ''}</span><button class="btn alt" data-p="own:${t.id}" aria-label="Buy: ${esc(SP.nameOf(W, t.id))}" ${no ? 'disabled' : ''}>${have ? 'Yours' : spent(SP.priceOf(W, t))}</button></div>`; };
  const page = view === 'staff' ? `<p class="sub">You need four weeks of pay in the bank to hire someone. If you run out of money, they all leave.</p>
  <section class="card">${P.staffList().map(s => { const on = X.staff.includes(s.id), no = !on && X.cash < s.cost * 4; return `<div class="perk"><span class="grow"><b>${esc(s.n)}</b><span class="sub">${esc(s.x)}.</span><span class="sub">${spent(s.cost)} a week</span></span><button class="btn ${on ? '' : 'alt'}" data-p="hire:${s.id}" aria-pressed="${on}" aria-label="${on ? 'Let go' : 'Hire'}: ${esc(s.n)}" ${no ? 'disabled' : ''}>${on ? 'Let go' : 'Hire'}</button></div>`; }).join('')}</section>`
    : view === 'own' ? `<section class="card"><h2>Savings</h2><p><b>${spent(X.fund || 0)}</b> put away. It grows by about ${Math.round(CONFIG.pro.spend.fund * 100)}% a year, with ups and downs.</p><div class="actions"><button class="btn alt" data-p="save:1" ${X.cash < u ? 'disabled' : ''}>Put in ${spent(u)}</button><button class="btn alt" data-p="save:0" ${X.fund ? '' : 'disabled'}>Take it all out</button></div></section>
  <section class="card"><h2>Yours</h2>${own.length ? own.map(o => `<div class="perk"><span class="grow"><b>${esc(SP.nameOf(W, o.id))}</b><span class="sub">Since ${o.y}, for ${spent(o.paid)}.${o.got ? ` ${o.got > 0 ? 'Made' : 'Lost'} ${spent(Math.abs(o.got))} so far.` : ''}</span>${o.v ? `<span class="sub">Worth ${spent(o.v)}</span>` : ''}</span>${o.v ? `<button class="btn alt" data-p="sell:${o.id}" aria-label="Sell: ${esc(SP.nameOf(W, o.id))}">Sell</button>` : ''}</div>`).join('') : '<p class="empty">Nothing yet.</p>'}</section>`
    : `<section class="card">${SP.THINGS.map(item).join('')}</section>`;
  return `<div class="pc"><h1>Your money</h1><div class="facts"><div><b>${money(X.cash)}</b><span>In the bank</span></div><div><b>${money(SP.worth(W))}</b><span>Worth in all</span></div><div><b>${spent(pay - out)}</b><span>Saved a week</span></div></div>${seg('moneyview', [['buy', 'Buy'], ['own', `Yours${own.length ? ` (${own.length})` : ''}`], ['staff', 'People you pay']], view)}${page}</div>`;
}
export const simming = (W, n) => `<div class="pc"><h1>Playing on</h1><p class="lead" role="status">${esc(P.when(W))}${n ? `. ${n} week${n === 1 ? '' : 's'} done` : ''}.</p><ul class="news">${W.pro.news.slice(0, 4).map(x => `<li>${esc(x.t)}</li>`).join('')}</ul>${btn('simstop', 'Stop', 'alt')}</div>`;
export const confirm = O => `<div class="pc"><h1>${esc(O.t)}</h1><p>${esc(O.x)}</p><div class="actions">${btn('close', 'Go back', 'alt')}${btn(O.yes, esc(O.label), O.danger ? 'danger' : '')}</div></div>`;
const heirCard = W => { const h = NG.heir(W), n = h.wait; return `<section class="card"><h2>The next generation</h2><p>${h.known ? 'The baby who kept you up before a captain\'s run' : 'You have a child. You never brought it up in interviews, and nobody asked. They'} will be 18 in ${h.y}${n ? `, ${n} season${n > 1 ? 's' : ''} from now` : ''}. Play their career in the same world, with the record books you are in and a surname that people know.</p>${btn('heir', `Play as your child, from ${h.y}`, 'alt')}</section>`; };
export const growing = (kid, y, L) => `<section class="intro"><p class="eyebrow">${y}</p><h1>Growing up</h1><p class="lead" role="status">${L.length ? esc(L[0].home) : `${esc(kid)} is small. The world gets on with it.`}</p></section><section class="card"><h2>The years go by</h2>${L.length ? `<ul class="news">${L.map(x => `<li><span class="sub">${x.y}</span>${esc(x.won)} ${esc(x.home)}</li>`).join('')}</ul>` : '<p class="empty">Every season is played while you wait, a few seconds each.</p>'}</section>`;
export function ending(W, O, coaching) { // coaching: the coach's career already saved on this phone, if there is one
  const e = W.pro.end, X = W.pro;
  return `<section class="intro"><p class="eyebrow">${esc(e.why || 'The end of a career')}</p><h1>${esc(e.name)}</h1><p class="lead">${e.tier}.${NK.name(W) ? ` They called you “${esc(NK.name(W))}”.` : ''}</p></section>
  <div class="facts"><div><b>${e.games}</b><span>Games</span></div><div><b>${e.tries}</b><span>Tries</span></div><div><b>${e.titles}</b><span>Premierships</span></div><div><b>${e.o}</b><span>Origins</span></div><div><b>${e.t}</b><span>Tests</span></div><div><b>${e.v}</b><span>Legacy points</span></div></div>
  ${e.said?.length ? `<section class="card"><h2>What they say</h2>${e.said.map(([n, who, t]) => `<blockquote class="said"><p>${esc(t)}</p><footer><b>${esc(n)}</b>, ${esc(who)}</footer></blockquote>`).join('')}</section>` : ''}
  <section class="card"><h2>What came next</h2><p>${esc(e.next)}</p><p class="sub">${esc(e.name)} can now be a parent of your next player.</p></section>
  ${e.own?.length ? `<section class="card"><h2>What football bought</h2><p>${esc(e.own.join(', '))}. Worth ${money(e.worth)} in all.</p></section>` : ''}
  ${W.players.pro ? `<section class="card"><h2>Take up coaching</h2><p>The same world, the season after. The players you ran out with are still in it, and one of them may want a pay rise.</p><div class="choices">${SEC.jobs(W).map(j => { const c = W.clubs[j.id]; return `<button class="choice" data-p="job:${j.id}" aria-pressed="${O?.job === j.id}"><span class="phead">${badge(c)}<span class="grow"><b>${esc(c.name)}</b><span class="sub">${esc(j.why)}</span></span></span></button>`; }).join('')}</div>${O?.job ? `${coaching ? `<div class="alert" role="alert">${SH.full('coach') ? 'This replaces' : 'This puts away'} your coaching career${coaching.club ? ` at ${esc(coaching.club)}` : ''}, now in ${coaching.season}. ${SH.full('coach') ? 'Back it up first if you want to keep it.' : 'You can open it again under Settings and saves.'}</div>` : ''}${btn(`takejob:${O.job}`, `Coach ${esc(W.clubs[O.job].short)}`)}` : ''}</section>` : ''}
  ${W.players.pro ? heirCard(W) : ''}
  <section class="card"><h2>The story</h2><ul class="news">${X.log.map(n => `<li><span class="sub">${n.s} · age ${n.a}</span>${esc(n.t)}</li>`).join('')}</ul></section>
  ${btn('new', 'Start the next pro')}${btn('pic', 'Make a picture', 'alt')}${btn('trophies', 'Trophy room', 'alt')}<p class="foot"><button class="link" data-p="coach">Back to the coach's game</button></p>`;
}
export const towns = s => TOWNS[s];
