// Colours: the club's own, kept readable in both themes, and the light or dark setting. Shared by both games.
// ---------- club colours ----------
// The user's club colour themes the header rule, masthead, active tab and highlights. Text colours are
// worked out for contrast (4.5:1) against the page in light and the cards in dark, the harder of the two in each, so pale or dark kits stay readable.
export const hexRgb = h => { h = String(h || '#1d5c3a').replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) || 0); };
const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const mixRgb = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const toHex = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
const readable = (col, bg) => { const to = lum(bg) > 0.4 ? [0, 0, 0] : [255, 255, 255]; let c = col; for (let t = 0.05; t <= 1 && contrast(c, bg) < 4.5; t += 0.05) c = mixRgb(col, to, t); return toHex(c); };
// Text on a badge: white on nearly every club, dark on a white or pale one.
export const badgeInk = h => (contrast(hexRgb(h), [255, 255, 255]) < 1.9 ? ';color:#171614;text-shadow:none' : '');
let themedFor = '';
export function clubTheme(c) {
  const key = c ? c.colours.join() : ''; if (key === themedFor) return; themedFor = key;
  const st = document.documentElement.style;
  if (!c) { for (const k of ['--club', '--club2', '--club-on', '--accent-l', '--accent-d']) st.removeProperty(k); return; }
  let a = hexRgb(c.colours[0]), b = hexRgb(c.colours[1]);
  if (lum(a) > 0.7 || lum(a) < 0.004) [a, b] = [b, a]; // a white or black first colour makes a poor band: lead with the other
  if (lum(a) > 0.7) a = [29, 92, 58];
  st.setProperty('--club', toHex(a)); st.setProperty('--club2', toHex(contrast(a, b) < 1.6 ? mixRgb(b, lum(a) > 0.3 ? [0, 0, 0] : [255, 255, 255], 0.5) : b));
  st.setProperty('--club-on', contrast(a, [255, 255, 255]) >= contrast(a, [23, 22, 20]) ? '#ffffff' : '#171614');
  st.setProperty('--accent-l', readable(a, [241, 239, 234])); st.setProperty('--accent-d', readable(a, [27, 26, 24]));
}

// ---------- theme ----------
export function applyTheme() {
  let t = ''; try { t = localStorage.getItem('rlm.theme') || ''; } catch {}
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
}

// The letters on a badge. Two Hull clubs share a league, so those two go by their initials.
const TAGS = { HKR: 'HKR', HFC: 'HFC' };
export const badgeText = c => TAGS[c.id] || c.short.slice(0, 3).toUpperCase();
