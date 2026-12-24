// Be a pro: the week before a big number (sent by pro.js, never dealt at random). mile_1 is the week of your first first-grade game.
export const MILES = [1, 50, 100, 150, 200, 250, 300];
export const MILE_EVENTS = [
  { id: 'mile_1', w: 0, t: 'Your name on the list', x: 'The team is on the wall. You read it from the bottom, because that is where you usually are. This time you are on it.', ch: [
    ['Ring {mum}', { fam: 6, mor: 1 }, 'There is a scream, then a long silence, then the sound of somebody booking a flight.'],
    ['Ring {dad}', { fam: 6, mor: 1 }, '"Right," says {dad}. "Right." It is a very wet sort of "right".'],
    ['Tell nobody, and read it again', { cap: { comp: 0.3 }, form: 0.5 }, 'You go back to check four times. {k} is standing behind you for the last one.']] },
  { id: 'mile_50', w: 0, t: 'Forty-nine', x: 'This week is game number fifty. The kit manager wants to know who should hand you the jersey.', ch: [
    ['{mum}', { fam: 6, mor: 1 }, '{mum} has ironed it. You cannot iron those. It has a very slight shine.'],
    ['{mate}', { mates: 6 }, '{mate} makes a speech. It is mostly about a hotel in your first season, and a duck.'],
    ['Nobody. Put it on the peg', { coach: 3, form: 0.4 }, 'It is on the peg. There is a small note in the collar, from the kit manager.']] },
  { id: 'mile_100', w: 0, t: 'One hundred', x: 'One hundred games on the weekend. Your family has been asked to run out with you, and there are more of them than you thought.', ch: [
    ['All of them', { fam: 8, fans: 4 }, 'Twenty-three people, two of whom nobody knows. They stay in the photo.'],
    ['Just the ones who drove you to training', { fam: 5, mor: 1.5 }, 'Two of them. They are holding hands. You do not look down until the whistle.'],
    ['Bring your first coach out as well', { fam: 3, fans: 5, cap: { lead: 0.4 } }, 'They still call you by the wrong name, and still tell you to tuck in your shirt.']] },
  { id: 'mile_150', w: 0, t: 'A banner with your face on it', x: 'Game one hundred and fifty. The supporters have painted a banner for you to run through. The face on it could be you, or a horse.', ch: [
    ['Run through it', { p: 0.8, fans: 6, bad: { fans: 7, mates: 3 } }, 'Straight through the nose. Lovely.', 'It is stronger than it looks. You bounce off your own chin, and forty thousand people see it.'],
    ['Ask to keep it', { fans: 5, fam: 1 }, 'You run round it. It is in your garage now, looking at the car.'],
    ['Let the kid who painted it go first', { fans: 8 }, 'A small person runs through a large paper you, and does a lap of honour that nobody planned.']] },
  { id: 'mile_200', w: 0, t: 'Two hundred', x: 'Two hundred games. The club has made a film about you. You are shown it with the lights off, in front of everybody.', ch: [
    ['Watch it all', { fam: 4, mates: 4, mor: 1.5 }, 'There is a clip of you at nineteen, talking about how you will retire at twenty-six.'],
    ['Talk over the sad parts', { mates: 7 }, 'You do your own commentary. {k} is laughing and crying, which is not allowed at this club.'],
    ['Thank the people who are not in it', { fans: 4, coach: 3, fam: 2 }, 'The physios, the bus driver, the person who does the lines. The bus driver has to sit down.']] },
  { id: 'mile_250', w: 0, t: 'What it adds up to', x: 'Game two hundred and fifty is this weekend. The physio has worked out what you have been through, and written it on the whiteboard.', ch: [
    ['Read it out', { mates: 5, fans: 2 }, '"Four thousand tackles. Eleven stitches. One tooth, never found." There is applause for the tooth.'],
    ['Rub it out', { form: 0.6, coach: 2 }, 'You write "Saturday" in its place. {k} leaves it up all year.'],
    ['Ask what comes next', { body: 4, fit: 2 }, 'You get a new programme, an ice bath with your name on it, and a talk about sleep.']] },
  { id: 'mile_300', w: 0, t: 'Three hundred', x: 'Only a small number of people have ever played three hundred. One of them is at your door, holding a bottle and an old jersey.', ch: [
    ['Let them in and listen', { cap: { lead: 0.5, dec: 0.4 }, mor: 2 }, 'You talk until two. "It goes," they say at the door. "So look at the crowd, once a game. Everybody forgets to."'],
    ['Ring the whole squad to come over', { mates: 9, fit: -2 }, 'Thirty people, one bottle, and a story about a bus in 1998 that may not be legal.'],
    ['Swap jerseys', { fans: 6, fam: 3 }, 'Theirs weighs as much as a wet dog. You hang it where you can see it.']] },
];
