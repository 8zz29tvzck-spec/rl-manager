// A picture of a career or a premiership, to keep or to send to someone. Drawn on this device and never uploaded.
import { CONFIG } from './config.js?v=20261225000402';
import { esc } from './lifeui.js?v=20261225000402';
import { hexRgb, contrast } from './theme.js?v=20261225000402';
import * as CO from './coach.js?v=20261225000402';
import * as YB from './yearbook.js?v=20261225000402';

const W0 = 1080, H0 = 1350, PAD = 84, INK = '#171614', PAPER = '#f0efea', FONT = 'Archivo, system-ui, sans-serif';
const plural = (n, a, b = a + 's') => (n === 1 ? a : b);

// ---------- what goes on it ----------
// Each returns { id, colours, over, title, line, facts: [[number, label]], names?, foot }
export function pro(w) {
  const P = w.pro, e = P.end, p = w.players.pro, by = {};
  for (const h of p?.history || []) by[h.clubId] = (by[h.clubId] || 0) + (h.g || 0);
  if (p?.ss?.y === w.season && p.history.at(-1)?.season !== w.season) by[p.contract.clubId] = (by[p.contract.clubId] || 0) + p.ss.g;
  const clubs = Object.keys(by).filter(id => w.clubs[id]).sort((a, b) => by[b] - by[a]), c = w.clubs[clubs[0]] || w.clubs[p?.contract.clubId], T = P.tot;
  const facts = [[T.g, plural(T.g, 'Game')], [T.t, plural(T.t, 'Try', 'Tries')], [T.pts, plural(T.pts, 'Point')], [P.titles, plural(P.titles, 'Premiership')], [P.caps.o, plural(P.caps.o, 'Origin')], [P.caps.t, plural(P.caps.t, 'Test')]];
  return { id: 'career', colours: c?.colours, over: `${CONFIG.positions[e?.pos || p?.pos[0]] || 'Player'}${e ? ', retired' : ''}`, title: e?.name || p.name, line: e ? `${e.tier}.` : `${p.age} years old and still going.`, facts, foot: clubs.slice(0, 4).map(id => w.clubs[id].short).join(', ') };
}
export function coach(w) {
  const T = w.uni?.tot || { g: 0, w: 0 }, J = w.pl?.jobs?.hist || [], mine = (k, h) => J.some(x => x.s === h.season && x.c === h[k]), H = w.honours || [];
  const flags = H.filter(h => mine('premiers', h)).length, minor = H.filter(h => mine('minor', h)).length, n = new Set([...J.map(x => x.s), w.season]).size, c = w.clubs[w.userClub];
  const clubs = [...new Set([w.userClub, ...J.map(x => x.c)])].filter(id => w.clubs[id]);
  return { id: 'coach', colours: c.colours, over: `Coach, ${c.name}`, title: w.uni?.you?.n || 'Coach', line: T.g ? `${Math.round(T.w / T.g * 100)}% of games won.` : 'Day one.', facts: [[n, plural(n, 'Season')], [T.g, plural(T.g, 'Game')], [T.w, plural(T.w, 'Win')], [flags, plural(flags, 'Premiership')], [minor, plural(minor, 'Minor premiership')], [CO.state(w).lv, 'Coach level']], foot: clubs.slice(0, 4).map(id => w.clubs[id].short).join(', ') };
}
export function flag(w, id) {
  const x = YB.champs(w, id), c = w.clubs[id]; if (!x) return null;
  return { id: 'premiers', colours: c.colours, over: `${w.season} ${x.comp} premiers`, title: c.name, line: `${x.us}–${x.them} over ${w.clubs[x.opp].name}${x.gp ? ' in golden point' : ''}.`, names: x.side.map(s => s[1]), foot: '' };
}

