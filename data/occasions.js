// The big days of the season. Rounds and grounds follow the 2027 draws (nrl.com and superleague.co.uk, Nov and Dec 2026).
// Only the announced feature games are placed; the rest of every draw is the game's own.
// comp > round > { name, note, all | pairs | first, ground, home: clubs who play there anyway, crowd, only: a single season }
const VEGAS = 'Allegiant Stadium, Las Vegas';
export const DAYS = {
  NRL: [
    { r: 1, name: 'Las Vegas', note: 'The season opens under the roof in Nevada. Nobody is at home.', first: 2, ground: VEGAS, crowd: 1.6 },
    { r: 4, name: 'Good Friday', note: 'Bulldogs and Rabbitohs, as it should be on Good Friday.', pairs: [['CBY', 'SOU']], crowd: 1.7 },
    { r: 4, name: 'Easter Monday', note: 'Eels and Tigers on the holiday Monday, and every seat has a child on it.', pairs: [['WST', 'PAR']], crowd: 1.7 },
    { r: 8, name: 'Anzac Day', note: 'The Last Post, a minute\'s silence, then the Roosters and the Dragons.', pairs: [['SYD', 'STI']], crowd: 1.7 },
    { r: 8, name: 'Anzac Round', note: 'Eden Park for the holiday weekend.', pairs: [['NZW', 'CRO']], ground: 'Eden Park, Auckland', home: ['NZW'], crowd: 1.6, only: 2027 },
    { r: 8, name: 'Anzac Round', note: 'The Ode is read before kick-off, and the whole ground stands.', all: true, crowd: 1.2 },
    { r: 11, name: 'Magic Round', note: 'Every game of the round at the one ground, over four days.', all: true, ground: 'Suncorp Stadium, Brisbane', home: ['BRI', 'DOL'], crowd: 1.5 },
    { r: 21, name: 'Christchurch weekend', note: 'Two games in two nights at the new stadium in Christchurch.', pairs: [['MAN', 'DOL'], ['NZW', 'NEW']], ground: 'One New Zealand Stadium, Christchurch', home: [], crowd: 1.2, only: 2027 },
    { r: 25, name: 'Indigenous Round', note: 'Every club wears a jersey with a story to it.', all: true, crowd: 1.15 },
    { r: 26, name: 'Indigenous Round', note: 'The second weekend of the round, and the jerseys are out again.', all: true, crowd: 1.15 },
  ],
  NRLW: [
    { r: 5, name: 'Magic Round', note: 'Every game of the round in Newcastle, across one weekend.', all: true, ground: 'McDonald Jones Stadium, Newcastle', home: ['NEWW'], crowd: 1.8 },
    { r: 8, name: 'Indigenous Round', note: 'Every club wears a jersey with a story to it.', all: true, crowd: 1.15 },
    { r: 9, name: 'Indigenous Round', note: 'The second weekend of the round, and the jerseys are out again.', all: true, crowd: 1.15 },
  ],
  SL: [
    { r: 5, name: 'Las Vegas', note: 'A league game in the desert. Nobody is at home.', pairs: [['BRA', 'LEI']], ground: VEGAS, crowd: 1.6, only: 2027 },
    { r: 8, name: 'Rivals Round', note: 'Easter, and the game everyone at work has been talking about.', rivals: true, crowd: 1.35 },
    { r: 11, name: 'Dublin weekend', note: 'Super League goes to Ireland. Nobody is at home.', pairs: [['WAR', 'WIG'], ['STH', 'HFC']], ground: 'Laya Arena, Dublin', crowd: 1.2, only: 2027 },
    { r: 12, name: 'French Magic', note: 'Catalans and Toulouse get a Magic Weekend of their own.', pairs: [['CAT', 'TOU']], crowd: 1.4 },
    { r: 12, name: 'Magic Weekend', note: 'Every club at the one ground, over two days.', all: true, ground: 'Hill Dickinson Stadium, Liverpool', crowd: 1.5 },
  ],
};
// Grand finals have a home of their own.
export const GRAND = { NRL: 'Accor Stadium, Sydney', NRLW: 'Accor Stadium, Sydney', SL: 'Old Trafford, Manchester' };

// Announced feature games of a season, by round, home side first. every: placed each season, if both clubs are in the competition.
export const FEATURE = {
  every: { NRL: { 4: [['CBY', 'SOU'], ['WST', 'PAR']], 8: [['SYD', 'STI']] } },
  2027: { NRL: { 1: [['PAR', 'GLD'], ['MEL', 'WST'], ['PTH', 'MAN'], ['CAN', 'SOU']], 2: [['SOU', 'SYD']], 4: [['CBY', 'SOU'], ['PEN', 'DOL'], ['WST', 'PAR']], 6: [['DOL', 'BRI']], 8: [['SYD', 'STI'], ['NZW', 'CRO'], ['MEL', 'SOU'], ['CBY', 'PTH']], 10: [['NEW', 'SYD'], ['SOU', 'BRI']], 21: [['MAN', 'DOL'], ['NZW', 'NEW']] } },
};
// Whole rounds drawn as a set: these pairs, then whoever is left. also: the same pairs meet again in this round.
export const SETS = {
  SL: { r: 8, also: 12, pairs: [['WIG', 'STH'], ['HFC', 'HKR'], ['LDS', 'BRA'], ['LEI', 'WAR'], ['WAK', 'CAS'], ['TOU', 'CAT'], ['YRK', 'HUD']] },
  NRLW: { r: 5, pairs: [['NQLW', 'NZWW'], ['GLDW', 'WSTW'], ['STIW', 'BRIW'], ['CANW', 'NEWW'], ['SYDW', 'PARW'], ['CBYW', 'CROW']], only: 2027 },
};
// Rounds swapped around so that a pair meets on the right day.
export const SWAPS = { 2027: { SL: [[5, 'BRA', 'LEI'], [11, 'WAR', 'WIG']] } };
