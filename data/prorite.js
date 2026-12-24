// Be a pro: things players do before a game for luck (rite.js). [name, what it is, a line for a run of five wins, a line for a run of ten]
export const RITES = {
  boot: ['Left boot first', 'Always the left. Once, at under-elevens, it was the right.', 'You put the right one on by accident, and got undressed and started again.', '{mate} now does it too, and has two left boots to be sure.'],
  sock: ['The lucky socks', 'They have not been washed since the first win. They stand up without help.', 'The kit manager handles them with tongs.', 'The socks have been given their own locker, at the far end, by a window.'],
  tea: ['Two cups of tea', 'One to drink, and one to leave next to it.', 'The second cup is now made by {k}, and nobody is allowed to say why.', 'Somebody drank the second cup by mistake. They have apologised to the whole squad.'],
  last: ['Last one out', 'You leave the tunnel last. Always.', '{mate} wants to be last as well. It took you four minutes to get out there on Sunday.', 'The referee has been told to wait.'],
  post: ['Tap the posts', 'Once each, on the padding, in the warm-up. You say hello.', 'You have caught yourself asking how they have been.', 'Half the team lines up to do it now. The posts look pleased.'],
  song: ['The same song', 'It has to be the same one, in the car, at the same roundabout. It is not a cool song.', 'You missed the start of it, and went round the roundabout again. Eleven times.', 'The whole crowd sang it when you ran out. You are not sure how they found out.'],
  mum: ['Ring {mum}', 'Every match day, at ten o\'clock. {mum} says "tackle low". It is not your job to argue.', '{mum} was on a plane, and rang you from the plane.', '{mum} has started to get calls from the rest of the backs.'],
  peg: ['Peg number nine', 'It is not your number. It is your peg.', 'You played away, and brought the peg with you.', 'They have repainted the sheds, and painted round it.'],
  toast: ['Beans on toast', 'Exactly six hours before kick-off. Cut into triangles.', 'The team hotel had no beans. {mate} found some, and will not say where.', 'It is on the menu at the club now. It has your name on it, and a small flag.'],
  coin: ['The coin in your boot', 'You found it on the day of your first win. It hurts, a bit. That is how you know it is there.', 'The physio asked about the round mark on your foot. You changed the subject.', 'It is worth five cents. You have been offered two thousand for it.'],
};
// Sent by pro.js, never dealt at random.
export const RITE_EVENTS = [
  { id: 'rite_ask', w: 0, build: 'rites', t: 'Something you did', x: 'Two wins in a row. {mate} wants to know what you did differently before both of them, and now so do you.' },
  { id: 'rite_new', w: 0, build: 'rites', t: 'Something new', x: 'You need a new one. You go back over everything you did before the last good win. There are a few things it could have been.' },
  { id: 'rite_bad', w: 0, t: 'It has stopped working', x: 'Three losses in a row. You did everything right. {rite}, every time. {mate} has started to look at you.', ch: [
    ['Drop it, and find another', { mates: 2, do: ['rite', 'new'] }, 'You say goodbye to it properly. It was a good one, for a while.'],
    ['It just needs a rest. Stick with it', { p: 0.5, mor: 1.5, do: ['rite', 'keep'], bad: { mates: -2, do: ['rite', 'keep'] } }, 'You explain how luck works, and by the end {mate} is nodding.', '{mate} would like you to know that this is not how anything works.'],
    ['Say it was never about luck', { coach: 2, do: ['rite', 'off'] }, '{k} is delighted. You do it anyway, on your own, very quietly, for one more week.']] },
];
