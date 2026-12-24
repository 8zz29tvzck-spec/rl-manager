// What a player looks like in 3D: skin, hair, boots and headgear. A pro chooses their own (w.pro.look = [skin, hair, boots, headgear], places in the lists below).
// Everybody else gets small differences from their id: these are not meant to be portraits of real people. No DOM.
export const SKINS = [['#f0c9ab', 'Very light'], ['#dba682', 'Light'], ['#b98260', 'Medium'], ['#96623f', 'Tan'], ['#6f452c', 'Brown'], ['#472b1d', 'Dark brown']];
export const HAIR = [['#17110e', 'Black'], ['#2b211c', 'Very dark brown'], ['#4a3020', 'Brown'], ['#80592f', 'Light brown'], ['#d0a75c', 'Blond'], ['#93401c', 'Red'], ['#9b9a98', 'Grey'], ['#e0559b', 'Pink'], ['', 'Shaved']];
export const BOOTS = [['#0c0c0e', 'Black'], ['#eeeeea', 'White'], ['#e2342b', 'Red'], ['#1f5fd0', 'Blue'], ['#e9e43a', 'Yellow'], ['#ff6fb0', 'Pink'], ['#2fbf6b', 'Green'], ['#c9a24a', 'Gold']];
export const CAPS = [['None'], ['Club colour'], ['Second colour'], ['Black']];
export const PARTS = [['Skin', SKINS], ['Hair', HAIR], ['Boots', BOOTS], ['Headgear', CAPS]];
export const NUMBER = { FB: 1, WG: 2, CE: 3, FE: 6, HB: 7, PR: 8, HK: 9, SR: 11, LK: 13 };
export const START = [2, 1, 0, 0];

const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 15; return (h >>> 0) / 4294967296; };
export const clean = v => START.map((d, i) => (Number.isInteger(v?.[i]) && v[i] >= 0 && v[i] < PARTS[i][1].length ? v[i] : d));
// For the drawing code: { skin: hex, tone: a little lighter or darker, hair, boots, cap }.
export function of(id, look) {
  if (look) { const [s, hair, boots, cap] = clean(look); return { skin: SKINS[s][0], tone: 1, hair, boots, cap }; }
  if (!id) return { skin: SKINS[2][0], tone: 1, hair: 1, boots: 0, cap: 0 };
  const a = hash(id + 'b'), b = hash(id + 'c'); return { skin: SKINS[2][0], tone: 0.88 + hash(id) * 0.2, hair: Math.floor(hash(id + 'a') * 3), boots: a < 0.4 ? 0 : a < 0.6 ? 1 : 2 + Math.floor((a - 0.6) / 0.4 * 6), cap: b < 0.06 ? 3 : b < 0.1 ? 1 : 0 };
}
