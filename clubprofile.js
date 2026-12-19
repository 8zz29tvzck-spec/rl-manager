// Club profiles used for money and history. Sources:
// brand value (A$ millions): Brand Finance Australian club brand valuations, as reported by AAP, 2026 edition.
// premierships, grand final losses and minor premierships: NRL-era club records (Parramatta verified on Wikipedia).
// Clubs not listed here are neutral (1.0) until their figures are checked.
// Still to research: premiership and grand final history for every other club, and brand values for the 8 clubs not in the AAP top 10 (Rabbitohs, Warriors, Sharks, Knights, Dragons, Titans, Tigers, Bears).
export const PROFILE = {
  PEN: { bv: 129 }, BRI: { bv: 120 }, PAR: { bv: 98, pr: 4, gfl: 6, minor: 5, members: 35015 },
  MEL: { bv: 96 }, CBY: { bv: 92 }, SYD: { bv: 88 }, CAN: { bv: 77 }, SOU: { bv: 76 }, CNQ: { bv: 76 }, DOL: { bv: 61 },
};
// wealth: 0.75 (smallest listed) to 1.3 (largest), centred on the 80m median
export const wealth = id => { const p = PROFILE[id]; return p?.bv ? Math.max(0.75, Math.min(1.3, 1 + 0.5 * (p.bv / 80 - 1))) : 1; };
// history: a little extra prestige for premiership-winning clubs, capped
export const history = id => { const p = PROFILE[id]; return p?.pr ? Math.min(1.12, 1 + 0.02 * p.pr + 0.005 * (p.minor || 0)) : 1; };
