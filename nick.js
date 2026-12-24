// Be a pro: a nickname you earn by how you play. Rules only, no DOM.
// State: w.pro.nk = { id, y: since, n: times you lived up to it, old: [ones before it] }, w.pro.nkx = { id: the one they are trying, no: [ones you talked them out of] }.
import { me, clubOf } from './pro.js?v=20261224235925';
import { NAMES } from './data/pronick.js?v=20261224235925';

const FWD = ['PR', 'SR', 'LK', 'HK'], FIRST = 8, AGAIN = 5, CH = { first: 0.45, again: 0.05, head: 0.12 };
export const name = w => NAMES[w.pro.nk?.id]?.n || '';
export const trying = w => NAMES[w.pro.nkx?.id] || null;
const view = w => { const P = w.pro, p = me(w), ss = p.ss?.y === w.season ? p.ss : { g: 0, t: 0 }; return { g: ss.g, t: ss.t, all: P.tot.g, age: p.age, fwd: FWD.includes(p.pos[0]), cap: !!P.f.captain, heir: !!P.f.heir, coach: P.st.coach, fans: P.st.fans }; };
// After a first-grade game. s: your numbers, m: the summary of the game. Returns { fans, head, offer, mark }: what came of it.
export function after(w, r, s, m) {
  const P = w.pro, out = {}, N = NAMES[P.nk?.id];
  if (N?.fit(s, m)) { P.nk.n++; out.fans = 0.5; if (r.chance(CH.head)) out.head = N.h; if (P.nk.n === 25) out.mark = `Lived up to the name "${N.n}" for the 25th time.`; }
  if (P.tot.g < FIRST || (N && w.season - P.nk.y < AGAIN) || P.nkx?.wait === w.season) return out;
  const c = view(w), L = Object.keys(NAMES).filter(k => k !== P.nk?.id && !P.nkx?.no?.includes(k) && !P.nk?.old?.includes(k) && NAMES[k].if(c, s, m));
  if (L.length && r.chance(N ? CH.again : CH.first)) { P.nkx = { ...(P.nkx || {}), id: r.weighted(L.map(k => [k, NAMES[k].w || 4])), wait: w.season }; out.offer = NAMES[P.nkx.id]; }
  return out;
}
// Your answer. Returns a line for your story, or nothing if it never stuck.
export function settle(w, how) {
  const P = w.pro, id = P.nkx?.id; if (!id) return ''; delete P.nkx.id;
  if (how === 'off') { P.nkx.no = [...(P.nkx.no || []), id]; return ''; }
  const old = name(w); P.nk = { id, y: w.season, n: 0, old: [...(P.nk?.old || []), ...(P.nk ? [P.nk.id] : [])] }; return old ? `Used to be "${old}". Now "${NAMES[id].n}" at ${clubOf(w)?.name || 'the club'}.` : `Became known as "${NAMES[id].n}".`;
}
