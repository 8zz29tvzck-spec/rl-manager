// PNG Chiefs, the NRL's 19th club from 2028. Signings and terms as announced by 22 Dec 2026, checked against NRL.com's signings
// tracker, Zero Tackle, The National (PNG) and Wikipedia. Terms marked "est" were not published and are guesses.
// The club's own strip is white at home and black with a gold V away; the game uses the black and gold.
export const CHIEFS = {
  id: 'CHF', name: 'PNG Chiefs', short: 'Chiefs', comp: 'NRL', region: 'PNG', colours: ['#111111', '#f2b21c'],
  ground: 'Santos National Football Stadium', rep: 12, joins: 2028, feeder: 'QC-PNG', // the PNG Hunters become the feeder side
  // [name in the data (| other spellings), first season, last season, list, loose]. loose = signs whatever their current deal says.
  signings: [
    ['Alex Johnston', 2028, 2028, 'top30'],
    ['Jarome Luai', 2028, 2030, 'top30'],
    ['Connor Watson', 2028, 2029, 'top30'],
    ['Matty Lees', 2028, 2029, 'top30'],
    ['Zac Lomax', 2028, 2030, 'top30'],
    ["Brian To'o", 2028, 2030, 'top30'],
    ['Joseph Manu|Joey Manu', 2028, 2029, 'top30'],
    ['Zac Laybutt', 2028, 2029, 'top30'],
    ['Hudson Young', 2028, 2029, 'top30'],
    ['AJ Brimson', 2028, 2030, 'top30'],
    ['Jeremiah Nanai', 2028, 2030, 'top30'],
    ['Sam Walker', 2028, 2029, 'top30'],
    ['Xavier Willison', 2028, 2030, 'top30'],
    ['Caleb Navale', 2028, 2030, 'top30'],
    ["Sean O'Sullivan", 2028, 2029, 'top30'],
    ['Gairo Voro', 2028, 2029, 'top30', 1],
    ['Deine Mariner', 2029, 2030, 'top30'], // signed from 2029; still a Bronco in 2028 here
    ['Morea Morea', 2028, 2029, 'dev', 1],
    ['Finley Glare|Fin Glare', 2028, 2029, 'dev', 1],
    ['Nixon Putt', 2028, 2028, 'dev', 1], // length est
  ],
};