// ---------- drawing ----------
const wrap = (g, text, max) => { const out = []; let l = ''; for (const word of text.split(' ')) { const t = l ? `${l} ${word}` : word; if (l && g.measureText(t).width > max) { out.push(l); l = word; } else l = t; } return l ? [...out, l] : out; };
// The back page of a paper (paper.js): masthead, headline, the score in club colours, who scored, and two small stories.
function drawPage(g, o, font) {
  const max = W0 - PAD * 2, rule = (y, h = 3) => g.fillRect(PAD, y, max, h), para = (t, x, y, w, lh, n) => { wrap(g, t, w).slice(0, n).forEach((l, i) => g.fillText(l, x, y + i * lh, w)); };
  g.fillStyle = PAPER; g.fillRect(0, 0, W0, H0); g.fillStyle = INK; g.textBaseline = 'alphabetic'; g.textAlign = 'center';
  let px = 92; do { font(800, px); px -= 4; } while (px > 40 && g.measureText(o.over).width > max); g.fillText(o.over, W0 / 2, 132); rule(162); font(500, 28); g.textAlign = 'left'; g.fillText(o.when, PAD, 204, max / 2); g.textAlign = 'right'; g.fillText('Back page. Free with any pie', W0 - PAD, 204, max / 2); rule(224); g.textAlign = 'left';
  let L; px = 176; do { font(800, px, true); L = wrap(g, o.title.toUpperCase(), max); px -= 6; } while (px > 60 && (L.length > 2 || L.some(l => g.measureText(l).width > max)));
  const lh = (px + 6) * 0.95; let y = 250 + (330 - L.length * lh) / 2 + lh * 0.84; for (const l of L) { g.fillText(l, PAD, y, max); y += lh; }
  font(500, 34); para(o.line, PAD, 624, max, 44, 2);
  o.sides.forEach((s, i) => {
    const w = max / 2 - 10, x = PAD + i * (max / 2 + 10), [c1, c2] = s.colours, ink = contrast(hexRgb(c1), [255, 255, 255]) >= 3 ? '#ffffff' : INK; g.fillStyle = c1; g.fillRect(x, 710, w, 250); g.fillStyle = c2; g.fillRect(x, 960, w, 16);
    g.fillStyle = ink; font(700, 40, true); g.fillText(s.name.toUpperCase(), x + 26, 766, w - 52); font(800, 170, true); g.fillText(String(s.score), x + 24, 922); g.fillStyle = INK; font(500, 27); para(`Tries: ${s.tries}.`.replace('Tries: No tries.', 'No tries.'), x, 1016, w, 35, 3);
  });
  rule(1122); o.small.forEach(([h, t], i) => { const w = max / 2 - 24, x = PAD + i * (max / 2 + 24); font(800, 36, true); g.fillText(h, x, 1168); font(500, 24); para(t, x, 1202, w, 31, 4); });
  font(600, 24); g.textAlign = 'right'; g.fillText('RL Manager', W0 - PAD, H0 - 24); g.textAlign = 'left';
}
export async function draw(o) {
  try { await Promise.all([document.fonts.load('800 100px Archivo'), document.fonts.load('500 40px Archivo')]); } catch {}
  const cv = document.createElement('canvas'); cv.width = W0; cv.height = H0;
  const g = cv.getContext('2d'), [c1, c2] = o.colours || ['#1d5c3a', '#ffffff'], ink = contrast(hexRgb(c1), [255, 255, 255]) >= 3 ? '#ffffff' : INK, max = W0 - PAD * 2;
  const font = (w, px, narrow) => { g.font = `${w} ${px}px ${FONT}`; if ('fontStretch' in g) g.fontStretch = narrow ? 'extra-condensed' : 'normal'; };
  if (o.page) { drawPage(g, o, font); return cv; }
  const top = 640;
  g.fillStyle = PAPER; g.fillRect(0, 0, W0, H0);
  g.fillStyle = c1; g.fillRect(0, 0, W0, top); g.fillStyle = c2; g.fillRect(0, top, W0, 26);
  // two bands from the jersey, cut on the angle
  g.save(); g.beginPath(); g.rect(0, 0, W0, top); g.clip(); g.fillStyle = c2; g.globalAlpha = 0.22; for (const x of [760, 930]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 90, 0); g.lineTo(x + 90 - 220, top); g.lineTo(x - 220, top); g.fill(); } g.restore();
  g.fillStyle = ink; g.textBaseline = 'alphabetic';
  font(600, 38); g.fillText(o.over, PAD, PAD + 38, max);
  let px = 170, L; do { font(800, px, true); L = wrap(g, o.title.toUpperCase(), max); px -= 6; } while (px > 40 && (L.length > 3 || L.some(l => g.measureText(l).width > max)));
  const lh = (px + 6) * 0.94; let y = top - 116 - (L.length - 1) * lh; for (const l of L) { g.fillText(l, PAD, y); y += lh; }
  font(500, 42); g.fillText(o.line, PAD, top - 48, max);
  g.fillStyle = INK;
  if (o.names) {
    font(700, 40, true); g.fillText('The names on the trophy', PAD, top + 104); font(500, 34);
    o.names.slice(0, 18).forEach((n, i) => g.fillText(n, PAD + (i % 2) * (max / 2 + 12), top + 164 + (i >> 1) * 48, max / 2 - 12));
  } else o.facts.forEach(([v, t], i) => { const x = PAD + (i % 3) * (max / 3), yy = top + 180 + (i / 3 | 0) * 220; font(800, 124, true); g.fillText(String(v), x, yy, max / 3 - 20); font(500, 32); g.fillText(t, x, yy + 48, max / 3 - 16); });
  g.fillStyle = INK; g.fillRect(PAD, H0 - 118, max, 3); font(600, 32); g.fillText('RL Manager', PAD, H0 - 62);
  if (o.foot) { font(500, 32); g.textAlign = 'right'; g.fillText(o.foot, W0 - PAD, H0 - 62, max - 220); }
  return cv;
}

// ---------- the sheet ----------
const words = o => `${o.over}. ${o.title}. ${o.line} ${o.page ? o.sides.map(s => `${s.name} tries: ${s.tries}`).concat(o.small.map(x => x.join(': '))).join('. ') : o.names ? o.names.join(', ') : o.facts.map(([v, t]) => `${v} ${t.toLowerCase()}`).join(', ')}.`;
export const sheet = o => `<div class="pc"><h1>${o.page ? 'The back page' : 'Your picture'}</h1><div class="cardpic" role="img" aria-label="${esc(words(o))}"></div><div class="dock"><div class="actions"><button class="btn" data-sharepic disabled>Save picture</button></div></div></div>`;
// Draws the picture and wires up its one button. root: the open sheet. The file is ready before the tap, because phones only allow sharing straight after one.
export async function mount(root, o, toast) {
  const box = root?.querySelector('.cardpic'), b = root?.querySelector('[data-sharepic]'); if (!box) return;
  const cv = await draw(o); if (!box.isConnected) return; box.replaceChildren(cv);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png')), file = new File([blob], `${o.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${o.id}.png`, { type: 'image/png' });
  const send = matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] });
  b.textContent = send ? 'Share picture' : 'Save picture'; b.disabled = false;
  b.onclick = async e => {
    e.stopPropagation();
    if (send) { try { await navigator.share({ files: [file] }); return; } catch (x) { if (x.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); toast('Picture saved.');
  };
}
