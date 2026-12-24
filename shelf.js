// Careers put away: several careers on one device, in either mode. The one you are playing stays where it always was (save.js).
// A career on the shelf is only in the browser's database. A short list of them is in localStorage (rlm.shelf), so that screens can show it at once.
// Nothing is removed from one place before it is safely in the other.
import * as SV from './save.js?v=20261224183434';

const LIST = 'rlm.shelf', MOST = 6, key = id => `rlm.shelf.${id}`;
const all = () => { try { return JSON.parse(localStorage.getItem(LIST) || '[]'); } catch { return []; } };
const write = L => { try { localStorage.setItem(LIST, JSON.stringify(L)); return true; } catch { return false; } };
const mainKey = mode => (mode === 'pro' ? SV.PRO_KEY : undefined);
export const list = mode => all().filter(x => x.mode === mode);
export const full = mode => list(mode).length >= MOST;
// s: a packed save. t and x: the two lines that name it in a list. Resolves false, and changes nothing, when it could not be stored.
export async function put(mode, s, t, x) {
  if (full(mode)) return false; const id = `${mode}${Date.now().toString(36)}`;
  if (!(await SV.putAside(key(id), s))) return false;
  if (write([{ id, mode, t, x, at: Date.now() }, ...all()])) return true;
  await SV.dropAside(key(id)); return false;
}
// Takes a career off the shelf and makes it the one you are playing. now: the current one, { s, t, x }, which takes its place.
export async function swap(mode, id, now) {
  const s = await SV.getAside(key(id)); if (!s) return false;
  if (now) { // the swap needs one place more for a moment
    const nid = `${mode}${Date.now().toString(36)}`; if (!(await SV.putAside(key(nid), now.s))) return false;
    if (!write([{ id: nid, mode, t: now.t, x: now.x, at: Date.now() }, ...all()])) { await SV.dropAside(key(nid)); return false; }
  }
  s.savedAt = Date.now(); // so that it wins over an older copy of the other career
  if (!(await SV.saveLocal(s, mainKey(mode)))) return false;
  if (mode === 'coach') await SV.saveCloud(s);
  write(all().filter(x => x.id !== id)); await SV.dropAside(key(id)); return true;
}
export async function drop(id) { write(all().filter(x => x.id !== id)); await SV.dropAside(key(id)); }
