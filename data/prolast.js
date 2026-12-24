// Be a pro: a last season, once you have announced it, and what people say when you stop. Same layout as the stories in prolife.js.
const last = c => c.on && c.f.last;
export const LAST_EVENTS = [
  { id: 'ls_chair', w: 14, once: 1, when: last, t: 'A gift', x: 'Every club you visit this year is giving you something. Today it is a rocking chair, in their colours.', ch: [
    ['Sit in it for the warm-up', { fans: 8, mates: 2 }, 'You do your stretches in it. Their fans applaud. Yours fall over.'],
    ['Give it to {mate}', { mates: 5 }, '{mate} is twenty-three, and falls asleep in it before kick-off.'],
    ['Say you are not finished yet', { form: 0.8, fans: 2 }, 'You run out like somebody with a point to make.']] },
  { id: 'ls_kid', w: 14, once: 1, when: last, t: 'The next one', x: 'A teenager from the academy has been told to follow you around. They have a notebook with your name on it.', ch: [
    ['Tell them everything', { coach: 4, mates: 4, cap: { lead: 0.2 } }, 'It takes three weeks. On the last page they have written "be nice to the bus driver".'],
    ['Teach them your best trick', { mates: 5, fans: 1 }, 'They do it to you at training on Thursday, and it works.'],
    ['Send them for coffee', { mates: -2, mor: 0.5 }, 'It is a good coffee. You feel terrible, and tell them everything anyway.']] },
  { id: 'ls_letters', w: 14, once: 1, when: last, t: 'The box', x: 'There is a box of letters at the front desk. The first one starts, "You will not remember me".', ch: [
    ['Answer every one', { fans: 9, fit: -3 }, 'It takes until spring. You did remember some of them.'],
    ['Read them out in the dressing room', { mates: 5, mor: 1 }, 'It goes very quiet, and then somebody asks for another one.'],
    ['Keep them for later', { fam: 3 }, '{mum} finds the box a year from now. That is a very long afternoon.']] },
  { id: 'ls_kick', w: 12, once: 1, when: last, t: 'One kick', x: 'There is a tradition: on your last day, if your side is far enough in front, you take the final conversion. {star} wants to know if you have been practising.', ch: [
    ['Practise in secret', { p: 0.6, mor: 1, att: { kickGoal: 0.4 }, bad: { mates: 3 } }, 'Six in the morning, nobody around. You get eleven from twenty.', 'You put one through the window of the coach\'s office. So much for secret.'],
    ['Practise in front of everyone', { mates: 5, fans: 2 }, 'The whole side lines up behind the posts, with a net made of tracksuits.'],
    ['Say you will leave it to {star}', { mates: 2 }, '"You will not," says {star}.']] },
  { id: 'ls_home', w: 12, once: 1, when: last, t: 'Back where it started', x: 'Your first club has named the canteen after you. It sells pies and orange quarters.', ch: [
    ['Work a shift in it', { fans: 6, fam: 3, mor: 1 }, 'You burn eleven pies. They sell every one of them.'],
    ['Bring the whole side', { mates: 5, fans: 4 }, 'The under-8s play against you, and win 40–0. {mate} cries foul.'],
    ['Ask for a grandstand instead', { p: 0.4, fans: 5, bad: { fans: 2, fam: -1 } }, 'They laugh, and paint your name on the old bench. It is better than a grandstand.', 'They say the canteen can be a barbecue, if you like.']] },
  { id: 'ls_plan', w: 12, once: 1, when: last, t: 'What now?', x: 'Everybody keeps asking what you will do next year. You have started giving a different answer every time.', ch: [
    ['"Beekeeping"', { fans: 5 }, 'Four people send you bees.'],
    ['"Sleep"', { mor: 1, fam: 2 }, '{dad} says that you were always good at that.'],
    ['Think about it properly', { fam: 4, coach: 1 }, 'You make a list on the back of a team sheet. It is a good list.']] },
  { id: 'ls_mum', w: 12, once: 1, when: last, t: 'Every home game', x: '{mum} has kept a ticket from every game you have played. {mum} would like to know what to do with them.', ch: [
    ['Make a table out of them', { cash: -600, fam: 8 }, 'You eat dinner on your debut. Somebody puts a hot pan on the grand final.'],
    ['Go through them together', { fam: 7, mor: 1 }, '{mum} remembers what you ate before each one.'],
    ['Ask how many games {dad} slept through', { fam: 5 }, 'There is a separate pile.']] },
];
// What they say when you stop. good: a career people will talk about.
export const SAID = {
  mate: ['Hated training against you. Loved every minute of the other thing.', 'You owe me a pair of boots and about nine beers.', 'I learned more from sitting next to you than from any whiteboard.'],
  riv: ['I looked for your name on every team sheet for years. It is going to be strange not finding it.', 'Good. My knees thank you. The rest of me will miss it.'],
  sib: ['Always second. In the car, at the table, on the field. I would not have wanted to follow anybody else.', 'Can I have your locker?'],
  coach: { good: ['You make a team list and one name writes itself. I have to learn to do that part now.', 'I gave you a job every week, and you gave it back finished.'], ok: ['On time, every day. You have no idea how rare that is.', 'Never once asked me why. I would have liked it if you had.'] },
  fan: { good: ['My dog has your name. The vet laughs every time.', 'I drove four hours to see your last game, and I would drive it again tomorrow.'], ok: ['Not the best I ever saw. The one I liked most.', 'You signed my cast when I was nine. I still have it, and it still smells.'] },
  mum: ['I can finally breathe on a weekend.', 'You can come and get your trophies out of my garage now.'],
};
