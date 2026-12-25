// Match screen markup. Pure functions of the live match; app.js owns the timer and events.
import { CONFIG } from './config.js?v=20261225000756';
import { weight, title } from './highlights.js?v=20261225000756';
import { SLOT_POS, TACTICS, rateAll, mayCome, icLeft } from './engine.js?v=20261225000756';

const M = CONFIG.match;
const esc = s => String(s ?? '').replace(/s's\b/g, 's\'').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sur = p => { const n = p.name.split(' '); return n.length > 1 ? n.slice(1).join(' ') : p.name; };
export const minute = (m, c = m.clock, h = m.half) => h === 1 ? `${Math.min(40, Math.floor(c / 60) + 1)}'` : c >= M.full ? (m.gp && c > M.full ? `GP ${Math.min(10, Math.floor((c - M.full) / 60) + 1)}'` : `80'`) : `${Math.floor(c / 60) + 1}'`;

export const SPEEDS = [['key', 'Key'], ['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast']];
export const SPEED_MS = { key: 60, slow: 1500, normal: 700, fast: 200 };
export const SPEED_LEVEL = { key: 2, slow: 0, normal: 0, fast: 1 };

export const TAC_UI = {
  attack: ['Attack', { structured: 'Structured', balanced: 'Balanced', expansive: 'Expansive' }, { structured: 'Fewer errors and fewer line breaks. Bends a drifting line back, but runs into a rushing one.', balanced: 'A mix of hit-ups and edge plays. No bad match-ups and no great ones.', expansive: 'More offloads, line breaks and errors. Opens up a rushing line, but a drifting one covers it.' }],
  edge: ['Attacking edge', { left: 'Left', both: 'Both', right: 'Right' }, { left: 'Most edge plays go left.', both: 'Edge plays go either way.', right: 'Most edge plays go right.' }],
  tempo: ['Ruck speed', { patient: 'Patient', balanced: 'Balanced', fast: 'Fast' }, { patient: 'Saves energy and the ball, but gains fewer metres. Good against a side that wrestles, poor against a clean ruck.', balanced: 'Normal speed at the play-the-ball.', fast: 'More metres, but more errors and players tire sooner. Good against a clean ruck, poor against a side that wrestles.' }],
  kicking: ['Kicking game', { territory: 'Territory', balanced: 'Balanced', attacking: 'Attacking' }, { territory: 'Long kicks that pin them deep. Fewer tries from kicks.', balanced: 'Long kicks in your half, attacking kicks near the line.', attacking: 'Bombs and grubbers from further out. More tries, but kicks that miss get run back and you start deeper.' }],
  defence: ['Defensive line', { drift: 'Drift', balanced: 'Balanced', rush: 'Rush' }, { drift: 'Covers the edges and gives up metres. Shuts down expansive sides, but structured ones walk through it.', balanced: 'A steady line. No bad match-ups and no great ones.', rush: 'Stops metres and forces errors, but risks line breaks, penalties and tired legs. Smothers structured sides, but expansive ones get around it.' }],
  ruck: ['Ruck defence', { clean: 'Clean', balanced: 'Balanced', wrestle: 'Wrestle' }, { clean: 'Fewer penalties, but they play the ball faster. Good against patient sides, poor against fast ones.', balanced: 'Normal ruck work.', wrestle: 'Slows their ruck, but gives away more penalties and six-agains. Good against fast sides, poor against patient ones.' }],
  bench: ['Interchanges', { early: 'Early', standard: 'Standard', late: 'Late' }, { early: 'Tired forwards come off sooner.', standard: 'Usual rotation for the forwards.', late: 'Starters stay on longer.' }],
};
export function tacControls(tac, prefix = 'tac') {
  return Object.entries(TAC_UI).map(([g, [label, opts, help]]) => `<div class="tacrow"><span class="fl" id="${prefix}-${g}">${label}</span>
    <div class="seg seg3" role="group" aria-labelledby="${prefix}-${g}">${TACTICS[g].map(v => `<button data-${prefix}="${g}" data-v="${v}" aria-pressed="${tac[g] === v}">${opts[v]}</button>`).join('')}</div>
    <p class="sub">${help[tac[g]]}</p></div>`).join('');
}

