// Bets between coaches (bet.js). {n} the other coach, {c} their club, {o} their club's short name.
export const OPEN = { // how each kind of coach asks
  gent: ['{n} rings, and asks after your family first. "Something small on the weekend? For the fun of it."', 'There is a handwritten card from {n}. "A friendly wager, if you are the sort."'],
  needle: ['A text from {n}: "I would offer you a bet, but I feel bad taking things from people."', '{n} has told a reporter that you would never dare to have a bet. The reporter has rung you.'],
  fiery: ['{n} rings, already shouting. It takes a minute to work out that it is about a bet.', '"You and me," says {n}, on your voicemail. "A bet. Ring me. RING ME."'],
  dry: ['An email from {n}, with no subject. "Bet?"', '{n} sends a photo of your side\'s last loss, and the words "feeling lucky".'],
};
// win and lose: effects on you. all: everybody's morale. fans, board: points. cash: A$. rel: how the two of you get on.
export const STAKES = [
  { id: 'shirt', t: 'The loser wears the other club\'s jersey to the press conference', win: { fans: 5, all: 0.4 }, lose: { fans: -4 },
    w: '{n} sits down at the press conference in your jersey, two sizes too small, and answers every question.', l: 'You do the press conference in a {o} jersey. Someone at the back asks what size it is.' },
  { id: 'kit', t: 'The loser buys a set of jerseys for an under-8s side, in the winner\'s colours', win: { fans: 4, board: 1 }, lose: { cash: 3000, fans: 2 },
    w: 'Seventeen under-8s run out in your colours. {n} paid for them, and was made to hand them out.', l: 'You hand a set of {o} jerseys to a very happy under-8s side. They all say thank you. It nearly helps.' },
  { id: 'dinner', t: 'The loser pays for dinner, and the winner picks the place', win: { rel: 1, board: 1 }, lose: { rel: 1, cash: 900 },
    w: 'You choose the place with the tablecloths. {n} orders water, and then the lobster.', l: '{n} picks somewhere with no prices on the menu. It is, annoyingly, a good night.' },
  { id: 'song', t: 'The loser sings the other side\'s song, on camera', win: { fans: 6, all: 0.5 }, lose: { fans: -3, all: 0.3 },
    w: '{n} sings your song, all of it, with the hands. The players have it as a ringtone by Monday.', l: 'You sing the {o} song. Your players film it from four angles, and have never been happier after a loss.' },
  { id: 'car', t: 'The loser washes the winner\'s car', win: { all: 0.4, fans: 2 }, lose: { all: 0.2, fans: -1 },
    w: '{n} washes your car in the club car park. Someone has driven it through a paddock first.', l: 'You wash {n}\'s car. It is a very big car, and there are more people watching than at the last trial match.' },
  { id: 'beard', t: 'The loser wears a false moustache on the sideline next week', win: { fans: 4, all: 0.3 }, lose: { fans: 1, board: -2 },
    w: '{n} coaches the next game in a false moustache. The cameras find it eleven times.', l: 'You coach the next game in a false moustache. The chair asks if everything is all right at home.' },
];
