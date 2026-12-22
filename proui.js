// Screens for Be a pro. Pure functions that return markup; proapp.js owns state and taps (data-p="action:argument").
import { CONFIG } from './config.js?v=20261222195609';
import * as P from './pro.js?v=20261222195609';
import * as UNI from './universe.js?v=20261222195609';
import * as REP from './rep.js?v=20261222195609';
import { TOWNS } from './data/prolife.js?v=20261222195609';
import { rating, money, squadOf } from './club.js?v=20261222195609';
import { overall } from './gen.js?v=20261222195609';
import { ladderOf, compRound, posIn } from './season.js?v=20261222195609';
import { esc } from './lifeui.js?v=20261222195609';

const POS = CONFIG.positions, r1 = v => (Math.round(v * 10) / 10).toFixed(1), sg = v => `${v > 0 ? '+' : ''}${Math.round(v * 10) / 10}`;
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
export const badge = c => `<span class="badge" style="--c1:${c.colours[0]};--c2:${c.colours[1]}">${esc(c.short.slice(0, 3).toUpperCase())}</span>`;
const btn = (p, label, cls = '') => `<button class="btn ${cls}" data-p="${p}">${label}</button>`;
const seg = (p, opts, cur, cls = '') => `<div class="seg ${cls}" role="group">${opts.map(([v, l]) => `<button data-p="${p}:${v}" aria-pressed="${String(cur) === String(v)}">${l}</button>`).join('')}</div>`;
const NAT = { IND: 'Indigenous Australian', AUS: 'Australian' };
const nat = n => NAT[n] || ({ NZL: 'New Zealand', SAM: 'Samoan', TON: 'Tongan', FIJ: 'Fijian', ENG: 'English', PNG: 'Papua New Guinean' })[n] || n;
const grade = v => (v >= 17.5 ? 'Once in a generation' : v >= 16.7 ? 'Rep star' : v >= 15.9 ? 'First-grade star' : v >= 15 ? 'Good first-grader' : 'Has to earn it');
const lvl = v => (v >= 75 ? 'good' : v < 20 ? 'bad' : '');

