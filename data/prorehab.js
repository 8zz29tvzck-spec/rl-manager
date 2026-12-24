// Be a pro: weeks out injured. One thing a week, and what comes of it. Used by rehab.js.
// e: the effect, as in the other stories (heal: weeks sooner; a gamble has p and bad). not: injuries it does not suit. min: first-grade games you need first. say, no: lines for when it works and when it does not.
export const WAYS = [
  { id: 'physio', n: 'Live at the physio', x: 'Twice a day, with the good machine.', e: { p: 0.55, heal: 1, mor: 0.3, bad: { mor: -0.5 } }, not: /concussion/i,
    say: ['The physio says "huh", in a good way.', 'You do every exercise twice. The physio pretends not to be impressed.', 'The swelling goes down so fast that they take a photo for the students.'], no: ['It is exactly as sore as last week, and now you know all of the physio\'s podcasts.', 'Two hours on the machine. The machine wins.', 'The physio says these things take time. You say you have noticed.'] },
  { id: 'video', n: 'Sit in with the coaches', x: 'Every clip of every game, with a notebook.', e: { att: { dec: 0.07, vis: 0.07, ant: 0.05 }, coach: 2 },
    say: ['You see something nobody else saw. It is on the whiteboard by Thursday.', 'You learn why everyone keeps telling you to look left.', 'You fall asleep once. They let you off. You were the only one who came on a Sunday.'] },
  { id: 'gym', n: 'Train everything else', x: 'If it does not hurt, it gets lifted.', e: { p: 0.8, att: { str: 0.12, natFit: 0.05 }, fit: 4, bad: { heal: -1, mor: -0.8 } }, not: /concussion|shoulder|pectoral|back/i,
    say: ['A new personal best, sitting down.', 'Your shirts do not fit. You decide this is the shirts\' fault.', 'You beat a prop at something. They ask for it not to be written on the wall. You write it on the wall.'], no: ['You felt it go. So did the physio, from the other side of the gym.', '"Which part of light did you not understand?"'] },
  { id: 'tv', min: 25, n: 'Join the commentary team', x: 'They have a headset and a jacket your size.', e: { fans: 5, cash: 1500, mates: -1 },
    say: ['You call a try before it happens. The whole box looks at you.', 'You say a teammate has "hands like feet" on live radio. They would like a word.', 'You use the drawing pen on the screen. It is now mostly drawing.'] },
  { id: 'home', n: 'Go home for a few days', x: 'Somebody else can carry the shopping.', e: { fam: 7, mor: 1.2, body: 1 },
    say: ['You are waited on for two days. On the third you are handed a tea towel.', 'You sleep in your old bed. Your feet stick out of the end of it.', 'The neighbours come to look at the injury. One of them brings a cake.'] },
  { id: 'mates', n: 'Run the water', x: 'A fluoro vest, a bottle and an opinion.', e: { mates: 5, coach: 1, mor: 0.5 }, not: /knee|acl|hamstring|calf|ankle/i,
    say: ['You run on with a message. You forget the message. You make one up, and they score.', 'The crowd cheers your first sprint of the month. You were bringing a towel.', 'The referee asks you to stop coaching. You were only pointing.'] },
];
// When you have been out for five weeks or more and are fit again.
export const BACK = { id: 'rh_back', t: 'Cleared to play', x: 'The doctor signs the form. It has been a long time. {k} asks how you want to come back.', ch: [
  ['Tell {k} I am ready now', { mor: 1.5, coach: 1, form: -0.5 }, 'You are blowing after ten minutes of training. It is the best you have felt in months.'],
  ['Ask for a few extra sessions first', { fit: 10, mates: 2 }, 'Three teammates stay back with you every night until you can keep up.'],
  ['Thank the medical staff, with cake', { cash: -90, body: 3, mor: 1 }, 'The physio cries a bit. The doctor asks if there is any more of the cake.']] };
