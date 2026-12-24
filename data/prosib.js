// Be a pro: a younger brother or sister who comes into the game (sibling.js). {sib} their first name, {kin} "little brother" or "little sister".
// c.sib: 'soon' (could sign now), 'mate' (at your club), 'foe' (another club in your competition), null otherwise. c.sibUp: rated above you.
export const SIB_EVENTS = [
  { id: 'sb_start', t: 'The other one', x: 'Your {kin} {sib} has been playing in the park since {sib} could stand up. Today a scout rang, and it was not about you.', ch: [
    ['Ask {k} to sign them here', { do: ['sib', 'here'], fam: 6, h: '{sib} joins your club' }, '{sib} takes the locker next to yours, and most of the space in yours.'],
    ['Tell them to make their own name', { do: ['sib', 'away'], fam: 3, h: '{sib} joins another club in your competition' }, '"Good," says {sib}. "Then I can tackle you."'],
    ['Tell them to finish school first', { do: ['sib', 'wait'], fam: 5, h: '{sib} signs somewhere next year' }, '{sib} is not speaking to you. {mum} is, for the first time since Tuesday.']] },
  { id: 'sb_debut', t: 'Number two', x: '{sib} has played a first game in first grade. {mum} cried in the car park, then in the lift, then on television.', ch: [
    ['Frame the jersey', { cash: -300, fam: 6 }, '{sib} says it is embarrassing. {sib} has also moved it to a better wall.'],
    ['Send a list of eleven mistakes', { fam: 2, p: 0.6, mor: 0.5, bad: { fam: -3 } }, '{sib} sends back a list of yours. It has sections.', '{sib} does not reply. {dad} does.'],
    ['Wear a shirt with their face on it', { fans: 6, fam: 3 }, 'You wear it to training. By Friday everyone has one.']] },
  { id: 'sb_over', t: 'Second best at the table', x: 'It is official. The people who rate players now rate {sib} above you.', ch: [
    ['Say you taught them everything', { fans: 3, fam: 4 }, '{sib} says you taught them to ride a bike, badly.'],
    ['Go back to the gym', { form: 0.6, body: -2 }, 'You do one more set than you should. It feels wonderful.'],
    ['Bet them a car wash you will win it back', { p: 0.5, mor: 1, fam: 2, bad: { mor: -0.5, fam: 2 } }, 'You win it back at table tennis. It counts.', 'You wash a car. Then {sib} asks about the wheels.']] },
  { id: 'sb_meet', t: 'Family lunch is off', x: 'You play {sib} this week. {mum} has had a jersey made that is half of each. {dad} is pretending to be neutral.', ch: [
    ['Ring {sib} and say nothing', { fam: 2, mor: 0.5 }, 'You breathe down the phone. {sib} laughs first.'],
    ['Tell the papers {sib} cannot tackle', { fans: 6, fam: -1, coach: -1 }, '{sib} has the headline printed on a mug.'],
    ['Agree that the loser cooks for a month', { fam: 4 }, 'Both of you are terrible cooks. The real loser is {dad}.']] },
  { id: 'sb_lift', w: 5, gap: 3, when: c => c.on && c.sib === 'mate', t: 'The lift to training', x: '{sib} has needed a lift every day for a month, and is never ready.', ch: [
    ['Leave without them', { coach: 2, fam: -2 }, '{sib} arrives on a borrowed scooter, on time, furious.'],
    ['Wait, and be late', { fam: 4, coach: -2 }, 'You both do push-ups. {sib} counts out loud, wrongly.'],
    ['Teach them to drive', { need: ['comp', 14], fam: 6, bad: { fam: 1, cash: -800 } }, 'It takes three weekends and all of your patience.', 'The letterbox had it coming, says {sib}.']] },
  { id: 'sb_dinner', w: 4, gap: 3, when: c => c.on && (c.sib === 'mate' || c.sib === 'foe'), t: 'Sunday at home', x: '{dad} has put both of your last games on the television, side by side. {sib} has brought a pointer.', ch: [
    ['Watch it all', { fam: 5, cap: { ant: 0.2 } }, 'Between the arguments, you see something you have never noticed.'],
    ['Pull out the plug', { fam: 3, mor: 0.5 }, 'You play cards instead. That gets worse.'],
    ['Do the dishes, slowly', { fam: 2, body: 1 }, 'You are the only one who comes out of it well.']] },
  { id: 'sb_slump', w: 5, gap: 3, when: c => c.on && c.sib && c.sib !== 'soon' && !c.sibUp, t: 'A call at midnight', x: '{sib} cannot sleep. {sib} thinks everybody is only being kind because of your name.', ch: [
    ['Drive over', { fam: 7, fit: -3 }, 'You eat toast on the floor until two. Neither of you mentions it again.'],
    ['Tell them about your worst year', { need: ['team', 12], fam: 6, mor: 0.5, bad: { fam: 2 } }, 'There is a long silence. "That bad?" says {sib}. You both feel better.', 'It comes out as a story about how well you did.'],
    ['Say it is just a jersey', { fam: 1 }, 'It is not just a jersey, and you both know it.']] },
];