// ---------- creating a player ----------
export function start(saved, hall) {
  return `<section class="intro"><h1>Be a pro</h1><p>One player, one career. Choose the parents, grow up, get signed, and see how far it goes.</p></section>
  ${saved ? btn('resume', 'Carry on with your career') : ''}${btn('new', saved ? 'Start a new pro' : 'Create your player', saved ? 'alt' : '')}
  ${hall.length ? `<section class="card"><h2>Your retired pros</h2><p class="sub">They can turn up as a parent for your next player.</p><ul class="news">${hall.map(h => `<li><b>${esc(h.name)}</b><span class="sub">${esc(h.line)}</span></li>`).join('')}</ul></section>` : ''}
  <p class="foot"><button class="link" data-p="coach">Back to the coach's game</button></p>`;
}
const steps = (d, title) => `<p class="eyebrow">Step ${d.step} of 9</p><h1>${title}</h1>`;
const nav = (d, ok = true, label = 'Next') => `<div class="sticky-cta">${btn('back', 'Back', 'sim')}<button class="btn" data-p="next" ${ok ? '' : 'disabled'}>${label}</button></div>`;
export function who(d) {
  return `<section class="intro">${steps(d, 'Who are you?')}</section>
  <section class="card"><div class="proname"><label>First name<input id="p-first" value="${esc(d.first)}" maxlength="14" autocomplete="off"></label><label>Last name<input id="p-last" value="${esc(d.last)}" maxlength="18" autocomplete="off"></label></div></section>
  <section class="card"><h2>Competition</h2>${seg('g', [['M', 'NRL'], ['F', 'NRLW']], d.g)}<p class="sub">${d.g === 'F' ? 'A shorter season from July. There is no reserve grade, so when you are not picked you train.' : 'If you are not picked for first grade, you play in reserve grade.'}</p></section>
  <section class="card"><h2>Position</h2><div class="chips" role="group">${Object.entries(POS).map(([k, l]) => `<button data-p="pos:${k}" aria-pressed="${d.pos === k}">${l}</button>`).join('')}</div></section>
  <section class="card"><h2>Home state</h2>${seg('state', [['NSW', 'New South Wales'], ['QLD', 'Queensland']], d.state)}<p class="sub">Your Origin side. You grew up in <b>${esc(d.town)}</b>. <button class="link inl" data-p="town">Somewhere else</button></p></section>
  ${nav(d, d.first.trim() && d.last.trim())}`;
}
const chips = up => Object.entries(up).sort((a, b) => b[1] - a[1]).map(([a, v]) => { const good = a === 'injProne' ? v < 0 : v > 0; return `<span class="gene ${good ? 'up' : 'dn'}">${a === 'injProne' ? (v < 0 ? 'Fewer injuries' : 'More injuries') : `${esc(P.attrName(a))} ${v > 0 ? '+' : '−'}${Math.abs(v)}`}</span>`; }).join('');
const size = b => { const x = [b[0] >= 3 ? 'tall' : b[0] <= -3 ? 'short' : '', b[1] >= 4 ? 'heavy' : b[1] <= -4 ? 'light' : ''].filter(Boolean); return x.length ? `Family build: ${x.join(' and ')}.` : ''; };
export function parent(d, side, list) {
  const cur = d[side], other = side === 'mum' ? d.dad : null, both = P.geneFit([cur, other].filter(Boolean), d.pos);
  return `<section class="intro">${steps(d, side === 'dad' ? 'Choose your father' : 'Choose your mother')}<p>What they were good at raises how good you can become. It lasts your whole career.</p></section>
  <div class="parents">${list.map((p, i) => { const x = P.parentInfo(p), h = P.homeText(p), f = P.geneFit([p], d.pos); return `<button class="parent" data-p="${side}:${i}" aria-pressed="${cur === p}"><span class="phead"><b>${esc(p.name)}</b><span class="fit ${f > 0.3 ? 'good' : f < 0 ? 'bad' : ''}">${sg(f)} <small>as a ${esc(POS[d.pos].toLowerCase())}</small></span></span>
   <span>${esc(x.job)}. ${esc(x.line)}</span><span class="genes">${chips(x.up)}</span><span class="sub"><b>${esc(h[0])}.</b> ${esc(h[1])} ${size(x.body)}${p.nat === 'AUS' ? '' : ` ${nat(p.nat)} family.`}</span></button>`; }).join('')}</div>
  <p class="foot"><button class="link" data-p="reroll:${side}">Meet four others</button></p>
  ${cur ? `<p class="sub center">${other ? 'Both parents together' : 'This parent'}: ${sg(both)} to your natural ceiling as a ${esc(POS[d.pos].toLowerCase())}.</p>` : ''}${nav(d, !!cur)}`;
}
export function youth(d, i, y) {
  return `<section class="intro">${steps(d, esc(y[1]))}<p class="eyebrow">Age ${y[0]}</p><p>${esc(y[2])}</p></section>
  <div class="choices">${y[3].map(([t, h], k) => `<button class="choice" data-p="youth:${k}" aria-pressed="${d.youth[i] === k}"><b>${esc(t)}</b><span class="sub">${esc(h)}</span></button>`).join('')}</div>${nav(d, d.youth[i] != null, i === 3 ? 'Turn 18' : 'Next')}`;
}
export function offersPage(W, O) {
  const X = W.pro, p = P.me(W), first = X.stage === 'offers', pot = P.potential(W);
  return `<div class="pc">${first ? `<p class="eyebrow">Eighteen years old</p><h1>${esc(p.name)}</h1><p>${esc(X.town)}, ${p.heightCm} cm, ${p.weightKg} kg. Rated ${r1(rating(p))} today. The scouts' view of how far you could go: <b>${grade(pot)}</b>.</p>${best(W)}<h2 class="h2pad">Three clubs want you</h2>` : `<p class="eyebrow">Contract</p><h1>${X.offers?.length ? 'Your agent has offers' : 'No offers yet'}</h1><p>${W.phase === 'post' ? `Your deal is up. These start in ${W.season + 1}.` : `Your deal ends this season. These start in ${W.season + 1}. You can wait, but the offers will change.`}</p>`}
  ${O.msg ? `<div class="alert ok" role="status">${esc(O.msg)}</div>` : ''}
  ${(X.offers || []).map((o, i) => { const c = W.clubs[o.club], rv = P.rivalFor(W, c.id, p.pos[0]), k = UNI.coachOf(W, c.id), gap = rv ? rating(p) - rating(rv) : 1, comp = W.comps.find(x => x.id === c.comp); return `<section class="card offer"><div class="phead">${badge(c)}<span class="grow"><b>${esc(c.name)}</b><span class="sub">${esc(comp.short || comp.name)}${o.own ? ' · your club' : ''}${k ? ` · coach ${esc(k.n)}, ${esc(UNI.STYLES[k.st][0].toLowerCase())}` : ''}</span></span></div>
   <dl class="kv3"><div><dt>Wage</dt><dd>${money(o.wage)}</dd></div><div><dt>Years</dt><dd>${o.years}</dd></div><div><dt>Squad</dt><dd>${strengthWord(W, c)}</dd></div></dl>
   <p>${rv ? `In your way: <b>${esc(rv.name)}</b>, ${rv.age}, rated ${r1(rating(rv))}. ${gap > 0.3 ? 'You should start.' : gap > -1 ? 'You would be close.' : gap > -2.5 ? 'You would have to earn it.' : 'You would start in the reserves.'}` : 'Nobody is in your way.'}</p>
   <div class="actions">${o.first ? '' : `<button class="btn alt" data-p="push:${i}" ${o.pushed ? 'disabled' : ''}>${o.pushed ? 'Already asked' : 'Ask for more'}</button>`}${btn(`sign:${i}`, 'Sign')}</div></section>`; }).join('')}
  ${first ? '' : W.phase === 'post' ? (X.f.market && p.contract.ends > W.season ? btn('stay', `Stay at ${esc(P.clubOf(W).short)}`, 'alt') : '') : btn('wait', 'Wait until the end of the season', 'alt')}</div>`;
}
const strengthWord = (W, c) => { const comp = W.comps.find(x => x.id === c.comp), s = id => { const t = squadOf(W, id).map(rating).sort((a, b) => b - a).slice(0, 17); return t.reduce((a, b) => a + b, 0) / (t.length || 1); }; const L = comp.clubs.map(id => [id, s(id)]).sort((a, b) => b[1] - a[1]); return `${ord(L.findIndex(x => x[0] === c.id) + 1)} of ${L.length}`; };
function best(W) { const X = W.pro, L = Object.entries(X.cap).filter(([a]) => a !== 'injProne').sort((a, b) => b[1] - a[1]); return `<p class="genes"><span class="sub">Could be great at</span>${L.slice(0, 5).map(([a]) => `<span class="gene up">${esc(P.attrName(a))}</span>`).join('')}</p>`; }

// ---------- home ----------
const ROLE = { start: 'Starting', bench: 'On the bench', reserve: 'Reserve grade', out: 'Not playing', none: 'No club' };
function feel(W) {
  const s = W.pro.st, rows = [['coach', 'Coach', s.coach], ['mates', 'Teammates', s.mates], ['fans', 'Fans', s.fans], ['fam', 'Family', s.fam], ['body', 'Body', s.body]];
  return `<div class="feels">${rows.map(([k, l, v]) => `<div><span>${l}</span><i class="pmeter ${lvl(v)}" role="img" aria-label="${l} ${Math.round(v)} out of 100"><i style="width:${Math.round(v)}%"></i></i><b>${Math.round(v)}</b></div>`).join('')}</div>`;
}
export function home(W, g) {
  const X = W.pro, p = P.me(W), c = P.clubOf(W), post = W.phase === 'post', opp = g?.fix ? W.clubs[g.fix.home === (g.reserve ? P.reserveClub(W).id : c.id) ? g.fix.away : g.fix.home] : null, at = g?.fix && g.fix.home === (g.reserve ? P.reserveClub(W).id : c.id);
  const sel = g?.sel, rv = sel?.rival, why = !sel ? '' : sel.role === 'start' ? (rv ? `You have the jersey ahead of ${esc(rv.name)}.` : 'The jersey is yours.') : sel.role === 'bench' ? `${rv ? `${esc(rv.name)} starts. ` : ''}You will come on during the game.` : sel.role === 'reserve' ? (rv ? `${esc(rv.name)} is ahead of you, rated ${r1(rating(rv))}${sel.gap > -0.8 ? '. It is close' : ''}.` : 'The coach has gone another way.') : esc(sel.why || '');
  const D = CONFIG.positions, tk = P.FOCUS[X.plan.focus];
  return `<section class="hero" style="--c1:${c?.colours[0] || '#333'}"><h1>${esc(p.name)}</h1><p>${esc(D[p.pos[0]])} · ${p.age} · ${esc(c?.name || 'No club')}${X.f.captain ? ' · Captain' : ''}</p><div class="kpis"><div><b>${r1(rating(p))}</b><span>Rating</span></div><div><b>${X.tot.g}</b><span>First-grade games</span></div><div><b>${money(X.cash)}</b><span>In the bank</span></div></div></section>
  ${post ? '' : W.phase === 'pre' ? `<section class="card next"><p class="eyebrow">Pre-season week ${W.week} of ${CONFIG.season.preWeeks}</p><h2>Getting ready</h2><p>Training only. The season starts after week ${CONFIG.season.preWeeks}.</p></section>`
    : `<section class="card next"><p class="eyebrow">${esc(P.when(W))}${g?.fix?.final ? ` · ${esc(g.fix.tag)}` : ''}</p>${opp ? `<div class="phead">${badge(opp)}<span class="grow"><b>${at ? 'Home to' : 'Away to'} ${esc(opp.name)}</b><span class="sub">${g.reserve ? 'Reserve grade' : 'First grade'}</span></span><span class="tag role ${sel.role}">${ROLE[sel.role]}</span></div><p>${why}</p>` : `<h2>${W.phase === 'finals' && !g?.senior ? 'Season finished for your club' : g?.senior ? ROLE[sel.role] : compRound(W, P.compId(W)) < 1 ? 'Your season has not started' : 'No game this week'}</h2><p>${g?.senior ? why : 'Training continues.'}</p>`}</section>`}
  <section class="card"><h2>How things are</h2>${feel(W)}<p class="sub">Fitness ${p.fitness}%. ${p.injury ? `Injured, ${p.injury.weeks} weeks.` : ''} Form ${r1((p.form ?? 10) / 2)} out of 10. Coach: ${esc(P.coachName(W))}.</p></section>
  ${post ? '' : `<section class="card"><h2>Your week</h2><p class="sub">These stay the same until you change them.</p><h3>Work on</h3><div class="chips">${Object.entries(P.FOCUS).map(([k, [l]]) => `<button data-p="focus:${k}" aria-pressed="${X.plan.focus === k}">${l}</button>`).join('')}</div><p class="sub">${tk[1].map(P.attrName).join(', ')}</p>
  <h3>Spare time</h3><div class="chips">${Object.entries(P.LIFE).map(([k, [l]]) => `<button data-p="life:${k}" aria-pressed="${X.plan.life === k}">${l}</button>`).join('')}</div><p class="sub">${esc(P.LIFE[X.plan.life][1])}.</p></section>`}
  <section class="card"><h2>Lately</h2>${newsList(X.news.slice(0, 6))}</section>
  ${post ? `<div class="sticky-cta">${btn('nextseason', `Start the ${W.season + 1} pre-season`)}</div>` : `<div class="sticky-cta">${btn('simmenu', 'Sim ahead', 'sim')}${opp ? btn('play', `Play ${esc(opp.short)}`) : btn('week', 'Next week')}</div>`}`;
}
const newsList = L => (L.length ? `<ul class="news">${L.map(n => `<li><span class="sub">${n.s}${n.r ? ` · ${esc(n.r)}` : ''}</span>${esc(n.t)}</li>`).join('')}</ul>` : '<p class="empty">Nothing yet.</p>');

// ---------- you ----------
const chg = v => (v ? `<b class="chg ${v > 0 ? 'good' : 'bad'}">${v > 0 ? '+' : '−'}${r1(Math.abs(v))}</b>` : '<b class="chg none" aria-label="No change">–</b>');
const movers = d => Object.entries(d).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
export function you(W, span = 'season') {
  const G = P.gains(W, span), career = span === 'career', top = movers(G.d).slice(0, 5), X = W.pro, p = P.me(W), par = [X.dad, X.mum].map(x => [x, P.parentInfo(x)]);
  return `<header class="pagehead"><h1>You</h1><p class="sub">${p.heightCm} cm, ${p.weightKg} kg. ${esc(X.town)}. Contract to ${p.contract.ends} on ${money(p.contract.wage)} a season.</p></header>
  <section class="card"><h2>Skills</h2>${seg('span', [['season', 'This season'], ['career', 'Career']], span)}
  <div class="growth"><b class="${G.rt > 0 ? 'good' : G.rt < 0 ? 'bad' : ''}">${G.rt ? `${G.rt > 0 ? '+' : '−'}${r1(Math.abs(G.rt))}` : '0.0'}</b><span>Rating ${r1(rating(p) - G.rt)} to ${r1(rating(p))}<span class="sub">${career ? 'since you turned 18' : G.since ? `since tracking began (${esc(G.since)}, ${W.season})` : `since pre-season ${W.season}`}</span></span></div>
  ${top.length ? `<p class="genes"><span class="sub">Most improved</span>${top.map(([a, v]) => `<span class="gene up">${esc(P.attrName(a))} +${r1(v)}</span>`).join('')}</p>` : '<p class="sub">No change yet. Train for a few weeks and your gains will show here.</p>'}
  <p class="sub">Green is gained, red is lost. The mark is your natural ceiling, set by your parents, childhood and choices.</p>
  ${Object.entries(CONFIG.groups).map(([n, o]) => `<h3 class="h2pad">${n}</h3>${Object.entries(o).filter(([a]) => a !== 'injProne').map(([a, l]) => `<div class="skill"><span>${l}</span><i class="pbar" role="img" aria-label="${l} ${r1(p.attr[a])}, ceiling ${r1(X.cap[a])}"><i style="width:${Math.min(p.attr[a], G.from[a]) * 5}%"></i>${G.d[a] ? `<em class="${G.d[a] > 0 ? 'up' : 'dn'}" style="left:${Math.min(p.attr[a], G.from[a]) * 5}%;width:${Math.abs(G.d[a]) * 5}%"></em>` : ''}<u style="left:${X.cap[a] * 5}%"></u></i><b>${r1(p.attr[a])}</b>${chg(G.d[a])}</div>`).join('')}`).join('')}</section>
  <section class="card"><h2>What you would rate elsewhere</h2><div class="chips static">${Object.keys(POS).map(k => [k, overall(p.attr, k)]).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="gene ${p.pos.includes(k) ? 'up' : ''}">${POS[k]} ${r1(v)}</span>`).join('')}</div></section>
  <section class="card"><h2>Family</h2>${par.map(([x, i], k) => `<p><b>${esc(x.name)}</b>, your ${k ? 'mother' : 'father'}. ${esc(i.job)}.<span class="genes">${chips(i.up)}</span></p>`).join('')}${X.f.married ? '<p>Married.</p>' : X.f.partner ? '<p>In a relationship.</p>' : ''}${X.f.child ? '<p>You have a child.</p>' : ''}</section>
  ${W.phase === 'post' || W.phase === 'pre' ? `<section class="card"><h2>Finish</h2><p class="sub">You can retire between seasons.</p>${btn('askretire', 'Retire', 'alt')}</section>` : ''}`;
}
// ---------- career ----------
export function career(W) {
  const X = W.pro, p = P.me(W), L = P.legacy(W), ss = p.ss?.y === W.season ? p.ss : null, now = { s: W.season, club: p.contract.clubId, g: ss?.g || 0, t: ss?.t || 0, avg: ss?.g ? ss.rs / ss.g : null, rg: X.sea.rg, to: rating(p) }, rows = [...(W.phase === 'post' ? [] : [now]), ...(X.review ? [X.review] : []), ...(X.rows || [])];
  return `<header class="pagehead"><h1>Career</h1></header>
  <div class="facts"><div><b>${X.tot.g}</b><span>Games</span></div><div><b>${X.tot.t}</b><span>Tries</span></div><div><b>${X.tot.pts}</b><span>Points</span></div><div><b>${X.titles}</b><span>Premierships</span></div><div><b>${X.caps.o}</b><span>Origins</span></div><div><b>${X.caps.t}</b><span>Tests</span></div></div>
  <section class="card"><h2>If you stopped today</h2><p><b>${L.tier}</b>, on ${L.v} legacy points.</p><p class="sub">Games, tries, rep football, titles, awards and the captaincy all count. 340 makes the hall of fame. Immortals need 500 and at least eight rep games.</p></section>
  <section class="card"><h2>Season by season</h2><table><thead><tr><th>Year</th><th>Club</th><th class="num">Gms</th><th class="num">Tries</th><th class="num">Avg</th><th class="num">Rtg</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.s}</td><td>${esc(W.clubs[r.club]?.short || '')}${r.rg ? `<span class="sub">${r.rg} in reserves</span>` : ''}</td><td class="num">${r.g}</td><td class="num">${r.t}</td><td class="num">${r.avg ? r1(r.avg) : '–'}</td><td class="num">${r1(r.to)}</td></tr>`).join('')}</tbody></table></section>
  ${X.aw.length ? `<section class="card"><h2>Honours</h2><ul class="news">${X.aw.slice().reverse().map(a => `<li><span class="sub">${a.s}</span>${esc(a.t)}</li>`).join('')}</ul></section>` : ''}
  <section class="card"><h2>Your story</h2>${X.log.length ? `<ul class="news">${X.log.map(n => `<li><span class="sub">${n.s} · age ${n.a}</span>${esc(n.t)}</li>`).join('')}</ul>` : '<p class="empty">It starts here.</p>'}</section>`;
}
// ---------- league and more ----------
export function league(W) {
  const c = P.clubOf(W); if (!c) return '<h1>League</h1>'; const L = ladderOf(W, c.id), comp = W.comps.find(x => x.id === c.comp), fx = (W.fx[c.comp] || []).map((rd, i) => [i + 1, rd.find(g => g[0] === c.id || g[1] === c.id)]).filter(x => x[1]);
  const st = REP.stateOf(W, P.me(W)), og = W.rep?.origin?.[W.pro.g] || [];
  return `<header class="pagehead"><h1>${esc(comp.name)}</h1></header><section class="card"><table><thead><tr><th>Club</th><th class="num">P</th><th class="num">W</th><th class="num">L</th><th class="num">+/−</th><th class="num">Pts</th></tr></thead><tbody>${L.map((r, i) => `<tr class="${r.id === c.id ? 'mine' : ''}"><td>${i + 1}. ${r.id === c.id ? `<b>${esc(W.clubs[r.id].short)}</b>` : esc(W.clubs[r.id].short)}</td><td class="num">${r.p}</td><td class="num">${r.w}</td><td class="num">${r.l}</td><td class="num">${r.pf - r.pa}</td><td class="num">${r.pts}</td></tr>`).join('')}</tbody></table></section>
  ${og.length ? `<section class="card"><h2>State of Origin</h2><ul class="news">${og.map(g => `<li>${esc(REP.teamName(g.h))} ${g.hs}–${g.as} ${esc(REP.teamName(g.a))}${st && g.sheets[st]?.includes('pro') ? '<span class="sub">You played</span>' : ''}</li>`).join('')}</ul></section>` : ''}
  <section class="card"><h2>${esc(c.short)} results</h2><ul class="news">${fx.map(([n, g]) => { const h = g[0] === c.id, o = W.clubs[h ? g[1] : g[0]], r = g[2]; return `<li><span class="sub">Round ${n}</span>${g[1] === 'BYE' ? 'Bye' : `${h ? 'v' : 'at'} ${esc(o.short)}${r ? `, ${(h ? r[0] > r[1] : r[1] > r[0]) ? 'won' : r[0] === r[1] ? 'drew' : 'lost'} ${h ? `${r[0]}–${r[1]}` : `${r[1]}–${r[0]}`}` : ''}`}</li>`; }).join('')}</ul></section>
  <section class="card"><h2>Around the league</h2>${newsList(W.pro.media.slice(0, 20))}</section>`;
}
export function more(theme, saved) {
  return `<header class="pagehead"><h1>More</h1></header>
  <section class="card"><h2>Saved game</h2><p>${esc(saved)}</p><div class="actions">${btn('export', 'Back up', 'alt')}<label class="btn alt filebtn">Load a backup<input type="file" id="p-file" accept=".txt,text/plain"></label></div></section>
  <section class="card"><h2>Appearance</h2>${seg('theme', [['', 'Match device'], ['light', 'Light'], ['dark', 'Dark']], theme)}</section>
  <section class="card"><h2>Coach's game</h2><p>Your coaching career has its own save and is waiting where you left it.</p>${btn('coach', 'Go to the coach\'s game', 'alt')}</section>
  <section class="card"><h2>Start again</h2><p class="sub">This ends the current career for good.</p>${btn('asknew', 'New pro', 'danger')}</section>`;
}

// ---------- sheets ----------
const deltas = L => (L.length ? `<ul class="reasons">${L.map(([k, v, s]) => `<li><span>${esc(k)}</span><b class="${s === 'n' ? 'bad' : v > 0 ? 'good' : 'bad'}">${s === '$' ? `${v > 0 ? '+' : ''}${money(v)}` : s === 'n' ? v : sg(v) + (s || '')}</b></li>`).join('')}</ul>` : '<p class="sub">Nothing changes.</p>');
export function event(W, x) {
  const e = P.eventOf(x.id);
  return `<div class="pc"><p class="eyebrow">${W.season} · ${esc(P.when(W))}</p><h1>${esc(P.fill(W, e.t, x.v))}</h1><p class="lead">${esc(P.fill(W, e.x, x.v))}</p><div class="choices">${e.ch.map(([t, f], i) => `<button class="choice" data-p="choose:${i}"><b>${esc(P.fill(W, t, x.v))}</b><span class="sub">${esc(P.hint(f))}</span></button>`).join('')}</div></div>`;
}
export const outcome = (W, o) => `<div class="pc"><p class="eyebrow">${esc(P.fill(W, o.pick || '', {}))}</p><h1>${esc(P.fill(W, o.t, {}))}</h1><p class="lead">${esc(o.txt || '')}</p><section class="card">${deltas(o.ch)}</section>${btn('close', 'Continue')}</div>`;
export function after(W, x) { const [q, L] = P.AFTER[x.id]; return `<div class="pc"><p class="eyebrow">After the game</p><h1>In front of the cameras</h1><p class="lead">${esc(q)}</p><div class="choices">${L.map(([t, e], i) => `<button class="choice" data-p="after:${i}"><b>${esc(t)}</b><span class="sub">${esc(P.hint(e))}</span></button>`).join('')}</div></div>`; }
export function match(W, O) {
  const M = O.M, m = M.m, [h, a] = m.t, mo = M.now, min = Math.min(80, Math.floor(m.clock / 60) + 1), L = m.log.filter(l => l.k >= 2 && l.txt).slice(-7).reverse(), last = O.last;
  const mine = m.ps.pro, sc = `${mine.tries ? `${mine.tries} tr${mine.tries > 1 ? 'ies' : 'y'}, ` : ''}${mine.metres} m, ${mine.tk} tackles`;
  return `<div class="pc promatch"><div class="pscore">${badge(W.clubs[h.clubId])}<b>${h.score}</b><span>${m.done ? 'Full-time' : `${min}'`}</span><b>${a.score}</b>${badge(W.clubs[a.clubId])}</div>
  <h1 class="sr">Match</h1><p class="sub center">${esc(h.name)} v ${esc(a.name)} · You: ${sc}</p>
  ${last ? `<section class="card result ${last.ok ? 'win' : 'miss'}"><p class="eyebrow">${last.ok ? 'It comes off' : 'It does not come off'}</p><p class="lead">${esc(last.txt)}</p>${last.feel?.length ? `<p class="genes">${last.feel.map(([k, v]) => `<span class="gene ${v > 0 ? 'up' : 'dn'}">${k} ${v > 0 ? 'up' : 'down'}</span>`).join('')}</p>` : ''}${btn('playon', 'Play on')}</section>`
    : mo ? `<section class="card moment"><p class="eyebrow">${mo.on === 'x' ? 'In the middle of it' : mo.on === 'd' ? 'Defending' : mo.on === 'late' ? 'The game is on the line' : 'With the ball'}</p><p class="lead">${esc(mo.t)}</p><div class="choices">${mo.ch.map((ch, i) => { const c = Math.round(P.chance(W, M, mo, ch) * 100); return `<button class="choice odds" data-p="moment:${i}"><span class="grow"><b>${esc(ch[0])}</b><span class="sub">${esc(ch[1].map(P.attrName).join(', '))}</span><span class="sub">${WIN[ch[3]]}. ${LOSE[ch[4]]}${touches(ch[7])}</span></span><span class="pct ${c >= 65 ? 'good' : c < 35 ? 'bad' : ''}">${c}%</span></button>`; }).join('')}</div></section>` : ''}
  <h2 class="h2pad">The game so far</h2><ul class="news feedp">${L.map(l => `<li class="${l.me ? 'mine' : ''}"><span class="sub">${Math.min(80, Math.floor(l.c / 60) + 1)}'</span>${esc(l.txt)}</li>`).join('')}</ul>${mo && !last ? `<p class="foot"><button class="link" data-p="simrest">Sim the rest</button></p>` : ''}</div>`;
}
const FEEL = { coach: 'coach', mates: 'teammates', fans: 'fans', fam: 'family', body: 'body' };
const touches = f => { const k = [...new Set((f || []).flatMap(Object.keys))]; return k.length ? `. Also: ${k.map(x => FEEL[x]).join(', ')}` : ''; };
const WIN = { try: 'You score', assist: 'Sets up a try', break: 'Big metres', metres: 'Solid metres', nothing: 'Danger over', save: 'Stops them', steal: 'Wins the ball', fieldgoal: 'One point', pengoal: 'Two points', held: 'Keep the ball', lift: 'Lifts the team', rest: 'Settles you and saves energy', pressure: 'Buys time' };
const LOSE = { held: 'If not, you are tackled', error: 'If not, you lose the ball', turnover: 'If not, they get the ball', nothing: 'If not, the chance goes', concede: 'If not, they score', pressure: 'If not, the pressure builds', penalty: 'If not, a penalty', flat: 'If not, it falls flat' };
export function result(W, s) {
  const N = { coach: 'Coach', mates: 'Teammates', fans: 'Fans', fam: 'Family', body: 'Body' };
  return `<div class="pc"><p class="eyebrow">${s.reserve ? 'Reserve grade' : s.final ? esc(s.final) : 'Full-time'}</p><h1>${s.won ? 'Win' : s.lost ? 'Loss' : 'Draw'}, ${s.us}–${s.them}</h1>
  ${s.played ? `<div class="facts"><div><b>${r1(s.rating)}</b><span>Your rating</span></div><div><b>${s.s.tries}</b><span>Tries</span></div><div><b>${s.s.ta}</b><span>Try assists</span></div><div><b>${s.s.metres}</b><span>Metres</span></div><div><b>${s.s.tk}</b><span>Tackles</span></div><div><b>${s.mins}</b><span>Minutes</span></div></div>${s.best ? '<p class="good lead">Best player on the field.</p>' : ''}` : '<p>You did not get on the field.</p>'}
  ${s.inj ? `<div class="alert" role="status">You are injured: ${esc(s.inj.type.toLowerCase())}. Out for ${s.inj.weeks} week${s.inj.weeks === 1 ? '' : 's'}.</div>` : ''}
  <section class="card"><h2>What it changed</h2>${deltas(Object.entries(s.st).filter(([k, v]) => N[k] && Math.abs(v) >= 0.1).map(([k, v]) => [N[k], v, '']))}</section>${btn('week', 'Continue')}</div>`;
}
export function review(W) {
  const r = W.pro.review, c = W.clubs[r.club];
  return `<div class="pc"><p class="eyebrow">${r.s} season</p><h1>${r.won.length ? 'A year to remember' : r.g >= 15 ? 'A full season' : r.g ? 'A foot in the door' : 'Still waiting'}</h1><p>${esc(c.name)} finished ${ord(r.pos)}.${r.prem ? ` ${esc(W.clubs[r.prem].name)} won the premiership.` : ''}</p>
  <div class="facts"><div><b>${r.g}</b><span>First grade</span></div><div><b>${r.t}</b><span>Tries</span></div><div><b>${r.avg ? r1(r.avg) : '–'}</b><span>Average</span></div><div><b>${r.rg}</b><span>Reserves</span></div><div><b>${r.ms[0] ? Math.round(r.ms[1] / r.ms[0] * 100) : 0}%</b><span>Moments won</span></div><div><b>${r1(r.to)}</b><span>Rating${r.from ? `, from ${r1(r.from)}` : ''}</span></div></div>
  ${r.up && movers(r.up).length ? `<section class="card"><h2>Most improved</h2><p class="genes">${movers(r.up).slice(0, 5).map(([a, v]) => `<span class="gene up">${esc(P.attrName(a))} +${r1(v)}</span>`).join('')}</p></section>` : ''}
  ${r.won.length ? `<section class="card"><h2>Honours</h2><ul class="news">${r.won.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}${btn('nextq', 'Continue')}</div>`;
}
export function simMenu(W) { return `<div class="pc"><h1>Sim ahead</h1><p>Your games play themselves, with sensible choices.</p><div class="choices"><button class="choice" data-p="sim:next"><b>To the next choice</b><span class="sub">Stops whenever life asks you something</span></button><button class="choice" data-p="sim:end"><b>To the end of the season</b><span class="sub">Skips small choices. Stops for contracts and the big ones</span></button></div></div>`; }
export const simming = (W, n) => `<div class="pc"><h1>Playing on</h1><p class="lead" role="status">${esc(P.when(W))}${n ? `. ${n} week${n === 1 ? '' : 's'} done` : ''}.</p><ul class="news">${W.pro.news.slice(0, 4).map(x => `<li>${esc(x.t)}</li>`).join('')}</ul>${btn('simstop', 'Stop', 'alt')}</div>`;
export const confirm = O => `<div class="pc"><h1>${esc(O.t)}</h1><p>${esc(O.x)}</p><div class="actions">${btn('close', 'Go back', 'alt')}${btn(O.yes, esc(O.label), O.danger ? 'danger' : '')}</div></div>`;
export function ending(W) {
  const e = W.pro.end, X = W.pro;
  return `<section class="intro"><p class="eyebrow">${esc(e.why || 'The end of a career')}</p><h1>${esc(e.name)}</h1><p class="lead">${e.tier}.</p></section>
  <div class="facts"><div><b>${e.games}</b><span>Games</span></div><div><b>${e.tries}</b><span>Tries</span></div><div><b>${e.titles}</b><span>Premierships</span></div><div><b>${e.o}</b><span>Origins</span></div><div><b>${e.t}</b><span>Tests</span></div><div><b>${e.v}</b><span>Legacy points</span></div></div>
  <section class="card"><h2>What came next</h2><p>${esc(e.next)}</p><p class="sub">${esc(e.name)} can now be a parent of your next player.</p></section>
  <section class="card"><h2>The story</h2><ul class="news">${X.log.map(n => `<li><span class="sub">${n.s} · age ${n.a}</span>${esc(n.t)}</li>`).join('')}</ul></section>
  ${btn('new', 'Start the next pro')}<p class="foot"><button class="link" data-p="coach">Back to the coach's game</button></p>`;
}
export const towns = s => TOWNS[s];
