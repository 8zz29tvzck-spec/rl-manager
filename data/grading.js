// Club grading in British rugby league, used by grading.js. Pillars and their most points: RFL Rugby League Grading Handbook 2026.
export const PILLARS = [
  ['perf', 'Performance', 6, 'Two years of league finishes, this one counting most, and a bonus for a title or the Challenge Cup.'],
  ['fan', 'Fans', 5, 'Crowds, people watching at home, and people reading about you online.'],
  ['fin', 'Money', 5, 'What the club earns for itself, and whether it owes anybody.'],
  ['sta', 'Stadium', 3, 'Facilities, how full it is, a big screen and boards.'],
  ['com', 'Community', 1, 'The work your foundation does.'],
];
export const A = 15, B = 7.5; // points for each grade
// Published scores for 2026. The clubs in EST were not graded that year: an older score, or a guess for Keighley.
export const SCORES = { WAK: 17.85, LDS: 17.03, WAR: 16.72, WIG: 16.46, HKR: 16.45, LEI: 16.31, STH: 15.59, CAS: 15.03, CAT: 14.83, HFC: 14.72, BRA: 13.93, HUD: 13.5, TOU: 13.44, YRK: 13.24, BAR: 9.85, LON: 9.77, DON: 9.21, WID: 9.11, SHE: 7.85, OLD: 7.22, BAT: 7.03, HUN: 6.64, SAL: 5.71, ROC: 5.12, BIR: 4.28, NCT: 4.18 };
export const EST = { FEA: 7.5, HAL: 8.15, DEW: 6.74, WOR: 6.57, SWI: 6.54, WHI: 6.53, GOO: 5.46, NWC: 4.88, KEI: 5 };
// Jobs for the club office. p: the pillar, v: points it adds for good, c: cost in club units (config.js money), once: only one can ever be done.
export const JOBS = [
  { id: 'web', n: 'Hire somebody who understands the internet', d: 'Your captain will be made to dance.', p: 'fan', v: 0.3, c: 1 },
  { id: 'school', n: 'Free tickets for every school in town', d: 'The noise on the first night is unbelievable.', p: 'fan', v: 0.4, c: 1.6 },
  { id: 'stream', n: 'Better cameras for your home games', d: 'Until now it was one camera, and a pillar.', p: 'fan', v: 0.25, c: 0.8, once: 1 },
  { id: 'shop', n: 'Open a shop and a cafe', d: 'The pie takes three meetings to agree.', p: 'fin', v: 0.35, c: 1.4 },
  { id: 'books', n: 'Pay for a proper accountant', d: 'The last one used a biscuit tin.', p: 'fin', v: 0.2, c: 0.6 },
  { id: 'owner', n: 'Ask the owners to put more in', d: 'They will want to see you across a table.', p: 'fin', v: 0.3, c: 0, board: -5 },
  { id: 'lounge', n: 'Fit out lounges for sponsors', d: 'Carpet. Actual carpet.', p: 'sta', v: 0.45, c: 2.2, once: 1 },
  { id: 'screen', n: 'Put up a big screen', d: 'Every knock-on, four metres high.', p: 'sta', v: 0.125, c: 0.7, once: 1 },
  { id: 'boards', n: 'Light-up boards around the pitch', d: 'Mostly for a local tyre place.', p: 'sta', v: 0.125, c: 0.6, once: 1 },
  { id: 'found', n: 'Grow the club foundation', d: 'Wheelchair rugby league, walking rugby, and a very good lunch club.', p: 'com', v: 0.2, c: 0.7 },
];
