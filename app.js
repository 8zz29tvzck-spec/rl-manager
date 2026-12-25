// RL Manager UI: career with one club; squad, match day, scouting, transfers, the board and saves.
import { CONFIG, LABEL } from './config.js?v=20261225000756';
import { buildWorld } from './world.js?v=20261225000756';
import { resetIds } from './gen.js?v=20261225000756';
import { rating, squadOf, indexed, money, setCurrency, curStep, capInfo, capNext, asking, release, weekTick, available, moraleLabel, SLOTS, suit, autoPick, patchSheet, sheetIssues, marketWage, dayIds, daySize, benchOf, bindWorld } from './club.js?v=20261225000756';
import * as UNI from './universe.js?v=20261225000756';
import * as VO from './voices.js?v=20261225000756';
import * as STORY from './stories.js?v=20261225000756';
import * as SU from './storyui.js?v=20261225000756';
import * as DL from './deals.js?v=20261225000756';
import * as DU from './dealui.js?v=20261225000756';
import * as LE from './leaders.js?v=20261225000756';
import * as LDU from './leadui.js?v=20261225000756';
import * as SV from './save.js?v=20261225000756';
import { createMatch, step, input, runTo, summary, defaultTactics, TACTICS } from './engine.js?v=20261225000756';
import { ladder, ladderOf, posIn, userFixture, applyMatch, sideOf, matchSeed, ensureSeason, compRound, inFinals, eliminated, firstFinal, premiers } from './season.js?v=20261225000756';
import * as CPU from './cupui.js?v=20261225000756';
import * as LOOP from './loop.js?v=20261225000756';
import * as MK from './market.js?v=20261225000756';
import * as CR from './career.js?v=20261225000756';
import * as MU from './matchui.js?v=20261225000756';
import * as BX from './boxui.js?v=20261225000756';
import * as HL from './replay.js?v=20261225000756';
import * as SND from './sound.js?v=20261225000756';
import * as OC from './occasions.js?v=20261225000756';
import * as HK from './hooks.js?v=20261225000756';
import * as SC from './scout.js?v=20261225000756';
import * as RJ from './repjob.js?v=20261225000756';
import * as RJU from './repjobui.js?v=20261225000756';
import * as REP from './rep.js?v=20261225000756';
import * as PLAN from './plan.js?v=20261225000756';
import * as LU from './lifeui.js?v=20261225000756';
import { initSwipe, swipeOn, setSwipe, swipeTip } from './swipe.js?v=20261225000756';
import * as PLE from './people.js?v=20261225000756';
import * as MED from './medical.js?v=20261225000756';
import * as XP from './expansion.js?v=20261225000756';
import * as JOBS from './jobs.js?v=20261225000756';
import * as WORKS from './works.js?v=20261225000756';
import * as STAFF from './staff.js?v=20261225000756';
import * as DG from './delegate.js?v=20261225000756';
import * as PR from './press.js?v=20261225000756';
import * as SS from './simstop.js?v=20261225000756';
import * as IMP from './impact.js?v=20261225000756';
import * as CF from './capfix.js?v=20261225000756';
import * as CFU from './capui.js?v=20261225000756';
import { clubTheme, applyTheme, badgeInk, badgeText } from './theme.js?v=20261225000756';
import * as GUIDE from './guide.js?v=20261225000756';
import * as MG from './mentors.js?v=20261225000756';
import * as MGU from './mentorui.js?v=20261225000756';
import * as PT from './positions.js?v=20261225000756';
import * as PTU from './posui.js?v=20261225000756';
import * as IMU from './impactui.js?v=20261225000756';
import * as DOF from './director.js?v=20261225000756';
import * as DOFU from './directorui.js?v=20261225000756';
import { PROFILE, wealth, history } from './clubprofile.js?v=20261225000756';
import * as MEDIA from './media.js?v=20261225000756';
import * as CN from './clubnight.js?v=20261225000756';
import * as CNU from './clubnightui.js?v=20261225000756';
import * as HG from './haggle.js?v=20261225000756';
import * as AC from './academy.js?v=20261225000756';
import * as ACU from './academyui.js?v=20261225000756';
import * as LAST from './lastday.js?v=20261225000756';
import * as LASTU from './lastdayui.js?v=20261225000756';
import * as SWI from './switch.js?v=20261225000756';
import * as PTM from './parttime.js?v=20261225000756';
import { LEVELS } from './data/dayjobs.js?v=20261225000756';
import * as CAMP from './camp.js?v=20261225000756';
import * as SH from './shelf.js?v=20261225000756';
import * as SHU from './shelfui.js?v=20261225000756';
import * as PD from './playerdraft.js?v=20261225000756';
import * as PDU from './playerdraftui.js?v=20261225000756';
import * as SN from './scenario.js?v=20261225000756';
import * as SNU from './scenarioui.js?v=20261225000756';
import * as CARD from './card.js?v=20261225000756';
import * as LN from './loans.js?v=20261225000756';
import * as LNU from './loanui.js?v=20261225000756';
import * as AW from './awards.js?v=20261225000756';
import * as AU from './awardsui.js?v=20261225000756';
import * as TR from './trophies.js?v=20261225000756';
import * as TRU from './trophyui.js?v=20261225000756';
import * as CH from './challenge.js?v=20261225000756';
import * as CMP from './compareui.js?v=20261225000756';
import * as SHEDS from './sheds.js?v=20261225000756';
import * as LC from './lastcall.js?v=20261225000756';
import * as LCU from './lastcallui.js?v=20261225000756';
import * as GR from './grading.js?v=20261225000756';
import * as GRU from './gradingui.js?v=20261225000756';
import * as KIT from './kit.js?v=20261225000756';
import * as NN from './nines.js?v=20261225000756';
import * as NNU from './ninesui.js?v=20261225000756';
import * as KSU from './keepui.js?v=20261225000756';
import * as RBU from './ruleui.js?v=20261225000756';
import * as TP from './tips.js?v=20261225000756';
import * as PAPER from './paper.js?v=20261225000756';
import * as TPU from './tipsui.js?v=20261225000756';
import * as PWU from './powerui.js?v=20261225000756';
import * as NEW from './whatsnew.js?v=20261225000756';
import * as FIND from './find.js?v=20261225000756';
import * as DZU from './designui.js?v=20261225000756';
import { initBack, syncBack } from './nav.js?v=20261225000756';
import { px as PX, noteMood, pers, mood as setMood } from './pers.js?v=20261225000756';
import * as CO from './coach.js?v=20261225000756';
import * as TG from './targets.js?v=20261225000756';
import * as YU from './yearui.js?v=20261225000756';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/s's\b/g, 's\'').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r1 = v => (Math.round(v * 10) / 10).toFixed(1);
const POSN = CONFIG.positions;

let W = null;
// Every new career is a fresh roll of the dice: its own seed, so its own draw, potential, coaches and stories.
const freshSeed = () => 'rlm-' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
const newWorld = () => buildWorld(freshSeed(), { mode: S.mode || 'open' });
let S = { squadView: 'players', scView: 'market', scScope: '', scPos: '', q: '', mview: 'feed', fxView: 'mine', tab: 'home', comp: 'NRL', filter: 'all', sort: { k: 'rt', d: -1 }, teamView: 'sheet', more: null, browseComp: 'NRL', browseClub: null };
let O = null; // overlay: {kind, ...}
let LM = null, liveT = 0; // the live match and its timer
// Where you came from. Every link that jumps to another page leaves a mark here, so Back returns to the same page, sheet and scroll position.
const PLACE = ['tab', 'more', 'squadView', 'teamView', 'tacView', 'scView', 'browseClub', 'browseComp'];
let trail = [], wantY = null, lastO = null, recent = [];
const placeName = () => (O ? '' : S.tab === 'more' ? (S.more === 'browse' && S.browseClub ? W.clubs[S.browseClub].short : S.more ? '' : 'More') : S.tab === 'team' ? { ladder: 'Ladder', fixtures: 'Fixtures', tactics: 'Tactics' }[S.teamView] || 'Match' : TABS.find(t => t[0] === S.tab)?.[1] || '');
function leave() { trail.push({ s: Object.fromEntries(PLACE.map(k => [k, S[k]])), y: scrollY, o: O?.kind === 'match' ? null : O, n: placeName() }); if (trail.length > 15) trail.shift(); }
function goBack() { const t = trail.pop(); if (!t) return false; Object.assign(S, t.s); O = t.o; wantY = t.y; return true; }
function goTo(place) { leave(); Object.assign(S, { more: null, browseClub: null }, place); O = null; scrollTo(0, 0); }

let toastT = 0, saveState = { where: '', at: 0 };

applyTheme();

// ---------- shared bits ----------
const club = () => W.clubs[W.userClub];
const badge = c => `<span class="badge" style="--c1:${c.colours[0]};--c2:${c.colours[1]}${badgeInk(c.colours[0])}">${esc(badgeText(c))}</span>`;
const tags = p => (p.isFiller ? '<span class="tag fill">Filler</span>' : '') + (p.contract.grade === 'cup' ? '<span class="tag">Reserves</span>' : '') + (p.contract.grade === 'dev' ? '<span class="tag">Dev</span>' : '') + (SWI.sportOf(W, p) ? `<span class="tag">From ${esc(SWI.sportOf(W, p).toLowerCase())}</span>` : '') + (p.isRegen ? '<span class="tag regen">Junior</span>' : '');
const status = p => p.injury ? `<span class="st bad">${esc(p.injury.type)} · ${p.injury.weeks}w</span>` : p.susp ? `<span class="st bad">Suspended · ${p.susp.weeks}w</span>` : '';
const fitCell = p => p.injury ? `<span class="bad">Inj ${p.injury.weeks}w</span>` : p.susp ? `<span class="bad">Sus ${p.susp.weeks}w</span>` : `${p.fitness}%`;
const morCls = m => m >= 13 ? 'good' : m >= 10 ? '' : 'bad';
const strength = id => { const t = squadOf(W, id).map(rating).sort((a, b) => b - a).slice(0, 17); return t.reduce((a, b) => a + b, 0) / (t.length || 1); };
const weekLabel = () => W.phase === 'season' ? `${W.season} · Round ${Math.max(1, compRound(W, compOf()))}` : W.phase === 'finals' ? `${W.season} · Finals week ${W.fweek}` : W.phase === 'post' ? `${W.season} · ${RJ.due(W) ? 'Tests' : 'Season over'}` : `${W.season} · Pre-season week ${W.week}`;
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
const compOf = () => club().comp;
const where = id => { const g = groupName(id); return g ? `in the ${g}` : 'on the ladder'; };
const ladderTxt = id => ladderOf(W, id).find(r => r.id === id)?.p ? `${ord(ladderPos(id))} ${where(id)} · ` : '';
const ladderPos = id => posIn(W, id);
const SENIOR = () => W.comps.filter(c => !c.kind || c.kind === 'senior');
const compById = id => W.comps.find(c => c.id === id);
const byePts = comp => CONFIG.season.byePoints[comp] ?? 0;
const groupName = id => { const c = W.clubs[id], g = compById(c.comp).groups; return g && c.group ? g[c.group] : ''; };
const START_NOTE = { NRL: 'Australia and New Zealand. Salary cap in A$.', NRLW: 'The women\'s competition. A shorter season from July.', SL: 'England and France. Cap in £, top 7 make the play-offs.', CH: 'Second tier, East and West conferences. Win it to push for Super League.' };
const formStr = id => { const out = []; for (const rd of W.fx[W.clubs[id].comp] || []) for (const [h, a, res] of rd) if (res && a !== 'BYE' && (h === id || a === id)) { const [x, y] = h === id ? [res[0], res[1]] : [res[1], res[0]]; out.push(x > y ? 'W' : x < y ? 'L' : 'D'); } return out.slice(-5); };
const formHtml = id => { const f = formStr(id); return f.length ? `<span class="form" aria-label="Last ${f.length}: ${f.join(' ')}">${f.map(x => `<i class="f${x}">${x}</i>`).join('')}</span>` : '<span class="sub">No games yet</span>'; };
const seg4 = (name, opts, cur) => seg(name, opts, cur).replace(/class="seg( vtabs)?"/, 'class="seg$1 seg4"');
const seg3 = (name, opts, cur) => seg(name, opts, cur).replace(/class="seg( vtabs)?"/, 'class="seg$1 seg3"');
const VIEW_TABS = new Set(['squadView', 'teamView', 'scView', 'mview', 'rside']);
const seg = (name, opts, cur) => `<div class="seg${VIEW_TABS.has(name) ? ' vtabs' : ''}" role="group">${opts.map(([v, l]) => `<button data-seg="${name}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;

function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 3200);
}
const hush = () => { clearTimeout(toastT); $('#toast').hidden = true; }; // the next tap puts a message away

// Sortable table. cols: key -> [label, getter, numeric, render?]
function table(players, cols, opts = {}) {
  const { k, d } = S.sort;
  const get = (cols[k] || cols.rt)[1];
  const list = [...players].sort((a, b) => { const x = get(a), y = get(b); return (x > y ? 1 : x < y ? -1 : 0) * d; });
  const th = c => `<th class="${cols[c][2] ? 'num' : ''}" aria-sort="${k === c ? (d > 0 ? 'ascending' : 'descending') : 'none'}"><button data-sort="${c}" aria-label="Sort by ${({ Fit: 'fitness', Mor: 'morale', Rtg: 'rating' })[cols[c][0]] || cols[c][0].toLowerCase()}">${cols[c][0]}${k === c ? (d > 0 ? ' ▲' : ' ▼') : ''}</button></th>`;
  const td = (c, p) => c === 'name'
    ? `<td><b>${esc(p.name)}</b>${tags(p)}<br><span class="sub">${esc(p.contract.clubId === W.userClub ? PTU.held(p) : p.pos.join('/'))} · ${p.age}${opts.club ? ' · ' + esc(W.clubs[p.contract.clubId]?.short || '') : ''}</span></td>`
    : `<td class="${cols[c][2] ? 'num' : ''}">${cols[c][3] ? cols[c][3](p) : esc(cols[c][1](p))}</td>`;
  if (!list.length) return `<p class="empty">${opts.empty || 'No players match.'}</p>`;
  return `<table><thead><tr>${Object.keys(cols).map(th).join('')}</tr></thead><tbody>${list.map(p => `<tr class="tap" data-player="${p.id}" tabindex="0">${Object.keys(cols).map(c => td(c, p)).join('')}</tr>`).join('')}</tbody></table>`;
}
const C_NAME = ['Player', p => p.name, 0];
const C_RT = ['Rtg', p => rating(p), 1, p => r1(rating(p))];

// ---------- onboarding ----------
// The challenges a club can start, by where its squad ranks.
function challenges(id) {
  const c = compById(W.clubs[id].comp), L = c.clubs.map(x => [x, strength(x)]).sort((a, b) => b[1] - a[1]), rank = L.findIndex(x => x[0] === id) + 1;
  return Object.keys(CH.LIST).filter(k => CH.LIST[k].fit(rank, L.length, c.id));
}
function viewStart() {
  const comp = SENIOR().find(c => c.id === S.comp) || SENIOR()[0];
  const rows = comp.clubs.map(id => ({ c: W.clubs[id], s: strength(id) })).sort((a, b) => b.s - a.s);
  const mode = S.mode || 'open', modes = CONFIG.universe.modes;
  return `<section class="intro"><h1>Choose your club</h1></section>
  <div class="actions"><button class="btn alt" data-act="bepro">Be a pro instead</button><button class="btn alt" data-act="scenarios">Scenarios</button><button class="btn alt" data-more="import">Load a career</button></div>
  ${SHU.card('coach', shelfAt)}
  <div class="chips" role="group" aria-label="Competition">${SENIOR().map(c => `<button data-seg="comp" data-v="${c.id}" aria-pressed="${comp.id === c.id}">${esc(c.name)}</button>`).join('')}</div>
  <details class="fold" data-fold="world" ${folds().world ? 'open' : ''}><summary><span class="grow"><b>World: ${esc(modes[mode].label)}</b><span class="sub">How far results can stray from real life</span></span><i aria-hidden="true"></i></summary>
   ${seg3('mode', Object.entries(modes).map(([k, m]) => [k, m.label]), mode)}<p class="sub">${esc(SU.modeText(mode))} <button class="link inl" data-act="reroll">Roll a new world</button></p></details>
  <p class="sub">${W.season} season, ${comp.clubs.length} clubs, real squads. The number is an estimated squad rating. ${START_NOTE[comp.id] || ''}</p>
  <div class="list">${rows.map(({ c, s }, i) => `<button class="row" data-pick="${c.id}">${badge(c)}<span class="grow"><b>${esc(c.name)}</b><span class="sub">${ord(i + 1)}${c.group ? ` · ${esc(comp.groups[c.group])}` : ''} · ${esc(UNI.BRIEFS[UNI.briefKey(W, c.id)][0])}</span></span><span class="big">${r1(s)}</span></button>`).join('')}</div>`;
}

