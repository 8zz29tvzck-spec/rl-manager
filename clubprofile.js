// Club profiles used for money, history and the club card.
// bv: Brand Finance Australian club brand value, A$ millions, 2025 report (same basis for every club, as reported by AAP).
// bv26: 2026 report where published (AusLeisure). Shown on the card only, so the ranking stays on one basis.
// nrl: NRL-era premiership wins and grand final losses, 1998 onward (Wikipedia, List of NRL premiers).
// old / oldGf / minor: pre-1998 premierships and minor premierships. Only Parramatta is checked so far.
// members: paying NRL members, end of 2023 (Parramatta verified on Wikipedia).
// Clubs without bv are neutral (1.0) until checked.
export const PROFILE = {
  PEN: { bv: 129, bv26: 140, nrl: [5, 1] }, BRI: { bv: 120, bv26: 133, nrl: [4, 2] },
  PAR: { bv: 98, bv26: 102, nrl: [0, 3], old: 4, oldGf: 6, minor: 5, members: 35015 },
  MEL: { bv: 96, bv26: 94, nrl: [6, 6] }, CBY: { bv: 92, nrl: [1, 3] }, SYD: { bv: 88, bv26: 85, nrl: [4, 4] },
  CAN: { bv: 77, nrl: [0, 1] }, SOU: { bv: 76, nrl: [1, 1] }, CNQ: { bv: 76, nrl: [1, 2] }, DOL: { bv: 61, nrl: [0, 0] },
  NEW: { nrl: [1, 0] }, WST: { nrl: [1, 0] }, MAN: { nrl: [2, 2] }, STI: { nrl: [1, 1] }, CRO: { nrl: [1, 0] }, WAR: { nrl: [0, 2] }, GLD: { nrl: [0, 0] },
};
// wealth: 0.75 (smallest listed) to 1.3 (largest), centred on the 80m median
export const wealth = id => { const p = PROFILE[id]; return p?.bv ? Math.max(0.75, Math.min(1.3, 1 + 0.5 * (p.bv / 80 - 1))) : 1; };
// history: NRL-era success and old-era titles add a little to sponsors and crowds, capped
export const history = id => { const p = PROFILE[id]; if (!p?.nrl) return 1; const [w, g] = p.nrl; return Math.min(1.12, 1 + 0.02 * w + 0.01 * g + 0.005 * (p.old || 0)); };