// ---------- field strip ----------
// Home always attacks to the right. The ball's x is metres from the attacking side's own line.
export function strip(m, W) {
  const H = W.clubs[m.t[0].clubId], A = W.clubs[m.t[1].clubId];
  const pos = m.poss === 0 ? m.x : 100 - m.x, bx = 10 + Math.max(0, Math.min(100, pos));
  const lines = Array.from({ length: 11 }, (_, i) => `<line x1="${10 + i * 10}" y1="2" x2="${10 + i * 10}" y2="26" stroke="#ffffff${i === 5 ? '99' : '4d'}" stroke-width="${i === 0 || i === 10 ? 0.8 : 0.4}"/>`).join('');
  const dir = m.poss === 0 ? 1 : -1, live = !m.done && m.phase === 'play';
  const team = m.t[m.poss], club = W.clubs[team.clubId];
  const tk = m.tackle < 0 ? 0 : m.tackle;
  const msg = m.done ? 'Full-time' : m.phase === 'ht' ? 'Half-time' : m.phase === 'kickoff' ? 'Kick-off' : `${esc(team.name)} ball · ${m.tackle < 0 ? 'zero tackle' : `tackle ${tk + 1}`} · ${Math.round(100 - m.x)} m out`;
  return `<svg class="strip" viewBox="0 0 120 28" role="img" aria-label="${msg}">
    <rect x="0" y="2" width="120" height="24" rx="2" fill="#2f6b45"/>
    <rect x="0" y="2" width="10" height="24" fill="${H.colours[0]}" opacity=".7"/><rect x="110" y="2" width="10" height="24" fill="${A.colours[0]}" opacity=".7"/>
    ${lines}
    ${live ? `<path d="M${bx} 14 l${dir * 6} 0" stroke="#fff" stroke-width="0.8" marker-end="url(#ah)"/>` : ''}
    <defs><marker id="ah" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6z" fill="#fff"/></marker></defs>
    <circle cx="${bx}" cy="14" r="2.6" fill="${club.colours[0]}" stroke="#fff" stroke-width="0.9"/>
  </svg>
  <div class="stripinfo"><span>${msg}</span>${live ? `<span class="dots" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${i <= tk ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>`;
}

export function scoreboard(m, W, badge, note = '') {
  const [h, a] = m.t;
  const status = m.done ? (m.gp ? 'Full-time (golden point)' : 'Full-time') : m.phase === 'ht' ? 'Half-time' : `${minute(m)} · ${m.gp ? 'Golden point' : m.half === 1 ? '1st half' : '2nd half'}`;
  const men = T => T.on.filter(Boolean).length;
  return `<div class="sb">
    <div class="sbt">${badge(W.clubs[h.clubId])}<span class="sbn">${esc(h.name)}${men(h) < 13 ? ` <span class="tag">${men(h)} men</span>` : ''}</span></div>
    <div class="sbs"><b>${h.score}</b><span aria-hidden="true">–</span><b>${a.score}</b></div>
    <div class="sbt r">${badge(W.clubs[a.clubId])}<span class="sbn">${esc(a.name)}${men(a) < 13 ? ` <span class="tag">${men(a)} men</span>` : ''}</span></div>
    <p class="sbc">${status}${m.wet ? ' · Wet' : m.sky?.k === 'heat' ? ' · Hot' : m.sky && !m.done ? ` · ${esc(m.t[(m.half === 1) === (m.sky.first === 0) ? 0 : 1].name)} have the wind` : ''}${note ? ` · <b>${esc(note)}</b>` : ''}</p></div>`;
}

export function feed(m, level, W) {
  const rows = [], clips = new Map(); // which lines can be watched back
  for (const k of m.hist) if (weight(k)) { let at = -1; for (let i = k.n0; i < k.n1 && at < 0; i++) if (m.log[i].score) at = i; for (let i = k.n0; i < k.n1 && at < 0; i++) if (m.log[i].k >= (k.called ? 1 : 2)) at = i; if (at >= 0) clips.set(at, k); }
  for (let i = m.log.length - 1; i >= 0 && rows.length < 90; i--) {
    const l = m.log[i]; if (l.k < level) continue;
    const col = l.s >= 0 ? W.clubs[m.t[l.s].clubId].colours[0] : 'transparent';
    rows.push(`<li class="k${l.k}${l.score ? ' sc' : ''}" style="--tc:${col}"><span class="min">${minute(m, l.c, l.h)}</span><span class="tx">${esc(l.txt)}</span>${clips.has(i) ? `<button class="watch" data-clip="${clips.get(i).i}" aria-label="Watch: ${esc(title(clips.get(i), m))}, ${minute(m, l.c, l.h)}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z"/></svg></button>` : ''}</li>`);
  }
  return `<ol class="feed">${rows.join('')}</ol>`;
}

export function stats(m) {
  const [h, a] = m.t, poss = h.st.possSecs + a.st.possSecs || 1;
  const row = (label, x, y, fmt = v => Math.round(v)) => {
    const tot = (x + y) || 1;
    return `<div class="srow"><b>${fmt(x)}</b><span>${label}<i class="sbar"><i style="width:${x / tot * 100}%"></i></i></span><b>${fmt(y)}</b></div>`;
  };
  return `<div class="stats">
    ${row('Possession %', h.st.possSecs / poss * 100, a.st.possSecs / poss * 100)}
    <div class="srow"><b>${h.st.comp}/${h.st.sets}</b><span>Completed sets</span><b>${a.st.comp}/${a.st.sets}</b></div>
    ${row('Run metres', h.st.metres, a.st.metres)}
    ${row('Line breaks', h.st.lb, a.st.lb)}
    ${row('Tackles', h.st.tackles, a.st.tackles)}
    ${row('Missed tackles', h.st.missed, a.st.missed)}
    ${row('Errors', h.st.errors, a.st.errors)}
    ${row('Penalties conceded', h.st.pens, a.st.pens)}
    ${row('Six-agains conceded', h.st.six, a.st.six)}
    ${row('Offloads', h.st.offloads, a.st.offloads)}
    ${row('Kick metres', h.st.kickM, a.st.kickM)}
    <div class="srow"><b>${h.used}</b><span>Interchanges used</span><b>${a.used}</b></div>
  </div>`;
}

export function ratings(m, side) {
  rateAll(m);
  const T = m.t[side];
  const ids = Object.keys(m.ps).filter(id => m.ps[id].side === side && m.ps[id].secs > 0).sort((x, y) => m.ps[y].rating - m.ps[x].rating);
  if (!ids.length) return '<p class="empty">No minutes played yet.</p>';
  return `<table class="rt"><thead><tr><th>Player</th><th class="num">Min</th><th class="num">Run m</th><th class="num">Tkl</th><th class="num">Rtg</th></tr></thead><tbody>${ids.map(id => {
    const s = m.ps[id], p = m.P[id];
    const extras = [s.tries ? `${s.tries} tr` : '', s.goals ? `${s.goals} g` : '', s.lb ? `${s.lb} LB` : '', s.err ? `${s.err} err` : '', s.inj ? (s.inj === 'hia' ? 'HIA' : 'Injured') : '', s.binned ? 'Binned' : '', s.sentOff ? 'Sent off' : ''].filter(Boolean).join(' · ');
    return `<tr><td><b>${esc(p.name)}</b><span class="sub">${esc(p.pos[0])}${extras ? ' · ' + extras : ''}</span></td><td class="num">${Math.round(s.secs / 60)}</td><td class="num">${s.metres}</td><td class="num">${s.tk}</td><td class="num"><b>${s.rating.toFixed(1)}</b></td></tr>`;
  }).join('')}</tbody></table>`;
}

// In-match changes: tactics and interchanges for your side.
export function changes(m, us, sel) {
  const T = m.t[us];
  const left = icLeft(T), six = T.bn.named > T.bn.use;
  const cond = id => Math.round(m.ps[id].cond);
  const row = (id, label, attr) => `<li><button ${attr}><span class="grow"><b>${esc(m.P[id].name)}</b> <span class="sub">${label}</span></span><span class="cond ${cond(id) < 65 ? 'bad' : cond(id) < 80 ? 'warn' : ''}">${cond(id)}%</span></button></li>`;
  const on = T.on.map((id, s) => [id, s]).filter(x => x[0]).sort((a, b) => cond(a[0]) - cond(b[0]));
  const used = `${left} of ${T.bn.ic} interchanges left${six ? `, ${T.came.length} of ${T.bn.use} bench players used` : ''}.`;
  const bench = T.bench.length ? `<ul class="pick tight">${T.bench.map(id => row(id, esc(m.P[id].pos.join('/')) + (mayCome(m, T, id) ? '' : ` · ${T.bn.use} already used`), `data-subon="${id}" ${!sel || !left || !mayCome(m, T, id) ? 'disabled' : ''}`)).join('')}</ul>` : '<p class="empty">Nobody left on the bench.</p>';
  if (sel) return `<section class="card"><h2>Who comes on for ${esc(sur(m.P[sel]))}?</h2><p class="sub">${used}</p>${bench}<button class="btn alt" data-suboff="${sel}">Keep ${esc(sur(m.P[sel]))} on</button></section>`;
  return `<section class="card"><h2>Who comes off?</h2><p class="sub">${used} Most tired first. Your assistant makes changes too as players tire.</p>
    <ul class="pick tight">${on.map(([id, s]) => row(id, `${s + 1} · ${SLOT_POS[s]}`, `data-suboff="${id}"`)).join('')}</ul>
    <h3 class="h2pad">Bench</h3>${bench}</section>`;
}

// ---------- highlights ----------
// Highlights sit behind one button beside the speeds, so the match keeps the room.
export const hlBtn = (p, open) => `<button class="only" data-act="hlopen" aria-expanded="${!!open}">Highlights: ${p.mode === 'off' ? 'off' : p.mode.toUpperCase()}</button>`;
export function hlRow(p, seg) {
  return `<div class="hlrow"><span class="fl" id="hl-l">Highlights</span>${seg('hl', [['off', 'Off'], ['2d', '2D'], ['3d', '3D']], p.mode).replace('role="group"', 'role="group" aria-labelledby="hl-l"')}<button class="only" data-act="hlscores" aria-pressed="${p.scores}" ${p.mode === 'off' ? 'disabled' : ''}>Scores only</button></div>`;
}
// While a clip plays, these take the place of the match controls.
export function clipCtl(a, p, seg) {
  const many = a.plays.length > 1 && a.i < a.plays.length - 1;
  return `<div class="hlrow">${seg('hl', [...(a.live ? [['off', 'Off']] : []), ['2d', '2D'], ['3d', '3D']], p.mode === '3d' ? '3d' : '2d').replace('role="group"', 'role="group" aria-label="Highlight view"')}<button class="only" data-act="hlcam" ${p.mode === '3d' && !a.again ? '' : 'disabled'}>Camera: ${p.cam === 'tv' ? 'side' : 'behind'}</button></div>
    <div class="actions"><button class="btn" data-act="hlpause">${a.paused ? 'Play' : 'Pause'}</button><button class="btn alt" data-act="hlskip">${a.again ? 'Skip replay' : many ? 'Next' : a.live ? 'Skip highlight' : 'Skip'}</button>${a.live ? '<button class="btn alt" data-act="simend">Full-time</button>' : '<button class="btn alt" data-act="hlclose">Close</button>'}</div>`;
}