// ---------- home ----------
const toldGo = p => PX(W, p).nore === W.season;
const pending = () => squadOf(W, W.userClub).filter(p => p.contract.ends <= W.season && !p.next && p.contract.grade !== 'junior' && !toldGo(p));
// The same players, without those your director of football is dealing with.
const mineToSign = () => pending().filter(p => p.contract.grade !== 'cup' && !DOF.handles(W, p));
// Decisions with little at stake. Left alone, they take a harmless default. Everything else in Decisions needs an answer.
const MINOR = new Set(['community', 'find', 'find2', 'origin', 'inject']);
const VITAL = new Set(['Decision', 'Sign-off', 'Leaders', 'Team sheet', 'Salary cap', 'Board', 'Save problem']);
const hidden = () => { const pl = PLE.ensure(W); return pl.hid || (pl.hid = []); };
// What is waiting for you, without what you dismissed. Dismissing only hides an item: nothing is decided, and it can be brought back.
const attention = () => { const h = hidden(); return allItems().filter(x => x.vital || !h.includes(x.key)); };
const waiting = () => { const h = hidden(); return PLE.pending(W).filter(e => !MINOR.has(e.kind) || !h.includes(`data-event=${e.id}`)); };
function dismiss(keys) { const live = new Set(allItems().map(x => x.key)); PLE.ensure(W).hid = [...new Set([...hidden(), ...keys])].filter(k => live.has(k)); }
const todoRow = x => `<li ${x.vital ? '' : 'data-drop'}><button ${x.a}><span class="grow">${x.cat ? `<span class="sub">${esc(x.cat)}</span>` : ''}${esc(x.t)}</span>${x.vital ? '<span aria-hidden="true">›</span>' : ''}</button>${x.vital ? '' : `<button class="drop" data-dismiss="${esc(x.key)}" aria-label="Dismiss: ${esc(x.t)}"><span aria-hidden="true">×</span></button>`}</li>`;
// No more games for your club this season, so nothing about the team sheet matters.
const seasonDone = () => W.phase === 'post' || (W.phase === 'finals' && (!inFinals(W, W.userClub) || eliminated(W, W.userClub)));
function allItems() {
  const c = club(), cap = capInfo(W, c.id), sq = cap.squad;
  CR.ensureCareer(W);
  const inj = sq.filter(p => p.injury), exp = mineToSign();
  const bids = sq.filter(p => p.offer && !toldGo(p) && !DOF.handles(W, p)), nxt = capNext(W, c.id);
  const lastMine = W.phase === 'post' ? DL.lastChance(W).filter(p => !DOF.handles(W, p)) : [];
  const issues = seasonDone() ? [] : sheetIssues(W, c.id);
  const bk = PLE.ensure(W).bk || '', due = !IN_CLAUDE && W.phase === 'post' && bk !== `${W.season}e`;
  return [
    saveState.bad ? { cat: 'Save problem', t: 'Your career is not being saved. Back it up now.', a: 'data-more="export"' } : null,
    ...PLE.pending(W).map(e => ({ cat: 'Decision', t: e.title, a: `data-event="${e.id}"`, minor: MINOR.has(e.kind) })),
    ...DOF.ensure(W).ask.map(a => ({ cat: 'Sign-off', t: DOFU.askLine(W, a), a: `data-signoff="${a.pid}"` })),
    LE.gaps(W) ? { cat: 'Leaders', t: `You need a new ${LE.gaps(W) === 'leadership group' ? 'member of the leadership group' : LE.gaps(W)}.`, a: 'data-seg="squadView" data-v="leaders" data-go="squad"' } : null,
    ...MEDIA.pending(W).map(m => ({ cat: 'Media', t: m.title, a: `data-iv="${m.id}"` })),
    ...DL.ensure(W).tr.map(o => ({ cat: 'Trade offer', t: `${W.clubs[o.from].short} want ${W.players[o.pid].name}. ${DU.offerLine(W, o).replace(/&#39;/g, "'")}.`, a: `data-tradein="${o.id}"` })),
    ...bids.map(p => { const x = DL.warOf(W, p.id); return { cat: 'Bidding', t: x ? `${p.name}: ${DL.whereYouStand(W, x)[0] === 'lead' ? 'you are in front' : `${W.clubs[p.offer.clubId].short} offer ${money(p.offer.wage)}`}. ${x.n} week${x.n === 1 ? '' : 's'} left.` : `${W.clubs[p.offer.clubId].short} want ${p.name}.`, a: `data-race="${p.id}"`, k: x?.n <= 1 ? 'last' : '' }; }), // a dismissed race comes back in its final week
    W.phase === 'post' && lastMine.length ? [`${lastMine.slice(0, 2).map(p => p.name).join(' and ')} can talk to rivals from ${DL.openDay(W)}. Extend now if you want to keep them.`, null, null, null, 'Contracts', 'data-tab="scout"'] : null,
    ...issues.slice(0, 3).map(t => [t, 'team', null, null, 'Team sheet']),
    CF.short(W).any ? { cat: 'Salary cap', t: `You're ${CFU.headline(W, CF.short(W))}. See ways to fix it.`, a: 'data-act="capfix"' } : null,
    exp.length ? [`${exp.length} player${exp.length > 1 ? 's' : ''} off contract with no decision yet. Re-sign or tell them they're not staying.`, 'club', null, null, 'Contracts', null, W.phase === 'post' ? 'post' : ''] : null,
    ...MED.untreated(W, inj).map(p => [`${p.name} (${p.injury.type}, ${p.injury.weeks}w) needs a treatment plan.`, null, p.id, null, 'Medical']),
    ...JOBS.ensure(W).offers.map(o => [`${W.clubs[o.c].name} have offered you their head coach job.`, null, null, 'jobs', 'Job offer']),
    W.rep?.offer ? [`${RJ.title(W.rep.offer)} want you as their coach.`, null, null, null, 'Job offer', 'data-act="repoffer"'] : null,
    !W.uni?.you ? ['Your background isn\'t set. Say who you are.', null, null, null, 'You', 'data-act="you"'] : null,
    !W.uni?.deal && W.phase === 'pre' ? [`${W.uni?.cast?.chair.n || 'The chair'} wants to know what you are promising.`, null, null, null, 'Board', 'data-act="deal"'] : null,
    due ? { cat: 'Backup', t: `The ${W.season} season is done. Save a backup of your career.`, a: 'data-more="export"' } : null,
    W.fin && !WORKS.building(W) && WORKS.KEYS.some(k => !WORKS.blocked(W, k)) ? ['There is enough in the bank to start a building project.', null, null, 'club', 'Club'] : null,
    W.board.conf < 30 ? [`The board is ${CR.boardMood(W.board.conf).toLowerCase()}. Results need to improve.`, null, null, 'club', 'Board'] : null,
  ].filter(Boolean).map(x => x.cat ? x : ({ cat: x[4] || '', t: x[0], a: x[5] || (x[2] ? `data-player="${x[2]}"` : x[3] ? `data-gomore="${x[3]}"` : `data-tab="${x[1]}"`), k: x[6] || '' }))
    // the board's request for a promise can wait; a warning about your job cannot
    .map(x => ({ ...x, vital: VITAL.has(x.cat) && !x.minor && x.a !== 'data-act="deal"', key: x.a.replace(/"/g, '') + (/event|iv|tradein/.test(x.a) ? '' : `|${W.season}`) + (x.k ? `|${x.k}` : '') }));
}
// The next thing in the inbox that takes a tap or two to answer, so you can clear it in one run.
const nextItem = () => { const L = attention().filter(x => ['Decision', 'Sign-off', 'Media', 'Trade offer', 'Bidding'].includes(x.cat)).sort((a, b) => b.vital - a.vital); return L.length ? { ...L[0], n: L.length } : null; };
const urgent = () => attention().filter(x => x.cat !== 'Medical' || x.a.startsWith('data-player')).length;
const unread = () => { const pl = PLE.ensure(W); return Math.max(0, Math.min(60, (pl.newsN || 0) - (pl.seenN || 0))); };
function viewHome() {
  const c = club(), cap = capInfo(W, c.id), sq = cap.squad;
  CR.ensureCareer(W);
  const inj = sq.filter(p => p.injury), exp = pending().filter(p => p.contract.grade !== 'cup');
  const bids = sq.filter(p => p.offer), nxt = capNext(W, c.id);
  const issues = seasonDone() ? [] : sheetIssues(W, c.id);
  const todo = attention().sort((a, b) => b.vital - a.vital);
  const n = W.comps.find(x => x.id === c.comp).clubs.length, inSeason = W.phase !== 'pre' && !!ladderOf(W, c.id).find(r => r.id === c.id)?.p, gn = groupName(c.id);
  const k1 = inSeason ? [ord(ladderPos(c.id)), gn ? `In the ${gn} of ${ladderOf(W, c.id).length}` : `On the ladder of ${n}`] : [ord(rankOf(c.id)), gn ? `${gn} squad rank` : `Squad rank of ${n}`];
  return `<section class="hero" style="--c1:${c.colours[0]}">
    <h1>${esc(c.name)}</h1>
    <div class="kpis"><div><b>${k1[0]}</b><span>${k1[1]}</span></div><div><b>${Math.round(W.board.conf)}</b><span>Board · ${CR.boardMood(W.board.conf)}</span></div><div><b>${money(cap.room)}</b><span>Cap room</span></div></div>
  </section>
  ${GUIDE.offer(W)}${NEW.card('coach', 'data-act="seennew"', 'data-act="allnew"')}${LCU.card(W)}${AW.nightReady(W) ? `<section class="card next"><h2>Medal night</h2><p>The sealed votes for the ${esc(compById(compOf()).short || compById(compOf()).name)} medal are ready to open.</p><div class="actions"><button class="btn alt" data-act="night">Open the votes</button></div></section>` : ''}${YU.skillNote(W)}${W.live || W.pending ? '' : RJU.homeCard(W)}${homeMatchCards()}
  ${TG.choices(W) ? YU.targetCard(W) : ''}
  <section class="card attn"><h2>Inbox</h2>${todo.length ? `<ul class="todo">${todo.slice(0, 3).map(todoRow).join('')}</ul>` : '<p class="empty">Nothing needs you right now.</p>'}${DG.ensure(W).new ? `<p class="sub">Your staff have handled ${DG.ensure(W).new} thing${DG.ensure(W).new === 1 ? '' : 's'} for you.</p>` : ''}<button class="link" data-tab="inbox">${todo.length > 3 ? `See all ${todo.length} in the inbox` : 'Open the inbox'}${unread() ? ` · ${unread()} new` : ''}</button></section>
  ${targetLine()}${TPU.card(W, compOf(), W.userClub, 'data-more="tips"')}${TRU.card(W)}
  <div class="folds">${homeFolds()}</div>
  <div class="sticky-cta">${W.live || W.pending || W.phase === 'post' ? '' : '<button class="btn alt sim" data-simto="1">Sim ahead</button>'}${homeCta()}</div>`;
}

// One line under the inbox: the nearest thing you are aiming for.
function targetLine() {
  if (W.phase === 'post') return '';
  if (TG.choices(W)) return ''; // the three to choose from sit above the inbox
  if (TG.running(W)) return YU.targetCard(W);
  const d = VO.dealLine(W);
  return `<section class="card aim"><h2>Target</h2><p>${d ? `<b>Your promise:</b> ${esc(d.t)}. <span class="sub">${esc(d.sub)}</span>` : `<b>${esc(W.board.goal)}.</b> That is what the board wants from a squad ranked ${ord(W.board.rank)}${groupName(W.userClub) ? ` in the ${esc(groupName(W.userClub))}` : ''}.`}</p></section>`;
}
// Everything that can wait sits in folded groups, each with a one-line preview. The phone remembers which ones you keep open.
const folds = () => { try { return JSON.parse(localStorage.getItem('rlm.home')) || {}; } catch { return {}; } };
document.addEventListener('toggle', e => { const k = e.target.dataset?.fold; if (!k) return; const f = folds(); if (e.target.open) f[k] = 1; else delete f[k]; try { localStorage.setItem('rlm.home', JSON.stringify(f)); } catch {} }, true);
function homeFolds() {
  const open = folds(), plain = t => (t || '').replace(/\s+/g, ' ').trim(), fold = (k, name, line, body) => body.trim() ? `<details class="fold" data-fold="${k}" ${open[k] ? 'open' : ''}><summary><span class="grow"><b>${name}</b><span class="sub">${esc(plain(line))}</span></span><i aria-hidden="true"></i></summary>${body}</details>` : '';
  const org = originCard(), soon = HK.comingUp(W), act = STORY.active(W), last = W.reports?.[0], V = W.uni?.voices || [], d = VO.dealLine(W), goal = W.phase === 'post' ? '' : `<section class="card"><h2>What the board wants</h2><p><b>${esc(W.board.goal)}.</b></p>${d ? `<p><b>Your promise:</b> ${esc(d.t)}.<span class="sub">${esc(d.sub)}</span></p>` : ''}</section>`;
  return [
    W.phase === 'post' ? fold('next', 'Next season', HK.preview(W)[0], previewCard()) : fold('week', 'This week', org ? 'Origin is midweek' : soon[0] || LU.trainSummary(W), org + comingCard() + trainHome() + goal),
    fold('club', 'Around the club', act.length ? act.map(s => s.t).join(' · ') : V[0] ? `“${V[0][2]}”` : `Supporters: ${VO.fanWord(W.uni?.fans ?? 55)}`, SU.storyCard(W)),
    fold('news', 'News', (W.inbox || [])[0]?.text || 'Quiet so far', (last ? lastResult(last) : '') + `<section class="card"><h2>Club news</h2>${(W.inbox || []).length ? newsList(W.inbox.slice(0, 6)) : '<p class="empty">Quiet so far. News about injuries and contracts shows up here.</p>'}</section>` + ((W.media || []).length ? `<section class="card"><h2>Headlines</h2><ul class="news">${W.media.slice(0, 3).map(m => `<li><span class="sub">${esc(m.r)}</span>${esc(m.h)}</li>`).join('')}</ul><button class="link" data-gomore="media">All headlines</button></section>` : '')),
  ].join('');
}

const fixName = f => f.tag || `Round ${f.round}`; // finals and cup games have a name of their own
const nextOpp = () => { const f = W.userClub && (W.phase === 'season' || W.phase === 'finals') ? userFixture(W) : null; return f && !f.bye ? (f.home === W.userClub ? f.away : f.home) : null; };
const trainHome = () => (W.phase === 'pre' || W.phase === 'season' || W.phase === 'finals') && !W.live && !W.pending ? LU.trainCard(W, nextOpp()) : '';
function comingCard() { const items = HK.comingUp(W); return items.length ? `<section class="card"><h2>Next week</h2><ul class="news">${items.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''; }
function previewCard() { return `<section class="card"><h2>Next season</h2><ul class="news">${HK.preview(W).map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>`; }
function legacyCard() { return `<section class="card"><h2>Legacy goals</h2><ul class="news">${HK.legacy(W).map(g => `<li>${g.done ? '<b class="good">Done.</b> ' : ''}${esc(g.t)}${g.prog && !g.done ? ` <span class="sub">${esc(g.prog)}</span>` : ''}</li>`).join('')}</ul></section>`; }
function originCard() {
  if (W.phase !== 'season' || !W.userClub) return '';
  const g = club().gender, n = REP.nextOrigin(W, g); if (!n || n.round !== W.round) return '';
  const ids = [...REP.likelySide(W, g, 'QLD'), ...REP.likelySide(W, g, 'NSW')].filter(id => W.players[id]?.contract.clubId === W.userClub);
  if (!ids.length && CONFIG.rep.origin[g].comp !== club().comp) return '';
  return `<section class="card"><p class="eyebrow">${g === 'F' ? "Women's " : ''}State of Origin · game ${n.i + 1}</p><h2>Origin is midweek</h2><p>${esc(n.when)} at ${esc(n.venue)}. ${ids.length ? `Likely to be picked from your club: <b>${esc(ids.map(id => W.players[id].name).join(', '))}</b>.` : 'None of your players look likely to be picked.'}</p><button class="link" data-gomore="rep">Likely teams</button></section>`;
}
function homeMatchCards() {
  if (W.pending) return `<section class="card next"><h2>Full-time</h2><p>${W.pending.for > W.pending.against ? 'You won' : W.pending.for < W.pending.against ? 'You lost' : 'You drew'} ${W.pending.for}–${W.pending.against}. ${W.pending.cup ? 'The other cup games are' : 'The rest of the round is'} waiting.</p></section>`;
  if (W.live) return `<section class="card next"><h2>Match in progress</h2><p>${W.live.kind === 'rep' ? esc(W.live.label) : `${esc(W.clubs[W.live.home].name)} v ${esc(W.clubs[W.live.away].name)}`}. Pick up where you left off.</p><div class="actions"><button class="btn" data-act="resume">Resume match</button></div></section>`;
  if (W.phase === 'season' || W.phase === 'finals') {
    const f = userFixture(W);
    if (f?.bye) return `<section class="card next"><p class="eyebrow">Round ${f.round}</p><h2>Bye this week</h2><p>No game${byePts(compOf()) ? `, and you still get ${byePts(compOf())} competition points` : ''}. Your players get an extra week to recover.</p></section>`;
    if (!f) {
      const out = W.phase === 'finals' && !inFinals(W, W.userClub) ? 'You missed the finals this year.' : W.phase === 'finals' ? (!eliminated(W, W.userClub) ? firstFinal(W, W.userClub) > W.fweek ? `You are in the finals. Your first one is in week ${firstFinal(W, W.userClub)}.` : 'You have a week off. Your next final is next week.' : 'You\'re out of the finals.') : '';
      return `<section class="card next"><h2>Finals week ${W.fweek}</h2><p>${out} Results from the other games come in as you continue.</p></section>`;
    }
    const opp = f.home === W.userClub ? f.away : f.home, o = W.clubs[opp];
    return `<section class="card next"><p class="eyebrow">${esc(fixName(f))} · ${f.neutral ? '' : f.home === W.userClub ? 'Home at ' : 'Away at '}${esc(f.ground || W.clubs[f.home].ground)}</p>${f.occ ? `<p class="sub"><b>${esc(f.occ.name)}.</b> ${esc(f.occ.note)}</p>` : ''}${HK.fixtureTag(W, f) ? `<p class="sub"><b>${HK.fixtureTag(W, f).tag}.</b> ${esc(HK.fixtureTag(W, f).note)}</p>` : ''}
      <button class="vs" data-club="${opp}">${badge(o)}<span class="grow"><b>${esc(o.name)}</b><span class="sub">${ladderTxt(opp)}squad rank ${ord(rankOf(opp))}</span></span>${formHtml(opp)}</button>
      ${f.cup ? `<p>${CPU.stake(W, f, W.userClub)}</p><p class="sub">A midweek game. Your league game is still to come this week.</p>` : HK.stakes(W, ladderPos(W.userClub), club().comp) ? `<p class="sub">${esc(HK.stakes(W, ladderPos(W.userClub), club().comp))}</p>` : ''}
      ${f.final ? `<p class="sub">${f.tag === 'Grand final' ? 'Win and you\'re premiers.' : /Qualifying/.test(f.tag) ? 'Win and you get a week off. Lose and you get a second chance.' : 'Lose and your season is over.'}</p>` : ''}</section>`;
  }
  if (W.phase === 'pre') {
    const done = W.trialWeek === W.week;
    return `${CAMP.due(W) ? '<section class="card next"><h2>Pre-season camp</h2><p>Where are you taking them this year?</p><div class="actions"><button class="btn alt" data-act="camp">Pick a camp</button></div></section>' : ''}${NNU.card(W, 'data-act="nines"')}<section class="card next"><h2>Pre-season trial</h2><p>${done ? 'Trial played this week. Another one is available next week.' : `Optional warm-up game: builds fitness and lets you try tactics. ${preNote()}`}</p>
      ${done ? '' : '<div class="actions"><button class="btn alt" data-act="trial">Arrange a trial</button></div>'}</section>${trainCard()}${SWI.due(W) ? '<section class="card"><h2>Athletes from other sports</h2><p>Three of them want to try rugby league. You can sign one.</p><div class="actions"><button class="btn alt" data-act="switch">Watch the trial</button></div></section>' : ''}`;
  }
  // season over
  const h = (W.honours || []).find(x => x.season === W.season && x.comp === compOf()), rev = W.board.review;
  return `<section class="card next"><p class="eyebrow">${W.season} season review</p><h2>${h?.premiers === W.userClub ? 'Premiers!' : `You finished ${ord(ladderPos(W.userClub))}`}</h2>
    ${h ? `<p>${esc(W.clubs[h.premiers].name)} beat ${esc(W.clubs[h.runnerUp].name)} ${Math.max(h.gf[0], h.gf[1])}–${Math.min(h.gf[0], h.gf[1])} in the grand final.</p>` : ''}
    ${rev ? `<p>${esc(rev.text)} Board confidence ${rev.delta >= 0 ? 'up' : 'down'} ${Math.abs(rev.delta)}.</p>` : ''}
    ${pending().length ? `<p class="warn">${pending().length} of your players have no deal for next season. They leave when you start the off-season.</p><div class="actions"><button class="btn alt" data-seg="squadView" data-v="contracts" data-go="squad">Sort out contracts</button></div>` : ''}
    <div class="actions"><button class="btn alt" data-act="yearbook">Look back at the season</button>${CN.ready(W) ? '<button class="btn alt" data-act="cnight">Presentation night</button>' : ''}</div><button class="link" data-gomore="honours">Awards and honours</button></section>`;
}
// What moves the game on right now: [action, full label, short label]. Home shows the full one, every other page the short one.
function nextStep() {
  if (W.live) return ['resume', 'Resume match', 'Resume'];
  if (!W.pending && RJ.due(W)) return ['repcamp', `${esc(RJ.due(W))}: pick your side`, 'Pick your side'];
  if (W.pending) return ['pendingweek', W.pending.cup ? 'Continue to the cup results' : 'Continue to the round results', 'Results'];
  if (W.phase === 'season' || W.phase === 'finals') {
    const f = userFixture(W);
    if (f?.bye) return ['bye', `Round ${f.round}: bye, continue`, 'Skip bye'];
    if (f) { const o = esc(W.clubs[f.home === W.userClub ? f.away : f.home].short); return ['prematch', `${f.cup ? (f.k < 0 ? 'World Club Challenge' : f.k === 4 ? 'Cup final' : 'Cup') : esc(fixName(f))}: play ${o}`, `Play ${o}`]; }
    return ['bye', `Play out finals week ${W.fweek}`, 'Next week'];
  }
  if (W.phase === 'pre') return W.week >= CONFIG.season.preWeeks ? ['startseason', 'Start the season', 'Start season'] : ['week', `Continue to week ${W.week + 1}`, `To week ${W.week + 1}`];
  return ['newseason', `Go to ${DL.openDay(W)}`, `To ${DL.openDay(W)}`];
}
const homeCta = () => { const [a, l] = nextStep(); return `<button class="btn" data-act="${a}">${l}</button>`; };
const topBar = () => `${badge(club())}<span class="grow"><b>${esc(club().short)}</b><span class="sub">${weekLabel()}</span></span>${S.tab === 'home' ? '' : (([a, , l]) => `<button class="topgo" data-act="${a}">${l}</button>`)(nextStep())}<button class="topfind" data-act="find" aria-label="Find a player, club or page"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/></svg><span>Find</span></button>`;
function lastResult(r) {
  const H = W.clubs[r.home], A = W.clubs[r.away], mine = r.home === W.userClub ? [r.hs, r.as] : [r.as, r.hs];
  const res = mine[0] > mine[1] ? 'Won' : mine[0] < mine[1] ? 'Lost' : 'Drew';
  return `<section class="card"><h2>Last result</h2><p class="sub">${r.label}</p>
    <div class="res"><span>${esc(H.short)}</span><b>${r.hs} – ${r.as}</b><span>${esc(A.short)}</span></div>
    <p><b class="${res === 'Won' ? 'good' : res === 'Lost' ? 'bad' : ''}">${res}${r.gp ? ' in golden point' : ''}.</b> ${r.motm ? `Best on ground: ${esc(r.motm)}.` : ''} ${HK.marginLine(W, r)}</p>
    ${r.tries ? `<p class="sub">Tries: ${esc(r.tries)}</p>` : ''}</section>`;
}
const preNote = () => { const off = CONFIG.season.offset[compOf()] || 0; return compOf() === 'NRLW' ? 'The NRLW season starts in July, after the first 16 NRL rounds.' : off > 3 ? `Round 1 starts after week ${CONFIG.season.preWeeks}, then ${off} weeks of other leagues before your first game.` : `Round 1 starts after week ${CONFIG.season.preWeeks}.`; };
const rankOf = id => W.comps.find(x => x.id === W.clubs[id].comp).clubs.filter(x => W.clubs[x].group === W.clubs[id].group).map(x => [x, strength(x)]).sort((a, b) => b[1] - a[1]).findIndex(x => x[0] === id) + 1;

// ---------- squad ----------
const FILTERS = [['all', 'All'], ['backs', 'Backs'], ['fwds', 'Forwards'], ['out', 'Out'], ['exp', 'Expiring']];
const BACKS = ['FB', 'WG', 'CE', 'FE', 'HB'];
const squadHead = () => `<header class="pagehead"><h1>Squad</h1>${seg4('squadView', [['players', 'Players'], ['contracts', 'Contracts'], ['academy', 'Academy'], ['mood', 'Mood'], ['leaders', 'Leaders']], S.squadView).replace('seg4', 'seg4 five')}</header>`;
function viewSquad() {
  if (S.squadView === 'contracts') return squadHead() + viewClub();
  if (S.squadView === 'academy') return squadHead() + viewAcademy();
  if (S.squadView === 'leaders') return squadHead() + LDU.leadersView(W);
  if (S.squadView === 'mood') return squadHead() + LU.moodView(W, IMU.list(W, IMP.recent(W)), folds().moodall);
  let sq = squadOf(W, W.userClub);
  const f = S.filter;
  if (f === 'backs') sq = sq.filter(p => BACKS.includes(p.pos[0]));
  if (f === 'fwds') sq = sq.filter(p => !BACKS.includes(p.pos[0]));
  if (f === 'out') sq = sq.filter(p => !available(p));
  if (f === 'exp') sq = sq.filter(p => p.contract.ends <= W.season);
  return `${squadHead()}<div class="duo"><button data-poslist="1"><b>Position training</b><span class="sub">${esc(PTU.summary(W))}</span></button><button data-mentors="1"><b>Mentoring</b><span class="sub">${esc(MGU.summary(W))}</span></button><button class="wide" data-loans="1"><b>Loans</b><span class="sub">${esc(LNU.summary(W))}</span></button></div>
  <div class="chips fit" role="group" aria-label="Filter">${FILTERS.map(([v, l]) => `<button data-filter="${v}" aria-pressed="${f === v}">${l}</button>`).join('')}</div>
  ${table(sq, { name: C_NAME, fit: ['Fit', p => p.injury ? -p.injury.weeks : p.fitness, 1, fitCell], mor: ['Mor', p => p.morale, 1, p => `<span class="${morCls(p.morale)}">${Math.round(p.morale)}</span>`], rt: C_RT }, { empty: f === 'out' ? 'Everyone is available.' : 'No players match this filter.' })}<p class="sub">Fit is fitness, Mor is morale. Tap a column to sort.</p>`;
}

function viewAcademy() {
  const ps = squadOf(W, W.userClub).filter(p => p.contract.grade === 'junior');
  const sz = CONFIG.squad[club().fk || club().gender], dev = squadOf(W, W.userClub).filter(p => p.contract.grade === 'dev').length;
  const spot = SC.juniorSpot(W), cap = capInfo(W, W.userClub);
  return ACU.page(W, `${ps.length ? `<b>Open a junior to move them up.</b> ${spot === 'dev' ? 'They would join the development list, outside the cap.' : spot ? `They would join your top ${cap.topMax} and count on the cap${sz.dev ? ', because the development list is full' : ''}.` : 'There is no room right now: your lists or the cap are full.'} ` : ''}A new intake arrives each off-season. Potential is your head scout's estimate, so a better judge gives a tighter range.${sz.dev ? ` Development list: ${dev} of ${sz.dev}.` : ''}`);
}

// ---------- scouting ----------
const rngCell = r => SC.fmtR(r);
const C_KRT = ['Rtg', p => SC.midR(SC.view(W, p).ca), 1, p => rngCell(SC.view(W, p).ca)];
const C_KPA = ['Pot', p => SC.midR(SC.view(W, p).pa), 1, p => rngCell(SC.view(W, p).pa)];
const C_KN = ['Known', p => SC.knowOf(W, p), 1, p => `${SC.knowOf(W, p)}%`];
function viewScout() {
  SC.ensureScouting(W);
  const head = `<header class="pagehead"><h1>Transfers</h1>${seg4('scView', [['market', 'Market'], ['search', 'Search'], ['lists', 'Lists'], ['scouts', 'Scouts'], ['trials', 'Trials']], S.scView).replace('seg4', 'seg4 five')}</header>`;
  if (S.scView === 'market') return head + DU.marketPage(W, badge);
  if (S.scView === 'search') return head + viewSearch();
  if (S.scView === 'lists') return head + viewLists();
  if (S.scView === 'trials') return head + viewTrials();
  const b = SC.budgetInfo(W);
  const card = (s, hire) => `<section class="card scout"><div class="vs"><span class="grow"><b>${esc(s.name)}</b><span class="sub">${money(s.wage)} a season</span></span></div>
    <dl class="kv"><div><dt>Judging ability</dt><dd>${s.jc} / 20</dd></div><div><dt>Judging potential</dt><dd>${s.jp} / 20</dd></div></dl>
    ${hire ? `<div class="actions"><button class="btn alt" data-hire="${s.id}">Hire</button></div>` : `<p class="sub">Watching: <b>${esc(SC.scopeLabel(W, s.as))}</b>${s.last?.best && W.players[s.last.best] ? `. Last week's standout: ${esc(W.players[s.last.best].name)}` : ''}</p>
    <div class="actions"><button class="btn alt" data-assign="${s.id}">Change assignment</button><button class="btn alt danger-text" data-fire="${s.id}">Release</button></div>`}</section>`;
  return head + `<p class="sub">Scouts learn about players week by week. The more they know, the tighter the ranges on ratings and potential. Reports land in your club news.</p>
  <section class="card"><h2>Budget</h2><div class="bar" role="img" aria-label="${Math.round(b.used / b.max * 100)}% of the scouting budget used"><i style="width:${Math.min(100, b.used / b.max * 100)}%"></i></div><p class="sub">${money(b.used)} of ${money(b.max)} a season · ${W.scouts.length} of ${CONFIG.scouting.maxScouts} scouts</p></section>
  ${W.scouts.length ? W.scouts.map(s => card(s)).join('') : '<p class="empty">No scouts. Hire one below.</p>'}
  <h2 class="h2pad">Available to hire</h2>${W.scoutPool.list.length ? W.scoutPool.list.map(s => card(s, true)).join('') : '<p class="empty">Nobody else is looking for work this season.</p>'}`;
}
function searchResults() {
  const g = club().gender;
  const scope = S.scScope || `comp:${compOf()}`;
  const [t, v] = scope.split(':');
  let ps = SC.scopePlayers(W, { t, v });
  if (S.scPos) ps = ps.filter(p => p.pos.includes(S.scPos));
  const q = S.q.trim().toLowerCase(); if (q) ps = ps.filter(p => p.name.toLowerCase().includes(q) || (W.clubs[p.contract.clubId]?.name || '').toLowerCase().includes(q));
  const total = ps.length;
  ps = ps.sort((a, b) => SC.midR(SC.view(W, b).ca) - SC.midR(SC.view(W, a).ca)).slice(0, 60);
  return `<p class="sub">${total} player${total === 1 ? '' : 's'}${total > 60 ? ', showing the 60 rated highest' : ''}.</p>${table(ps, { name: C_NAME, kn: C_KN, rt: C_KRT, pa: C_KPA }, { club: true, empty: 'No players match.' })}`;
}
function viewSearch() {
  const g = club().gender;
  const scope = S.scScope || `comp:${compOf()}`;
  if (!['kn', 'rt', 'pa', 'name'].includes(S.sort.k)) S.sort = { k: 'rt', d: -1 };
  return `<label class="fl" for="q">Find a player or club</label><input id="q" type="search" value="${esc(S.q)}" autocomplete="off" placeholder="For example, Cleary or Storm">
  <div class="picks"><label>Where<select data-pickscope>${SC.SCOPES(g).map(([k, l]) => `<option value="${k}" ${scope === k ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label><label>Position<select data-pickpos><option value="">Any position</option>${Object.entries(POSN).map(([k, l]) => `<option value="${k}" ${S.scPos === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
  <div id="results">${searchResults()}</div>`;
}
function viewLists() {
  const mk = (ids, empty) => { const ps = ids.map(id => W.players[id]).filter(Boolean); return ps.length ? table(ps, { name: C_NAME, kn: C_KN, rt: C_KRT, pa: C_KPA }, { club: true }) : `<p class="empty">${empty}</p>`; };
  return `<section class="card"><h2>Shortlist</h2><p class="sub">Players you'd like to sign. Your scouts keep an eye on them, and you hear about it when their future changes.</p>${mk(W.short, 'Empty. Add players from their card.')}</section>
  <section class="card"><h2>Watch list</h2><p class="sub">Your head scout checks in on these players every week.</p>${mk(W.watch, 'Empty. Watch players from their card.')}</section>`;
}
function viewTrials() {
  const g = club().gender, pre = W.phase === 'pre';
  const ids = [...new Set([...(W.trialPool?.ids || []), ...Object.values(W.players).filter(p => p.contract.clubId === 'FA' && p.gender === g).map(p => p.id)])];
  const ps = ids.map(id => W.players[id]).filter(p => p && p.contract.clubId === 'FA');
  const stat = p => W.trials.includes(p.id) ? '<span class="tag">Invited</span>' : W.trialled.includes(p.id) ? '<span class="tag regen">Trialled</span>' : '';
  return `<p class="sub">${pre ? `Unsigned players who want a chance. Invite up to ${CONFIG.scouting.trialSlots} a week; after a week with your staff you'll know everything about them, and you can offer a deal.` : 'Trials run in pre-season. You can still sign anyone you trialled.'} ${W.trials.length ? `This week: ${W.trials.length} of ${CONFIG.scouting.trialSlots} invited.` : ''}</p>
  ${ps.length ? `<ul class="pick">${ps.map(p => { const v = SC.view(W, p); return `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b>${stat(p)}<span class="sub">${esc(p.pos.join('/'))} · ${p.age} · rated ${SC.fmtR(v.ca)} · potential ${SC.fmtR(v.pa)}</span></span><span aria-hidden="true">›</span></button></li>`; }).join('')}</ul>` : '<p class="empty">No free agents right now.</p>'}`;
}

// ---------- team ----------
// Tired legs: below 85% a player gives up more than half a rating point on the day.
const legs = (p, all) => (p.injury || p.susp || (!all && p.fitness >= 85) ? '' : `<span class="st ${p.fitness < 85 ? 'warn' : 'fit'}">${Math.round(p.fitness)}% fit</span>`);
function legsLine(c) {
  const ps = dayIds(W, c.id).map(id => W.players[id]).filter(Boolean); if (!ps.length) return '';
  const avg = Math.round(ps.reduce((s, p) => s + p.fitness, 0) / ps.length), low = ps.filter(p => p.fitness < 85).length;
  return `Your ${ps.length} average ${avg}% fitness${low ? `, and ${low} ${low === 1 ? 'is' : 'are'} below 85%` : ''}. Strongest ignores fitness. Freshest rests tired players when the backup is close.`;
}
// One tap to replace only who can't play.
function swapOffer(c) {
  const sw = patchSheet(W, c.id, true); if (!sw.length) return '';
  const nm = id => esc(W.players[id].name);
  return `<p class="swapline">${sw.slice(0, 4).map(s => s.out ? `${nm(s.in)} in for ${nm(s.out)}` : `${nm(s.in)} in at ${s.i + 1}`).join('<br>')}${sw.length > 4 ? `<br>and ${sw.length - 4} more` : ''}</p><div class="actions"><button class="btn" data-act="patch">Make ${sw.length === 1 ? 'this change' : `these ${sw.length} changes`}</button></div>`;
}
function viewTeam() {
  const c = club(); if (!c.sheet) autoPick(W, c.id);
  const issues = sheetIssues(W, c.id);
  const head = `<header class="pagehead"><h1>Match</h1>${seg('teamView', [['sheet', 'Team'], ['tactics', 'Tactics'], ['fixtures', 'Fixtures'], ['ladder', 'Ladder']], S.teamView === 'depth' ? 'sheet' : S.teamView)}</header>`;
  if (S.teamView === 'tactics') return head + viewTactics();
  if (S.teamView === 'fixtures') return head + viewFixtures();
  if (S.teamView === 'ladder') return head + viewLadder();
  if (S.teamView === 'depth') {
    const sq = squadOf(W, c.id);
    return head + `<button class="link back" data-seg="teamView" data-v="sheet">‹ Team sheet</button><p class="sub">Best four at each position, rated for that role. Out-of-position players lose a little, less as they learn the job.</p><div class="depth">${Object.keys(POSN).map(pos => {
      const best = sq.map(p => [p, suit(p, pos)]).sort((a, b) => b[1] - a[1]).slice(0, 4);
      return `<section class="card"><h3>${POSN[pos]}</h3><ol>${best.map(([p, v]) => `<li><button data-player="${p.id}"><span class="grow">${esc(p.name)}${p.pos.includes(pos) ? '' : ` <span class="tag">${PT.done(p, pos) ? `Learning, ${Math.round(PT.done(p, pos) * 100)}%` : 'Out of position'}</span>`}${status(p)}</span><b>${r1(v)}</b></button></li>`).join('')}</ol></section>`;
    }).join('')}</div>`;
  }
  const bn = benchOf(c), nd = daySize(c), label = i => i < 13 ? POSN[SLOTS[i]] : i < nd ? 'Interchange' : 'Reserve';
  return head + `${issues.length ? `<div class="alert" role="status">${issues.map(esc).join('<br>')}${swapOffer(c)}</div>` : ''}
  <div class="actions trio"><button class="btn alt" data-act="autopick">Pick strongest</button><button class="btn alt" data-act="autofresh">Pick freshest</button><button class="btn alt" data-seg="teamView" data-v="depth">Depth chart</button></div>
  <p class="sub">${legsLine(c)}</p>
  <ol class="sheetlist">${c.sheet.map((id, i) => {
    const p = W.players[id];
    return `${i === 13 ? `<li class="gap">Bench <span class="sub">${bn.use < bn.named ? `${bn.use} of these ${bn.named} can be used, ${bn.ic} interchanges` : `${bn.ic} interchanges`}</span></li>` : i === nd ? '<li class="gap">Reserves</li>' : ''}<li><button data-slot="${i}"><span class="no">${i + 1}</span><span class="grow"><span class="sub">${label(i)}</span><b>${p ? esc(p.name) : 'Choose a player'}</b>${p ? (p.pos.includes(SLOTS[i]) || i > 12 ? '' : `<span class="tag">${PT.done(p, SLOTS[i]) ? `Learning, ${Math.round(PT.done(p, SLOTS[i]) * 100)}%` : 'Out of position'}</span>`) + status(p) + legs(p) : ''}</span>${p ? `<span class="big">${r1(suit(p, SLOTS[i]))}</span>` : ''}</button></li>`;
  }).join('')}</ol>`;
}

const foeTac = opp => (opp && PLAN.reportLevel(W, opp) >= 1 ? W.clubs[opp].tac : null); // only what your scouts can tell you
function viewTactics() {
  const c = club(); if (!c.tac) c.tac = defaultTactics();
  const t = c.tac, named = dayIds(W, c.id).filter(Boolean);
  const role = (k, label) => { const p = W.players[t[k]]; return `<li><button data-role="${k}"><span class="grow"><span class="sub">${label}</span><b>${p && named.includes(p.id) ? esc(p.name) : 'Picked on the day'}</b></span><span aria-hidden="true">›</span></button></li>`; };
  const instr = Object.entries(t.instr || {}).filter(([id, v]) => v && W.players[id]?.contract.clubId === c.id);
  const opp = nextOpp();
  const plans = LU.planBar(W), top = seg('tacView', [['style', 'Style'], ['plays', 'Set plays'], ['late', 'Match-ups'], ['review', 'Review']], S.tacView || 'style');
  if (S.tacView === 'plays') return top + DZU.mineCard(W, foeTac(opp)) + LU.playbookCard(W, opp) + plans;
  if (S.tacView === 'late') return top + LU.lateCard(W, opp, t) + plans;
  if (S.tacView === 'review') return top + (LU.reviewCard(W) || '<p class="empty">After your next match, this shows which plays and edges worked, and where they hurt you.</p>') + LU.famCard(W);
  return `${top}${plans}<section class="card">${MU.tacControls(t)}</section>
  <section class="card"><h2>Leaders and kickers</h2><ul class="todo roles">${role('captain', 'Captain')}${role('goalKicker', 'Goal kicker')}${role('kicker', 'Kicks in general play')}</ul></section>
  <section class="card"><h2>Player instructions</h2>${instr.length ? `<ul class="todo">${instr.map(([id, v]) => `<li><button data-player="${id}">${esc(W.players[id].name)}: ${v === 'offload' ? 'offload freely' : 'hold the ball'}<span aria-hidden="true">›</span></button></li>`).join('')}</ul>` : '<p class="empty">None set. Open a player in your side to tell them to offload freely or to hold the ball.</p>'}</section>`;
}
function viewFixtures() {
  const comp = compOf(), fx = W.fx[comp], cr = compRound(W, comp);
  const rows = fx.map((rd, i) => {
    const g = rd.find(x => x[0] === W.userClub || x[1] === W.userClub); if (!g) return '';
    const cur = W.phase === 'season' && cr === i + 1;
    if (g[1] === 'BYE') return `<li><button data-round="${i + 1}" ${g[2] ? '' : 'disabled'} ${cur ? 'aria-current="true"' : ''}><span class="rno">R${i + 1}</span><span class="grow"><b>Bye</b><span class="sub">${byePts(comp) ? `${byePts(comp)} points` : 'No game'}${cur ? ' · this week' : ''}</span></span></button></li>`;
    const day = OC.dayFor(W, comp, i + 1, rd.indexOf(g), g[0], g[1]), home = g[0] === W.userClub, oid = home ? g[1] : g[0], opp = W.clubs[oid], res = g[2];
    let out = '<span aria-hidden="true">›</span>';
    if (res) { const [x, y] = home ? [res[0], res[1]] : [res[1], res[0]]; out = `<b class="${x > y ? 'good' : x < y ? 'bad' : ''}">${x > y ? 'W' : x < y ? 'L' : 'D'} ${x}–${y}</b>`; }
    return `<li><button ${res ? `data-round="${i + 1}"` : `data-club="${oid}"`} ${cur ? 'aria-current="true"' : ''}><span class="rno">R${i + 1}</span>${badge(opp)}<span class="grow"><b>${esc(opp.name)}</b><span class="sub">${[!day?.neutral && (home ? 'Home' : 'Away'), day?.occ.name].filter(Boolean).join(' · ')}${cur ? ' · next up' : ''}</span></span>${out}</button></li>`;
  }).join('');
  const F = W.finals?.[comp] || [];
  const finals = F.length ? `<h2 class="h2pad">Finals</h2><ul class="pick results">${F.map(t => `<li class="${t.h === W.userClub || t.a === W.userClub ? 'me' : ''}"><span class="sub ftag">${esc(t.tag)}</span><span class="rh">${esc(W.clubs[t.h].short)}</span><b>${t.res ? `${t.res[0]} – ${t.res[1]}` : 'v'}</b><span class="ra">${esc(W.clubs[t.a].short)}</span>${t.res?.[2] ? '<span class="sub gp">GP</span>' : ''}</li>`).join('')}</ul>` : '';
  const byes = fx.filter(rd => rd.some(g => (g[0] === W.userClub || g[1] === W.userClub) && g[1] === 'BYE')).length;
  return `<p class="sub">${fx.length} rounds${byes ? `, ${byes === 1 ? 'one bye' : `${byes} byes`} for you` : ''}, then the top ${CONFIG.season.finals[comp]}${compById(comp).groups ? ' (four from each conference)' : ''} play the finals. Tap a result for the whole round, or a game to come for the club.</p>${CPU.line(W, W.userClub) ? `<button class="row" data-gomore="cup"><span class="grow"><b>Challenge Cup</b><span class="sub">${esc(CPU.line(W, W.userClub))}</span></span><span aria-hidden="true">›</span></button>` : ''}${finals}<ul class="pick fixtures">${rows}</ul>`;
}
function ladderTable(compId, group, cut, mine = W.userClub) {
  const L = ladder(W, compId, group);
  if (!L.length) return '<p class="empty">No clubs.</p>';
  return `<table class="ladder"><thead><tr><th class="num">#</th><th>Club</th><th class="num">P</th><th class="num">W</th><th class="num">L</th><th class="num">+/−</th><th class="num">Pts</th></tr></thead><tbody>${L.map((r, i) => `<tr data-club="${r.id}" tabindex="0" class="tap ${r.id === mine ? 'me' : ''}${i === cut - 1 ? ' cut' : ''}"><td class="num">${i + 1}</td><td><b>${esc(W.clubs[r.id].short)}</b>${r.d ? `<span class="sub">${r.d} drawn</span>` : ''}</td><td class="num">${r.p}</td><td class="num">${r.w}</td><td class="num">${r.l}</td><td class="num">${r.pf - r.pa > 0 ? '+' : ''}${r.pf - r.pa}</td><td class="num"><b>${r.pts}</b></td></tr>`).join('')}</tbody></table>`;
}
function ladders(compId, mine) {
  const comp = compById(compId), n = CONFIG.season.finals[compId];
  if (!comp.groups) return ladderTable(compId, undefined, n, mine);
  const gs = Object.keys(comp.groups);
  return gs.map(g => `<h2 class="h2pad">${esc(comp.groups[g])}</h2>${ladderTable(compId, g, Math.floor(n / gs.length), mine)}`).join('');
}
const isMine = p => p.contract.clubId === W.userClub, tapP = id => `data-player="${id}"`;
const STAT_SEG = [['medal', 'Medal'], ...Object.entries(AW.STATS).map(([k, [l]]) => [k, l])];
function viewRace() {
  const comp = compById(S.rcomp)?.kind === 'reserve' || compById(S.rcomp)?.kind === 'cup' || !compById(S.rcomp) ? compOf() : S.rcomp, key = S.stat || 'medal';
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Medal race</h1></header>
  <div class="chips" role="group" aria-label="Competition">${SENIOR().map(c => `<button data-seg="rcomp" data-v="${c.id}" aria-pressed="${c.id === comp}">${esc(c.short || c.name)}</button>`).join('')}</div>
  ${AW.nightReady(W) && comp === compOf() ? '<button class="btn" data-act="night">Medal night: open the votes</button>' : ''}
  ${AU.race(W, { comp, stat: key, mine: isMine, tap: tapP, seg: seg3('stat', STAT_SEG, key) })}`;
}
function viewRecords() {
  const k = S.recKey || 'g';
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Record book</h1></header>${AU.recordBook(W, k, seg3('recKey', [['g', 'Games'], ['t', 'Tries'], ['pts', 'Points']], k))}`;
}
const nightBtn = (l, last) => `<button class="btn" data-act="${last ? 'nightdone' : 'envelope'}">${l}</button>`;
// Where you sit, before any scrolling.
function ladderLine(comp) {
  const L = ladderOf(W, W.userClub), i = L.findIndex(r => r.id === W.userClub), gs = compById(comp).groups, cut = Math.floor(CONFIG.season.finals[comp] / (gs ? Object.keys(gs).length : 1));
  if (i < 0 || !L[i].p || W.phase === 'post') return '';
  const inside = i < cut, other = L[inside ? cut : cut - 1], gap = other ? Math.abs(L[i].pts - other.pts) : 0, pt = `${gap} point${gap === 1 ? '' : 's'}`;
  return `<p><b>You are ${ord(i + 1)}</b>${!other ? '' : gap ? inside ? `, ${pt} clear of ${ord(cut + 1)}` : `, ${pt} outside the top ${cut}` : inside ? `, level on points with ${ord(cut + 1)}` : `, level on points with ${ord(cut)}`}.</p>`;
}
function viewLadder() {
  const comp = compOf(), cut = CONFIG.season.finals[comp], b = byePts(comp), grp = compById(comp).groups;
  return `${ladderLine(comp)}${ladders(comp)}
  <button class="link" data-gomore="race">Medal race and stat leaders</button>
  ${comp === 'SL' || comp === 'CH' ? '<button class="link" data-gomore="grading">Club grading</button>' : ''}
  <p class="sub">${grp ? `The top ${cut / Object.keys(grp).length} in each conference make the finals.` : `The top ${cut} make the finals.`} The line marks the cut. Tap a club to see its squad.${b ? ` A bye is worth ${b} points.` : ''}${comp === 'CH' ? ' The champions can win promotion to Super League if their club grading is high enough.' : comp === 'SL' ? ' The lowest-graded club can lose its place to the Championship winners.' : ''}</p>`;
}

// ---------- club / contracts ----------
// The button that opens contract talks with one of your players, or nothing when there is nothing to talk about.
const dealBtn = (p, cls) => (p.next || p.contract.grade === 'junior' || toldGo(p) || (p.tags || []).includes('OVS') ? '' : DL.canRace(W, p) ? `<button class="${cls}" data-race="${p.id}" aria-label="${p.offer ? 'Open the race' : 'Offer a new deal'}: ${esc(p.name)}">${p.offer ? 'See race' : 'Offer'}</button>` : `<button class="${cls}" data-offer="${p.id}" aria-label="Extend: ${esc(p.name)}">Extend</button>`);
function viewClub() {
  const c = club(), cap = capInfo(W, c.id);
  const pct = Math.min(100, cap.spend / cap.cap * 100);
  const list = cap.squad.filter(p => p.contract.grade !== 'cup');
  const open = pending().sort((a, b) => rating(b) - rating(a)), done = list.filter(p => p.contract.ends <= W.season && !open.includes(p)).sort((a, b) => rating(b) - rating(a)), nxt = capNext(W, c.id);
  const incoming = Object.values(W.players).filter(p => p.next?.clubId === c.id && p.contract.clubId !== c.id);
  const st = p => p.next ? (p.next.clubId === c.id ? `<span class="good">Re-signed to ${W.season + p.next.years}</span>` : `<span class="bad">Leaving for ${esc(W.clubs[p.next.clubId].short)}</span>`) : toldGo(p) ? 'Told to find a new club' : p.offer ? `<span class="warn">${esc(W.clubs[p.offer.clubId].short)} offer ${money(p.offer.wage)}</span>` : `Asking about ${money(asking(p).wage)}`;
  const endRows = L => `<ul class="todo offers">${L.map(p => `<li><button data-player="${p.id}"><span class="grow">${esc(p.name)}<span class="sub">${esc(p.pos[0])} · ${r1(rating(p))}${p.contract.grade === 'cup' ? ' · Reserves' : ''} · ${st(p)}</span></span></button>${dealBtn(p, 'btn alt sm')}</li>`).join('')}</ul>`;
  const cols = { name: C_NAME, wage: ['Wage', p => p.contract.wage, 1, p => money(p.contract.wage)], ends: ['Ends', p => p.contract.ends, 1, p => `<span class="${p.contract.ends <= W.season ? 'warn' : ''}">${p.contract.ends}</span>`], rt: C_RT };
  if (!cols[S.sort.k]) S.sort = { k: 'wage', d: -1 };
  return `  <section class="card cap"><div class="capnum"><b class="${cap.room < 0 ? 'bad' : ''}">${money(Math.abs(cap.room))}</b><span>${cap.room < 0 ? 'over the cap' : 'room under the cap'}</span></div>
   <div class="bar" role="img" aria-label="${Math.round(pct)}% of the cap used"><i style="width:${pct}%"></i></div>
   <dl class="kv3"><div><dt>Top ${cap.topMax} spend</dt><dd>${money(cap.spend)}</dd></div><div><dt>Salary cap</dt><dd>${money(cap.cap)}</dd></div><div><dt>Top ${cap.topMax} list</dt><dd>${cap.topCount}/${cap.topMax}</dd></div></dl>
   <p class="sub">Development and reserve-grade players sit outside the cap. Cap figures are estimates for ${W.season}.</p>
   ${CF.short(W).any ? `<div class="alert" role="status">You're ${CFU.headline(W, CF.short(W))}. You can't add to your wages until it's fixed.</div><div class="actions">${CFU.button}</div>` : ''}</section>
  ${open.length ? `<section class="card"><h2>Need a decision (${open.length})</h2><p class="sub">Without a new deal they leave when the season ends, and other clubs can bid now.</p>${endRows(open)}</section>` : ''}
  ${done.length ? `<details class="fold" data-fold="settled" ${folds().settled ? 'open' : ''}><summary><span class="grow"><b>Settled (${done.length})</b><span class="sub">Deals ending this season that are already sorted</span></span><i aria-hidden="true"></i></summary>${endRows(done)}</details>` : ''}
  ${DOFU.card(W)}
  <section class="card"><h2>Next season</h2><dl class="kv3"><div><dt>Committed</dt><dd>${money(nxt.spend)}</dd></div><div><dt>Room</dt><dd class="${nxt.room < 0 ? 'bad' : ''}">${money(nxt.room)}</dd></div><div><dt>Top list</dt><dd>${nxt.topCount}/${nxt.topMax}</dd></div></dl>
   <p class="sub">Deals that run past ${W.season}, re-signings and players who've agreed to join you.</p>
   ${incoming.length ? `<ul class="todo">${incoming.map(p => `<li><button data-player="${p.id}">${esc(p.name)} joins from ${esc(W.clubs[p.contract.clubId]?.short || 'overseas')} · ${money(p.next.wage)}<span aria-hidden="true">›</span></button></li>`).join('')}</ul>` : ''}
   <p class="sub">${MK.windowOpen(W) ? 'Free agents can be signed now.' : W.phase === 'finals' ? 'Free-agent signings reopen after the grand final.' : 'The mid-season signing deadline has passed. Free agents can be signed again after the grand final.'} Bidding, swaps and early releases are under Transfers.</p></section>
  <h2 class="h2pad">All contracts</h2>${table(list, cols)}`;
}


// ---------- inbox ----------
function viewInbox() {
  const items = attention(), pl = PLE.ensure(W), nNew = S.inboxNew ?? unread(), gone = allItems().length - items.length;
  const cats = [...new Set(items.map(x => x.cat).filter(Boolean))], filt = cats.includes(S.inboxF) ? S.inboxF : 'all';
  const shown = filt === 'all' ? items : items.filter(x => x.cat === filt), must = shown.filter(x => x.vital), can = shown.filter(x => !x.vital);
  return `<header class="pagehead"><h1>Inbox</h1></header>
  ${cats.length > 1 ? `<div class="chips" role="group" aria-label="Filter">${[['all', 'All'], ...cats.map(c => [c, c])].map(([v, l]) => `<button data-inboxf="${esc(v)}" aria-pressed="${filt === v}">${esc(l)}</button>`).join('')}</div>` : ''}
  <div class="inboxfoot">${handable().length ? `<button class="link" data-handall="1">Leave ${handable().length} to your staff</button>` : ''}<button class="link" data-gomore="staff" data-who="1">Choose who decides</button></div>
  <section class="card"><h2>Needs an answer</h2>${must.length ? `<ul class="todo inbox">${must.map(todoRow).join('')}</ul>${must.some(x => x.cat === 'Decision') ? '<p class="sub">Decisions left alone for two games take a default outcome.</p>' : ''}` : '<p class="empty">Nothing right now.</p>'}</section>
  ${can.length || gone ? `<section class="card"><h2>Can wait</h2>${can.length ? `<p class="sub">Dismiss anything you don't care about. Interviews and offers lapse, and small decisions take their default.<span class="swipetip">Swipe a message left to dismiss it.</span></p><ul class="todo inbox">${can.map(todoRow).join('')}</ul>` : ''}<div class="inboxfoot">${can.length > 1 ? `<button class="link" data-dismiss="all">Dismiss all ${can.length}</button>` : ''}${gone ? `<button class="link" data-undismiss="1">Bring back ${gone} dismissed</button>` : ''}</div></section>` : ''}
  ${handledCard()}
  <section class="card"><h2>News${nNew ? ` <span class="tag new">${nNew} new</span>` : ''}</h2>${(W.inbox || []).length ? older('inbox', W.inbox, 12, L => newsList(L, L[0] === W.inbox[0] ? nNew : nNew - 12)) : '<p class="empty">No news yet.</p>'}</section>`;
}

// ---------- handing decisions to staff ----------
const first = n => n.split(' ')[0];
// The button that leaves one decision to the person whose job it is.
const handTo = (duty, attr) => { const h = DG.holder(W, duty); return h ? `<button class="btn alt hand" ${attr}><span>Leave it to ${esc(h.name)}</span><span class="sub">${esc(STAFF.ROLES[h.role][0])}. ${DG.judgement(h.a)}.</span></button>` : ''; };
const handable = () => [
  ...PLE.pending(W).filter(e => DG.forEvent(W, e)).map(e => () => DG.decide(W, e)),
  ...(DG.holder(W, 'media') ? MEDIA.pending(W).map(x => () => DG.interview(W, x.id)) : []),
  ...(DG.holder(W, 'med') ? squadOf(W, W.userClub).filter(p => p.injury && !p.injury.tx).map(p => () => DG.treat(W, p)) : []),
  ...(DG.holder(W, 'team') && !seasonDone() && sheetIssues(W, W.userClub).length ? [() => DG.fixTeam(W)] : []),
];
const dutyCard = () => `<section class="card" id="duties"><h2>Who decides</h2><p class="sub">Hand a duty over and it stops reaching your inbox. The better the person, the better their calls. You keep trades, storylines, the leadership group and your promises to the board.</p>
  <ul class="duties">${Object.entries(DG.DUTIES).map(([k, [n, role, d]]) => { const h = DG.holder(W, k), on = DG.isOn(W, k); return `<li><div><b>${esc(n)}</b><span class="sub">${esc(d)}</span><span class="sub">${h ? `${esc(h.name)}, ${esc(STAFF.ROLES[role][0].toLowerCase())}, ${h.a}/20. ${DG.judgement(h.a)}.` : `You have no ${esc(STAFF.ROLES[role][0].toLowerCase())}, so this stays with you.`}</span>${k === 'con' && h ? '<button class="link" data-act="director">Set the limits</button>' : ''}</div>
    <div class="seg" role="group" aria-label="${esc(n)}: who decides"><button data-duty="${k}" data-v="" aria-pressed="${!on}">Me</button><button data-duty="${k}" data-v="1" aria-pressed="${on}" ${h ? '' : 'disabled'}>${h ? esc(first(h.name)) : 'Vacant'}</button></div></li>`; }).join('')}</ul></section>`;
function handledCard() {
  const g = DG.ensure(W), n = S.dgNew || 0;
  return g.log.length ? `<section class="card"><h2>Handled by your staff${n ? ` <span class="tag new">${n} new</span>` : ''}</h2><ul class="news">${g.log.slice(0, Math.max(5, n)).map(l => `<li><span class="sub">${esc(l.by)} · ${esc(l.role)}</span>${esc(l.t)}</li>`).join('')}</ul></section>` : '';
}

// ---------- backroom staff ----------
const lvl = a => a >= 17 ? 'Elite' : a >= 14 ? 'Very good' : a >= 11 ? 'Good' : a >= 8 ? 'Average' : 'Poor';
function viewStaff() {
  const fx = STAFF.effects(W), who = S.staffView === 'who';
  const meter = a => `<div class="meter" role="img" aria-label="${a} out of 20"><i style="width:${a * 5}%"></i></div>`;
  return `<header class="pagehead"><button class="link back" data-more="">‹ More</button><h1>Backroom staff</h1>
   <p class="sub">One head of each department. Average staff change nothing; better ones help and poor ones hurt. Wages come from the bank balance, not the salary cap. Total ${money(STAFF.wages(W))} a season.</p></header>
  ${seg('staffView', [['staff', 'Staff'], ['who', 'Who decides']], who ? 'who' : 'staff')}
  ${who ? dutyCard() : `<section class="card"><ul class="pick staff">${Object.entries(STAFF.ROLES).map(([k, [t, sh]]) => { const h = STAFF.head(W, k); return `<li><button data-staffrole="${k}"><span class="grow"><span class="sub">${esc(t)}</span><b>${h ? esc(h.name) : 'Vacant'}</b>${h ? meter(h.a) : ''}<span class="sub">${esc(fx[k])}</span></span><span class="stv"><b>${h ? h.a : '–'}</b><span class="sub">${h ? lvl(h.a) : 'Empty'}</span></span></button></li>`; }).join('')}</ul></section>`}`;
}
// One department: who runs it now, and who you could hire instead.
// One department: who runs it now, and who you could hire instead.
function staffSheet() {
  const st = STAFF.ensure(W), role = S.staffRole || 'med';
  const cands = st.pool.list.filter(x => x.role === role).sort((a, b) => b.a - a.a), cur = STAFF.head(W, role);
  return `<div class="pc"><h1>${esc(STAFF.ROLES[role][0])}</h1><p class="sub">${esc(STAFF.ROLES[role][2])}</p>
  <section class="card">${cur ? `<p>Now: <b>${esc(cur.name)}</b>, ${cur.a}/20, ${money(cur.wage)} a season. <button class="link" data-stafffire="${cur.id}">Let go (${money(Math.round(cur.wage / 2))} payout)</button></p>` : `<p class="warn">${role === 'dof' ? 'This post is empty, so every contract is yours to sort out.' : 'This post is empty, which is worse than having an average person in it.'}</p>`}
   <h3 class="h2pad">Available this season</h3>
   <ul class="pick jobs one">${cands.length ? cands.map(x => `<li><span class="grow"><b>${esc(x.name)}</b><span class="sub">${x.a}/20 · ${lvl(x.a)} · ${money(x.wage)} a season</span></span><span class="jobbtns"><button class="btn alt" data-staffhire="${x.id}">Hire</button></span></li>`).join('') : '<li><span class="sub">Nobody else is available until next season.</span></li>'}</ul>
   <p class="sub">Hiring replaces your current head of this department, who leaves with half a season's wage.</p></section></div>`;
}

// ---------- coaching jobs ----------
function viewJobs() {
  const j = JOBS.ensure(W), me = JOBS.reputation(W), comps = W.comps.filter(cp => ['NRL', 'NRLW', 'SL', 'CH'].includes(cp.id));
  const cur = S.jobComp ?? club().comp, list = JOBS.openings(W, cur || null);
  const row = (id, right, more = '') => { const c = W.clubs[id]; return `<li class="jobrow">${badge(c)}<span class="grow"><b>${esc(c.name)}</b><span class="sub">${esc(W.comps.find(x => x.id === c.comp).short || c.comp)} · squad rank ${ord(rankOf(id))} · ${ord(ladderPos(id))} ${where(id)}${UNI.vacant(W, id) ? ' · <b class="good">Vacant</b>' : ''}</span>${more}</span>${right}</li>`; };
  return `<header class="pagehead"><button class="link back" data-more="">‹ More</button><h1>Coaching jobs</h1>
   <p class="sub">Apply to any club. You hear back after a week, and offers stand for two weeks. Boards sometimes find out when an application fails.</p></header>
  <section class="card"><h2>Your reputation: ${me.score} out of 100</h2><p class="sub">${me.titles} premiership${me.titles === 1 ? '' : 's'}, ${me.minors} minor premiership${me.minors === 1 ? '' : 's'}, ${me.seasons} season${me.seasons === 1 ? '' : 's'} coaching. Trophies, time in the job, your board's confidence and the size of your club all count.</p></section>
  ${j.offers.length ? `<section class="card"><h2>Job offers</h2><ul class="pick jobs">${j.offers.map(o => row(o.c, `<span class="jobbtns"><button class="btn" data-acceptjob="${o.c}">Accept</button><button class="btn alt" data-declinejob="${o.c}">Decline</button></span>`)).join('')}</ul></section>` : ''}
  ${j.apps.length ? `<section class="card"><h2>Applications in</h2><ul class="pick jobs">${j.apps.map(a => row(a.c, `<span class="jobbtns"><button class="btn alt" data-withdraw="${a.c}">Withdraw</button></span>`)).join('')}</ul></section>` : ''}
  <section class="card"><h2>Clubs</h2>
   <div class="chips" role="group" aria-label="Competition">${comps.map(cp => `<button data-jobcomp="${cp.id}" aria-pressed="${cur === cp.id}">${esc(cp.name)}</button>`).join('')}</div>
   <ul class="pick jobs one">${list.map(o => row(o.id, JOBS.applied(W, o.id) ? '<span class="sub">Applied</span>' : JOBS.appliedThisSeason(W, o.id) ? '<span class="sub">Turned down</span>' : `<span class="jobbtns"><button class="btn alt" data-apply="${o.id}" aria-label="Apply to ${esc(W.clubs[o.id].name)}">Apply</button></span>`, JOBS.applied(W, o.id) || JOBS.appliedThisSeason(W, o.id) ? '' : `<span class="sub">${JOBS.chanceLabel(o.p)}</span>`)).join('')}</ul></section>`;
}

// ---------- sim ahead ----------
function simTargets() {
  const c = club(), g = c.gender, T = [];
  if (W.phase === 'pre') T.push(['season', 'Your first game', 'Plays out the rest of pre-season and any weeks before your round 1.']);
  if (W.phase === 'pre' || W.phase === 'season') {
    const n = ['NRL', 'NRLW'].includes(c.comp) && REP.nextOrigin(W, g); if (n && n.round > W.round) T.push(['origin', `${g === 'F' ? "Women's " : ''}Origin game ${n.i + 1}`, `Stops the week of ${n.when} at ${n.venue}, so you can manage your Origin players.`]);
    const dl = MK.deadline(W); if (W.round < dl) T.push(['deadline', 'The transfer deadline', `Stops in the last week players can change clubs before ${DL.deadlineDay(W)}.`]);
    T.push(['finals', 'The end of the regular season', 'Stops before finals week 1.']);
  }
  T.push(['post', 'The end of the season', 'Plays through the finals.']);
  return T;
}
const STOPS = [['derby', 'A derby is next'], ['back', 'A key player is back from injury'], ['scout', 'A scout report is ready'], ['youth', 'A young player improves'], ['milestone', 'A milestone game is next']];
function simSheet() {
  const extra = STOPS.filter(([k]) => HK.simStops(W)[k]);
  const c = club(), cr = Math.max(0, compRound(W, c.comp)), last = CONFIG.season.rounds[c.comp];
  const rounds = []; for (let k = Math.max(cr + 1, 2); k <= last; k++) rounds.push(k);
  return `<div class="pc"><h1>Sim ahead</h1><p class="sub">Your matches are played as quick results with your current team and tactics. Pick where to stop.</p>
  <ul class="pick">${simTargets().map(([k, n, t]) => `<li><button data-simgo="${k}"><span class="grow"><b>${esc(n)}</b><span class="sub">${esc(t)}</span></span><span aria-hidden="true">›</span></button></li>`).join('')}</ul>
  ${W.phase !== 'finals' && rounds.length ? `<h2 class="h2pad">Or stop before a round</h2><div class="chips roundchips" role="group" aria-label="Round">${rounds.map(k => `<button data-simgo="r${k}">${k}</button>`).join('')}</div>` : ''}
  <details class="fold" data-fold="simstop" ${folds().simstop ? 'open' : ''}><summary><span class="grow"><b>What it stops for</b><span class="sub">${SS.MODES.find(x => x[0] === SS.mode(W))[1]}${extra.length ? ` · ${extra.length} extra` : ''}</span></span><i aria-hidden="true"></i></summary>
  <div class="seg" role="group" aria-label="Stop for">${SS.MODES.map(([k, l]) => `<button data-simmode="${k}" aria-pressed="${SS.mode(W) === k}">${l}</button>`).join('')}</div><p class="sub">${SS.MODES.find(x => x[0] === SS.mode(W))[2]} ${SS.mode(W) === 'all' ? '' : 'Other decisions wait in your inbox and take their default after two games. You get a list at the end.'}</p>
  <h3>Also stop when</h3>
  <div class="chips" role="group" aria-label="Also stop when">${STOPS.map(([k, l]) => `<button data-hook="${k}" aria-pressed="${HK.simStops(W)[k]}">${l}</button>`).join('')}</div></details>
  ${W.phase === 'season' ? calendarBlock() : ''}</div>`;
}
// Every shared calendar week still to come, with the competitions that play that week (the calendar drives all leagues).
function calendarBlock() {
  const last = LOOP.lastRound(W), rows = [];
  for (let g = W.round + 1; g <= last; g++) {
    const on = W.comps.filter(c => { const r = g - (CONFIG.season.offset[c.id] || 0); return r >= 1 && r <= CONFIG.season.rounds[c.id]; })
      .map(c => `${c.short || c.id} ${g - (CONFIG.season.offset[c.id] || 0)}`);
    rows.push(`<li><button data-simgo="g${g}"><span class="grow"><b>Week ${g}</b><span class="sub">${on.length ? esc(on.join(' · ')) : 'Bye week for every league'}</span></span><span aria-hidden="true">›</span></button></li>`);
  }
  return rows.length ? `<details class="fold" data-fold="simcal" ${folds().simcal ? 'open' : ''}><summary><span class="grow"><b>Stop at a calendar week</b><span class="sub">Shows which leagues play each week</span></span><i aria-hidden="true"></i></summary><ul class="pick calweeks">${rows.join('')}</ul></details>` : '';
}
// Plays a week at a time and hands the screen back between weeks, so the phone shows progress and Stop works.
let SIM = null;
async function simAhead(k) {
  if (SIM) return;
  const c0 = W.userClub, comp = club().comp, g = club().gender;
  const n = REP.nextOrigin(W, g), oRound = n ? n.round : 0, dl = MK.deadline(W), rN = k[0] === 'r' ? +k.slice(1) : 0;
  const done = () => k === 'season' ? W.phase === 'season' && compRound(W, comp) >= 1 && !!userFixture(W)
    : k === 'origin' ? W.phase !== 'pre' && (W.phase !== 'season' || W.round >= oRound)
    : k === 'deadline' ? W.phase !== 'pre' && (W.phase !== 'season' || W.round >= dl)
    : k === 'finals' ? W.phase === 'finals' || W.phase === 'post'
    : k === 'post' ? W.phase === 'post'
    : k[0] === 'g' ? W.phase === 'finals' || W.phase === 'post' || (W.phase === 'season' && W.round >= +k.slice(1))
    : W.phase === 'finals' || W.phase === 'post' || (W.phase === 'season' && compRound(W, comp) >= rN);
  const mk = SS.mark(W), before = IMP.snap(W), out = []; let why = '', weeks = 0;
  const hurt = new Set(squadOf(W, c0).filter(p => p.injury).map(p => p.id));
  let weekNews = [];
  SIM = { stop: false }; O = { kind: 'simming' }; render();
  try {
  await pause();
  let shown = performance.now();
  for (let i = 0; i < 120; i++) {
    if (performance.now() - shown > 90) { const l = $('#simline'); if (l) l.textContent = simLine(out, weeks); await pause(); shown = performance.now(); }
    if (SIM.stop) { why = 'You asked to stop.'; break; }
    if (W.live) { why = 'You have a match in progress.'; break; }
    if (done() || W.phase === 'post') break;
    weekNews = [];
    if (W.phase === 'pre') {
      if (W.week >= CONFIG.season.preWeeks) LOOP.startSeason(W).news.forEach(news); else LOOP.preWeek(W).forEach(news); weeks++;
    } else {
      const f = userFixture(W); let res = null;
      if (f && !f.bye) {
        if (sheetIssues(W, c0).length) autoPick(W, c0);
        const label = fixName(f);
        res = LOOP.quickUser(W); res.news.forEach(news);
        const sm = res.summary, motm = sm.motm ? W.players[sm.motm]?.name || '' : '';
        W.reports = [{ label, home: f.home, away: f.away, hs: sm.hs, as: sm.as, gp: 0, motm, tries: '' }, ...(W.reports || [])].slice(0, 6);
        news(`${label}: ${W.clubs[f.home].name} ${sm.hs}, ${W.clubs[f.away].name} ${sm.as}.`);
        out.push({ label, opp: res.opp, f: res.for, a: res.against, home: res.home });
        MEDIA.postGame(W, res, label);
      }
      const r = LOOP.week(W, res); r.news.forEach(news); weekNews = r.news; if (r.cup) { i--; continue; } // the league game of the same week is next
      weeks++;
      if (r.sacked) { W.sacked = { season: W.season, why: `Board confidence fell to ${Math.round(W.board.conf)}.` }; why = 'The board has made a decision about your job.'; break; }
    }
    const jw = JOBS.weekly(W); jw.news.forEach(news); MEDIA.weekly(W); MEDIA.scanContracts(W);
    DG.run(W);
    why = SS.check(W, mk, { job: !!jw.offer, hidden: e => !waiting().includes(e) }); if (why) break;
    const stops = HK.simStops(W), healed = squadOf(W, c0).find(p => hurt.has(p.id) && !p.injury);
    if (stops.back && healed) { why = `${healed.name} is back from injury.`; break; }
    if (stops.youth && weekNews.some(n => /Training has lifted/.test(n))) { why = 'A young player has improved.'; break; }
    if (stops.scout && weekNews.some(n => /^Full report on/.test(n))) { why = 'A scout report has come in.'; break; }
    if (stops.milestone && HK.comingUp(W).some(x => /is set to play (his|her) /.test(x))) { why = 'A milestone game is next.'; break; }
    const nf = W.phase === 'season' ? userFixture(W) : null;
    if (RJ.due(W)) { why = `${RJ.due(W)} is on, and you are the coach.`; break; }
    if (stops.derby && nf && HK.fixtureTag(W, nf)?.tag === 'Derby') { why = 'A derby is next.'; break; }
  }
  } finally { SIM = null; O = null; }
  persist();
  O = W.sacked ? { kind: 'sacked' } : { kind: 'simres', out, why, weeks, done: mk.out, imp: weeks ? IMP.record(W, `Simmed ${weeks} week${weeks === 1 ? '' : 's'}`, weekLabel(), before) : null, back: weeks && W.phase === 'post' ? lookBack() : null };
  render();
}
const pause = () => new Promise(r => setTimeout(r, 0));
const simLine = (out, n) => { const l = out[out.length - 1]; return `${weekLabel()} · ${n} week${n === 1 ? '' : 's'} done${l ? `. Last: ${l.label}, ${l.f > l.a ? 'won' : l.f < l.a ? 'lost' : 'drew'} ${l.f}–${l.a} ${l.home ? 'v' : 'at'} ${W.clubs[l.opp].short}` : ''}`; };
const simmingSheet = () => `<div class="pc simming"><h1>Simming ahead</h1><p id="simline" aria-live="polite">${esc(weekLabel())}</p><div class="actions"><button class="btn alt" data-act="simstop">Stop here</button></div></div>`;
function simResSheet() {
  const { out, why, weeks } = O, w = out.filter(x => x.f > x.a).length, l = out.filter(x => x.f < x.a).length, d = out.length - w - l;
  const inSeason = W.phase === 'season' || W.phase === 'finals';
  return `<div class="pc"><h1>${weeks ? `${weeks} week${weeks > 1 ? 's' : ''} simmed` : 'Nothing to sim'}</h1>
  ${why ? `<p class="alert">Stopped early: ${esc(why)}</p>` : ''}
  <p>${out.length ? `Played ${out.length}: won ${w}, drew ${d}, lost ${l}.` : 'No matches for your side in that time.'}${inSeason ? ` You're ${ord(ladderPos(W.userClub))} ${where(W.userClub)}.` : ''}</p>
  ${out.length ? `<ul class="results">${out.slice(-12).map(x => `<li class="${x.f > x.a ? 'me' : ''}"><span>${esc(x.label)}</span><b>${x.f}–${x.a}</b><span class="ra">${x.home ? 'v' : '@'} ${esc(W.clubs[x.opp].short)}</span></li>`).join('')}</ul>` : ''}
  ${O.done?.length ? `<details class="fold" ${O.done.length < 5 ? 'open' : ''}><summary><span class="grow"><b>Settled without you</b><span class="sub">${O.done.length} decision${O.done.length === 1 ? '' : 's'} took the default</span></span><i aria-hidden="true"></i></summary><ul class="news">${O.done.map(d => `<li><b>${esc(d.title)}</b><span class="sub">${esc(d.text)}</span></li>`).join('')}</ul></details>` : ''}
  ${O.imp ? `<details class="fold"><summary><span class="grow"><b>What changed for your players</b><span class="sub">${esc(IMU.line(O.imp))}</span></span><i aria-hidden="true"></i></summary>${IMU.card(W, O.imp)}</details>` : ''}
  <div class="actions dock"><button class="btn" data-close="1">Done</button></div></div>`;
}

// ---------- more ----------
function viewMore() {
  if (S.more === 'settings') return viewSettings();
  if (S.more === 'help') return GUIDE.page(W) + NEW.page('coach');
  if (S.more === 'browse') return viewBrowse();
  if (S.more === 'club') return viewBoard();
  if (S.more === 'jobs') return viewJobs();
  if (S.more === 'staff') return viewStaff();
  if (S.more === 'media') return viewMedia();
  if (S.more === 'honours') return viewHonours();
  if (S.more === 'trophies') TR.award(W);
  if (S.more === 'trophies') return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Trophy room</h1></header>${TRU.card(W)}${TRU.rooms(W)}`;
  if (S.more === 'power') { const id = compById(S.pcomp) ? S.pcomp : compOf(); return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Power rankings</h1></header>${compChips('pcomp', id)}${PWU.rankings(W, id, W.userClub, badge)}`; }
  if (S.more === 'jersey') return viewJersey();
  if (S.more === 'keeps') return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Derby trophies</h1></header>${KSU.page(W, W.userClub, badge)}`;
  if (S.more === 'rules') return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Rulebook</h1></header>${RBU.page(W)}`;
  if (S.more === 'tips') return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Tipping competition</h1></header>${TPU.page(W, compOf(), W.userClub, badge, v => `data-tip="${v}"`)}`;
  if (S.more === 'grading') return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Club grading</h1></header>${GRU.page(W, badge)}`;
  if (S.more === 'race') return viewRace();
  if (S.more === 'records') return viewRecords();
  if (S.more === 'comps') return viewComps();
  if (S.more === 'rep') return viewRep();
  if (S.more === 'cup') return CPU.page(W, W.userClub);
  if (S.more === 'story') return SU.storyPage(W);
  if (S.more === 'coach') return YU.coachPage(W, W.uni?.you ? `${esc(W.uni.you.n)}, ${esc(UNI.PASTS[W.uni.you.past][0].toLowerCase())}. ` : '');
  if (S.more === 'people') return SU.peoplePage(W, badge);
  return `<header class="pagehead"><h1>More</h1></header>
  ${saveState.bad ? '<div class="alert" role="alert">The last save failed. <button class="link inl" data-more="export">Save a backup file now</button></div>' : ''}
  <section class="card"><h2>Your career</h2>${FIND.tiles('club')}</section>
  <section class="card"><h2>Around the game</h2>${FIND.tiles('league')}</section>
  <section class="card"><h2>The game</h2>${FIND.tiles('game')}<div class="tiles"><button data-act="scenarios">Scenarios</button></div><p class="sub">${saveAgo()}</p></section>
  <button class="row" data-act="bepro"><span class="grow"><b>Be a pro</b><span class="sub">Live one player's whole career. It has its own save.</span></span><span aria-hidden="true">›</span></button>`;
}
const saveAgo = () => { const m = saveState.at ? Math.max(0, Math.round((Date.now() - saveState.at) / 60000)) : null; return m == null ? 'Your career saves automatically after every change.' : `Career saved ${m < 1 ? 'just now' : `${m} min ago`}.`; };
// ---------- the jersey ----------
const kitDraft = () => (S.kit?.club === W.userClub && S.kit.y === W.season ? S.kit.v : (S.kit = { club: W.userClub, y: W.season, v: [...KIT.now(club())] }).v);
function viewJersey() {
  const c = club(), can = KIT.open(W), v = can ? kitDraft() : KIT.now(c), n = KIT.change(c, v), same = v[1] === v[2];
  const swatch = (i, label) => `<h3>${label}</h3><div class="swatches">${KIT.colours(c).map(([h, nm]) => `<button data-kit="${i}:${h}" aria-pressed="${v[i] === h}" aria-label="${nm}" style="--sw:${h}"></button>`).join('')}</div>`;
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Your jersey</h1></header>
  <section class="card kitnow">${KIT.draw(...v)}<p class="sub">${can ? (same ? 'Pick two different colours.' : esc(KIT.guess(n))) : W.phase === 'pre' ? 'This year\'s jersey is in the shop. You can design the next one before next season.' : 'You can design a new jersey once a year, before the season starts. Your players wear it in the match highlights.'}</p>
  ${can ? `<div class="actions"><button class="btn" data-kit="order"${same ? ' disabled' : ''}>Order this jersey</button>${n || c.kit ? '<button class="btn alt" data-kit="usual">Back to the usual one</button>' : ''}</div>` : ''}</section>
  ${can ? `<section class="card"><h2>Style</h2><div class="kitgrid">${Object.entries(KIT.STYLES).map(([k, [nm]]) => `<button data-kit="0:${k}" aria-pressed="${v[0] === k}">${KIT.draw(k, v[1], v[2])}<span>${nm}</span></button>`).join('')}</div></section><section class="card"><h2>Colours</h2>${swatch(1, 'Main')}${swatch(2, 'Second')}</section>` : ''}`;
}
function kitTap(v) {
  const d = kitDraft(); if (v === 'usual') S.kit.v = KIT.usual(club()); else if (v !== 'order') { const [i, x] = v.split(':'); d[i] = x; }
  else ask('Order this jersey?', 'It is the one you wear all season. You cannot send it back.', 'Order it', () => { const x = KIT.order(W, d); persist(); render(); if (x) toast(`${x.say} Fans ${x.fans > 0 ? '+' : x.fans < 0 ? '−' : ''}${Math.abs(x.fans)}, ${x.cash < 0 ? `the shop is ${money(-x.cash)} down` : `${money(x.cash)} from the shop`}.`); });
}
// ---------- careers put away ----------
const shelfAt = (a, id) => `data-shelf="${a}:${id}"`;
const careerName = () => [`${W.clubs[W.userClub].name}`, `${W.uni?.you?.n && W.uni.you.n !== 'Coach' ? `${W.uni.you.n}, ` : ''}${W.season}${LAST.isOver(W) ? ', retired' : W.phase === 'season' ? `, round ${Math.max(1, compRound(W, compOf()))}` : ''}`];
let shelving = false;
async function shelf(v) {
  const [a, id] = v.split(':'), x = SH.list('coach').find(y => y.id === id); if (shelving) return;
  if (a === 'drop') return ask('Delete this career?', `${x.t}, ${x.x}. You cannot get it back.`, 'Delete', () => { SH.drop(id).then(render); }, true);
  shelving = true; clearTimeout(saveT); saveT = 0; toast(a === 'park' ? 'Putting it away.' : 'Opening it.');
  const now = W.userClub && !W.scn ? [SV.pack(W), ...careerName()] : null;
  const ok = a === 'park' ? await SH.put('coach', ...now) : await SH.swap('coach', id, now && { s: now[0], t: now[1], x: now[2] });
  if (!ok) { shelving = false; toast('That did not work, and nothing has changed. There may be no room left on this device.'); persist(); return; }
  if (a === 'park') { await SV.clearLocal(); await SV.clearCloud(); }
  W = { ...W, userClub: null }; location.reload();
}
function viewSettings() {
  let t = ''; try { t = localStorage.getItem('rlm.theme') || ''; } catch {}
  const home = !IN_CLAUDE && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone && /iPhone|iPad|Android/.test(navigator.userAgent);
  const ago = saveState.at ? Math.max(0, Math.round((Date.now() - saveState.at) / 60000)) : null;
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Settings and saves</h1></header>
  <section class="card"><h2>Saved game</h2>
   ${saveState.bad ? '<div class="alert" role="alert">The last save failed, so recent changes are only in memory. Save a backup file now, before you close the game.</div>' : ''}
   <p>${saveState.at ? `Saved ${ago < 1 ? 'just now' : ago + ' min ago'} ${saveState.where === 'cloud' ? 'to your Claude account, so it follows you between devices.' : IN_CLAUDE ? 'on this device only. Your Claude account wasn\'t reachable, so export a copy to be safe.' : `in this browser${kept ? ', which has agreed to keep it' : ''}. A backup file protects you if the browser clears its data, and carries your career to another device.`}` : 'Your career saves automatically after every change.'}</p>
   <div class="actions"><button class="btn alt" data-more="export">Back up</button><button class="btn alt" data-more="import">Import save</button></div>
   ${home ? '<p class="sub">Phone browsers can clear a career you have not opened for a week or so. Adding the game to your Home Screen makes that less likely. The Home Screen version starts empty, so back up here first, then import the file there.</p>' : ''}</section>
  <section class="card"><h2>Appearance</h2>${seg('theme', [['', 'Match device'], ['light', 'Light'], ['dark', 'Dark']], t)}</section>
  <section class="card touch"><h2>Swipe controls</h2>${seg('swipe', [['on', 'On'], ['off', 'Off']], swipeOn() ? 'on' : 'off')}<p class="sub">Swipe left or right to move between pages, and towards a choice to pick it. Every swipe has a button that does the same.</p></section>
  ${SHU.card('coach', shelfAt, true)}
  <section class="card"><h2>Start over or skip ahead</h2><p class="sub">These change your career and can't be undone.</p>
   <div class="actions"><button class="btn alt" data-act="skipseason">Sim to the ${W.season + 1} pre-season</button><button class="btn danger" data-act="newgame">Start a new career</button></div></section>`;
}
function clubProfileCard() {
  const c = club(), P = PROFILE[c.id] || {}, vals = Object.values(PROFILE).map(x => x.bv).filter(Boolean).sort((a, b) => b - a);
  const rank = P.bv ? vals.indexOf(P.bv) + 1 : null, w = wealth(c.id), h = history(c.id);
  const money_ = !P.bv ? 'Not yet researched' : w >= 1.15 ? 'Very wealthy' : w >= 1.03 ? 'Well off' : w > 0.97 ? 'Average' : w > 0.85 ? 'Tight' : 'Struggling';
  const nrl = P.nrl ? `${P.nrl[0]} NRL premiership${P.nrl[0] === 1 ? '' : 's'}, ${P.nrl[1]} grand final loss${P.nrl[1] === 1 ? '' : 'es'} since 1998` : 'Not yet researched';
  const old = P.old != null ? `, plus ${P.old} premierships before 1998 and ${P.minor} minor premierships` : '';
  return `<section class="card"><h2>Club profile</h2><dl class="kv">
    <div><dt>Money</dt><dd>${money_}</dd></div><div><dt>Brand value</dt><dd>${P.bv ? `A$${P.bv}m (2025), ${ord(rank)} of ${vals.length} listed${P.bv26 ? `. A$${P.bv26}m in 2026` : ''}` : 'Not yet researched'}</dd></div>
    <div><dt>History</dt><dd>${esc(nrl + old)}</dd></div><div><dt>Membership</dt><dd>${P.members ? P.members.toLocaleString('en-AU') + ' paying members (2023)' : 'Not yet researched'}</dd></div></dl>
    <p class="sub">Brand values from Brand Finance, as reported by AAP and AusLeisure. They shape sponsorship, merchandise, crowds and the starting bank balance${h > 1 ? '. History adds a little to crowds and sponsors' : ''}.</p></section>`;
}
function worksCard() {
  const on = WORKS.building(W);
  return `<section class="card" id="works"><h2>Building projects</h2><p class="sub">Each one takes most of a season to build and years to pay back, and only one can run at a time. You pay ${Math.round(CONFIG.works.deposit * 100)}% up front and the rest week by week.</p>
  ${WORKS.KEYS.map(k => { const n = WORKS.level(W, k), max = CONFIG.works.levels, here = on?.k === k, why = WORKS.blocked(W, k), full = n >= max;
    return `<div class="work"><h3>${esc(CONFIG.works.list[k].n)} <span class="sub">level ${n} of ${max}</span></h3>
     ${n ? `<p class="sub">Now: ${esc(WORKS.effectText(W, k, n))}.</p>` : ''}
     ${here ? `<div class="meter" role="img" aria-label="${on.weeks - on.left} of ${on.weeks} weeks done"><i style="width:${Math.round((on.weeks - on.left) / on.weeks * 100)}%"></i></div><p><b>Being built.</b> ${on.left} week${on.left === 1 ? '' : 's'} to go at ${money(on.per)} a week.${k === 'stand' ? ' Crowds are a little smaller until it opens.' : ''}</p>`
      : full ? '<p class="sub">Fully built.</p>'
        : `<p>${n ? 'Next' : 'Brings'}: ${esc(WORKS.effectText(W, k, n + 1))}.</p><p class="sub">${money(WORKS.cost(W, k))} in total, ${money(WORKS.deposit(W, k))} of it now. ${CONFIG.works.list[k].weeks} weeks.${k === 'stand' ? ' Crowds are smaller while it is built.' : ''}</p>
         ${on ? '' : `<button class="btn alt" data-build="${k}" ${why ? 'disabled' : ''}>Start building</button>${why ? `<p class="sub">${esc(why)}</p>` : ''}`}`}</div>`; }).join('')}</section>`;
}
function viewBoard() {
  CR.ensureCareer(W);
  const B = W.board, F = W.fin, y = F.y, b = CR.budget(W, W.userClub), c = club();
  const inc = [[c.fk === 'SL' || c.fk === 'CH' ? 'Central funding' : c.fk === 'QC' ? 'QRL grant' : 'NRL grant', y.grant], ['Sponsors', y.sponsor], ['Merchandise', y.merch], ['Gate takings', y.gate], ['Prize money', y.prize], ...(y.rescue ? [['Debt cleared by the owners', y.rescue]] : [])];
  const out = [['Player wages', y.wages], ['Staff and running costs', y.staff], ['Scouts', y.scouts], ['Contract payouts and transfer fees', y.payouts], ...(y.projects ? [['Building projects', y.projects]] : [])];
  const tot = l => l.reduce((s, [, v]) => s + (v || 0), 0);
  const line = ([k, v]) => `<div class="at"><span>${k}</span><b>${money(v || 0)}</b></div>`;
  const tr = B.trend.slice(-20), w = 300, h = 60;
  const spark = tr.length > 1 ? `<svg class="spark" viewBox="0 0 ${w} ${h}" role="img" aria-label="Board confidence over the last ${tr.length} weeks, from ${tr[0]} to ${tr.at(-1)}"><line x1="0" x2="${w}" y1="${h - CONFIG.board.sackEnd / 100 * h}" y2="${h - CONFIG.board.sackEnd / 100 * h}" stroke="var(--line)" stroke-dasharray="4 4"/><polyline fill="none" stroke="var(--accent)" stroke-width="2" points="${tr.map((v, i) => `${(i / (tr.length - 1) * w).toFixed(1)},${(h - v / 100 * h).toFixed(1)}`).join(' ')}"/></svg>` : '';
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Board and finances</h1></header>
  <section class="card"><h2>The board</h2><div class="capnum"><b>${Math.round(B.conf)}</b><span>confidence out of 100 · ${CR.boardMood(B.conf)}</span></div>
   ${spark}<p><b>Goal for ${B.season}: ${esc(B.goal)}.</b> They set it from ${esc(B.why || 'your squad ranking')}. Your squad was ranked ${ord(B.rank)} at the start of the season.${B.miss ? ` You missed last season's goal, so another miss will hurt more.` : ''}</p>
   <p class="sub">Wins, especially upsets, lift confidence. So does sitting above the target on the ladder. Losses and debt lower it. ${W.uni?.cast ? `${esc(W.uni.cast.chair.n)} is the chair: ${esc(UNI.CHAIRS[W.uni.cast.chair.k][0].toLowerCase())}. ${esc(UNI.CHAIRS[W.uni.cast.chair.k][1])} ` : ''}Below ${CONFIG.board.sackEnd} at the season review, or below ${CONFIG.board.sackMid} mid-season, and you're out of a job.</p></section>
  <section class="card"><h2>Bank balance</h2><div class="capnum"><b class="${F.bal < 0 ? 'bad' : ''}">${money(Math.abs(F.bal))}</b><span>${F.bal < 0 ? 'in debt' : 'in the bank'}</span></div><p class="sub">All figures are estimates. Wages and running costs are paid weekly across the year; gate takings come from home games (${b.crowd.toLocaleString()} fans on a typical day).</p>
   <p>${WORKS.share(W) ? `<b>The owners will take ${money(WORKS.share(W))} at the end of the season</b> if nothing changes.` : ''} They leave ${money(WORKS.reserve(W))} in the bank and take ${Math.round(CONFIG.works.share * 100)}% of anything above that, so spare money is better spent on the club.</p>
   <p class="sub">Transfer fees: ${money(DL.feesLeft(W))} left of the ${money(DL.feeLimit(W))} the board allows each year.${F.squeeze?.s >= W.season ? ` Your salary cap is ${money(F.squeeze.v)} lower in ${F.squeeze.s}, as agreed when the owners cleared the debt.` : ''}</p></section>
  ${worksCard()}
  <section class="card"><h2>${y.season} so far</h2><h3>Income</h3>${inc.map(line).join('')}<div class="at tot"><span>Total</span><b>${money(tot(inc))}</b></div>
   <h3>Spending</h3>${out.map(line).join('')}<div class="at tot"><span>Total</span><b>${money(tot(out))}</b></div></section>
  ${F.hist.length ? `<section class="card"><h2>Past seasons</h2>${F.hist.map(hh => { const sum = ks => ks.reduce((n, k) => n + (hh[k] || 0), 0), net = sum(CR.INCOME) - sum(CR.COSTS); return `<div class="at"><span>${hh.season}${hh.owners ? `<span class="sub">${money(hh.owners)} to the owners</span>` : ''}</span><b class="${net < 0 ? 'bad' : 'good'}">${net < 0 ? '−' : ''}${money(Math.abs(net))}</b></div>`; }).join('')}</section>` : ''}
  ${clubProfileCard()}`;
}
// A long list shows its newest part; the rest is one tap away.
const older = (k, L, n, draw) => L.length <= n + 5 ? draw(L) : `${draw(L.slice(0, n))}<details class="fold" data-fold="${k}" ${folds()[k] ? 'open' : ''}><summary><span class="grow"><b>${L.length - n} older</b></span><i aria-hidden="true"></i></summary>${draw(L.slice(n))}</details>`;
function viewMedia() {
  const M = W.media || [];
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Headlines</h1><p class="sub">Around the competition: results, transfers and awards.</p></header>
  ${M.length ? `<section class="card">${older('media', M, 15, L => `<ul class="news">${L.map(m => `<li><span class="sub">${m.s} · ${esc(m.r)}</span>${esc(m.h)}</li>`).join('')}</ul>`)}</section>` : '<p class="empty">Nothing yet. Headlines start once the season does.</p>'}`;
}
function viewHonours() {
  const H = (W.honours || []).filter(h => h.comp === compOf());
  const nm = (x, unit) => x ? `${esc(x.name)} <span class="sub">${esc(W.clubs[x.club]?.short || '')}${unit ? ` · ${x.v} ${unit}` : ''}</span>` : '<span class="sub">Not awarded</span>';
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Honours</h1><p class="sub">${esc(W.comps.find(c => c.id === compOf()).name)}. The medal goes to the player with the most votes.</p></header>
  ${legacyCard()}
  ${CNU.roll(W)}
  <button class="link" data-gomore="records">Record book and club greats</button>
  ${H.length ? H.map(h => `<section class="card"><h2>${h.season}</h2><dl class="kv"><div><dt>Premiers</dt><dd>${esc(W.clubs[h.premiers].name)}</dd></div><div><dt>Runners-up</dt><dd>${esc(W.clubs[h.runnerUp].name)}</dd></div><div><dt>Minor premiers</dt><dd>${esc(W.clubs[h.minor].name)}</dd></div><div><dt>Wooden spoon</dt><dd>${esc(W.clubs[h.spoon].name)}</dd></div>${h.coy ? `<div><dt>Coach of the year</dt><dd>${h.coy.you ? `<b>${esc(h.coy.n)}</b>` : esc(h.coy.n)} <span class="sub">${esc(W.clubs[h.coy.club]?.short || '')}</span></dd></div>` : ''}<div><dt>Player of the year</dt><dd>${h.season === W.season && AW.nightReady(W) ? '<button class="link" data-act="night">Open the votes</button>' : nm(h.poy?.votes ? { ...h.poy, v: h.poy.votes } : h.poy, h.poy?.votes ? 'votes' : '')}</dd></div><div><dt>Rookie of the year</dt><dd>${nm(h.rookie)}</dd></div><div><dt>Top try scorer</dt><dd>${nm(h.tries, 'tries')}</dd></div><div><dt>Top point scorer</dt><dd>${nm(h.points, 'points')}</dd></div></dl></section>`).join('') : '<p class="empty">The first honours are decided on grand final day.</p>'}`;
}
function viewBrowse() {
  if (S.browseClub) {
    const c = W.clubs[S.browseClub];
    return `<button class="link back" data-bclub="">‹ All clubs</button><section class="hero sm" style="--c1:${c.colours[0]}"><h1>${esc(c.name)}</h1><p>${[c.ground, compById(c.comp).name].filter(Boolean).map(esc).join(' · ')}</p></section>
    ${c.parent ? '' : `<div class="vs"><span class="grow"><b>${ladderTxt(c.id) ? `${ord(ladderPos(c.id))} ${where(c.id)}` : 'Season not started'}</b><span class="sub">Squad rank ${ord(rankOf(c.id))}</span></span>${formHtml(c.id)}</div>`}
    ${c.parent ? `<p class="sub">Reserve side of ${esc(W.clubs[c.parent].name)}. Each week it picks from their players who miss the top 17.</p>` : ''}
    ${table(squadOf(W, c.id), { name: C_NAME, age: ['Age', p => p.age, 1], kn: C_KN, rt: c.id === W.userClub ? C_RT : C_KRT })}`;
  }
  const comp = compById(S.browseComp) || W.comps[0];
  const rows = comp.clubs.map(id => ({ c: W.clubs[id], s: strength(id) })).sort((a, b) => b.s - a.s);
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Clubs</h1></header>${compChips('browseComp', comp.id)}
  <div class="list">${rows.map(({ c, s }) => `<button class="row" data-bclub="${c.id}">${badge(c)}<span class="grow"><b>${esc(c.name)}</b><span class="sub">${c.parent ? `Reserves for ${esc(W.clubs[c.parent].short)}` : `${squadOf(W, c.id).length} players`}</span></span><span class="big">${r1(c.parent ? strength(c.parent) : s)}</span></button>`).join('')}</div>`;
}
const compChips = (name, cur) => `<div class="chips" role="group" aria-label="Competition">${W.comps.map(c => `<button data-seg="${name}" data-v="${c.id}" aria-pressed="${cur === c.id}">${esc(c.short || c.name)}</button>`).join('')}</div>`;
// ---------- representative ----------
const repName = (code, g) => esc(REP.teamName(code, g));
function repTeams(x, g, title = '') {
  const col = code => `<div><h3>${repName(code, g)}</h3><ol class="replist">${(x.sheets[code] || []).map(id => { const p = W.players[id]; if (!p) return ''; const me = p.contract.clubId === W.userClub; return `<li class="${me ? 'me' : ''}"><button class="link" data-player="${id}">${esc(p.name)}</button> <span class="sub">${esc(W.clubs[p.contract.clubId]?.short || '')}</span></li>`; }).join('')}</ol></div>`;
  return `<details class="repteams"><summary>${title ? `${esc(title[0].toUpperCase() + title.slice(1))}: teams` : 'Teams'}${x.tries?.length ? ' and try scorers' : ''}</summary>${x.tries?.length ? `<p class="sub">Tries: ${esc(x.tries.join(', '))}</p>` : ''}<div class="two">${col(x.h)}${col(x.a)}</div></details>`;
}
const repGame = (x, tag, g) => `<li class="${[...(x.sheets[x.h] || []), ...(x.sheets[x.a] || [])].some(id => W.players[id]?.contract.clubId === W.userClub) ? 'me' : ''}"><span class="sub ftag">${esc(tag)}</span><span class="rh">${esc(REP.nickname(x.h, g))}</span><b>${x.hs} – ${x.as}</b><span class="ra">${esc(REP.nickname(x.a, g))}</span>${x.gp ? '<span class="sub gp">GP</span>' : ''}</li>`;
function viewRep() {
  const g = club().gender, R = REP.ensureRep(W), games = R.origin[g], ser = REP.originSeries(games), n = REP.nextOrigin(W, g);
  const tag = g === 'F' ? "Women's State of Origin" : 'State of Origin', O = CONFIG.rep.origin[g];
  const likely = st => REP.likelySide(W, g, st).filter(Boolean);
  const mineIn = ids => ids.filter(id => W.players[id]?.contract.clubId === W.userClub).map(id => W.players[id].name);
  const upcoming = n ? (() => { const q = likely('QLD'), s = likely('NSW'), mine = mineIn([...q, ...s]);
    return `<section class="card"><p class="eyebrow">Next: game ${n.i + 1} · ${esc(n.when)}</p><h2>${repName(n.home, g)} v ${repName(n.home === 'QLD' ? 'NSW' : 'QLD', g)}</h2><p>${esc(n.venue)}. Played midweek after ${O.comp} round ${n.round - (CONFIG.season.offset[O.comp] || 0)}.</p>
      <p>${mine.length ? `In line for selection from your club: <b>${esc(mine.join(', '))}</b>. Picked players play for their state, so expect some fatigue the week after, and an injury is possible.` : 'None of your players are in line for selection right now.'}</p>
      ${repTeams({ h: 'QLD', a: 'NSW', sheets: { QLD: q, NSW: s } }, g).replace('<summary>Teams</summary>', '<summary>Likely teams, if picked today</summary>')}</section>`; })() : '';
  const plan = REP.intlPlan(W.season).filter(e => e.g === g);
  const intl = R.intl.filter(e => e.g === g);
  const hist = (R.hist || []).filter(h => h.g === g);
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Representative</h1><p class="sub">Sides are picked from every eligible player by current form and rating. Players named in recent Origin squads keep their state; for other Australians the state is an estimate.</p></header>
  <section class="card"><p class="eyebrow">${W.season} ${tag}</p><h2>${games.length ? `Queensland ${ser.QLD} · New South Wales ${ser.NSW}` : R.skip?.[g] ? 'Not played in your save this year' : 'Series not started'}</h2>${games.length ? `<ul class="pick results">${games.map(x => repGame(x, `Game ${x.i + 1} · ${x.venue.split(',')[0]}`, g)).join('')}</ul>${games.map(x => repTeams(x, g, `Game ${x.i + 1}`)).join('')}` : R.skip?.[g] ? '<p>This year\'s series was already under way when representative football arrived in your save. It starts properly next season.</p>' : `<p>Three games: ${O.when.map((d, i) => `${esc(d)} at ${esc(O.venues[i].split(',')[0])}`).join('; ')}.</p>`}</section>
  ${RJU.pageCard(W)}${upcoming}
  <section class="card"><p class="eyebrow">After the grand finals</p><h2>${intl.length ? `${W.season} Tests` : 'Internationals'}</h2>
   ${intl.length ? intl.map(e => `<h3>${esc(e.name)}</h3><ul class="pick results">${e.games.map(x => repGame(x, x.label.replace(e.name.replace(' series', '') + ', ', '').replace(e.name + ' ', ''), g)).join('')}</ul>${e.winner ? `<p class="sub">Won by ${repName(e.winner, g)}.</p>` : ''}${e.games.map(x => repTeams(x, g, x.label.replace(e.name.replace(' series', '') + ', ', '').replace(e.name + ' ', ''))).join('')}`).join('') : `<ul class="news">${plan.map(e => `<li><b>${esc(e.name)}.</b> ${esc(e.desc || '')}</li>`).join('')}</ul><p class="sub">Your players can be called up. Tests count towards their caps, and injuries carry into the pre-season.</p>`}</section>
  ${hist.length ? `<section class="card"><h2>Origin honour roll</h2><dl class="kv">${hist.map(h => `<div><dt>${h.season}</dt><dd>${h.winner ? `${repName(h.winner, g)} ${Math.max(h.q, h.n)}–${Math.min(h.q, h.n)}` : `Drawn ${h.q}–${h.n}`}</dd></div>`).join('')}</dl></section>` : ''}`;
}
function viewComps() {
  const id = compById(S.ocomp) ? S.ocomp : (W.comps.find(c => c.id !== compOf()) || W.comps[0]).id, comp = compById(id);
  const F = W.finals?.[id] || [], pr = premiers(W, id), started = Object.values(W.fx?.[id] || []).some(rd => rd.some(g => g[2]));
  const what = comp.kind === 'reserve' ? 'Reserve grade for NRL clubs. Your fringe players get games here.' : comp.kind === 'cup' ? 'Queensland\'s state league. Some clubs feed NRL sides, the rest stand alone.' : comp.id === 'CH' ? 'The second tier in England. The champions can win promotion.' : '';
  return `<button class="link back" data-more="">‹ More</button><header class="pagehead"><h1>Competitions</h1></header>${compChips('ocomp', id)}
  <p class="sub">${what} ${CONFIG.season.rounds[id]} rounds, top ${CONFIG.season.finals[id]} make the finals.${started ? '' : ' Not started yet.'}</p>
  ${pr ? `<section class="card"><p class="eyebrow">${W.season} premiers</p><h2>${esc(W.clubs[pr].name)}</h2></section>` : ''}
  ${F.length ? `<h2 class="h2pad">Finals</h2><ul class="pick results">${F.map(t => `<li><span class="sub ftag">${esc(t.tag)}</span><span class="rh">${esc(W.clubs[t.h].short)}</span><b>${t.res ? `${t.res[0]} – ${t.res[1]}` : 'v'}</b><span class="ra">${esc(W.clubs[t.a].short)}</span>${t.res?.[2] ? '<span class="sub gp">GP</span>' : ''}</li>`).join('')}</ul>` : ''}
  ${ladders(id)}`;
}
// ---------- overlays ----------
const AX = [['Attack', ['run', 'offl', 'hand', 'pass']], ['Defence', ['tack', 'ant', 'work']], ['Kicking', ['kickGen', 'kickGoal']], ['Mind', ['dec', 'vis', 'comp', 'team']], ['Speed', ['pace', 'acc', 'agi']], ['Power', ['str', 'stam', 'jump']]];
function radar(p) {
  const cx = 160, cy = 150, R = 100, n = AX.length;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
  const vals = AX.map(([, ks]) => ks.reduce((s, k) => s + p.attr[k], 0) / ks.length / 20);
  const ring = f => AX.map((_, i) => pt(i, f).join(',')).join(' ');
  return `<svg class="radar" viewBox="0 0 320 300" role="img" aria-label="${AX.map(([l], i) => `${l} ${Math.round(vals[i] * 20)}`).join(', ')}">
  ${[0.25, 0.5, 0.75, 1].map(f => `<polygon points="${ring(f)}" fill="none" stroke="var(--line)"/>`).join('')}
  <polygon points="${vals.map((v, i) => pt(i, v).join(',')).join(' ')}" fill="var(--accent)" fill-opacity=".28" stroke="var(--accent)" stroke-width="2"/>
  ${AX.map(([l], i) => { const [x, y] = pt(i, 1.22); return `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--sub)">${l} ${Math.round(vals[i] * 20)}</text>`; }).join('')}</svg>`;
}
const vcls = v => v >= 18 ? 'v5' : v >= 15 ? 'v4' : v >= 10 ? 'v3' : v >= 6 ? 'v2' : 'v1';
function repLine(p) {
  const st = REP.stateOf(W, p), c = W.rep?.caps?.[p.id];
  if (!st && !c) return '';
  const bits = [st ? `Origin: ${REP.teamName(st)}${REP.knownState(p) ? '' : ' (estimated)'}` : '', c?.o ? `${c.o} Origin game${c.o > 1 ? 's' : ''}` : '', c?.t ? `${c.t} Test${c.t > 1 ? 's' : ''}` : ''].filter(Boolean);
  return `<p class="sub repline">${esc(bits.join(' · '))}</p>`;
}
// Reasons for not offering a new deal: [label, what you say, base morale hit, board change, squad change if a leader]
const LETGO = {
  cap: ['Salary cap', 'We can\'t fit you under the cap next year.', -1, 1, -0.1],
  plans: ['Not in our plans', 'You\'re not in our plans for next season.', -2.5, 0, -0.2],
  form: ['Form', 'Your form hasn\'t been at the level we need.', -2, 0.5, -0.1],
  youth: ['Making room for youth', 'We need the spot for young players coming through.', -1.5, 0.5, -0.2],
  age: ['Age', 'We\'re moving on and building a younger squad.', -1.5, 0, -0.2],
  attitude: ['Attitude', 'Your attitude and standards haven\'t been good enough.', -3, 1, 0.1],
};
function letgoSheet(p) {
  const opts = Object.entries(LETGO).filter(([k]) => k !== 'age' || p.age >= 29);
  return `<div class="pc"><p class="eyebrow">Contract</p><h1>Tell ${esc(p.name)} ${p.gender === 'F' ? 'she' : 'he'} won't be re-signed</h1>
  <p>${esc(p.name)} is off contract at the end of ${W.season}. Give a reason. ${p.gender === 'F' ? 'She' : 'He'} stays until the season ends, but morale will drop, and other clubs can sign ${p.gender === 'F' ? 'her' : 'him'} for next year.</p>${swipeTip(1)}
  <ul class="pick press">${opts.map(([k, [l, say, m, b, sq]]) => `<li><button data-letgoy="${k}"><span class="grow"><b>${esc(l)}: “${esc(say)}”</b><span class="sub">${m <= -2.5 ? 'Big morale hit' : m <= -2 ? 'Morale drops' : 'Small morale hit'}${b > 0 ? ', board approves' : ''}${LE.roleName(W, p.id) ? ', and the leadership group will react' : ''}.</span></span></button></li>`).join('')}</ul></div>`;
}
function letgo(p, k) {
  const [l, say, m, b, sq] = LETGO[k], x = PX(W, p);
  x.nore = W.season; x.noreWhy = k;
  const hit = m * (k === 'attitude' || k === 'plans' ? 1 + (pers(p).amb - 10) / 20 : 1);
  p.morale = Math.max(1, Math.round((p.morale + hit) * 10) / 10); noteMood(W, p, 'Told not re-signed', hit);
  if (W.board) W.board.conf = Math.max(0, Math.min(100, W.board.conf + b));
  if (k !== 'cap' && rating(p) >= 10) { const t = LE.react(W, { out: [p.id] }); if (t) news(t); }
  news(`You told ${p.name} there's no new deal for ${W.season + 1}. Reason: ${l.toLowerCase()}.`);
  MEDIA.contract(W, p, 'letgo', { why: l });
}
function treatCard(p) {
  const inj = p.injury, opts = MED.options(W, p);
  if (inj.tx) return `<section class="card"><h2>Treatment</h2><p><b>${esc(inj.type)}</b>, out ${inj.weeks} more week${inj.weeks > 1 ? 's' : ''}. Plan: ${esc(MED.TREAT[inj.tx][0].toLowerCase())}.</p></section>`;
  return `<section class="card"><h2>Treatment</h2><p><b>${esc(inj.type)}</b>, expected out ${inj.weeks} week${inj.weeks > 1 ? 's' : ''}. Choose how the medical staff handle it. You get one plan per injury.</p>
  <ul class="pick">${opts.map(k => { const [n, , t] = MED.TREAT[k], c = MED.cost(W, k); return `<li><button data-treat="${p.id}" data-tk="${k}"><span class="grow"><b>${esc(n)}</b><span class="sub">${esc(t)}</span></span><b>${c ? money(c) : 'Free'}</b></button></li>`; }).join('')}</ul>
  ${handTo('med', `data-handtx="${p.id}"`)}<p class="sub">Costs come out of the club's bank balance, not the salary cap.</p></section>`;
}
function playerSheet(p) {
  const c = W.clubs[p.contract.clubId], mine = p.contract.clubId === W.userClub;
  SC.ensureScouting(W);
  const v = SC.view(W, p);
  const groups = v.attr ? Object.entries(CONFIG.groups).map(([g, keys]) => `<div><h3>${g}</h3>${Object.keys(keys).map(k => {
    const [lo, hi] = v.attr[k], mid = Math.round((lo + hi) / 2);
    return `<div class="at"><span>${LABEL[k]}</span><b class="${lo === hi ? (k === 'injProne' ? vcls(21 - mid) : vcls(mid)) : 'rng'}">${lo === hi ? lo : `${lo}–${hi}`}</b></div>`;
  }).join('')}</div>`).join('') : '<p class="empty">Your scouts haven\'t seen enough of this player to judge their attributes.</p>';
  const mids = v.attr ? { attr: Object.fromEntries(Object.entries(v.attr).map(([k, r]) => [k, (r[0] + r[1]) / 2])) } : null;
  const fa = p.contract.clubId === 'FA';
  const scoutBox = mine ? '' : `<section class="card"><h2>Scouting</h2>
    <div class="bar" role="img" aria-label="Knowledge ${v.k}%"><i style="width:${v.k}%"></i></div><p class="sub">Knowledge ${v.k}%. ${v.k >= 90 ? 'Your scouts know this player well.' : v.k >= 40 ? 'Ranges narrow as your scouts see more.' : 'Mostly reputation so far.'}</p>
    ${v.note ? `<p>${esc(v.note)}</p>` : ''}
    <div class="actions"><button class="btn alt" data-scoutp="${p.id}">Scout this player</button><button class="btn alt" data-watch="${p.id}" aria-pressed="${W.watch.includes(p.id)}">${W.watch.includes(p.id) ? 'Watching' : 'Watch'}</button>${fa ? '' : `<button class="btn alt" data-short="${p.id}" aria-pressed="${W.short.includes(p.id)}">${W.short.includes(p.id) ? 'Shortlisted' : 'Shortlist'}</button>`}</div>
    </section>${transferBox(p, fa)}`;
  return `<div class="pc"><section class="hero sm" style="--c1:${c ? c.colours[0] : '#3a4a43'}"><h1>${esc(p.name)}</h1><p>${p.pos.map(q => esc(POSN[q])).join(' / ')} · ${esc(c ? c.name : 'Free agent')}</p><p>${tags(p)}${status(p)}</p></section>
  <div class="facts">
   <div><b>${mine ? r1(rating(p)) : SC.fmtR(v.ca)}</b><span>Rating</span></div><div><b>${SC.fmtR(v.pa)}</b><span>Potential</span></div><div><b>${p.age}</b><span>Age · ${esc(p.nat)}</span></div>
   ${mine ? `<div><b>${p.fitness}%</b><span>Fitness</span></div><div><b class="${morCls(p.morale)}">${moraleLabel(p.morale)}</b><span>Morale</span></div>` : `<div><b>${v.k}%</b><span>Known</span></div><div><b>${fa ? 'None' : p.contract.ends}</b><span>${fa ? 'Contract' : 'Contract ends'}</span></div>`}<div><b>${p.heightCm}/${p.weightKg}</b><span>cm / kg</span></div>
  </div>
  ${quickBar(p, mine, fa)}
  ${repLine(p)}
  ${mine && p.injury ? treatCard(p) : ''}
  ${mine ? LU.playerMood(W, p) : LU.otherTraits(W, p)}
  ${mine && v.note ? `<section class="card"><h2>Coaching report</h2><p>${esc(v.note)}</p><p class="sub">Potential is your head scout's estimate.</p></section>` : ''}
  ${p.loan?.from === W.userClub ? LNU.away(W, p) : ''}
  ${mine ? LNU.card(W, p) + MGU.card(W, p) + PTU.card(W, p) : ''}
  ${scoutBox}
  ${mine && p.contract.grade === 'junior' ? `<section class="card"><h2>Academy</h2><p>Juniors sit outside the cap. Moving them up is for good, and gives them a two-year deal.</p><div class="actions"><button class="btn" data-promote="${p.id}" ${SC.juniorSpot(W) ? '' : 'disabled'}>${upTo()}</button></div></section>` : ''}
  ${!mine || p.contract.grade === 'junior' ? '' : `<section class="card" id="contract"><h2>Contract</h2><dl class="kv"><div><dt>Wage</dt><dd>${money(p.contract.wage || 0)} a season</dd></div><div><dt>Ends</dt><dd>${p.contract.ends}</dd></div><div><dt>List</dt><dd>${({ top30: 'Top 30', dev: 'Development', cup: 'Reserve grade', junior: 'Junior' })[p.contract.grade] || ''}</dd></div><div><dt>Market value</dt><dd>${money(marketWage(p))}</dd></div></dl>
  ${p.offer ? `<div class="alert" role="status">${esc(W.clubs[p.offer.clubId].name)} have offered ${money(p.offer.wage)} a season from ${W.season + 1}. See the race for where you stand.</div>` : ''}
  ${p.next ? `<p class="${p.next.clubId === p.contract.clubId ? 'good' : 'bad'}">${p.next.clubId === p.contract.clubId ? `New deal agreed: ${money(p.next.wage)} a season until ${W.season + p.next.years}.` : `Leaving for ${esc(W.clubs[p.next.clubId].name)} when the season ends.`}</p>` : ''}
  ${XP.laterDeal(W, p) ? `<p class="sub">Has signed with ${XP.laterDeal(W, p).club} from ${XP.laterDeal(W, p).from}.</p>` : (p.tags || []).includes('OVS') ? `<p class="sub">Has already agreed to a move overseas, and leaves when this deal ends in ${p.contract.ends}.</p>` : ''}<div class="actions">${p.next || (p.tags || []).includes('OVS') ? '' : `${DOFU.handRow(W, p)}${DL.canRace(W, p) ? `<button class="btn" data-race="${p.id}">${p.offer ? 'Open the race' : 'Offer a new deal'}</button>` : `<button class="btn" data-offer="${p.id}">Extend contract</button>`}`}${DL.tradeable(W, p) && !(p.next && p.next.clubId === W.userClub) ? `<button class="btn alt" data-tradeout="${p.id}">Swap or release to a club</button><button class="btn alt" data-block="${p.id}" aria-pressed="${DL.listed(W, p)}">${DL.listed(W, p) ? 'Off the trade list' : 'Put on trade list'}</button>` : ''}${!p.next && p.contract.ends <= W.season && !toldGo(p) ? `<button class="btn alt" data-letgo="${p.id}">Won't re-sign</button>` : ''}<button class="btn alt danger-text" data-release="${p.id}">Release</button></div>${toldGo(p) && !p.next ? `<p class="sub">Told ${p.gender === 'F' ? 'she' : 'he'} won't be re-signed (${esc(LETGO[PX(W, p).noreWhy]?.[0].toLowerCase() || 'no reason given')}). ${p.gender === 'F' ? 'She' : 'He'} leaves at the end of the season.</p>` : ''}</section>`}
  ${mine && dayIds(W).includes(p.id) ? `<section class="card"><h2>Match instruction</h2>${seg3('instr', [['offload', 'Offload'], ['', 'Normal'], ['safe', 'Hold it']], (club().tac?.instr || {})[p.id] || '')}<p class="sub">Offloading creates line breaks but leads to more errors.</p></section>` : ''}
  ${p.ss && p.ss.y === W.season && p.ss.g ? `<section class="card"><h2>${W.season} season</h2><dl class="kv3"><div><dt>Games</dt><dd>${p.ss.g}</dd></div><div><dt>Tries</dt><dd>${p.ss.t}</dd></div><div><dt>Points</dt><dd>${p.ss.pts}</dd></div><div><dt>Tackles</dt><dd>${p.ss.tk}</dd></div><div><dt>Run metres</dt><dd>${p.ss.m}</dd></div><div><dt>Avg rating</dt><dd>${(p.ss.rs / p.ss.g).toFixed(1)}</dd></div></dl></section>` : ''}
  <div id="skills"></div>${mids ? radar(mids) : ''}${!mine && v.attr ? '<p class="sub">Ranges are your scouts\' estimates.</p>' : ''}<div class="attrs">${groups}</div>
  ${CN.won(W, p.id).length ? `<h3 class="h2pad">Club awards</h3>${CN.won(W, p.id).map(([y, c, t]) => `<div class="at"><span>${y} · ${esc(W.clubs[c]?.short || '')} · ${t}</span></div>`).join('')}` : ''}
  ${p.history.length ? `<h3 class="h2pad">History</h3>${p.history.map(h => `<div class="at"><span>${h.season} · ${esc(W.clubs[h.clubId]?.short || h.clubId)}${h.g ? ` · ${h.g} games, ${h.t} tries` : ''}</span>${mine ? `<b>${r1(h.ca)}</b>` : ''}</div>`).join('')}` : ''}</div>`;
}
// The things you most often open a card for, before any scrolling.
const upTo = () => { const s = SC.juniorSpot(W); return s === 'dev' ? 'Move to development' : s ? `Move to top ${capInfo(W, W.userClub).topMax}` : 'No room to move up'; };
function quickBar(p, mine, fa) {
  const b = (at, l) => `<button class="btn alt" ${at}>${l}</button>`, on = W.short.includes(p.id), L = [];
  if (mine) {
    if (p.contract.grade === 'junior') L.push(b(`data-promote="${p.id}" ${SC.juniorSpot(W) ? '' : 'disabled'}`, upTo())); else L.push(dealBtn(p, 'btn alt').replace('>Offer<', '>New deal<') || b('data-jump="contract"', 'Contract'));
    if (p.contract.grade !== 'junior') L.push(b(`data-talkto="${p.id}"`, 'Talk'));
  } else if (p.gender === club().gender && p.contract.clubId !== 'RET') {
    if (fa) { if (MK.windowOpen(W)) L.push(b(`data-signfa="${p.id}"`, 'Offer deal')); }
    else if (!p.next && DL.canRace(W, p)) L.push(b(`data-race="${p.id}"`, 'Make offer'));
    else if (DL.tradeable(W, p)) L.push(b(`data-tradefor="${p.id}"`, 'Swap'));
    if (!fa) L.push(b(`data-short="${p.id}" aria-pressed="${on}"`, on ? 'Shortlisted' : 'Shortlist'));
    if (L.length < 2) L.push(b(`data-scoutp="${p.id}"`, 'Scout'));
  }
  L.push(b('data-jump="skills"', 'Skills'), b(`data-cmp="${p.id}"`, 'Compare'));
  return `<div class="actions quick">${L.join('')}</div>`;
}
function transferBox(p, fa) {
  if (p.gender !== club().gender || p.contract.clubId === 'RET' || p.loan) return '';
  if (fa) {
    const open = MK.windowOpen(W);
    return `<section class="card"><h2>Free agent</h2><p>${open ? `Asking about ${money(MK.faAsk(W, p).wage)} a season.` : 'Signings are closed until the grand final is done.'}${W.phase === 'pre' && !W.trialled.includes(p.id) ? ' A trial week tells you everything about them first.' : ''}</p>
      <div class="actions">${open ? `<button class="btn" data-signfa="${p.id}">Offer a contract</button>` : ''}${W.phase === 'pre' && !W.trialled.includes(p.id) ? `<button class="btn alt" data-trial="${p.id}">${W.trials.includes(p.id) ? 'Withdraw trial invitation' : 'Invite to trial'}</button>` : ''}</div></section>`;
  }
  const from = W.clubs[p.contract.clubId];
  const ag = DL.agentOf(W, p), now = DL.canNow(W), agl = `<p class="sub">Agent: ${esc(ag.n)}, ${esc(DL.kindOf(ag)[0].toLowerCase())}. ${esc(DL.relWord(ag))}.</p>`, swap = t => (DL.tradeable(W, p) ? `<button class="btn alt" data-tradefor="${p.id}">${t}</button>` : '');
  if (p.next?.clubId === W.userClub) return `<section class="card"><h2>Transfer</h2><p>Joins you in ${W.season + 1}.${now ? ` ${esc(from.short)} might let ${p.gender === 'F' ? 'her' : 'him'} come early for the right price.` : ''}</p>${now ? `<div class="actions">${swap('Ask for an early release')}</div>` : ''}</section>`;
  if (p.next) return `<section class="card"><h2>Transfer</h2><p>${p.next.clubId === p.contract.clubId ? `Re-signed with ${esc(from.short)} until ${W.season + p.next.years}.` : `Has agreed to join ${esc(W.clubs[p.next.clubId].name)} in ${W.season + 1}.`}</p></section>`;
  if (DL.canRace(W, p)) { const x = DL.warOf(W, p.id), n = x ? Object.keys(x.b).length : 0; return `<section class="card"><h2>Transfer</h2><p>In the last year of ${p.gender === 'F' ? 'her' : 'his'} deal, so ${p.gender === 'F' ? 'she' : 'he'} can agree terms with you for ${W.season + 1}. ${x ? `<b>${n} club${n === 1 ? ' is' : 's are'} already bidding.</b>` : `About ${money(DL.askFor(W, p).wage)} a season.`}</p>${agl}<div class="actions"><button class="btn" data-race="${p.id}">${x ? 'Open the race' : `Make an offer for ${W.season + 1}`}</button>${now ? swap('Try to get a release now') : ''}</div></section>`; }
  return `<section class="card"><h2>Transfer</h2><p>Under contract with ${esc(from.short)} until ${p.contract.ends}. Other clubs can talk to ${p.gender === 'F' ? 'her' : 'him'} from ${DL.openDay(W)} ${p.contract.ends - 1}. Before that you need ${esc(from.short)} to agree to a release.</p>${agl}<div class="actions">${swap('Swap or early release')}</div></section>`;
}
const WANTS = { long: 'They want to feel safe: a longer deal brings the price down, and a shorter one puts it up.', short: 'They want to be free again soon: a shorter deal brings the price down, and a longer one puts it up.' };
function offerSheet(p) {
  const mode = O.mode || 'renew', renew = mode === 'renew' && p.contract.ends <= W.season;
  if (!O.wage) { const b = HG.terms(W, p, mode, 0); Object.assign(O, { years: b.years, wage: HG.terms(W, p, mode, b.years).wage }); }
  const a = HG.terms(W, p, mode, O.years, O.game), nextSeason = mode === 'rival' || renew || (mode === 'fa' && W.phase === 'post');
  const cap = nextSeason ? capNext(W, W.userClub) : capInfo(W, W.userClub);
  const extra = O.wage - (mode === 'renew' && !renew && p.contract.grade === 'top30' ? p.contract.wage : 0);
  const title = mode === 'rival' ? `Approach for ${W.season + 1}` : mode === 'fa' ? 'Sign a free agent' : renew ? 'New contract' : 'Extend contract';
  const ask = `<b>${money(a.wage)}</b> a season for ${O.years} ${O.years === 1 ? 'year' : 'years'}`;
  const why = mode === 'rival' ? `To leave ${esc(W.clubs[p.contract.clubId].short)}, they want about ${ask}. The deal starts in ${W.season + 1}.`
    : mode === 'fa' ? `They want about ${ask}.${p.age <= 22 && (CONFIG.squad[club().fk || club().gender] || {}).dev ? ' Young, cheap players go on your development list if there\'s room.' : ''}`
    : `Their manager is asking for about ${ask}${renew ? `, starting in ${W.season + 1}` : ''}.${p.offer ? ` ${esc(W.clubs[p.offer.clubId].short)} have offered ${money(p.offer.wage)}.` : p.morale < 10 ? ' Low morale is pushing the price up.' : ''}`;
  const wait = HG.cold(W, p), res = O.ok || wait ? {} : HG.check(W, p, mode, O.wage, O.years, O.game), pct = res.low ? Math.round(HG.chance(W, p, mode, O.wage, O.years, O.game) * 100) : 0;
  const say = O.msg || (wait ? HG.coldText(W, p) : res.ok || res.low ? '' : res.msg);
  return `<div class="pc"><h1>${title}</h1><p class="sub">${esc(p.name)} · ${esc(POSN[p.pos[0]])} · age ${p.age}</p>
  <section class="card"><p>${why}</p>${HG.wants(p) ? `<p class="sub">${WANTS[HG.wants(p)]}</p>` : ''}${a.parts.length ? `<p class="fxs">${a.parts.map(([t, v]) => `<span class="fx ${v < 0 ? 'up' : 'dn'}">${esc(t)}: ${v < 0 ? '−' : '+'}${Math.round(Math.abs(v) * 100)}% wage</span>`).join('')}</p>` : ''}</section>
  ${O.ok || wait ? '' : `<span class="fl" id="wl">Wage per season</span>
  <div class="stepper" role="group" aria-labelledby="wl"><button data-step="-1" aria-label="Lower the offer">−</button><output aria-live="polite">${money(O.wage)}</output><button data-step="1" aria-label="Raise the offer">+</button></div>
  <span class="fl">Length</span>${seg('years', [1, 2, 3, 4, 5].map(y => [String(y), `${y} yr`]), String(O.years))}
  ${HG.canPromise(W, p, mode) ? `<span class="fl">Promise</span><div class="chips"><button data-hgame="1" aria-pressed="${!!O.game}">A first-grade game within four matches</button></div>` : ''}
  <p class="sub">${nextSeason ? `Cap room in ${W.season + 1}` : 'Cap room'} after this deal: <b class="${cap.room - extra < 0 ? 'bad' : ''}">${money(cap.room - extra)}</b></p>`}
  ${say ? `<div class="alert ${O.ok ? 'ok' : ''}" role="status">${esc(say)}</div>` : res.low ? '<p class="sub">This is less than they want. You can make it your final offer. If they say no, they stop talking to you for a while and ask for more after that.</p>' : ''}
  <div class="actions dock">${O.ok || wait ? '' : res.low ? `<button class="btn" data-act="finaloffer">Final offer: ${pct}%</button>` : `<button class="btn" data-act="submitoffer" ${res.ok ? '' : 'disabled'}>Make offer</button>`}<button class="btn alt" data-close="1">${O.ok || wait ? 'Done' : 'Cancel'}</button></div></div>`;
}
function slotSheet(i) {
  const c = club(), pos = SLOTS[i], cur = c.sheet[i];
  const sq = squadOf(W, c.id).map(p => [p, suit(p, pos)]).sort((a, b) => (available(b[0]) - available(a[0])) || b[1] - a[1]);
  return `<div class="pc"><h1>${i + 1}. ${i < 13 ? POSN[pos] : i < daySize(c) ? 'Interchange' : 'Reserve'}</h1><p class="sub">Rated for this spot. Picking someone already named swaps the two.</p>
  <ul class="pick slots">${sq.map(([p, v]) => { const at = c.sheet.indexOf(p.id); return `<li><button data-choose="${p.id}" ${p.id === cur ? 'aria-current="true"' : ''}><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(PTU.held(p))}${at >= 0 ? ` · named at ${at + 1}` : ''}</span>${status(p)}${legs(p, true)}</span><span class="big">${r1(v)}</span></button><button class="info" data-player="${p.id}" aria-label="Player card: ${esc(p.name)}">i</button></li>`; }).join('')}</ul></div>`;
}
const confirmSheet = () => `<div class="pc"><h1>${esc(O.title)}</h1><p>${esc(O.body)}</p><div class="actions"><button class="btn ${O.danger ? 'danger' : ''}" data-act="confirm">${esc(O.okLabel)}</button><button class="btn alt" data-close="1">Cancel</button></div></div>`;
// A backup counts once it has left the game: shared, downloaded or copied.
const backedUp = () => { PLE.ensure(W).bk = `${W.season}${W.phase === 'post' ? 'e' : ''}`; persist(); };
async function saveFile(text) {
  const name = `rl-manager-${club().short.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${W.season}.txt`, file = new File([text], name, { type: 'text/plain' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); backedUp(); toast('Backup saved.'); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  backedUp(); toast('Backup file saved.');
}
const exportSheet = () => `<div class="pc"><h1>Back up your career</h1><p>Save the file somewhere safe, such as Files or iCloud Drive. Load it under Import to pick your career up again on any device.</p>
  <div class="actions"><button class="btn" data-act="savefile" ${O.text ? '' : 'disabled'}>Save backup file</button></div>
  <p class="sub">Or copy the same save as text.</p>
  <textarea id="exp" readonly rows="8" aria-label="Save text">${esc(O.text || 'Preparing…')}</textarea>
  <div class="actions"><button class="btn alt" data-act="copy" ${O.text ? '' : 'disabled'}>Copy text</button><button class="btn alt" data-close="1">Done</button></div></div>`;
const importSheet = () => `<div class="pc"><h1>Import save</h1><p>Choose a backup file, or paste a save you copied. It replaces the career ${IN_CLAUDE ? 'on this device and in your account' : 'in this browser'}.</p>
  <label class="fl" for="impf">Backup file</label><input id="impf" type="file" accept=".txt,text/plain">
  <label class="fl" for="imp">Or save text</label><textarea id="imp" rows="8"></textarea><p class="sub">Exported saves start with RLM1:</p>
  ${O.err ? `<div class="alert" role="alert">${esc(O.err)}</div>` : ''}
  <div class="actions"><button class="btn" data-act="doimport">Load career</button><button class="btn alt" data-close="1">Cancel</button></div></div>`;
// Three athletes who have never played: what they bring, what the coaches think, and one place.
function switchSheet() {
  const L = SWI.field(W);
  return `<div class="pc"><h1>Trial day</h1><p>They are fit, strong and quick, and they do not know the rules. Whoever you sign gets a two-year development deal on ${money(SWI.cost())}, outside the cap, and extra coaching.</p>
  ${L.map((x, i) => `<section class="card"><p class="eyebrow">${esc(x.sport)}</p><h2>${esc(x.p.name)}</h2><p class="sub">${x.p.age}, would play ${esc(CONFIG.positions[x.p.pos[0]].toLowerCase())}. ${x.p.heightCm} cm, ${x.p.weightKg} kg. Rated ${r1(rating(x.p))} today.</p><p>${esc(x.hi)}</p><p class="fxs">${x.top.map(a => `<span class="fx up">${esc(LABEL[a])} ${Math.round(x.p.attr[a])}</span>`).join('')}</p><p><b>Youth coach:</b> ${esc(x.guess)}</p><button class="btn alt" data-swsign="${i}">Sign ${esc(x.p.name.split(' ')[0])}</button></section>`).join('')}
  <div class="actions"><button class="btn alt" data-act="swpass">Nobody this year</button></div></div>`;
}
// Championship clubs choose every pre-season whether anybody has to go to work in the morning.
function trainCard() {
  if (!PTM.canSwitch(W)) return ''; const now = PTM.level(W);
  return `<section class="card"><h2>How you train</h2><p>Most of this league trains after work. The bill comes when the season starts, and you have ${money(W.fin.bal)}.</p><div class="choices">${LEVELS.map((l, k) => `<button class="choice" data-ptlvl="${k}" aria-pressed="${k === now}"${PTM.cost(k) > W.fin.bal && k ? " disabled" : ""}><b>${l.n}${PTM.cost(k) ? `, ${money(PTM.cost(k))} a season` : ''}</b><span class="sub">${PTM.cost(k) > W.fin.bal && k ? "More than you have. " : ""}${l.x}</span><span class="fxs">${PTM.chips(k).map(([t, s]) => `<span class="fx ${s > 0 ? 'up' : s < 0 ? 'dn' : ''}">${esc(t)}</span>`).join('')}</span></button>`).join('')}</div></section>`;
}
function campSheet() {
  if (O.r) return `<div class="pc"><p class="eyebrow">${W.season} pre-season camp</p><h1>${esc(O.r.t)}</h1><section class="card"><h2>What came home</h2><ul class="news">${O.r.say.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section><div class="actions dock"><button class="btn" data-close="1">Done</button></div></div>`;
  return `<div class="pc"><h1>Pre-season camp</h1><p>One camp a year. Every player who is fit goes.</p><div class="choices">${Object.entries(CAMP.CAMPS).map(([k, c]) => `<button class="choice" data-camp="${k}"><b>${esc(c.t)}</b><span class="sub">${esc(c.x)}.</span><span class="fxs">${c.chips.map(([t, s]) => `<span class="fx ${s > 0 ? 'up' : 'dn'}">${esc(t)}</span>`).join('')}</span></button>`).join('')}</div></div>`;
}
function prematchSheet() {
  const f = O.fix, H = W.clubs[f.home], A = W.clubs[f.away], opp = f.home === W.userClub ? A : H;
  const issues = sheetIssues(W, W.userClub), t = club().tac || defaultTactics();
  const summary = ['attack', 'kicking', 'defence'].map(g => MU.TAC_UI[g][1][t[g]] + ' ' + MU.TAC_UI[g][0].toLowerCase()).join(' · ');
  return `<div class="pc"><p class="eyebrow">${esc(f.label)}</p><h1>${esc(H.short)} v ${esc(A.short)}</h1><p class="sub">${esc(f.ground || H.ground)}${f.cup ? `. ${CPU.stake(W, f, W.userClub)}` : f.occ && !(f.ground || '').includes(f.occ.name) ? `. ${esc(f.occ.name)}` : ''}</p>
  ${issues.length ? `<div class="alert" role="alert">${issues.map(esc).join('<br>')}${swapOffer(club())}<button class="link" data-act="autopick">Or pick the strongest side again</button></div>` : ''}
  <div class="actions kickoff"><button class="btn" data-act="playlive" ${issues.length ? 'disabled' : ''}>Play live</button><button class="btn alt" data-act="quick" ${issues.length ? 'disabled' : ''}>Quick play</button></div>
  <p class="sub">${issues.length ? 'Fix the team sheet before kick-off.' : 'Live: shout from the sideline, call plays and make the big decisions. Quick: straight to full-time.'}</p>
  <section class="card"><div class="vs">${badge(opp)}<span class="grow"><b>${esc(opp.name)}</b><span class="sub">${f.kind === 'trial' ? 'Trial match · ' : ladderTxt(opp.id)}squad rank ${ord(rankOf(opp.id))}</span></span>${formHtml(opp.id)}</div>${SU.rivalCard(W, opp.id)}
  </section>
  ${f.kind === 'trial' ? '' : LU.skyCard(W, f)}
  ${LU.reportCard(W, opp.id, f.kind === 'trial' ? null : f, f.kind === 'trial', O.ideas)}
  ${LU.prepCard(W, opp.id, f.kind === 'trial')}
  ${issues.length ? '' : `<section class="card"><h2>Your plan</h2><p>${esc(summary)}</p><button class="link" data-act="gotactics">Change tactics</button></section>`}</div>`;
}
function trialSheet() {
  const comp = W.comps.find(x => x.id === compOf());
  return `<div class="pc"><h1>Arrange a trial</h1><p class="sub">Pick an opponent. Trials don't count on the ladder.</p>
  <div class="list">${comp.clubs.filter(id => id !== W.userClub).map(id => ({ c: W.clubs[id], k: rankOf(id) })).sort((a, b) => a.k - b.k).map(({ c, k }) => `<button class="row" data-opp="${c.id}">${badge(c)}<span class="grow"><b>${esc(c.name)}</b><span class="sub">Squad rank ${ord(k)}</span></span></button>`).join('')}</div></div>`;
}
function roleSheet() {
  const c = club(), k = O.role, label = { captain: 'Captain', goalKicker: 'Goal kicker', kicker: 'General play kicker' }[k];
  const key = { captain: p => p.attr.lead, goalKicker: p => p.attr.kickGoal, kicker: p => p.attr.kickGen }[k];
  const attrLabel = { captain: 'Leadership', goalKicker: 'Goal kicking', kicker: 'Kicking' }[k];
  const ps = dayIds(W, c.id).filter(Boolean).map(id => W.players[id]).sort((a, b) => key(b) - key(a));
  return `<div class="pc"><h1>${label}</h1><p class="sub">From your match-day side, sorted by ${attrLabel.toLowerCase()}.</p><ul class="pick">${ps.map(p => `<li><button data-rolepick="${p.id}" ${c.tac[k] === p.id ? 'aria-current="true"' : ''}><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(p.pos.join('/'))}</span></span><span class="sub">${attrLabel}</span><span class="big">${Math.round(key(p))}</span></button></li>`).join('')}</ul></div>`;
}
// What the match and your answers did to the players, folded under the results.
const impFolds = () => (O.imps || []).map((e, i) => `<details class="fold" ${i ? '' : 'open'}><summary><span class="grow"><b>${e.t === 'Press conference' || / at the press /.test(e.t) ? 'After the press conference' : 'After the match'}</b><span class="sub">${esc(IMU.line(e))}</span></span><i aria-hidden="true"></i></summary>${IMU.card(W, e)}</details>`).join('');
function tmLine() {
  const L = W.aw.tm.L.map(([id]) => W.players[id]).filter(p => p && isMine(p)), top = AW.standing(W, compOf())[0];
  return `<p><b>Team of the round:</b> ${L.length ? esc(L.map(p => p.name).join(', ')) : 'none of yours this week'}.${top && AW.counted(W, compOf()) && !AW.sealed(W, compOf()) ? ` ${esc(top[0].name)} leads the medal race on ${top[1]}.` : ''} <button class="link" data-gomore="race">See the race</button></p>`;
}
function roundSheet() {
  const comp = compOf();
  if (O.fw) {
    const F = (W.finals?.[comp] || []).filter(t => t.wk === O.fw);
    return `<div class="pc"><h1>Finals week ${O.fw}</h1>${F.length ? `<ul class="pick results">${F.map(t => `<li class="${t.h === W.userClub || t.a === W.userClub ? 'me' : ''}"><span class="sub ftag">${esc(t.tag)}</span><span class="rh">${esc(W.clubs[t.h].short)}</span><b>${t.res ? `${t.res[0]} – ${t.res[1]}` : 'v'}</b><span class="ra">${esc(W.clubs[t.a].short)}</span>${t.res?.[2] ? '<span class="sub gp">GP</span>' : ''}</li>`).join('')}</ul>` : '<p class="empty">No finals in your competition this week.</p>'}
    ${O.just ? YU.weekLine(W) : ''}${impFolds()}<div class="actions dock"><button class="btn" data-close="1">Done</button></div></div>`;
  }
  const rd = W.fx[comp][O.r - 1] || [];
  const games = rd.filter(g => g[1] !== 'BYE'), byes = rd.filter(g => g[1] === 'BYE').map(g => W.clubs[g[0]].short);
  return `<div class="pc"><h1>Round ${O.r} results</h1>${O.just ? `<p class="sub">You're ${ord(ladderPos(W.userClub))} ${where(W.userClub)}.${W.phase === 'finals' ? ' The regular season is over: finals next.' : ''}</p>${W.uni?.voices?.length && O.voices ? SU.voices(W.uni.voices) : ''}` : ''}
  ${O.just ? YU.weekLine(W) : ''}
  <ul class="pick results">${games.map(([h, a, res]) => `<li class="${h === W.userClub || a === W.userClub ? 'me' : ''}"><span class="rh">${esc(W.clubs[h].short)}</span><b>${res ? `${res[0]} – ${res[1]}` : 'v'}</b><span class="ra">${esc(W.clubs[a].short)}</span>${res?.[2] ? '<span class="sub gp">GP</span>' : ''}</li>`).join('')}</ul>
  ${byes.length ? `<p class="sub">Bye: ${esc(byes.join(', '))}</p>` : ''}
  ${O.just && W.aw?.tm?.r === O.r && W.aw.y === W.season ? tmLine() : ''}
  ${impFolds()}
  <div class="actions dock"><button class="btn" data-close="1">Done</button></div></div>`;
}
function assignSheet() {
  const s = W.scouts.find(x => x.id === O.sid), g = club().gender;
  if (O.clubs) return `<div class="pc"><h1>Pick a club</h1><p class="sub">${esc(s.name)} will look at their whole squad.</p><div class="list">${W.comps.filter(c => c.gender === g).flatMap(c => c.clubs).filter(id => id !== W.userClub).map(id => W.clubs[id]).map(c => `<button class="row" data-assignto="club:${c.id}">${badge(c)}<span class="grow"><b>${esc(c.name)}</b></span></button>`).join('')}</div></div>`;
  return `<div class="pc"><h1>Assign ${esc(s.name)}</h1><p class="sub">Wide assignments cover more players at a lighter level. A single club goes deeper. To scout one player, open their card.</p>
  <ul class="todo">${SC.SCOPES(g).map(([k, l]) => `<li><button data-assignto="${k}">${esc(l)}<span aria-hidden="true">›</span></button></li>`).join('')}<li><button data-assignnext="1">My next opponent, every week<span aria-hidden="true">›</span></button></li><li><button data-assignclubs="1">A single club<span aria-hidden="true">›</span></button></li><li><button data-assignto="none">Nothing for now<span aria-hidden="true">›</span></button></li></ul></div>`;
}
function pickScoutSheet() {
  const p = W.players[O.pid];
  return `<div class="pc"><h1>Scout ${esc(p.name)}</h1><p class="sub">A scout on one player fills in the report in about three weeks, then goes back to being unassigned.</p>
  ${W.scouts.length ? `<ul class="pick">${W.scouts.map(s => `<li><button data-scoutby="${s.id}"><span class="grow"><b>${esc(s.name)}</b><span class="sub">Now: ${esc(SC.scopeLabel(W, s.as))}</span></span><span class="sub">Judging ${s.jc}</span></button></li>`).join('')}</ul>` : '<p class="empty">You have no scouts. Hire one in Scouting.</p>'}</div>`;
}
function pressSheet() {
  const P = O.press;
  return `<div class="pc"><p class="eyebrow">Press conference${P.by ? ` · ${esc(P.by)}` : ''}</p><h1>“${esc(P.q)}”</h1>${swipeTip(1)}
  <ul class="pick press">${P.a.map(([k, txt, fx]) => `<li><button data-press="${k}"><span class="grow"><b>“${esc(txt)}”</b><span class="sub">${esc(fx)}</span></span></button></li>`).join('')}</ul>
  ${handTo('media', 'data-handpress="1"')}<div class="actions"><button class="btn alt" data-press="skip">Skip the press conference</button></div></div>`;
}
function ivSheet() {
  const it = MEDIA.pending(W).find(x => x.id === O.id);
  if (!it) return '<div class="pc"><h1>Interview over</h1><p>That one has passed.</p></div>';
  return `<div class="pc"><p class="eyebrow">Media · ${esc(it.kind === 'post' ? 'Post-game' : it.kind === 'contract' ? 'Contracts' : 'Club news')}${it.by ? ` · ${esc(it.by)}` : ''}</p><h1>“${esc(it.q)}”</h1>${swipeTip(1)}
  <ul class="pick press">${it.a.map(([k, txt, fx]) => `<li><button data-ivans="${k}"><span class="grow"><b>“${esc(txt)}”</b><span class="sub">${esc(fx)}</span></span></button></li>`).join('')}</ul>
  ${handTo('media', `data-handiv="${it.id}"`)}<div class="actions"><button class="btn alt" data-ivans="skip">No comment</button></div></div>`;
}
function sackedSheet() {
  const offers = CR.jobOffers(W);
  return `<div class="pc"><h1>You've been sacked</h1><p>${esc(W.sacked.why || 'The board has lost confidence in you.')} ${esc(club().name)} have decided to make a change.</p>
  <p>These clubs want to talk to you about their vacancy:</p>
  <div class="list">${offers.map(id => W.clubs[id]).map(c => `<button class="row" data-job="${c.id}">${badge(c)}<span class="grow"><b>${esc(c.name)}</b><span class="sub">Squad rank ${ord(rankOf(c.id))} · ${ord(ladderPos(c.id))} ${where(c.id)}</span></span></button>`).join('')}</div>
  <div class="actions"><button class="btn alt danger-text" data-act="newgame">Start a new career instead</button></div>${W.uni?.tot?.g ? '<button class="link" data-act="lastday">Retire from coaching</button>' : ''}</div>`;
}
function overlay() {
  if (!O) return '';
  if (O.kind === 'press') return wrapSheet(pressSheet()).replace('<div class="bar"><button data-close="1">‹ Back</button></div>', '');
  if (O.kind === 'dday') return wrapSheet(LCU.sheet(W, O));
  if (O.kind === 'lastday') return wrapSheet(LASTU.sheet(W)).replace('<div class="bar"><button data-close="1">‹ Back</button></div>', '');
  if (O.kind === 'sacked') return wrapSheet(sackedSheet()).replace('<div class="bar"><button data-close="1">‹ Back</button></div>', '');
  if (O.kind === 'assign') return wrapSheet(assignSheet());
  if (O.kind === 'pickscout') return wrapSheet(pickScoutSheet());
  if (O.kind === 'match') return matchShell();
  if (O.kind === 'prematch') return wrapSheet(prematchSheet());
  if (O.kind === 'event') return wrapSheet(LU.eventSheet(W, PLE.pending(W).find(e => e.id === O.id) || { id: 0, title: 'Nothing to decide', text: 'This one has already been dealt with.', choices: [] }, MINOR, ev => { const d = DG.forEvent(W, ev); return d ? handTo(d, `data-handev="${ev.id}"`) : ''; }));
  if (O.kind === 'evres') return wrapSheet(LU.resultSheet(O, O.back ? null : nextItem(), IMU.card(W, O.imp)));
  if (O.kind === 'talkto') return wrapSheet(LU.talkSheet(W, W.players[O.id], O));
  if (O.kind === 'skill') return wrapSheet(YU.skillSheet(W));
  if (O.kind === 'champs') return wrapSheet(YU.champsSheet(W, W.userClub, { line: YU.champsLine(W), btn: '<button class="btn alt" data-pic="flag">Make a picture</button><button class="btn" data-close="1">Look back at the season</button>' }));
  if (O.kind === 'pic') return wrapSheet(CARD.sheet(O.o));
  if (O.kind === 'yearbook') return wrapSheet(YU.seasonSheet(W));
  if (O.kind === 'nines') return wrapSheet(NNU.sheet(W, badge, v => `data-nine="${v}"`));
  if (O.kind === 'camp') return wrapSheet(campSheet());
  if (O.kind === 'switch') return wrapSheet(switchSheet());
  if (O.kind === 'cnight') return wrapSheet(CNU.sheet(W, O));
  if (O.kind === 'night') return wrapSheet(AU.night(W, O.step, isMine, null, nightBtn));
  if (O.kind === 'design') return wrapSheet(DZU.sheet(W, O, foeTac(nextOpp()), W.clubs[nextOpp()]?.short)).replace('‹ Back</button>', `‹ Back</button>${DZU.nameBox(O)}`);
  if (O.kind === 'training') return wrapSheet(LU.trainSheet(W, O.back?.fix ? (O.back.fix.home === W.userClub ? O.back.fix.away : O.back.fix.home) : nextOpp()));
  if (O.kind === 'trial') return wrapSheet(trialSheet());
  if (O.kind === 'role') return wrapSheet(roleSheet());
  if (O.kind === 'round') return wrapSheet(roundSheet());
  if (O.kind === 'cupnight') return wrapSheet(CPU.night(W, O, W.userClub));
  if (O.kind === 'simto') return wrapSheet(simSheet());
  if (O.kind === 'you') return wrapSheet(SU.youSheet(W, { ...O, pick: O.club && PDU.toggle(O.draft) + (O.draft ? '' : TRU.pick(challenges(O.club), O.chal)) }));
  if (O.kind === 'deal') return wrapSheet(SU.dealSheet(W, O)).replace('<div class="bar"><button data-close="1">‹ Back</button></div>', O.first ? '' : '<div class="bar"><button data-close="1">‹ Back</button></div>');
  if (O.kind === 'leadpick') return wrapSheet(LDU.pickSheet(W, O));
  if (O.kind === 'leadmeet') return wrapSheet(LDU.meetSheet(W, O, IMU.card(W, O.imp)));
  if (O.kind === 'staff') return wrapSheet(staffSheet());
  if (O.kind === 'race') return wrapSheet(DU.raceSheet(W, O, badge));
  if (O.kind === 'mentors') return wrapSheet(MGU.sheet(W));
  if (O.kind === 'mentorpick') return wrapSheet(MGU.mentorSheet(W));
  if (O.kind === 'mentees') return wrapSheet(MGU.kidsSheet(W, O));
  if (O.kind === 'posn') return wrapSheet(PTU.sheet(W, W.players[O.id]));
  if (O.kind === 'draft') return wrapSheet(PD.over(O.D) ? PDU.done(W, O.D, O.rank, O.D.order.length) : PDU.board(W, O.D, O, badge)).replace('<div class="bar"><button data-close="1">‹ Back</button></div>', '');
  if (O.kind === 'scenarios') return wrapSheet(SNU.list(W, badge));
  if (O.kind === 'scnend') return wrapSheet(SNU.after(W, SN.find(W, O.id), O.r, O.ok, O.b));
  if (O.kind === 'loans') return wrapSheet(LNU.list(W));
  if (O.kind === 'loan') return wrapSheet(LNU.sheet(W, W.players[O.id], badge));
  if (O.kind === 'poslist') return wrapSheet(PTU.squadSheet(W));
  if (O.kind === 'impact') return wrapSheet(IMU.sheet(W, O.e));
  if (O.kind === 'capfix') return wrapSheet(CFU.sheet(W, O));
  if (O.kind === 'capdone') return wrapSheet(CFU.doneSheet(W, O));
  if (O.kind === 'director') return wrapSheet(DOFU.sheet(W));
  if (O.kind === 'signoff') return wrapSheet(DOFU.askSheet(W, O));
  if (O.kind === 'trade') return wrapSheet(DU.tradeSheet(W, O, badge));
  if (O.kind === 'tradein') return wrapSheet(DU.tradeInSheet(W, O, badge));
  if (O.kind === 'tradeclub') return wrapSheet(DU.clubPick(W, O, badge));
  if (O.kind === 'market') return wrapSheet(DU.openSheet(W, O, badge));
  if (O.kind === 'agents') return wrapSheet(DU.agentsSheet(W));
  if (O.kind === 'repoffer') return wrapSheet(RJU.offerSheet(W));
  if (O.kind === 'repcamp') return wrapSheet(RJU.camp(W, O, badge, seg));
  if (O.kind === 'repnight') return wrapSheet(RJU.night(W, O));
  if (O.kind === 'iv') return wrapSheet(ivSheet());
  if (O.kind === 'letgo') return wrapSheet(letgoSheet(W.players[O.id]));
  if (O.kind === 'simming') return wrapSheet(simmingSheet()).replace('<div class="bar"><button data-close="1">‹ Back</button></div>', '');
  if (O.kind === 'simres') return wrapSheet(simResSheet());
  const body = O.kind === 'compare' ? CMP.sheet(W, O, recent, badge) : O.kind === 'find' ? FIND.sheet(W, O, recent, badge) : O.kind === 'player' ? playerSheet(W.players[O.id]) : O.kind === 'offer' ? offerSheet(W.players[O.id]) : O.kind === 'slot' ? slotSheet(O.i)
    : O.kind === 'confirm' ? confirmSheet() : O.kind === 'export' ? exportSheet() : importSheet();
  return O.kind === 'player' ? wrapSheet(body).replace('‹ Back</button></div>', `‹ Back</button>${stepper()}</div>`) : wrapSheet(body);
}
// Opened from a list, a card can step to the next player on it.
function stepper() {
  const L = O.list || [], i = L.indexOf(O.id); if (i < 0 || L.length < 2) return '';
  const b = (j, l, t) => `<button data-pstep="${L[j] || ''}" aria-label="${t}" ${L[j] ? '' : 'disabled'}>${l}</button>`;
  return `<span class="pstep">${b(i - 1, '‹', 'Previous player')}<span>${i + 1} of ${L.length}</span>${b(i + 1, '›', 'Next player')}</span>`;
}
const wrapSheet = body => `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="bar"><button data-close="1">‹ Back</button></div>${body.replace('<h1', '<h1 id="sheet-title" tabindex="-1"')}</div>`;

// ---------- live match ----------
let RM = null; // the state or country game you are coaching: its sides are clubs only in a copy of the world made for the match
const mw = () => (W.live?.kind === 'rep' && RM ? RM.world : W);
const usSide = () => (LM && LM.t[0].clubId === mw().userClub ? 0 : 1);
const repSides = S => { const code = RJ.job(W).code; RM = { S, world: { ...S.wx, userClub: code } }; return code; };
function matchShell() {
  return `<div class="sheet match" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
  <div class="bar"><button data-act="leavematch">‹ ${LM.done ? 'Close' : W.scn ? 'Leave' : 'Pause and leave'}</button><h1 id="sheet-title" tabindex="-1" class="mtitle">${esc(W.live?.label || '')}</h1><button class="snd" data-act="sound" aria-pressed="${SND.soundOn()}" aria-label="Crowd sound"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path class="wave" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/><path class="cross" d="M16 9.5l5 5m0-5l-5 5"/></svg></button></div>
  <div class="mhead"><div id="m-sb">${MU.scoreboard(LM, mw(), badge, BX.rivalShout(LM, usSide()))}</div><div id="m-strip">${MU.strip(LM, mw())}</div><div id="m-flow">${BX.flow(LM, mw(), usSide())}</div></div>
  <div class="pc mbody"><div id="m-tabs">${matchTabs()}</div><div id="m-main">${matchMain()}</div></div>
  <div class="mctl" id="m-ctl">${matchCtl()}</div><p id="m-live" class="sr" aria-live="polite"></p></div>`;
}
const matchTabs = () => seg4('mview', [['feed', 'Commentary'], ['stats', 'Stats'], ['ratings', 'Ratings'], ['changes', 'Changes']], S.mview);
function matchMain() {
  const us = usSide();
  const chg = O.subOff ? 'subs' : S.chgView || 'subs';
  const banner = LM.done ? ftBanner() : LM.phase === 'ht' ? `<section class="card ht"><h2>Half-time</h2><p>${esc(LM.t[0].name)} ${LM.t[0].score}, ${esc(LM.t[1].name)} ${LM.t[1].score}. Check the stats, make changes, then start the second half.</p></section>` : '';
  const talk = !LM.done && LM.phase === 'ht' ? LU.talkCard(LM, us, S.mview !== 'feed') + (S.mview === 'feed' ? LU.shedCard(W, LM, us, O.shed) : '') : '';
  const body = S.mview === 'stats' ? MU.stats(LM) + (LM.done ? BX.report(LM, us) + (W.scn || RM && W.live?.kind === 'rep' ? '' : LU.reviewCard(W, LM)) : '') : S.mview === 'ratings' ? `${seg('rside', [['0', LM.t[0].name], ['1', LM.t[1].name]], String(S.rside ?? us))}${MU.ratings(LM, +(S.rside ?? us))}`
    : S.mview === 'changes' ? (LM.done ? '<p class="empty">The match is over.</p>' : (O.subOff ? '' : seg('chgView', [['subs', 'Interchange'], ['tac', 'Tactics'], ['late', 'Match-ups']], chg)) + (chg === 'tac' ? `<section class="card">${MU.tacControls(LM.t[us].tac, 'ltac')}</section>` : chg === 'late' ? LU.lateCard(W, null, LM.t[us].tac, 'ltac') : MU.changes(LM, us, O.subOff))) : MU.feed(LM, MU.SPEED_LEVEL[O.speed], mw());
  return talk + (S.mview === 'feed' && !talk || LM.done ? banner : '') + body;
}
function ftBanner() {
  const us = usSide(), me = LM.t[us], them = LM.t[1 - us];
  const res = me.score > them.score ? 'You won' : me.score < them.score ? 'You lost' : 'A draw';
  return `<section class="card ht"><h2>${res}, ${me.score}–${them.score}</h2><p>${O.trial ? 'A useful hit-out.' : W.live?.kind === 'scn' ? 'See how that went.' : W.live?.kind === 'rep' ? 'Your players shake hands, and go back to being rivals.' : 'Results from the rest of the round come next.'}</p>${W.live?.fix ? '<button class="link" data-pic="page">See the back page</button>' : ''}</section>`;
}
function matchCtl() {
  if (HL.active()) return MU.clipCtl(HL.active(), HL.prefs(), seg);
  if (LM.done) return `<div class="actions"><button class="btn" data-act="ftcontinue">Continue</button>${HL.reel(LM, false).length ? '<button class="btn alt" data-act="hlreel">Watch highlights</button>' : ''}</div>`;
  if (LM.ask) return BX.ask(LM);
  if (O.box) return BX.tray(LM, usSide(), O.box);
  const paused = O.paused || LM.phase === 'ht';
  return `${LM.coach >= 0 ? BX.row(LM, usSide()) : ''}${O.hlOpen ? MU.hlRow(HL.prefs(), seg) : ''}<div class="ctlrow">${seg('speed', MU.SPEEDS, O.speed)}${MU.hlBtn(HL.prefs(), O.hlOpen)}</div><div class="actions">${LM.phase === 'ht' ? '<button class="btn" data-act="secondhalf">Start second half</button>' : `<button class="btn" data-act="${paused ? 'play' : 'pause'}">${paused ? 'Play' : 'Pause'}</button>`}<button class="btn alt" data-act="simend">Skip to full-time</button></div>`;
}
// Only redraw the buttons when they change, so a tap is never lost to a redraw in the middle of it.
function drawCtl() { const c = document.getElementById('m-ctl'), h = matchCtl(); if (!c || c._h === h) return; c.innerHTML = h; c._h = h; c.classList.toggle('stop', !!LM?.ask && !HL.active()); }
let stopSeen = null, askedAt = 0; // a decision can appear just as you tap Pause, so its buttons wait a moment
function updateMatch(full) {
  const q = id => document.getElementById(id); if (!q('m-sb')) return render();
  if (HL.active()) { drawCtl(); return; } // the score and commentary wait for the clip, so nothing is given away
  q('m-sb').innerHTML = MU.scoreboard(LM, mw(), badge, BX.rivalShout(LM, usSide())); q('m-strip').innerHTML = MU.strip(LM, mw()); q('m-flow').innerHTML = BX.flow(LM, mw(), usSide());
  if (LM.ask !== stopSeen) { stopSeen = LM.ask; askedAt = performance.now(); }
  if (O.subOff && !LM.t[usSide()].on.includes(O.subOff)) O.subOff = null; // your assistant got there first
  q('m-main').innerHTML = matchMain();
  if (full) { q('m-tabs').innerHTML = matchTabs(); }
  drawCtl();
  const key = LM.ask ? { txt: BX.askText(LM) } : [...LM.log].reverse().find(l => l.k >= 2); if (key && q('m-live').textContent !== key.txt) q('m-live').textContent = key.txt; // read out key moments
  q('m-sb').closest('.match').querySelector('.bar button').textContent = `‹ ${LM.done ? 'Close' : W.scn ? 'Leave' : 'Pause and leave'}`;
}
function schedule() {
  clearTimeout(liveT); crowd();
  if (HL.active() || !LM || O?.kind !== 'match' || O.paused || LM.ask || LM.done || LM.phase === 'ht') return;
  liveT = setTimeout(() => liveTick(), MU.SPEED_MS[O.speed]);
}
// The crowd: a murmur while the match runs, louder in a highlight, quiet whenever it's paused or you've left.
function crowd() {
  const a = HL.active(), on = O?.kind === 'match' && LM && !document.hidden;
  const rest = on && !a && (LM.done || LM.phase === 'ht'); // the siren goes, then the ground slowly empties of noise
  SND.level(!on ? 0 : a ? (a.paused ? 0 : 0.6) : O.paused || rest ? 0 : 0.3, rest ? 4 : 0.8);
}
const siren = () => { if (LM?.done) SND.blow([0.3, 0.3, 0.9]); else if (LM?.phase === 'ht') SND.blow([0.3, 0.8]); };
// The coach's box. Everything you do is an input, so the match still replays exactly.
function keepLive() { W.live.inputs = LM.inputs; W.live.plays = LM.plays; persist(); }
function closeBox() { O.box = null; if (O.boxHeld) { O.boxHeld = false; O.paused = false; } updateMatch(true); schedule(); }
function bench(inp) { input(LM, { ...inp, side: usSide() }); keepLive(); closeBox(); }
// After a decision, play it out at once, so you see what came of it. A paused match shows the result and stays paused.
function carryOn() { clearTimeout(liveT); liveTick(true); }
// Show highlights over the match screen, then bring the score and commentary up to date and carry on.
function showClips(plays, live) {
  clearTimeout(liveT);
  const m = LM, focus = document.activeElement?.closest?.('#m-ctl,#m-main');
  HL.play({ m, W: mw(), plays, live, onSound: SND.clipSound,
    onScore: sc => document.querySelectorAll('#m-sb .sbs b').forEach((b, i) => { b.textContent = sc[i]; }),
    onChange: () => { crowd(); const c = $('#m-ctl'); if (!c) return; const d = c.contains(document.activeElement) ? document.activeElement.dataset : null, k = d?.act ? `[data-act="${d.act}"]` : d?.seg ? `[data-seg="${d.seg}"][data-v="${d.v}"]` : ''; drawCtl(); if (k) c.querySelector(k)?.focus({ preventScroll: true }); },
    onFail: () => toast('3D isn\'t available on this device, so highlights will play in 2D.'),
    onEnd: () => { if (LM !== m || O?.kind !== 'match') return; updateMatch(true); if (focus) $('#m-ctl button, #m-main button')?.focus({ preventScroll: true }); if (live) siren(); schedule(); } });
}
function liveTick(go) {
  if (!LM || LM.done || (LM.ask && !go)) return;
  const seen = LM.hist.length, said = LM.log.length;
  if (O.speed === 'key' && !go) { const n = LM.log.length; for (let i = 0; i < 30 && !LM.done && !LM.ask && LM.phase !== 'ht'; i++) { step(LM); if (LM.log.slice(n).some(l => l.k >= 2)) break; } }
  else step(LM);
  W.live.plays = LM.plays; W.live.inputs = LM.inputs;
  if (LM.phase === 'ht' || LM.done || LM.ask) { persist(true); }
  const clips = HL.prefs().mode === 'off' ? [] : LM.hist.slice(seen).filter(k => HL.wanted(k));
  if (clips.length) return showClips(clips, true);
  const pts = LM.log.slice(said).find(l => l.score); if (pts) SND.cheer(pts.s === 0); // highlights off: the ground still lets you know
  siren();
  updateMatch();
  schedule();
}
function openLive({ kind, fix, home, away, seed, label, quick }) {
  PLAN.kickoff(W, home === W.userClub ? away : home, kind === 'trial');
  const sides = [sideOf(W, home), sideOf(W, away)];
  const ctx = kind === 'trial' ? [] : VO.opening(W, fix);
  W.live = { ctx, kind, fix: fix ? { comp: fix.comp, round: fix.round, i: fix.i, final: !!fix.final, wk: fix.wk, tag: fix.tag, home, away, ...(fix.cup ? { cup: true, k: fix.k } : {}), ...(fix.occ ? { occ: fix.occ } : {}), ...(fix.neutral ? { neutral: true } : {}) } : null, home, away, seed, label, sides, inputs: [], plays: 0, box: quick ? null : { side: home === W.userClub ? 0 : 1, asks: BX.asksOn() } };
  LM = createMatch(W, { home: sides[0], away: sides[1], seed, kind, label, ctx, coach: W.live.box, neutral: !!fix?.neutral });
  S.mview = 'feed';
  O = { kind: 'match', speed: S.speed || 'normal', paused: !!quick, trial: kind === 'trial' };
  if (quick) { runTo(LM); W.live.plays = LM.plays; S.mview = 'stats'; }
  persist(true); render(); HL.warm(); schedule();
}
function restoreLive() {
  const L = W.live;
  if (L.kind === 'rep') { const S = RJ.now(W); if (!S) { W.live = null; persist(); return; } repSides(S); }
  LM = createMatch(L.kind === 'rep' ? RM.S.wx : W, { home: L.sides[0], away: L.sides[1], seed: L.seed, kind: L.kind, label: L.label, ctx: L.ctx || [], coach: L.box || null, neutral: !!(L.fix?.neutral || L.neutral) }); // matches begun before the coach's box carry on without it
  LM.inputs = L.inputs || []; runTo(LM, L.plays);
}
// The representative game: your side, your tactics, and the coach's box.
function openRep(quick) {
  const R = RJ.now(W); if (!R) return; const code = repSides(R), side = R.h === code ? 0 : 1, { home, away, seed, neutral } = R.opt;
  W.live = { ctx: [], kind: 'rep', fix: null, neutral, home: R.h, away: R.a, seed, label: R.label, sides: [home, away], inputs: [], plays: 0, box: quick ? null : { side, asks: BX.asksOn() } };
  LM = createMatch(R.wx, { ...R.opt, label: R.label, coach: W.live.box });
  O = { kind: 'match', speed: S.speed || 'normal', paused: !!quick }; if (quick) { runTo(LM); W.live.plays = LM.plays; }
  S.mview = quick ? 'stats' : 'feed'; persist(true); render(); HL.warm(); schedule();
}
// Scenarios are played in a world of their own. Your career is saved first and loaded again afterwards.
function openScenarios() {
  if (W.scn) { W.userClub = null; W.live = null; O = { kind: 'scenarios' }; render(); return; }
  if (saveT) flushSave();
  W = buildWorld('scenarios'); W.scn = true; trail = []; bindWorld(W); ensureSeason(W); SC.ensureScouting(W); CR.ensureCareer(W); UNI.ensureUniverse(W);
  O = { kind: 'scenarios' }; render();
}
function openScenario(id) {
  const s = SN.find(W, id); W.userClub = s.us;
  const { m, home, away, side, sides, label, from } = SN.begin(W, s, SN.book()[id]?.n || Date.now() % 1000, BX.asksOn());
  W.live = { ctx: [], kind: 'scn', id, from, home, away, label, sides, inputs: [], plays: 0, box: { side } }; LM = m;
  S.mview = 'feed'; O = { kind: 'match', speed: S.speed || 'normal', paused: true }; render(); HL.warm();
}
function finishScenario() {
  const s = SN.find(W, W.live.id), r = SN.result(LM, usSide(), W.live.from), ok = LM.done && SN.met(s, r), b = SN.record(s.id, ok);
  W.live = null; LM = null; clearTimeout(liveT); O = { kind: 'scnend', id: s.id, r, ok, b }; if (ok) SND.cheer(true); render();
}
function finishRep() {
  const m = LM, { S } = RM, s = summary(m), us = usSide();
  const r = { label: S.label, us: m.t[us].score, th: m.t[1 - us].score, me: m.t[us].name, foe: m.t[1 - us].name, motm: s.motm ? W.players[s.motm].name : '' };
  const out = S.e ? REP.bankTest(W, S, m) : REP.bankOrigin(W, S, m); out.media.forEach(h => CR.headline(W, h, 'rep'));
  W.live = null; LM = null; RM = null; clearTimeout(liveT);
  if (S.e) { const t = RJ.tour(W); out.news.push(...t.news); t.media.forEach(h => CR.headline(W, h, 'rep')); }
  out.news.forEach(news); O = { kind: 'repnight', r: { ...r, news: out.news, next: S.e ? RJ.due(W) : '' } }; if (r.us > r.th) SND.cheer(true); persist(); render();
}
function finishLive() {
  if (W.live.kind === 'scn') return finishScenario();
  if (W.live.kind === 'rep') return finishRep();
  const L = W.live, m = LM, s = summary(m);
  const trial = L.kind === 'trial';
  const us = usSide(), me = m.t[us], them = m.t[1 - us];
  const tries = Object.entries(m.ps).filter(([, x]) => x.side === us && x.tries).map(([id, x]) => `${W.players[id].name.split(' ').slice(1).join(' ')}${x.tries > 1 ? ' ' + x.tries : ''}`).join(', ');
  const motm = s.motm ? W.players[s.motm].name : '';
  W.reports = [{ label: L.label, home: L.home, away: L.away, hs: s.hs, as: s.as, gp: s.gp, motm, tries }, ...(W.reports || [])].slice(0, 6);
  W.live = null; LM = null; clearTimeout(liveT);
  if (trial) {
    applyMatch(W, m, { trial }).forEach(news);
    news(`Trial: ${me.name} ${me.score}, ${them.name} ${them.score}.${motm ? ` Best on ground: ${motm}.` : ''}`);
    W.trialWeek = W.week; O = null; toast('Trial done. The squad got a useful hit-out.'); persist(); render(); return;
  }
  const [res, gameImp] = IMP.track(W, `${me.name} ${me.score}, ${them.name} ${them.score}`, weekLabel(), () => LOOP.recordUser(W, L.fix, m));
  W.pending = res; // the rest of the week runs after the press conference
  news(`${L.label}: ${me.name} ${me.score}, ${them.name} ${them.score}.${motm ? ` Best on ground: ${motm}.` : ''}`);
  res.news.forEach(news);
  O = { kind: 'press', press: PR.question(W, res), res, imps: [gameImp] };
  if (DG.isOn(W, 'media')) return doWeek(res, [DG.press(W, O.press)?.imp, gameImp]);
  persist(); render();
}
// The end of the season: the party first if you won it, then the year in review.
const lookBack = () => (premiers(W, compOf()) === W.userClub ? { kind: 'champs', back: { kind: 'yearbook' } } : { kind: 'yearbook' });
// Finish the week: everyone else plays, then results.
function doWeek(res, imps) {
  const fin = W.phase === 'finals', played = fin ? W.fweek : compRound(W, compOf());
  W.pending = null;
  const r = LOOP.week(W, res);
  r.news.forEach(news);
  if (r.cup) { O = { kind: 'cupnight', res, news: r.news }; if (res.for > res.against && (res.cup.k === 4 || res.cup.k < 0)) SND.cheer(true); persist(); render(); return; }
  JOBS.weekly(W).news.forEach(news); MEDIA.weekly(W); MEDIA.scanContracts(W);
  if (r.sacked) W.sacked = { season: W.season, why: `Board confidence fell to ${Math.round(W.board.conf)}.` };
  O = fin ? { kind: 'round', fw: played, just: true } : { kind: 'round', r: played, just: true, voices: !!res };
  O.imps = (imps || []).filter(Boolean);
  if (W.phase === 'post') { const end = lookBack(); if (end.kind === 'champs') { O = end; SND.cheer(true); } else O.back = end; }
  if (W.sacked) O = { kind: 'sacked' }; if (LAST.isOver(W)) O = { kind: 'lastday' };
  persist(); render();
}

// ---------- render ----------
const TABS = [['home', 'Home', '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>'], ['inbox', 'Inbox', '<path d="M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h5l1.5 2.5h5L16 13h5"/>'], ['squad', 'Squad', '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .6 3.5 2.2 3.5 5.2"/>'], ['team', 'Match', '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>'], ['scout', 'Transfers', '<path d="M4 8.5h15M15 4.5l4 4-4 4M20 15.5H5M9 11.5l-4 4 4 4"/>'], ['more', 'More', '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>']];
let lastTrigger = null;
const IN_CLAUDE = !!window.claude?.use;
function inboxBadge() { const n = urgent(), u = unread(); return n ? `<span class="nbadge" aria-label="${n} need you">${n > 9 ? '9+' : n}</span>` : u ? '<span class="nbadge dot" aria-label="New news"></span>' : ''; }
function render() {
  if (W.scn && !O) { W = { ...W, userClub: null }; location.reload(); return; } // out of the scenarios: your career comes back as it was saved
  SC.clearViewCache();
  if (lastO && $('#overlay').firstElementChild) lastO.y = $('#overlay').firstElementChild.scrollTop; // so Back lands where you were
  const started = !!W.userClub;
  if (started && S.tab === 'inbox') { const pl = PLE.ensure(W); if (S.inboxNew == null) S.inboxNew = unread(); pl.seenN = pl.newsN || 0; const g = DG.ensure(W); S.dgNew = (S.dgNew || 0) + (g.new || 0); g.new = 0; } else { S.inboxNew = null; S.dgNew = 0; }
  setCurrency(started ? (club().fk || club().gender) : 'M');
  clubTheme(started ? club() : null);
  document.body.classList.toggle('onboard', !started);
  $('#top').innerHTML = started ? topBar() : '<b>RL Manager</b>';
  $('#tabs').innerHTML = started ? TABS.map(([k, l, ic], i) => `<button data-tab="${k}" title="${l} (${i + 1})" ${S.tab === k ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg>${l}${k === 'inbox' ? inboxBadge() : ''}</button>`).join('') : '';
  $('#view').dataset.tab = started ? S.tab : 'start';
  $('#view').innerHTML = W.scn ? '' : !started ? viewStart() : S.tab === 'home' ? viewHome() : S.tab === 'inbox' ? viewInbox() : S.tab === 'squad' ? viewSquad() : S.tab === 'team' ? viewTeam() : S.tab === 'scout' ? viewScout() : viewMore();
  if (started && trail.length) { const bk = $('#view .back[data-more=""],#view .back[data-bclub=""]'); if (bk) bk.textContent = `‹ ${trail.at(-1).n || 'Back'}`; }
  const ov = $('#overlay'), wasOpen = ov.dataset.k || '', nowKey = O ? O.kind + (O.id || O.i || '') + (O.pick || '') : '';
  if (O?.kind === 'match' && wasOpen === 'match' && LM) updateMatch(true); else {
    const top = !nowKey ? 0 : nowKey === wasOpen ? ov.firstElementChild?.scrollTop : O.y || 0;
    ov.classList.toggle('still', !!nowKey && nowKey === wasOpen); // a sheet slides in when it opens, not again on every tap inside it
    ov.innerHTML = overlay(); if (top) ov.firstElementChild.scrollTop = top;
  }
  ov.dataset.k = nowKey;
  document.body.style.overflow = O ? 'hidden' : '';
  for (const el of [$('#top'), $('#view'), $('#tabs')]) el.inert = !!O || GUIDE.touring(); // keep focus and screen readers inside the sheet
  if (nowKey && nowKey !== wasOpen) ov.querySelector('h1')?.focus({ preventScroll: true });
  else if (!nowKey && wasOpen && lastTrigger) document.querySelector(lastTrigger)?.focus({ preventScroll: true });
  window.claude?.hot?.snapshot?.(() => ({ S }));
  if (wantY != null) { scrollTo(0, wantY); wantY = null; }
  if (O?.kind === 'pic' && !O.on) { O.on = 1; CARD.mount(ov, O.o, toast); }
  lastO = O; syncBack();
  GUIDE.after();
}

// ---------- saving ----------
let saveT = 0;
function persist(now) {
  if (!W.userClub || W.scn) return; // a scenario is never saved
  const ch = CH.check(W); if (ch) news(ch);
  const tr = TR.award(W); if (tr.length) setTimeout(() => toast(TR.say(tr)));
  DG.run(W); // staff deal with what you handed them before you see it
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    saveT = 0;
    const s = SV.pack(W), ok = await SV.saveLocal(s), cloud = await SV.saveCloud(s);
    noteSave(ok, cloud);
    if (S.tab === 'more' && (!S.more || S.more === 'settings') && !O) render();
  }, now ? 0 : 1200);
}
// What happened to the last save. A failure is said out loud: losing a career quietly is the worst thing this game could do.
function noteSave(ok, cloud) {
  const was = saveState.bad;
  if (ok || cloud) saveState = { where: cloud ? 'cloud' : 'local', at: Date.now() };
  else { saveState = { ...saveState, bad: true }; if (!was) toast('Your career could not be saved. Back it up from More, Settings.'); }
  if (!!was !== !!saveState.bad && !O) render();
  if (ok && !asked) { asked = true; SV.keepSafe().then(x => { kept = x; }); }
}
let asked = false, kept = false;
// Save straight away when the tab is hidden or closed, so a quick swipe away on a phone doesn't lose the last change.
const flushSave = () => { if (!saveT || !W?.userClub || W.scn) return; clearTimeout(saveT); saveT = 0; const s = SV.pack(W); Promise.all([SV.saveLocal(s), SV.saveCloud(s)]).then(([a, b]) => noteSave(a, b)); };
addEventListener('pagehide', flushSave);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushSave(); });
function loadSave(s) { trail = []; recent = []; const { w, maxId } = SV.unpack(s); W = w; resetIds(maxId); CR.ensureCareer(W); UNI.ensureUniverse(W); if (W.userClub) DL.ensure(W); O = LAST.isOver(W) ? { kind: 'lastday' } : W.sacked ? { kind: 'sacked' } : null; }
const news = text => { const pl = PLE.ensure(W); pl.newsN = (pl.newsN || 0) + 1; W.inbox = W.inbox || []; W.inbox.unshift({ when: weekLabel(), text }); W.inbox.length = Math.min(W.inbox.length, 60); };
// News, newest first, with each week named once.
const newsList = (L, fresh = 0) => `<ul class="news weeks">${L.map((n, i) => `<li class="${i < fresh ? 'unread' : ''}${i && L[i - 1].when === n.when ? ' same' : ''}">${i && L[i - 1].when === n.when ? '' : `<span class="sub wk">${esc(n.when)}</span>`}${esc(n.text)}</li>`).join('')}</ul>`;
function takeJob(id, applied) {
  const old = club(), nc = W.clubs[id], fired = !!W.sacked;
  STORY.reset(W); if (W.uni) W.uni.deal = null;
  W.userClub = nc.id; W.sacked = null; W.board = null; W.fin = null; CR.ensureCareer(W); W.short = []; W.watch = [];
  { const t = RJ.moved(W); if (t) news(t); } JOBS.moved(W); delete W.pl?.time; delete W.pl?.bet; delete W.pl?.venue; DL.changedClub(W);
  { const m = UNI.changedClub(W, old.id); m.news.forEach(news); m.media.forEach(h => CR.headline(W, h)); W.uni.brief = null; W.uni.star = null; UNI.note(W, 'job', fired ? `Sacked by ${old.name}. ${nc.name} gave you another chance.` : `Left ${old.name} for ${nc.name}.`); }
  autoPick(W, nc.id); news(`You've been appointed head coach of ${nc.name}, after leaving ${old.name}.`); CR.headline(W, applied ? `${nc.short} poach ${old.short} coach` : `${nc.short} appoint former ${old.short} coach`);
  setCurrency(nc.fk || nc.gender);
  trail = []; recent = []; O = null; S.tab = 'home'; S.more = null; toast(`Welcome to ${nc.name}.`); O = { kind: 'deal', opts: VO.dealOptions(W) }; persist();
}
const savedName = () => { try { return localStorage.getItem('rlm.coach') || ''; } catch { return ''; } };
function beginCareer() {
  const you = { n: (O.name || '').trim().slice(0, 28) || 'Coach', past: O.past };
  try { localStorage.setItem('rlm.coach', you.n === 'Coach' ? '' : you.n); } catch {}
  if (W.userClub) { UNI.ensureUniverse(W).you = you; O = null; toast('Noted.'); persist(); render(); return; } // a career from before backgrounds existed
  if (O.draft && !O.drafted) { O = { ...O, kind: 'draft', D: PD.start(W, O.club, W.comps.find(c => c.id === W.clubs[O.club].comp)), pos: '', sel: '' }; render(); $('#overlay').firstElementChild.scrollTop = 0; return; }
  W.userClub = O.club; SC.ensureScouting(W); CR.ensureCareer(W); STAFF.ensure(W);
  setCurrency(club().fk || club().gender); // amounts in the brief and the promises are written as text
  const lines = VO.begin(W, you); if (O.chal && !O.draft) CH.start(W, O.chal);
  if (O.draft) { const d = W.uni.draft, [c, id] = d.first; UNI.note(W, 'job', `Picked a squad in the great player draft, from ${ord(d.spot)} in the order.`); CR.headline(W, `${W.clubs[c].short} take ${W.players[id].name} with the first pick of the draft`); }
  const op = indexed(W, () => DL.openMarket(W, true)); lines.push(...op.news); op.media.forEach(h => CR.headline(W, h, 'transfer')); S.tab = 'home';
  news(`You've been appointed head coach of ${club().name}.`); lines.forEach(news);
  NEW.done('coach'); GUIDE.freshCareer(); O = { kind: 'deal', first: true, opts: VO.dealOptions(W) }; scrollTo(0, 0); persist(); render();
}
// ---------- going back ----------
const closable = () => !['sacked', 'lastday', 'press', 'simming', 'draft'].includes(O?.kind) && !(O?.kind === 'deal' && O.first);
function closeSheet() { O = O?.back || (LAST.isOver(W) ? { kind: 'lastday' } : W?.sacked ? { kind: 'sacked' } : null); if (O?.kind === 'capfix') O.plans = CF.plans(W, O.keep); }
// Opens a card and remembers both the sheet underneath and the list it came from.
function openPlayer(id, from) {
  recent = [id, ...recent.filter(x => x !== id)].slice(0, 5);
  if (O?.back?.kind === 'player' && O.back.id === id) { O = O.back; return; } // back to the card you came from, not a second copy
  const list = [...new Set([...(from?.closest('tbody,ul,ol')?.querySelectorAll('[data-player]') || [])].map(x => x.dataset.player))];
  O = { kind: 'player', id, list, back: O?.kind === 'player' ? O.back : O };
}
// The phone's back gesture: put a sheet away first, then retrace your steps, then Home.
initBack(() => !!W?.userClub && (!!O || S.tab !== 'home'), () => {
  if (SIM || GUIDE.touring()) return;
  if (O?.kind === 'match') return act('leavematch');
  if (O) { if (O.pick) O.pick = null; else if (closable()) closeSheet(); }
  else if (!goBack()) { S.tab = 'home'; S.more = null; scrollTo(0, 0); }
  render();
});
const ask = (title, body, okLabel, run, danger) => { O = { kind: 'confirm', title, body, okLabel, run, danger }; };

// ---------- events ----------
function act(name) {
  if (['week', 'startseason', 'bye', 'pendingweek', 'newseason', 'playlive', 'quick', 'skipseason'].includes(name)) trail.forEach(t => { t.o = null; }); // the world is about to move on, so old sheets go
  const c = W.userClub && club();
  if (name === 'bepro') { flushSave(); try { localStorage.setItem('rlm.mode', 'pro'); } catch { toast('This browser will not save the switch.'); return; } setTimeout(() => location.reload(), 60); return; }
  if (name === 'find') { O = { kind: 'find', q: '', back: null }; render(); if (matchMedia('(pointer: fine)').matches) $('#findq')?.focus(); return; }
  if (name === 'reroll') { W = newWorld(); toast('New world. Same clubs, different fates.'); render(); return; }
  if (name === 'you') { O = { kind: 'you', name: savedName(), past: 'bush' }; render(); return; }
  if (name === 'deal') { O = { kind: 'deal', opts: VO.dealOptions(W) }; render(); return; }
  if (name === 'allnew') { NEW.done('coach'); S.tab = 'more'; S.more = 'help'; render(); document.getElementById('newlist')?.scrollIntoView(); return; }
  if (name === 'seennew') { NEW.done('coach'); render(); return; }
  if (name === 'begincareer') return beginCareer();
  if (name === 'night') { O = { kind: 'night', step: 0 }; render(); return; }
  if (name === 'envelope') { O.step++; if (O.step >= AW.nightSteps(W.aw.c).length - 1) { if (!W.aw.open && W.phase === 'post') CR.headline(W, `${AW.winner(W, W.aw.c).p.name} named ${compById(W.aw.c).short || W.aw.c} player of the year`, 'award'); W.aw.open = 1; persist(); } render(); $('#overlay .sheet')?.scrollTo(0, 0); return; }
  if (name === 'lastday') { ask('Retire from coaching?', 'You get your farewell, and this career ends. You can come back, but they will not let you forget it.', 'Retire', () => { LAST.finish(W); O = { kind: 'lastday' }; persist(); render(); }); render(); return; }
  if (name === 'lastback') { LAST.comeBack(W); O = W.sacked ? { kind: 'sacked' } : null; toast('Welcome back. That did not take long.'); persist(); render(); return; }
  if (name === 'lastnew') return SH.full('coach') ? act('newgame') : shelf('park:');
  if (name === 'switch') { if (SWI.due(W)) O = { kind: 'switch', id: 0 }; render(); return; }
  if (name === 'ddopen') { LC.begin(W); O = { kind: 'dday' }; persist(); render(); return; }
  if (['ddyes', 'ddno', 'ddpush'].includes(name)) { const m = name === 'ddpush' ? LC.push(W) : name === 'ddyes' ? LC.yes(W) : LC.no(W); O = { kind: 'dday', msg: m || '' }; persist(); render(); $('#overlay .sheet')?.scrollTo(0, 0); return; }
  if (name === 'swpass') { SWI.pass(W); O = null; persist(); render(); return; }
  if (name === 'nines') { if (NN.due(W)) O = { kind: 'nines', id: 0 }; render(); return; }
  if (name === 'camp') { if (CAMP.due(W)) O = { kind: 'camp', id: 0 }; render(); return; }
  if (name === 'cnight') { if (CN.ready(W)) O = { kind: 'cnight', id: 0 }; render(); return; }
  if (name === 'skill') { O = { kind: 'skill', back: O }; render(); return; }
  if (name === 'yearbook') { O = lookBack(); render(); return; }
  if (name === 'nightdone') { O = null; render(); return; }
  if (name === 'leadmeet') { O = { kind: 'leadmeet' }; render(); return; }
  if (name === 'leadfill') { LE.fillGaps(W); toast('The group is full again.'); persist(); render(); return; }
  if (name === 'offlist') { O = { kind: 'market' }; render(); return; }
  if (name === 'agents') { O = { kind: 'agents' }; render(); return; }
  if (name === 'tradeclub') { O = { kind: 'tradeclub' }; render(); return; }
  if (name === 'bid') { const r = DL.bid(W, W.players[O.id], O.wage, O.years, O.pitch); O.msg = r.msg; O.ok = r.ok; O.done = !!r.done; if (r.done) news(r.msg); persist(); render(); return; }
  if (name === 'capfix') { O = { kind: 'capfix', keep: [], plans: CF.plans(W) }; render(); return; }
  if (name === 'capkeepclear') { O.keep = []; O.plans = CF.plans(W); render(); return; }
  if (name === 'capundo') { loadSave(JSON.parse(O.was)); persist(); O = { kind: 'capfix', keep: [], plans: CF.plans(W) }; toast('Undone. Everyone is back.'); render(); return; }
  if (name === 'director') { O = { kind: 'director', back: O }; render(); return; }
  if (name === 'pullout') { DL.withdraw(W, W.players[O.id]); O.msg = 'You are out of the race.'; O.ok = false; persist(); render(); return; }
  if (name === 'proposetrade') { const r = DL.propose(W, O.d); Object.assign(O, { msg: r.msg, ok: r.ok, done: !!r.done, counter: r.counter || null }); if (r.done) { news(r.msg); O.d = DL.blankDeal(O.d.from); } persist(); render(); return; }
  if (name === 'takecounter') { O.d = O.counter; O.counter = null; O.msg = ''; render(); return; }
  if (name === 'tradeyes' || name === 'tradeno') { const r = DL.answerTrade(W, O.id, name === 'tradeyes'); if (r.done) news(r.msg); if (r.ok && !r.done) { O = O.back || null; toast(r.msg); } else O.msg = r.msg; persist(); render(); return; }
  if (name === 'tradecounter') { const o = W.mk.tr.find(x => x.id === O.id); O = { kind: 'trade', back: O, d: { from: o.from, get: o.get.slice(), give: o.give.slice(), cash: o.cash, keep: 0, eat: 0, when: o.when } }; render(); return; }
  if (name === 'week') {
    const n = LOOP.preWeek(W); n.forEach(news); JOBS.weekly(W).news.forEach(news); MEDIA.weekly(W);
    const sq = squadOf(W, c.id);
    const short = n.find(t => t.length < 110 && !t.startsWith('Scouting')); // the long ones are in the inbox
    toast(short || `Week ${W.week - 1} done. ${sq.filter(available).length} of ${sq.length} available.`);
  } else if (name === 'autopick') { autoPick(W, c.id); toast('Strongest available team named.'); }
  else if (name === 'autofresh') { const was = new Set(dayIds(W, c.id)); autoPick(W, c.id, true); const n = dayIds(W, c.id).filter(id => id && !was.has(id)).length; toast(n ? `Freshest side named, with ${n} change${n === 1 ? '' : 's'}.` : 'Freshest side named. Nobody needed a rest.'); }
  else if (name === 'patch') { const n = patchSheet(W, c.id).length; toast(`${n} change${n === 1 ? '' : 's'} made.`); }
  else if (name === 'startseason') {
    const go = () => { const r = LOOP.startSeason(W); r.news.forEach(news); news(`Round 1 is here. ${c.name} are ready.`); toast('The season starts now.'); persist(); render(); };
    const off = CONFIG.season.offset[c.comp] || 0;
    if (off > 3) { toast(c.comp === 'NRLW' ? 'Playing NRL rounds 1 to 16. The NRLW season starts after them.' : `Playing ${off} weeks of other leagues. Your round 1 comes after them.`); setTimeout(go, 60); return; }
    go(); return;
  }
  else if (name === 'prematch') { const f = userFixture(W); if (!f || f.bye) return; O = { kind: 'prematch', fix: { ...f, kind: f.final || f.cup ? 'final' : 'round', label: fixName(f) } }; }
  else if (name === 'bye') return doWeek(null);
  else if (name === 'pendingweek') return doWeek(W.pending);
  else if (name === 'newseason') {
    if (W.live || W.pending) return;
    const gone = pending(), before = gone.length;
    ask(`Go to ${DL.openDay(W)}?`, `This closes the ${W.season} season. ${before ? `No deal for next season, so they leave: ${gone.slice(0, 6).map(p => p.name).join(', ')}${before > 6 ? ` and ${before - 6} more` : ''}. ` : ''}Players age a year, juniors arrive, veterans may retire, and agreed transfers go through.`, 'Continue',
      () => { const yr = LOOP.newSeason(W); (yr.news || []).forEach(news); news(`Welcome to the ${W.season} pre-season. The board wants you to ${W.board.goal.toLowerCase()}.`); S.tab = 'home'; O = { kind: 'market', day: true }; persist(); render(); });
  }
  else if (name === 'repoffer') { if (W.rep?.offer) O = { kind: 'repoffer' }; }
  else if (name === 'repcamp') { const S = !W.live && !W.pending && RJ.now(W); if (S) O = { kind: 'repcamp', S, tac: RJ.job(W).tac || defaultTactics() }; }
  else if (name === 'trial') O = { kind: 'trial' };
  else if (name === 'training') O = { kind: 'training', back: O?.kind === 'prematch' ? O : null };
  else if (name === 'gotactics') goTo({ tab: 'team', teamView: 'tactics', tacView: 'style' });
  else if (name === 'playlive' || name === 'quick') {
    const f = O.fix; clearTimeout(liveT);
    return openLive({ kind: f.kind, fix: f.kind === 'trial' ? null : f, home: f.home, away: f.away, seed: f.kind === 'trial' ? `${W.seed}|trial|${W.season}|${W.week}` : matchSeed(W, f), label: f.label, quick: name === 'quick' });
  }
  else if (name === 'resume') { if (!LM) restoreLive(); if (!LM) { render(); return; } O = { kind: 'match', speed: S.speed || 'normal', paused: true, trial: W.live.kind === 'trial' }; render(); return; }
  else if (name === 'sound') { SND.setSound(!SND.soundOn()); document.querySelector('.snd')?.setAttribute('aria-pressed', SND.soundOn()); crowd(); return; }
  else if (name === 'pause') { SND.level(0); O.paused = true; persist(true); updateMatch(); return; }
  else if (name === 'uncall') { bench({ type: 'uncall' }); return; }
  else if (name === 'asksoff') { if (performance.now() - askedAt < 400) return; BX.setAsks(false); input(LM, { type: 'asks', side: usSide(), on: false }); toast('Your assistant has it from here. Turn it back on under Shout.'); carryOn(); return; }
  else if (name === 'play') { O.paused = false; updateMatch(); schedule(); return; }
  else if (name === 'secondhalf') { step(LM); W.live.plays = LM.plays; O.paused = false; updateMatch(true); schedule(); return; }
  else if (name === 'simend') { clearTimeout(liveT); if (HL.active()) HL.stop(); SND.level(0); O.box = null; if (LM.coach >= 0) input(LM, { type: 'auto', side: usSide() }); runTo(LM); W.live.inputs = LM.inputs; W.live.plays = LM.plays; persist(true); S.mview = 'stats'; updateMatch(true); return; }
  else if (name === 'hlreel') { const all = HL.reel(LM, true); showClips(all.length ? all : HL.reel(LM, false)); return; }
  else if (name === 'hlpause') { HL.pause(); return; }
  else if (name === 'hlskip') { HL.skip(); return; }
  else if (name === 'hlclose') { HL.stop(); updateMatch(true); schedule(); crowd(); return; }
  else if (name === 'hlcam') { HL.setCam(HL.prefs().cam === 'tv' ? 'behind' : 'tv'); return; }
  else if (name === 'hlopen') { O.hlOpen = !O.hlOpen; updateMatch(); return; }
  else if (name === 'hlscores') { HL.setPref('scores', !HL.prefs().scores); updateMatch(); return; }
  else if (name === 'leavematch') { clearTimeout(liveT); SND.level(0, 0.3); if (HL.active()) { const again = LM?.done; HL.stop(); if (again) { updateMatch(true); return; } } if (LM?.done) return finishLive(); if (W.scn) { LM = null; return openScenarios(); } O = null; persist(true); render(); toast('Match paused. Resume it from Home.'); return; }
  else if (name === 'ftcontinue') return finishLive();
  else if (name === 'scenarios') return openScenarios();
  else if (name === 'usedraft' || name === 'nodraft') { O.draft = name === 'usedraft'; render(); return; }
  else if (name === 'draftpick' || name === 'draftauto') { if (name === 'draftauto') PD.auto(W, O.D); else if (!PD.pick(W, O.D, O.sel)) return; O.sel = O.pos = ''; if (PD.over(O.D)) { PD.finish(W, O.D); O.rank = O.D.order.map(strength).sort((a, b) => b - a).indexOf(strength(O.club)) + 1; } render(); $('#overlay').firstElementChild.scrollTop = 0; return; }
  else if (name === 'draftstop') { O = { ...O, kind: 'you', D: null }; render(); return; }
  else if (name === 'draftdone') { O = { ...O, kind: 'you', D: null, drafted: true }; return beginCareer(); }
  else if (name === 'submitoffer' || name === 'finaloffer') {
    const pl = W.players[O.id];
    const res = HG.deal(W, pl, O.mode || 'renew', O.wage, O.years, O.game, name === 'finaloffer');
    Object.assign(O, { msg: res.msg, ok: res.ok }); if (res.ok) { news(res.msg); MEDIA.contract(W, pl, 'signed', { newbie: O.mode === 'rival' || O.mode === 'fa' }); }
  } else if (name === 'confirm') { const f = O.run; O = null; f(); scrollTo(0, 0); return; }
  else if (name === 'skipseason') {
    if (W.live) { toast('Finish the match in progress first.'); return; }
    ask(`Sim to ${W.season + 1}?`, 'Plays out the rest of this season with quick results, then moves to next pre-season. Contracts nobody has renewed will end.' + (DOF.isOn(W) ? ` ${DOF.who(W).name} keeps handling contracts, without stopping for your sign-off.` : ''), 'Sim season',
      () => {
        if (W.pending) LOOP.week(W, W.pending), W.pending = null;
        if (W.phase === 'pre') LOOP.startSeason(W);
        let g = 0; while (W.phase !== 'post' && g++ < 80) { const f = userFixture(W); if (f && !f.bye && sheetIssues(W, W.userClub).length) autoPick(W, W.userClub); LOOP.week(W, f && !f.bye ? LOOP.quickUser(W) : null); JOBS.weekly(W); MEDIA.weekly(W); DG.run(W, true); }
        W.sacked = null; W.reports = []; const yr = LOOP.newSeason(W); (yr.news || []).forEach(news); news(`Welcome to the ${W.season} pre-season.`); O = { kind: 'market', day: true }; persist(); render();
      });
  } else if (name === 'newgame') {
    ask('Start a new career?', `This deletes the career you are playing ${IN_CLAUDE ? 'on this device and in your Claude account' : 'in this browser'}. To keep it, go back and put it away instead.`, 'Delete and start again',
      async () => { clearTimeout(saveT); saveT = 0; await SV.clearLocal(); await SV.clearCloud(); W = newWorld(); S.tab = 'home'; saveState = { where: '', at: 0 }; render(); }, true);
  } else if (name === 'copy') {
    navigator.clipboard?.writeText(O.text).then(() => { backedUp(); toast('Save copied.'); }, () => { $('#exp').select(); toast('Select all and copy the text.'); });
    return;
  } else if (name === 'savefile') { saveFile(O.text); return;
  } else if (name === 'doimport') {
    SV.importString(O.file || $('#imp').value).then(s => { loadSave(s); leagueNote(); O = null; S.tab = 'home'; Promise.all([SV.saveLocal(s), SV.saveCloud(s)]).then(([a, b]) => noteSave(a, b)); toast(`Loaded your ${club().short} career.`); render(); })
      .catch(e => { O.file = null; O.err = e.message || 'That save couldn\'t be read.'; render(); });
    return;
  }
  persist(); render();
}

document.addEventListener('change', async e => {
  const pick = e.target.dataset; if (pick.pickscope !== undefined || pick.pickpos !== undefined) { if (pick.pickscope !== undefined) S.scScope = e.target.value; else S.scPos = e.target.value; $('#results').innerHTML = searchResults(); return; }
  if (e.target.id !== 'impf' || O?.kind !== 'import') return;
  const f = e.target.files?.[0]; if (!f) return;
  O.file = await f.text(); act('doimport');
});
document.addEventListener('click', e => {
  if (SIM) { const b = e.target.closest('[data-act="simstop"]'); if (b) { SIM.stop = true; b.disabled = true; } return; }
  const b = e.target.closest('button,tr[data-player],tr[data-club]'); if (!b || b.disabled) return;
  const d = b.dataset; hush();
  if (d.jump) { document.getElementById(d.jump)?.scrollIntoView({ block: 'start' }); return; }
  GUIDE.tapped(d);
  if (d.guide) return GUIDE.act(d.guide, d.v);
  if (['playlive', 'play', 'secondhalf', 'hlreel', 'hlpause', 'sound'].includes(d.act) || d.clip || O?.kind === 'match') SND.unlock(); // phones only start sound from a tap
  if (!O && !b.closest('#overlay')) { const k = Object.keys(d)[0]; lastTrigger = k ? `[data-${k.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}="${CSS.escape(d[k])}"]` : null; }
  if (d.tab === 'club') { leave(); S.tab = 'squad'; S.squadView = 'contracts'; S.more = null; S.sort = { k: 'wage', d: -1 }; O = null; scrollTo(0, 0); }
  else if (d.tab) {
    const main = b.closest('#tabs'); if (main) trail = []; else leave();
    if (main && S.tab === d.tab) { S.squadView = 'players'; S.teamView = 'sheet'; S.scView = 'market'; S.filter = 'all'; } // a second tap goes back to the first page of that tab
    S.tab = d.tab; S.more = null; S.sort = { k: 'rt', d: -1 }; O = null; scrollTo(0, 0);
  }
  else if (d.kit) kitTap(d.kit);
  else if (d.tip) { TP.tip(W, compOf(), d.tip); persist(); }
  else if (d.seg) {
    if (d.go) { leave(); S.tab = d.go; S.more = null; O = null; scrollTo(0, 0); }
    if (d.seg === 'theme') { try { d.v ? localStorage.setItem('rlm.theme', d.v) : localStorage.removeItem('rlm.theme'); } catch {} applyTheme(); }
    else if (d.seg === 'swipe') setSwipe(d.v === 'on');
    else if (d.seg === 'hints') GUIDE.setHints(d.v === 'on');
    else if (d.seg === 'mode') { S.mode = d.v; W = newWorld(); }
    else if (d.seg === 'years') { O.years = +d.v; O.msg = ''; }
    else if (d.seg === 'hl') { HL.setMode(d.v); if (!HL.active()) updateMatch(); return; }
    else if (d.seg === 'speed') { O.speed = S.speed = d.v; updateMatch(true); schedule(); return; }
    else if (d.seg === 'chgView') { S.chgView = d.v; updateMatch(true); return; }
    else if (d.seg === 'mview') {
      S.mview = d.v; O.subOff = null;
      // The match waits while you make changes, and carries on when you look at something else.
      if (d.v === 'changes') { if (!LM.done && LM.phase !== 'ht' && !O.paused) { clearTimeout(liveT); O.paused = O.held = true; } }
      else if (O.held) { O.held = false; if (O.paused && !LM.done && LM.phase !== 'ht') { O.paused = false; schedule(); } }
      updateMatch(true); return;
    }
    else if (d.seg === 'rside') { S.rside = d.v; updateMatch(true); return; }
    else if (d.seg === 'instr') { const t = club().tac || (club().tac = defaultTactics()); t.instr = t.instr || {}; if (d.v) t.instr[O.id] = d.v; else delete t.instr[O.id]; persist(); }
    else if (d.seg === 'rjview') O.view = d.v;
    else S[d.seg] = d.v;
    if (d.seg === 'teamView' && d.v === 'fixtures') { render(); const now = $('.fixtures [aria-current=true]'); if (now && now.getBoundingClientRect().bottom > innerHeight - 80) now.scrollIntoView({ block: 'center' }); return; }
    if (d.seg === 'browseComp') S.browseClub = null;
    if (d.seg === 'ocomp' || d.seg === 'browseComp') window.scrollTo(0, 0);
  }
  else if (d.pick) {
    O = { kind: 'you', club: d.pick, name: savedName(), past: ['legend', 'teacher', 'analyst', 'firebrand', 'bush', 'dealer'][Math.floor(Math.random() * 6)] };
  }
  else if (d.past) O.past = d.past;
  else if (d.chal !== undefined) O.chal = d.chal;
  else if (d.rjslot) O = { ...O, i: +d.rjslot, back: { ...O, i: undefined } };
  else if (d.rjpick) { RJ.pick(W, O.S, O.i, d.rjpick); O = { ...O, S: RJ.now(W), i: undefined, back: null }; persist(); }
  else if (d.rjtac) { O.tac = RJ.job(W).tac = { ...O.tac, [d.rjtac]: d.v }; persist(); }
  else if (d.rj) {
    if (d.rj === 'live' || d.rj === 'quick') return openRep(d.rj === 'quick');
    if (d.rj === 'yes') { const j = RJ.accept(W); if (j) { news(`You are the new coach of ${RJ.title(j)}.`); CR.headline(W, `${club().short} coach takes the ${RJ.title(j)} job`, 'rep'); toast(`You coach ${RJ.title(j)}.`); } O = null; }
    else if (d.rj === 'no') { RJ.decline(W); O = null; toast('You turned it down.'); }
    else if (d.rj === 'auto') { delete RJ.job(W).sheet; O = { ...O, S: RJ.now(W) }; toast('Strongest available side named.'); }
    else if (d.rj === 'quit') { const t = `Stand down as ${RJ.title(RJ.job(W))} coach?`; ask(t, 'Someone else will pick the side from now on.', 'Stand down', () => { news(RJ.resign(W)); O = null; persist(); render(); }, true); }
    persist();
  }
  else if (d.race) O = { kind: 'race', id: d.race, back: O && ['player', 'market'].includes(O.kind) ? O : null };
  else if (d.tradein) O = { kind: 'tradein', id: +d.tradein };
  else if (d.tradefor) { const p = W.players[d.tradefor]; O = { kind: 'trade', back: O?.kind === 'player' ? O : null, d: { ...DL.blankDeal(p.contract.clubId, [p.id]), when: DL.canNow(W) ? 'now' : 'end' } }; }
  else if (d.tradeout) O = { kind: 'tradeclub', give: d.tradeout, back: O?.kind === 'player' ? O : null };
  else if (d.tradeclub) O = { kind: 'trade', back: O.back || null, d: { ...DL.blankDeal(d.tradeclub, [], O.give ? [O.give] : []), when: DL.canNow(W) ? 'now' : 'end' } };
  else if (d.block) { const on = DL.toggleBlock(W, W.players[d.block]); toast(on ? 'Word is out. Offers may come in the next few weeks.' : 'Taken off the trade list.'); persist(); }
  else if (d.tpick) { O.d = { ...O.d, [O.pick]: [...O.d[O.pick], d.tpick] }; O.pick = null; O.msg = ''; O.counter = null; }
  else if (d.tdrop) { O.d = { ...O.d, get: O.d.get.filter(x => x !== d.tdrop), give: O.d.give.filter(x => x !== d.tdrop) }; O.msg = ''; O.counter = null; O.done = false; }
  else if (d.tcash) { const st = curStep() * 10, v = O.d.cash + (+d.tcash) * st; O.d = { ...O.d, cash: Math.abs(v) < st / 2 ? 0 : v }; O.msg = ''; O.counter = null; }
  else if (d.dl) { if (d.dl === 'pick') O.pick = d.v; else if (d.dl === 'years') O.years = +d.v; else if (d.dl === 'pitch') O.pitch = d.v; else O.d = { ...O.d, [d.dl]: d.dl === 'when' ? d.v : +d.v }; if (d.dl !== 'pick') { O.msg = ''; O.counter = null; } }
  else if (d.target) { if (TG.pick(W, +d.target)) toast('Target set.'); persist(); }
  else if (d.skill) { if (CO.learn(W, d.skill)) toast(`${CO.SKILLS[d.skill][1]} learned.`); if (CO.due(W) < 1) O = O?.back || null; persist(); }
  else if (d.deal) { VO.takeDeal(W, O.opts[+d.deal]); toast('The board will remember that.'); O = null; persist(); }
  else if (d.filter) S.filter = d.filter;
  else if (d.design) { O = DZU.start(W, d.design, O, S.draft, foeTac(nextOpp())); render(); DZU.watch(O); return; }
  else if (d.dz) {
    const r = DZU.act(W, O, d.dz, d.v, foeTac(nextOpp()));
    if (r.saved || r.gone) { S.draft = null; O = O.back || null; persist(); } else if (r.kept) { S.draft = null; persist(); }
    if (O?.kind === 'design' && !O.full) S.draft = O.d.id ? null : O.d; // half a play is still there if you leave and come back
    render(); if (r.msg) toast(r.msg); if (r.watch) DZU.watch(O, d.dz === 'watch'); return;
  }
  else if (d.play) { if (!PLAN.togglePlay(W, d.play)) toast('Two plays at most. Take one out first.'); persist(); }
  else if (d.plan) { if (PLAN.loadPlan(W, +d.plan)) toast(`Plan ${'ABC'[+d.plan]} is in place.`); persist(); }
  else if (d.saveplan) { PLAN.savePlan(W, +d.saveplan); toast(`Saved as Plan ${'ABC'[+d.saveplan]}.`); persist(); }
  else if (d.idea) { const t = club().tac || (club().tac = defaultTactics()), l = (O.ideas || []).filter(x => x.g !== d.idea), was = O.ideas?.find(x => x.g === d.idea)?.was || t[d.idea]; t[d.idea] = d.v; O.ideas = [...l, { g: d.idea, v: d.v, was }]; toast(`${MU.TAC_UI[d.idea][0]} set to ${MU.TAC_UI[d.idea][1][d.v].toLowerCase()}.`); persist(); }
  else if (d.ideaundo) { const x = O.ideas[+d.ideaundo]; club().tac[x.g] = x.was; O.ideas = O.ideas.filter(y => y !== x); toast(`${MU.TAC_UI[x.g][0]} back to ${MU.TAC_UI[x.g][1][x.was].toLowerCase()}.`); persist(); }
  else if (d.tac) { const t = club().tac || (club().tac = defaultTactics()); t[d.tac] = d.v; persist(); }
  else if (d.ltac) { input(LM, { type: 'tac', side: usSide(), tac: { [d.ltac]: d.v } }); W.live.inputs = LM.inputs; W.live.plays = LM.plays; persist(); updateMatch(true); return; }
  else if (d.suboff) { O.subOff = O.subOff === d.suboff ? null : d.suboff; updateMatch(true); document.querySelectorAll('.sheet.match,.mbody').forEach(e => { e.scrollTop = 0; }); return; }
  else if (d.box !== undefined) { // the match waits while you choose
    if (!O.box && !O.paused && LM.phase !== 'ht') { clearTimeout(liveT); O.paused = O.boxHeld = true; }
    O.box = d.box || null; if (!O.box) closeBox(); else { updateMatch(); $('#m-ctl .bxh .only')?.focus({ preventScroll: true }); } return;
  }
  else if (d.asks) { const on = d.asks === 'all' ? true : d.asks === 'big' ? 'big' : false; BX.setAsks(on); input(LM, { type: 'asks', side: usSide(), on }); keepLive(); updateMatch(); document.querySelector(`[data-asks="${d.asks}"]`)?.focus({ preventScroll: true }); return; }
  else if (d.shout) { bench({ type: 'shout', k: d.shout, ...(d.id ? { id: d.id } : {}), ...(d.shout === 'lift' ? { x: BX.liftScale(W) } : {}) }); return; }
  else if (d.call) { bench({ type: 'call', k: d.call }); return; }
  else if (d.ans) { if (performance.now() - askedAt < 400) return; input(LM, { type: 'ans', side: usSide(), v: d.ans }); carryOn(); return; }
  else if (d.clip) { const k = LM?.hist.find(x => x.i === +d.clip); if (k) showClips([k]); return; }
  else if (d.subon) { const off = O.subOff; if (!off) return; input(LM, { type: 'sub', side: usSide(), off, on: d.subon }); W.live.inputs = LM.inputs; W.live.plays = LM.plays; O.subOff = null; toast(`${W.players[d.subon].name} is on.`); persist(); updateMatch(true); return; }
  else if (d.event) O = { kind: 'event', id: +d.event };
  else if (d.evc) { const [id, idx] = d.evc.split(':').map(Number), ev = PLE.pending(W).find(e => e.id === id), [r, imp] = IMP.track(W, ev?.title || 'Decision', weekLabel(), () => PLE.resolve(W, id, idx)); if (ev) MEDIA.afterEvent(W, ev, idx); r.news.forEach(news); O = { kind: 'evres', text: r.text, imp }; persist(); }
  else if (d.talkto) O = { kind: 'talkto', id: d.talkto, back: O?.kind === 'player' ? O : null };
  else if (d.dotalk) { const r = PLE.talk(W, W.players[O.id], d.dotalk); O.msg = r.msg; O.ok = r.ok; if (r.ok) news(`${W.players[O.id].name}: ${r.msg}`); persist(); }
  else if (d.train) { const [k, v] = d.train.split(':'); PLAN.setTraining(W, k, v); persist(); }
  else if (d.shed) { O.shed = d.shed === 'none' ? null : d.shed; updateMatch(true); return; }
  else if (d.shedsay) {
    const id = O.shed, x = SHEDS.word(W, LM, usSide(), id, d.shedsay); if (!x) return;
    input(LM, { type: 'word', side: usSide(), id, d: x.d, line: x.line }); setMood(W, W.players[id], x.mood, 'A word at half-time'); W.live.inputs = LM.inputs; W.live.plays = LM.plays; O.shed = null; persist(); updateMatch(true); return;
  }
  else if (d.talk) {
    const us = usSide(), lead = LM.t[us].score - LM.t[1 - us].score, r = PLAN.halfTime(W, d.talk, lead);
    input(LM, { type: 'talk', side: us, kind: d.talk, d: r.d, line: r.line }); W.live.inputs = LM.inputs; W.live.plays = LM.plays; persist(); updateMatch(true); return;
  }
  else if (d.assignnext) { const sc = W.scouts.find(x => x.id === O.sid), nx = nextOpp(); if (!nx) toast('There is no next opponent to follow yet.'); else { sc.as = { t: 'club', v: nx, next: true }; toast(`${sc.name} will follow your next opponent.`); O = null; persist(); } }
  else if (d.role === 'captain') O = { kind: 'leadpick', slot: 'cap' };
  else if (d.role) O = { kind: 'role', role: d.role };
  else if (d.leadpick) O = { kind: 'leadpick', slot: /^\d$/.test(d.leadpick) ? +d.leadpick : d.leadpick };
  else if (d.leadset) { const t = LE.choose(W, O.slot, d.leadset); O = null; if (t) toast(t); persist(); }
  else if (d.leadagenda) { [O.msg, O.imp] = IMP.track(W, 'Leaders meeting', weekLabel(), () => LE.meet(W, d.leadagenda)); persist(); }
  else if (d.leadcall) { O.msg = LE.call(W, W.players[d.leadcall]); O.ok = true; persist(); }
  else if (d.rolepick) { club().tac[O.role] = d.rolepick; O = null; persist(); }
  else if (d.opp) { O = { kind: 'prematch', fix: { kind: 'trial', home: W.userClub, away: d.opp, label: `Pre-season trial` } }; }
  else if (d.round) O = { kind: 'round', r: +d.round };
  else if (d.hire) { const r = SC.hireScout(W, d.hire); toast(r.msg); if (r.ok) { news(r.msg); persist(); } }
  else if (d.fire) { const sc = W.scouts.find(x => x.id === d.fire); ask(`Release ${sc.name}?`, 'They leave straight away and their wage comes off your scouting budget. What they found stays with you.', 'Release scout', () => { SC.releaseScout(W, d.fire); toast(`${sc.name} has left.`); persist(); render(); }, true); }
  else if (d.assign) O = { kind: 'assign', sid: d.assign };
  else if (d.assignclubs) O.clubs = true;
  else if (d.assignto) { const [t, v] = d.assignto.split(':'); const sc = W.scouts.find(x => x.id === O.sid); sc.as = { t, v }; toast(`${sc.name}: ${SC.scopeLabel(W, sc.as)}.`); O = null; persist(); }
  else if (d.scoutp) O = { kind: 'pickscout', pid: d.scoutp, back: O };
  else if (d.scoutby) { const sc = W.scouts.find(x => x.id === d.scoutby); sc.as = { t: 'player', v: O.pid }; toast(`${sc.name} will report on ${W.players[O.pid].name}.`); O = O.back; persist(); }
  else if (d.watch) { const on = SC.toggleList(W, 'watch', d.watch); toast(on ? 'Added to your watch list.' : 'Removed from your watch list.'); persist(); }
  else if (d.cmp) O = { kind: 'compare', a: d.cmp, back: O?.kind === 'compare' ? O.back : O };
  else if (d.cmpb) O = { ...O, b: d.cmpb };
  else if (d.short) { const on = SC.toggleList(W, 'short', d.short); toast(on ? 'Added to your shortlist.' : 'Removed from your shortlist.'); persist(); }
  else if (d.trial) { const r = SC.inviteTrial(W, d.trial); toast(r.msg); persist(); }
  else if (d.signfa) O = { kind: 'offer', mode: 'fa', id: d.signfa, back: O?.kind === 'player' ? O : null };
  else if (d.approach) O = { kind: 'offer', mode: 'rival', id: d.approach, back: O?.kind === 'player' ? O : null };
  else if (d.gomore) goTo({ tab: 'more', more: d.gomore, ...(d.gomore === 'staff' ? { staffView: d.who ? 'who' : 'staff' } : {}) });
  else if (d.page) { if (S.tab === 'more' && !S.more && !O) trail = []; goTo(FIND.PAGES[d.page][3]); if (FIND.PAGES[d.page][4]) O = { kind: FIND.PAGES[d.page][4] }; }
  else if (d.club) goTo({ tab: 'more', more: 'browse', browseClub: d.club });
  else if (d.pstep) O = { kind: 'player', id: d.pstep, back: O.back, list: O.list };
  else if (d.press) {
    const { press, res, imps } = O; let imp = null;
    if (d.press !== 'skip') { const x = IMP.track(W, 'Press conference', weekLabel(), () => PR.answer(W, press, d.press)); imp = x[1]; CR.headline(W, `${club().short} coach: “${x[0][1]}”`, 'press'); }
    return doWeek(res, [imp, ...(imps || [])]);
  }
  else if (d.job) takeJob(d.job);
  else if (d.treat) { const r = MED.treat(W, W.players[d.treat], d.tk); toast(r.msg); if (r.ok) news(r.msg); persist(); }
  else if (d.apply) { const r = JOBS.apply(W, d.apply); toast(r.msg); persist(); }
  else if (d.withdraw) { JOBS.withdraw(W, d.withdraw); toast('Application withdrawn.'); persist(); }
  else if (d.declinejob) { JOBS.decline(W, d.declinejob); toast('Offer declined.'); persist(); }
  else if (d.acceptjob) {
    if (W.live || W.pending) { toast('Finish this week\'s match first.'); return; }
    const nc = W.clubs[d.acceptjob];
    ask(`Take the ${nc.name} job?`, `You leave ${club().name} straight away. ${nc.name}'s squad, salary cap, board and finances become yours, and your shortlist is cleared.`, 'Take the job', () => { takeJob(nc.id, true); render(); });
  }
  else if (d.inboxf) S.inboxF = d.inboxf;
  else if (d.dismiss) {
    const can = attention().filter(x => !x.vital && (!S.inboxF || S.inboxF === 'all' || !attention().some(y => y.cat === S.inboxF) || x.cat === S.inboxF)).map(x => x.key);
    dismiss(d.dismiss === 'all' ? can : [d.dismiss]); if (O) O = O.back || null;
    toast(`Dismissed. Bring ${d.dismiss === 'all' ? 'them' : 'it'} back from the Inbox.`); persist(); render();
    if (e.isTrusted && !e.detail) ($('#view [data-dismiss]') || $('#view [data-undismiss]'))?.focus({ preventScroll: true }); // keyboard users keep their place
    return;
  }
  else if (d.duty) { DG.set(W, d.duty, !!d.v); const h = DG.holder(W, d.duty); toast(d.v ? `${h.name} has it from here.` : 'Back with you.'); persist(); }
  else if (d.signoff) O = { kind: 'signoff', id: d.signoff, back: O?.kind === 'director' ? O : null };
  else if (d.signans) { const r = DOF.answer(W, O.id, d.signans === 'yes'); if (r.done) news(r.msg); toast(r.msg); O = O.back || null; persist(); }
  else if (d.dof) { DOF.setBrief(W, d.dof, d.v); persist(); }
  else if (d.dofgive) { const p = W.players[d.dofgive]; DOF.give(W, p); toast(`${DOF.who(W).name} will handle ${p.name}.`); persist(); }
  else if (d.doftake) { const p = W.players[d.doftake]; DOF.take(W, p); toast(`${p.name}'s talks are yours.`); if (O?.kind === 'signoff') O = DL.canRace(W, p) ? { kind: 'race', id: p.id, back: O.back } : O.back || null; persist(); }
  else if (d.handall) { const L = handable(); L.forEach(f => f()); toast(`Your staff have dealt with ${L.length === 1 ? 'it' : `all ${L.length}`}.`); persist(); }
  else if (d.handev) { const ev = PLE.pending(W).find(x => x.id === +d.handev), x = ev && DG.decide(W, ev); O = x ? { kind: 'evres', ...x } : null; persist(); }
  else if (d.handiv) { const x = DG.interview(W, +d.handiv); O = x?.imp ? { kind: 'evres', ...x, choice: `“${x.choice}”`, text: '' } : null; if (x && !O) toast(`${x.by.name} took that one.`); persist(); }
  else if (d.handtx) { const x = DG.treat(W, W.players[d.handtx]); if (x) toast(x.text); persist(); }
  else if (d.handpress) { const { press, res, imps } = O; return doWeek(res, [DG.press(W, press)?.imp, ...(imps || [])]); }
  else if (d.undismiss) { PLE.ensure(W).hid = []; persist(); }
  else if (d.staffrole) { S.staffRole = d.staffrole; O = { kind: 'staff' }; }
  else if (d.gradejob) { const j = GR.offers(W).find(x => x.id === d.gradejob); if (j) ask(`${j.n}?`, `${j.cost ? `${money(j.cost)} from the bank` : 'The board will not enjoy being asked'}. The club's score goes up by ${j.gain.toFixed(2)}.`, 'Do it', () => { GR.start(W, j.id); persist(); render(); }); }
  else if (d.build) { const n = CONFIG.works.list[d.build].n; ask(`Build: ${n.toLowerCase()}?`, `${money(WORKS.deposit(W, d.build))} now, then the rest of the ${money(WORKS.cost(W, d.build))} over ${CONFIG.works.list[d.build].weeks} weeks. You cannot start another project until it is done.`, 'Start building', () => { const r = WORKS.start(W, d.build); if (r.ok) news(r.msg); toast(r.msg); persist(); render(); }); }
  else if (d.staffhire) { const r = STAFF.hire(W, d.staffhire); if (r.ok) { if (r.pay) CR.payout(W, r.pay); news(r.msg); } toast(r.msg); persist(); }
  else if (d.stafffire) { const x = STAFF.head(W, S.staffRole || 'med'); ask(`Let ${x.name} go?`, `The post stays empty until you hire someone, and ${x.role === 'dof' ? 'contract talks come back to you' : 'an empty post is worse than an average one'}. Payout ${money(Math.round(x.wage / 2))}.`, 'Let go', () => { const r = STAFF.fire(W, d.stafffire); if (r.ok) { CR.payout(W, r.pay); news(r.msg); toast(r.msg); } persist(); render(); }, true); }
  else if (d.iv) O = { kind: 'iv', id: +d.iv };
  else if (d.letgo) O = { kind: 'letgo', id: d.letgo, back: O };
  else if (d.letgoy) { const p = W.players[O.id], imp = IMP.track(W, `${p.name} not re-signed`, weekLabel(), () => letgo(p, d.letgoy))[1]; O = imp ? { kind: 'evres', head: `${p.name} knows`, text: 'There is no new deal. Here is how it went down.', imp, back: O.back } : O.back || null; if (!imp) toast(`${p.name} knows ${p.gender === 'F' ? 'she' : 'he'}'s not staying.`); persist(); }
  else if (d.ivans) {
    if (d.ivans === 'skip') { MEDIA.skip(W, O.id); O = null; toast('You let that one go.'); }
    else { const it = MEDIA.pending(W).find(x => x.id === O.id), [a, imp] = IMP.track(W, it?.title || 'Interview', weekLabel(), () => MEDIA.answer(W, O.id, d.ivans)); O = a && imp ? { kind: 'evres', head: `“${a[1]}”`, text: 'Your answer is in the papers.', imp } : null; if (!O) toast('Your answer is in the papers.'); }
    persist();
  }
  else if (d.mentors) { MG.tidy(W).forEach(news); O = { kind: 'mentors', back: O?.kind === 'player' ? O : null }; }
  else if (d.mentorset) { const r = MG.open(W, d.mentorset); if (r.ok) O = { kind: 'mentees', id: d.mentorset, back: O.back }; else toast(r.msg); persist(); }
  else if (d.mentorkids) O = { kind: 'mentees', id: d.mentorkids, back: O };
  else if (d.mentee) { const t = MG.toggle(W, MG.groups(W).find(g => g.m === O.id), d.mentee); if (t) toast(t); persist(); }
  else if (d.mentorend) { toast(MG.close(W, +d.mentorend)); persist(); }
  else if (d.act === 'mentornew') O = { kind: 'mentorpick', back: O };
  else if (d.act === 'mentorfill') { toast(MG.fill(W)); persist(); }
  else if (d.pic) { const o = d.pic === 'page' ? PAPER.page(W, LM, usSide(), W.live.label, PAPER.title(W.live.fix)) : d.pic === 'flag' ? CARD.flag(W, W.userClub) : CARD.coach(W); if (o) O = { kind: 'pic', o, back: O }; }
  else if (d.draftsel) { O.sel = O.sel === d.draftsel ? '' : d.draftsel; render(); return; }
  else if (d.draftpos !== undefined) { O.pos = d.draftpos; render(); return; }
  else if (d.cnight) { const [k, v] = d.cnight.split(':'); O[k] = v; if (k === 'speech') { O.res = CN.hold(W, O); persist(); } render(); $('#overlay .sheet')?.scrollTo(0, 0); return; }
  else if (d.hgame) { O.game = !O.game; O.msg = ''; }
  else if (d.acfoc) { const [id, k] = d.acfoc.split(':'); AC.setFocus(W, id, k); persist(); }
  else if (d.acup) { const t = AC.setUp(W, d.acup); if (t) toast(t); persist(); }
  else if (d.swsign) { const p = SWI.sign(W, +d.swsign); if (p) { news(`${p.name} leaves ${SWI.sportOf(W, p).toLowerCase()} to play rugby league for you.`); O = { kind: 'player', id: p.id }; persist(); } }
  else if (d.ptlvl) { PTM.setLevel(W, +d.ptlvl); persist(); }
  else if (d.nine) { const v = d.nine; if (v === 'done' || v === 'skip') { if (v === 'skip') NN.skip(W); O = null; } else if (v === 'next') NN.next(W); else if (NN.WAYS[v]) NN.enter(W, v); else NN.choose(W, +v); persist(); render(); $('#overlay .sheet')?.scrollTo(0, 0); return; }
  else if (d.camp) { const r = CAMP.go(W, d.camp); if (r) { O.r = r; persist(); } }
  else if (d.shelf) return shelf(d.shelf);
  else if (d.scn) return openScenario(d.scn);
  else if (d.loans) O = { kind: 'loans' };
  else if (d.loan) O = { kind: 'loan', id: d.loan, back: O?.kind === 'player' ? O : null };
  else if (d.loanto) { const p = W.players[d.pid], o = LN.send(W, p, d.loanto); if (o) { toast(`${p.name} joins ${o.c.name} on loan.`); O = { kind: 'loans' }; persist(); } }
  else if (d.recall) { const p = W.players[d.recall], at = W.clubs[p.contract.clubId].short; LN.back(W, p); toast(`${p.name} is back from ${at}.`); persist(); }
  else if (d.poslist) O = { kind: 'poslist' };
  else if (d.pos) O = { kind: 'posn', id: d.pos, back: O };
  else if (d.postrain) { const r = PT.start(W, W.players[d.pid], d.postrain); toast(r.msg); if (r.ok) { news(r.msg); scrollTo(0, 0); } persist(); }
  else if (d.posstop) { PT.stop(W.players[d.posstop]); toast('Training stopped. Progress is kept.'); persist(); }
  else if (d.posmain) { const p = W.players[d.pid], was = rating(p); if (PT.setMain(W, p, d.posmain)) { const m = `${p.name} is now a ${POSN[p.pos[0]].toLowerCase()} first, rated ${r1(rating(p))} (was ${r1(was)}).`; toast(m); news(m); } persist(); }
  else if (d.impact) O = { kind: 'impact', e: IMP.recent(W)[+d.impact] };
  else if (d.hook) { HK.toggleStop(W, d.hook); persist(); render(); }
  else if (d.simto) { O = { kind: 'simto' }; }
  else if (d.simmode) { SS.setMode(W, d.simmode); persist(); }
  else if (d.simgo) return simAhead(d.simgo);
  else if (d.jobcomp !== undefined) S.jobComp = d.jobcomp;
  else if (d.promote) { const r = SC.promoteJunior(W, W.players[d.promote]); toast(r.msg); if (r.ok) news(r.msg); persist(); }
  else if (d.sort) S.sort = { k: d.sort, d: S.sort.k === d.sort ? -S.sort.d : (d.sort === 'name' ? 1 : -1) };
  else if (d.player) openPlayer(d.player, b);
  else if (d.close && O?.pick) O.pick = null;
  else if (d.close) { if (!closable()) return; closeSheet(); }
  else if (d.slot) O = { kind: 'slot', i: +d.slot };
  else if (d.choose) { const sh = club().sheet, i = O.i, j = sh.indexOf(d.choose); if (j >= 0) sh[j] = sh[i]; sh[i] = d.choose; O = null; persist(); }
  else if (d.offer) O = { kind: 'offer', id: d.offer, back: O?.kind === 'player' ? O : null };
  else if (d.step) { const f = CONFIG.finance[club().fk || W.players[O.id].gender], inc = curStep() * Math.max(1, Math.round(O.wage * 0.02 / 5000)); O.wage = Math.max(f.minWage, O.wage + (+d.step) * inc); // about 2% a tap
    O.msg = ''; }
  else if (d.capkeep) { O.keep.push(d.capkeep); O.plans = CF.plans(W, O.keep); scrollTo(0, 0); }
  else if (d.capdo) {
    const plan = O.plans.list[+d.capdo], was = JSON.stringify(SV.pack(W)), [r, imp] = IMP.track(W, 'Salary cap moves', weekLabel(), () => CF.apply(W, plan));
    r.said.forEach(news); O = { kind: 'capdone', ...r, imp, was }; persist();
  }
  else if (d.release) {
    const p = W.players[d.release], pay = CF.releaseCost(W, p);
    ask(`Release ${p.name}?`, `The club pays out about ${money(pay)} to end the deal early, and the wage comes off your cap.`, 'Release player',
      () => { CF.letGo(W, p); news(`${p.name} has been released.`); toast(`${p.name} released.`); persist(); render(); }, true);
  }
  else if (d.more !== undefined) {
    if (d.more === 'export') { O = { kind: 'export' }; SV.exportString(SV.pack(W)).then(t => { if (O?.kind === 'export') { O.text = t; render(); } }); }
    else if (d.more === 'import') O = { kind: 'import' };
    else if (d.more) goTo({ tab: 'more', more: d.more, browseClub: null });
    else if (!goBack()) { S.more = null; S.browseClub = null; scrollTo(0, 0); }
  }
  else if (d.bclub) goTo({ more: 'browse', browseClub: d.bclub });
  else if (d.bclub === '') { if (!goBack()) { S.browseClub = null; scrollTo(0, 0); } }
  else if (d.act) return act(d.act);
  else return;
  render();
});
document.addEventListener('input', e => {
  if (e.target.id === 'findq' && O) { O.q = e.target.value; $('#findres').innerHTML = FIND.results(W, O.q, recent, badge); }
  if (e.target.id === 'youname' && O) O.name = e.target.value;
  if (e.target.id === 'q') { S.q = e.target.value; const r = $('#results'); if (r) r.innerHTML = searchResults(); }
});
document.addEventListener('keydown', e => {
  if (SIM) return;
  if (e.key === 'Escape' && O && O.kind !== 'match' && !O.first && closable()) { closeSheet(); render(); }
  if (e.key === '/' && !O && W?.userClub && !e.target.matches('input,textarea,select')) { e.preventDefault(); act('find'); }
  if (e.key === 'Enter' && e.target.matches('tr[data-club]')) e.target.click();
  if (e.key === 'Enter' && e.target.matches('tr[data-player]')) { O = { kind: 'player', id: e.target.dataset.player }; render(); }
  // keyboard: 1-5 switch tabs on desktop (ignored while typing or with a sheet open)
  if (!O && W?.userClub && /^[1-6]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest('input,textarea,select,[contenteditable]')) {
    document.querySelector(`#tabs button:nth-child(${e.key})`)?.click();
  }
});

// ---------- boot ----------
initSwipe();
DZU.init(() => O, () => { if (O?.kind === 'design') S.draft = O.d.id ? null : O.d; render(); });
GUIDE.init(() => ({ W, S, O, busy: !!SIM, todo: W?.userClub ? attention().length : 0, swipe: swipeOn(), render, toast, seg, close: () => { O = null; } }));
const leagueNote = () => { if (!W.newLeagues) return; W.newLeagues = false; news('Super League, the Championship, the NSW Cup and the Queensland Cup now run alongside your competition. Players can move between hemispheres, and your reserve players get games in the NSW Cup. See More, Other competitions.'); toast('New leagues added to your save.'); };

async function start(hot) {
  if (hot?.S) S = { ...S, ...hot.S };
  const local = await SV.loadLocal();
  if (local) { try { loadSave(local); saveState = { where: 'local', at: local.savedAt }; } catch { W = null; } }
  if (!W) W = newWorld();
  ensureSeason(W); SC.ensureScouting(W); CR.ensureCareer(W); UNI.ensureUniverse(W); if (W.userClub) DL.ensure(W);
  if (W.sacked) O = { kind: 'sacked' }; if (LAST.isOver(W)) O = { kind: 'lastday' };
  if (W.uni?.first) { delete W.uni.first; O = { kind: 'deal', first: true, opts: VO.dealOptions(W) }; }
  if (W.migrated) { W.migrated = false; news('The game now has a full season with byes, finals and transfers. Your save restarts at this season\'s pre-season with your squad intact.'); toast('Your save moved to the new season format.'); }
  if (W.userClub) leagueNote();
  render();
  // the account copy wins if it is newer (for example, saved on another device)
  try {
    const cloud = await SV.loadCloud();
    if (cloud && (!local || cloud.savedAt > local.savedAt)) { loadSave(cloud); if (W.migrated) { W.migrated = false; news('The game now has a full season with byes, finals and transfers. Your save restarts at this season\'s pre-season with your squad intact.'); } leagueNote(); SV.saveLocal(cloud); saveState = { where: 'cloud', at: cloud.savedAt }; toast('Loaded your latest save from your Claude account.'); render(); }
    else if (cloud) saveState.where = 'cloud';
  } catch (e) { console.warn(e); }
}
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
// iOS stops timers in the background: pause the match and save.
document.addEventListener('visibilitychange', () => { if (document.hidden && HL.active()) HL.pause(true); if (document.hidden && O?.kind === 'match' && LM && !LM.done) { O.paused = true; clearTimeout(liveT); persist(true); updateMatch(); } if (document.hidden) SND.level(0, 0.05); });
