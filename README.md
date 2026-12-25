# RL Manager

A rugby league management game in the spirit of Football Manager. Pick a club in the NRL, NRLW, Super League or Championship, manage the squad, team sheet, contracts and salary cap, set tactics and training, scout and sign players, and play matches live with commentary, a field strip and stats, or quick-sim them through full seasons with finals, State of Origin and Tests.

This is the standalone web version, laid out for desktop and tablet browsers in landscape (side rail, two-column home, split live-match screen). It still works in portrait on a phone.

## Every career is different

Each new career rolls its own seed. That decides the draw, hidden player potential, how each club drifts from year to year, the season's theme, rival coaches and their styles, the state of the club you walk into, and which storylines you meet. The start screen has three settings: True to life, Unpredictable and Anything goes. Rival coaches, chairs, journalists and supporters are invented people.

## Match highlights

Big moments in a live match play out in 2D or 3D, and any of them can be watched back from the commentary. The engine records each play in `match.hist` (never saved, a replay rebuilds it). `highlights.js` turns a play into player movement, `pitch2d.js` and `pitch3d.js` draw it, and `replay.js` runs the stage. Highlights never affect a result. 3D uses a trimmed three.js in `vendor/`, loaded only when needed.

Each half opens with its kick-off. Tries, and tries the Bunker checks, are shown again in slow motion from behind the posts (closer in for 2D). `sound.js` makes the crowd, whistle and contact sounds as it plays, so there are no audio files; the speaker button in the match bar turns it off (`rlm.sound`).

## Designing plays

Match > Tactics > Set plays > Design a play. It opens on a complete play that suits your side. Three choices change it (who runs it, which way, how many decoys) and the field acts out each answer; the end of the run can be dragged. `build()` works out the passers and decoys from those choices, and `worth()` gives the Strong, Solid or Weak grade, fitted to simulated matches. `design.js` holds the rules (who stands where, legal passes, what a drawing is worth) and `designui.js` the screen. `compile()` turns a drawing into the same shape as a play in `playbook.js`, so training, scouting tags, reviews and the engine treat it like any other. Outside a match use `PLAN.book(w)`, inside one `m.t[i].book`. Designs live in `w.pl.mine` with keys `d1`, `d2` and so on, and a match keeps the copy it kicked off with. Values were set by simulation so a good drawing is worth about the same as, or a little more than, a standard play. Highlights run the play the way it was drawn (`drawnPlay` in `highlights.js`).

## Shouts, called plays and decisions

In a match you watch, three things are yours from the sideline. Rules and wording are in `bench.js`, markup in `boxui.js`, numbers in `CONFIG.bench`.

- **Shouts:** three a half, eight minutes each. How well one lands depends on the moment (`fit()`), and repeats lose punch. The rival coach shouts too, under the same rules.
- **Called plays:** four a half. A call runs at the next chance, then plays as a highlight.
- **Decisions:** the match stops for penalties in range, captain's challenges, drop-outs, restarts when chasing, late field goals, the last tackle of a tight finish, and a knock to one of your three best (`knock()` in `engine.js`, `CONFIG.bench.knock`): leave them on and risk it, or take them off. The chance shown is the chance the engine uses. Players choose under Shout what stops the match: big calls (the default, about 6 a match), every call (about 8.5) or nothing. `asks` is `'big'`, `true` or `false`, and a match saved with `true` replays as before.

Everything you do is an input (`shout`, `call`, `uncall`, `ans`, `asks`, `auto`), so a match still replays exactly. `createMatch({ coach })` turns the box on. Without it (quick play, Sim ahead, other clubs, Be a pro) results are the same as before. The strip under the field shows who has been on top, in two-minute blocks.

## Swipes and the inbox

On touch screens, swipe sideways to move between pages, swipe towards one of two choices, or slide one of several choices to the right. Every swipe ends by clicking a button that is on screen, and More has an off switch. Put `data-noswipe` on anything that needs its own drag. Gestures live in `swipe.js`.

The inbox splits into what needs an answer and what can wait. Anything that can wait can be dismissed and brought back. The rules are `VITAL` and `MINOR` in `app.js`.

## Getting around

The magnifying glass at the top (or the `/` key) finds any player, club or page. `find.js` holds the list of pages, and More is built from the same list, so a new page only needs adding there. The next step of the week sits at the top of every page except Home, from `nextStep()` in `app.js`.

A link that jumps to another page calls `goTo()` or `leave()`, which remembers the page, sheet and scroll position, so Back returns to it. `nav.js` makes the phone's own back gesture do the same. A sheet keeps the one underneath in `O.back`. A player card opened from a list can step through that list. Put the main buttons of a long sheet in `.actions.dock` to keep them on screen.
- Replies and reasons sit in the docked bar beside the buttons (`.dock > .alert`), so an answer is never below the fold.
- Opening Changes in a live match pauses it; leaving Changes plays on (`O.held`).
- `seasonDone()` in app.js: no team-sheet warnings once your club has no games left. `juniorSpot()` in scout.js says where a junior would go.
- Be a pro shows the next step on every page too (`step()` in proui.js).
- Long lists go through `older()` (newest first, the rest folded).

### Where a match decision can happen

A decision in Be a pro has a place on the field: the one its words give (`placed()` in `pro.js`), or where the match is. `fits()` keeps choices that promise big metres for when there is room, and `tighten()` turns any that are left inside the last thirty metres into `near`: right up to their line, then a play from `NEAR` in `data/propaths.js`. The match carries on from where you saw the play.

### How the 3D players move

The players move with recorded human movement. `motion.js` is the engine: the recordings (`assets/moves.bin`), a 29-bone skeleton, blending, and arms and legs that reach for a point. `body3d.js` decides what each man does with it, in layers: the recorded move for his state (`ST` in `highlights.js`), his balance, where he looks, his hands (on the ball, on a man, on his hips), then his feet, which stay where they were put down. When he changes what he is doing, the difference from his old pose fades out, so nothing snaps. The body itself (`assets/player.bin`, three levels of detail) is bent and coloured on the graphics card; kit colours, folds, numbers and faces are painted by the shader, so there are no image files. `pitch3d.js` keeps the scene, cameras and ball. Every player has the same face, skin and hair, so nothing is guessed about real people.

To rebuild the two files, fetch the sources and run the scripts in `tools/players/`: `body.py` and `mesh.mjs` for the body, `moves.py` for the recordings. After changing either file, raise `VERSION` in `motion.js` so phones fetch it again.

- Body: made from the [MakeHuman](https://github.com/makehumancommunity/makehuman) base mesh, targets and weights, released as CC0.
- Movement: "The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217." Free for commercial use; read from [the BVH conversion](https://github.com/una-dinosauria/cmu-mocap) by Bruce Hahne.

In the first-person plays, `act()` in `pov.js` only lets the ball change hands when someone reaches it (`get`) or it is thrown to them (`throwTo`). Long runs may dip to black (`skip`), but only after the runner is seen with the ball.

### Through your eyes

A match decision in Be a pro opens as a full-screen view from the player's own eyes. `pov.js` stages it: `SCENE` says which scene each moment uses (a new moment without an entry falls back on who has the ball), `pinFor()` says where each choice sits on the field, and `act()` moves everyone once the choice is made. `povui.js` runs the screen (tags, looking around, the panel at the bottom) and `pitch3d.js` draws it with the highlights' 3D code. pro.js decides every result before anything moves, so the view never changes one. "List" goes back to the plain buttons (`rlm.pov`). Phones without WebGL get the plain buttons, reduced motion gets still pictures, and a phone that struggles loses shadows first. Plans before kick-off and at half-time stay as buttons.

## Handing decisions to staff

Some stories start on the field: a lead thrown away, a flogging, a young star's big game, missed kicks, a giant beaten, a dressing room that splits after a losing run. A junior you turned down may debut for a rival, and may want to come home. Your players are only charged by the judiciary for a tackle that put them in the bin or got them sent off. Rules live in `stories.js` (the `m_` entries) and `people.js`.

Junior finds are uncertain on purpose. The report gives a range, and you can sign the player, trial them for two weeks for a better read, or pass. Chances live in `config.js` under `finds`.

Benches follow the league (`match.bench` in `config.js`): six named and four used with eight interchanges in the NRL and Super League, four named with ten interchanges in the NRLW, and four and eight elsewhere. The lower grades are an assumption.

Under More > Backroom staff you choose who decides on injuries, late team changes, media, discipline and community, Origin workload and local juniors. Single decisions can be handed over too. Better staff make better calls. Rules live in `delegate.js`.

## PNG Chiefs

The Chiefs join the NRL in 2028. Their announced signings are in `data/chiefs.js` and start as agreed deals, and the club bids for other players all through the season before. `expansion.js` brings it in: 19 clubs, one bye or more every round, the PNG Hunters as its feeder side, and a first-coach offer to you. Careers already past 2028 get the club the following season. The NRL has not announced its 2028 format, so the game keeps 27 rounds and three byes a club.

## Data is estimated

**Market.** Final-year players can talk to rivals from 1 November of the year before their deal ends (1 December in the UK). Every player has an agent (invented people) with their own style and a memory of how you treat them. Rivals bid against you over several weeks. Clubs can agree early releases and swaps, with cash or shared wages, until the mid-season deadline. Rules live in `deals.js`, screens in `dealui.js`.

**Tactics.** Set plays that are learned and go stale, marking a danger man, plans for the last 20 minutes, kick styles, three saved game plans and a match review. Rules live in `playbook.js` and `plan.js`.

**Leadership group.** A captain, a vice-captain and three more, with influence, personality and trust in you. They give an opinion on every signing and sale, can ring a target, and bring you requests. Rules live in `leaders.js`, screens in `leadui.js`.

**Scandals and Mad Monday.** `scandals.js`. Real players only get harmless mischief. Anything more serious lands on invented people, and assaults and abuse are left out.

Squads are based on publicly reported 2027 squad lists and 2026 team lists as at December 2026, but **player ratings, attributes, potential, wages and personalities are estimates** made for the game. They are not official figures and do not reflect any club's, league's or player's real assessments. Salary cap rules use estimated figures. Some fringe players are generated.

Moves already signed for 2028 are in `data/moves.js`. Birth dates, heights, weights and contract end years were checked online on 22 December 2026 where a source could be found, and are estimates otherwise. The findings are in `tools/facts_2027.txt`. To change one, edit that file and run `python3 tools/apply_facts.py`.

## Running it

It is plain ES modules with no build step. Serve the folder with any static web server, for example:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` straight from disk will not work, because browsers block ES modules on `file://`.

## Saves

The game saves automatically in your browser, in two places: IndexedDB (plenty of room) and localStorage (small, but written at once as the page closes). The newest copy loads. If both fail, the game says so. Use **More > Back up** to save your career as a file or copy it as text, and **Import save** to load it anywhere, including the Claude artifact version. The save format is the same in both versions.

You can add the game to a phone's Home Screen (`manifest.webmanifest`, `icons/`). On an iPhone that version keeps its own saves, so carry a career across with a backup file.

## The board

Each year's goal comes from your squad ranking, last season's finish and any promise to make the finals. It can ease by at most two places a year, and a second miss in a row costs more. You also choose short-term targets (see the next section). Numbers live in `CONFIG.board`.

## Club money

`works.js` holds what the money is for. All numbers are in `config.js` under `money` and `works`.

- **Projects:** training centre, academy and stadium, three levels each. One at a time, 35% up front and the rest weekly. A stadium level is priced at half a year's gate or more, so it takes about five to seven seasons to pay back at any club.
- **Owners' share:** when the season closes, the owners take 65% of anything above a reserve ($12m in the NRL). Bigger clubs also cost more to run (`run`).
- **Transfer fees:** the board allows a set amount a year ($1m in the NRL), whatever is in the bank.
- **Debt:** past a set line ($3m in the NRL) the owners offer to clear it for a sale or a lower salary cap next season. You can refuse.

## Tactical match-ups

`match.clash` in `config.js` is the one table for how set-ups meet: expansive beats rush, rush beats structured, structured beats drift, drift beats expansive; fast beats clean, clean beats patient, patient beats wrestle, wrestle beats fast. The engine and the scouting report both read it, so the advice is always true. Measured over 1,200 matches each: attack against defence is worth 2.5 to 4 points a match, ruck speed against ruck defence 1 to 2, with an error of about 0.8. Rivals prepare for you if you play the same attack or ruck speed four games running.

## Challenge Cup and World Club Challenge

`cup.js` holds the draw, results and winners in `w.cup`, and `cupui.js` the screens. Ties are midweek: `userFixture()` returns yours first, `week()` settles the cup night without moving the calendar, and the league game follows. The 2027 entry format is used: sixteen in the fourth round, five of them the lowest UK clubs in Super League, and the top eight UK clubs join in the fifth. The French clubs are not in it. The champions of Super League and the NRL meet once a year, starting with Wakefield and the Roosters in 2027. A cup game counts towards mood, form and fitness, but not league statistics or medal votes. Numbers are in `CONFIG.cup`.

## Big days

`data/occasions.js` holds the days people circle: Las Vegas, Good Friday, Anzac Day, Magic Round, Indigenous Round, Rivals Round, Magic Weekend. `occasions.js` says which of them a fixture is part of, so nothing is saved with the fixture. A `ground` makes the game neutral (no home lift in the engine) unless the host plays there anyway. The home club keeps its gate.

`makeFixtures` in `season.js` places the announced feature games of 2027 (`FEATURE`), and Good Friday, Easter Monday and Anzac Day every season. Super League and the NRLW are round robins, so a whole round is laid down as a set (`SETS`). The rest of the draw is the game's own: the leagues hold the rights to their full draws, so don't copy them in. Grand finals are at `GRAND`.

A day with `crowd` of 1.3 or more counts for more with the fans, and gives a pro one more moment.

## Comparing players

`compareui.js` puts two players side by side from the Compare button on any player card. Your own players are exact and everyone else is shown as your scouts see them, so it never gives away more than the player card does.

## Power rankings

`power.js` rates every side in points against an average one, from its squad on paper and its results, weighted towards recent games and adjusted for the opponent. It then plays out the remaining fixtures 400 times for the chance of making the finals; checked against 1,000 simulated predictions, a side given 85% made it 79% of the time. Nothing is stored. Numbers in `CONFIG.rankings`; the size of a point of squad strength is shared with the board targets.

## Playing with no connection

`sw.js` keeps a copy of the game on the phone, so it opens and plays with no signal. The page comes from the network whenever there is one, so a new version still shows at once; files are kept by version. `tools/stamp.py` writes the version and the file list into it. The 3D library, player model and font are kept after they are first used. It only registers on the live site. The same script lists the files each game needs in `boot.js`, which asks for them together; on a slow connection with a slow phone simulated, the first page came up 10 to 20% sooner.

## New in this version

`whatsnew.js` shows a short list once on Home to anyone who already has a career, and keeps it under Help (coach) or More (Be a pro). To announce something, add to the top of `NEWS` with a higher number.

## Loans and game time

Players up to 23 (`CONFIG.dev.gameAge`) improve faster when they play: `gameTime()` in `dev.js` scales each in-season step by the share of games they had since the last one (`CONFIG.dev.games`). A player who cannot get a game can go out on loan (`loans.js`, `loanui.js`, `CONFIG.loan`). In England that is a month with a recall after it, as in the RFL's rules for 2026. In the NRL and NRLW it runs to the end of the regular season. The club that takes them pays as much of the wage as its cap allows and you pay the rest. `p.loan` remembers the club and list to go back to, and everyone is home before the finals. Trades, new deals and rival offers leave a player on loan alone.

## Pictures to share

`card.js` draws a 1080 by 1350 picture of a pro's career, a coach's career or a premiership in the club's colours, on the device. Phones share it through the system share sheet and computers download it. Nothing is uploaded.

## Field goals

A field goal from 40 metres or more is worth two (`CONFIG.match.fgTwo`), in the NRL since 2021 and across the English professional game from 2027. Rival coaches try one on the half-time siren and when they are one or two behind late on. Player lines keep `fg` as the number kicked and `fg2` as how many of those were worth two.

## Pre-season camp

`camp.js`: one of four camps in the first three weeks of pre-season. Each lifts something a little and costs something, and what the buttons say is what `go()` does.

## Academy

`academy.js` and `academyui.js`: the youth coach's words about each junior (read from the junior's own skills), a focus that moves growth around, up to two juniors training with the first team (they grow faster, and it can be too much for them), and an under-19s game every three rounds. Numbers are in `CONFIG.academy`.

## Deadline day

In the last week for mid-season signings the coach can sit by the phone (`lastcall.js`, `lastcallui.js`): five calls, each a real deal checked by the same rules as every other trade in `deals.js`. Push once for a better price, and they may hang up.

## Contract talks

`haggle.js` sits on top of `offer`, `approach` and `signFree`. Some players want a long deal and some a short one, and a promised first-grade game (a real promise, see `people.js`) brings the price down. Below what they want you can only make a final offer: the button shows the chance, and if they walk away they stay away for five matches and ask for 3% more. Offers that break the cap, the list or the length they accept are stopped before you make them. Numbers are in `CONFIG.finance.haggle`.

## Presentation night

`clubnight.js` (rules) and `clubnightui.js`: after the last game the coach votes for the club's player of the year, gives the coach's award to someone for a reason, and makes a speech. It moves moods while contracts are being settled. Winners are kept in `w.pl.nights`, on the honours page and on the player's page. If nobody holds it, `loop.js` writes the awards down when the next season starts, with no effect on moods.

## More than one career

`shelf.js` and `shelfui.js`: careers put away on the same device, up to six in each mode. The one being played stays in its usual place (`save.js`); the others are only in the browser's database, with a short list in localStorage (`rlm.shelf`). A career is never removed from one place before it is stored in the other. When a retired pro takes up coaching, the coaching career that was there is put away.

## A pro's money

`prospend.js`: what a pro can buy (homes, gifts, two businesses, savings). `THINGS` holds the prices and effects; prices follow wages, so they are lower in the NRLW and in England (`CONFIG.pro.spend`). Nothing here changes how a match is decided, apart from the usual body, morale and family numbers. What you own is listed when you retire.

## Where a pro grows up

`LANDS` and `TOWNS` in `data/prolife.js`: New South Wales, Queensland, New Zealand or England. It decides the nation, the parents' backgrounds, whether State of Origin is possible and which clubs make the first offers. English men start in the Super League; NRL clubs can come for them later.

## Where to play a home game

Once or twice a season an NRLW coach chooses where the next home game is played (`venue.js`). It changes the crowd, and the result decides what it does for the fans and the players.

## Teaching a retired player to coach

When a long-serving player retires, one of the choices is to teach them to coach (`teach` in `universe.js`). After two seasons they take a vacant club, use tactics close to yours, and are marked as having learned from you.

## In the sheds

At half-time a coach picks one of up to three players who stand out and says a word to them (`sheds.js`, `data/sheds.js`). What works depends on the player's personality and on what is wrong; it lifts or drops that player for the second half.

## Club grading

Super League places are decided by club grading (`grading.js`, `gradingui.js`, `data/grading.js`). Five pillars from the RFL's 2026 handbook add up to 20 points; clubs start from their published 2026 scores (clubs that were not graded use an older score or an estimate). The Championship winners replace the lowest-graded Super League club if they score more. Coaches in both leagues pick up to two jobs a season to lift the club's score.

## A pro's last season

Announcing a final season brings its own stories (`data/prolast.js`), and the end of a career now has words from the people around the pro.

## A brother or sister

After a dozen first-grade games a pro's younger brother or sister can sign with a club (`sibling.js`, `data/prosib.js`). They are a real player in the world: they develop, get picked, play with or against the pro and can end up better.

## Living where you play

Each town has one story for a pro who plays there (`data/proplace.js`), told once in a career: bats in Townsville, frost in Canberra, the river in Hull, gravy in Lancashire. A new club needs its id adding to a line there.

## Being captain

A pro who is captain gets their own match moments and stories (`data/procaptain.js`), and a record as captain on the Career page.

## Bets between coaches

Now and then the coach you play next offers a bet (`bet.js`, `data/bets.js`): a jersey at the press conference, a car wash, a song. The game settles it.

## The other sport

A pro can grow up with a second sport (`data/proother.js`). It moves a few skills and ceilings up and one down, and brings one story of its own.

## Out injured

While a pro is injured, Home offers one thing a week to do (`rehab.js`, `data/prorehab.js`): some bring you back sooner, some risk the opposite, some teach you something. After five weeks or more, there is a comeback.

## Retiring as a coach

`lastday.js` keeps the best players you coached (written down each off-season), and when you retire from Your story it works out how you are remembered, what people say and what happens next. `lastdayui.js` draws it. The career can be put away or taken up again.

## Athletes from other sports

Every pre-season, NRLW clubs can sign one of three athletes from another sport (`switch.js`, `data/switchers.js`, `CONFIG.switchers`). They have rare physical skills and little football, and get extra coaching at each development step until they have had nine lessons.

## Life in the Championship

Small decisions about a small club (`town.js`, `data/town.js`). Some of them add a little to the club's grading.

## Your look
A pro picks skin, hair, boots and headgear (`looks.js`, page in `lookui.js`, turntable in `look3d.js`). `body3d.js` reads them from one extra texel per player. Everybody else gets small differences from their id: they are not portraits of real people.

## Votes on the rules
Between seasons the clubs can change the game for everybody: interchanges, the sin bin, set restarts, golden point, field goals (`rulebook.js`). A coach votes from the inbox at most every other season. `engine.js` reads the rules in force once, when a match is made.

## Nicknames
In Be a pro the commentators give you a nickname for how you play (`nick.js`, names in `data/pronick.js`). You can wear it or ask them to stop, and it can change after five seasons.

## Derby trophies
Every pair of old rivals plays for an invented trophy, dealt out differently in each world. The winner of a league derby holds it until they lose one. Rules in `keepsake.js`, names in `data/keeps.js`; add one there whenever you add a pair to `DERBIES`.

## The Nines
In the last two weeks of pre-season there is a nine-a-side weekend: eight clubs from your league, three pool games, a semi-final and a final. A coach picks who goes (the fastest, the kids or the big names) and makes one call in each game, two in the last two. A pro plays in it. The chances shown come from the skill of the player who has to do it. Rules in `nines.js`, words in `data/nines.js`.

## The tipping competition

Both games: pick the winner of every game in your league, against six regulars (`tips.js`, `tipsui.js`). It changes no result. The chance shown comes from squad strength and the home side, with the same model as the targets.

## Jerseys

`kit.js` holds the styles, which clubs are known for one, and the yearly design page. The 3D shirt draws the style in the shader (`style()` in `body3d.js`) from a number in the player texture; `draw()` is the same thing as a picture. A new style needs both.

## The next generation

A retired pro's child can start a career in the same world (`nextgen.js`). The seasons in between are played with nobody in the chair, and the old pro's id is changed in the record books, because the new player is `pro` too. The new career keeps its own seed in `w.pro.sd`.

## Away trips

In the week of an away game something may go wrong on the way (`data/trips.js`, dealt and settled by `town.js`). Some belong to one ground: heat in Townsville, a passport for Auckland. Effects are on morale, fans, money and the squad's fitness for that game.

## Wind and heat

`weather.js` decides from the match's own seed whether a dry game is windy or hot, so the forecast (`forecast()` in `plan.js`) is always what you get. `CONFIG.weather` holds the chances by place and what each one does. In a wind the toss matters: `tac.toss` is which half you want it in. It starts at the end of a week (`w.uni.wx`), so a match under way in an older save replays as it was. `light()` picks daylight, sunset or night for the 3D view (`LIGHT` in `pitch3d.js`), which changes nothing in the match. `data/prosky.js` has the Be a pro decisions that go with each kind of day.

## The back page

`paper.js` turns a finished match into a newspaper page (words in `data/papers.js`), and `drawPage()` in `card.js` draws it. It opens from full-time in both games.

## A match-day habit

In Be a pro (`rite.js`, `data/prorite.js`): something you do for luck. Each first-grade win in a row with it adds `CONFIG.pro.rite.up` to every choice in a match, shown by name among the reasons, and one loss clears it. Offered after two wins in a row; three losses in a row bring a question.

## A week off

When your club has the bye there is always one decision about it: `data/byes.js` for the coach (dealt and settled by `town.js`, gone once that week is over) and `data/probye.js` for a pro (sent by `pro.js`, the one you have not seen for longest first).

## Part-time football

Championship clubs train after work. `parttime.js` deals decisions about day jobs (`data/dayjobs.js`) into the inbox, and lets a club pay each season to train half and half or full-time (`CONFIG.partTime`).

## Interviews after a match

`interview.js` reads what happened in the match (tries, a comeback, a lead lost, the bin, a derby, a drought, a run of wins) and picks a question from `data/proask.js`. An answer with `boast` promises a win, and the next interview brings it up.

## The group chat

`data/groupchat.js` has short threads between teammates; `chat.js` picks one about every second week that fits the last result, the week or the squad, and applies your answer. A thread rests four seasons before it comes back.

## A pro's pre-season

`data/propre.js`: four first-year stories in order (the first on the day you sign), then a different one most weeks of every later pre-season. `preseason()` in `pro.js` deals them.

## Asking a club for more

In Be a pro each offer can be pushed twice: `ASKS`, `askOdds()` and `push()` in `pro.js`. A no can end the offer unless it is the only one. A fair go (`P.f.vow`) makes the coach pick you when it is close for your first five weeks.

## A pro's podcast

`proshow.js` (rules), `proshowui.js` and `data/proshowtalk.js` (guests and lines): after 15 first-grade games a pro can start a show, and record every three weeks. Pick one of three guests, then a gentle chat, laughs or a hard question. The numbers on the buttons come from `chance()` and `effects()`, which the rules use too. Numbers are in `CONFIG.pro.show`.

## Player draft

`playerdraft.js` and `playerdraftui.js`: a way to start a coach's career, chosen on the sheet where you take a job. Every club in the competition gives up its senior players and they pick again, in an order that turns around each round. You make 17 picks (`CONFIG.draft`). Clubs weigh how good a player is, youth, age and the positions they still need, and they misjudge a little. Afterwards every list has as many players as it had, and wages are worked out again so each club sits under its cap. What is kept: `w.uni.draft`.

## Scenarios

`scenario.js` and `scenarioui.js`: matches you take over part-way through, reached from the first screen or from More. They run in a world of their own (`W.scn`), which is never saved; leaving loads the page again, and with it your career. The start is a real match: seeds are tried until one reaches the minute and margin described. The dice change on every attempt. The daily one is worked out from the date, so everyone gets the same match.

## Trophy room and challenge careers

`trophies.js` lists everything you can win across careers in both modes. Each one is a plain test of the world, run after every save, and what you have won is kept on the device (`rlm.trophies`), not in a career. `challenge.js` holds six careers with a rule or a deadline (`CONFIG.challenge`), chosen on the sheet where you take your first job. `barred()` is the one place that stops a signing: free agents, bids, swaps and trialists all ask it. A challenge ends when it is met, when it can no longer be met, or when you change clubs; the career carries on either way.

Add a trophy: one line in `LIST`. Add a challenge: one line in `LIST` in `challenge.js` and its number of seasons in the config; its trophy comes with it.

`data/procareer.js` holds stories that belong to one competition (NRLW, England), to a kicker, a captain or a veteran, and two other summers; one summer is dealt each year in turn.

## Kicking for goal in Be a pro

When your pro is the goal kicker in a game played by hand, the match waits for each conversion and penalty goal: `m.tee` in the engine names the kicker, `m.kick` is the kick it is waiting on, and `takeKick()` carries on. `kick.js` draws it: a marker sweeps across the posts, you stop it, and the wind moves the ball. The gap comes from the same chance the match would have used, tuned so a steady hand gets close to that chance (`CONFIG.pro.kick`). Anyone can leave a kick to chance instead. Simulated games never wait.

## Training drills

`drills.js` has six tapping games: goal kicking, the high ball, beating a defender, passing to a gap, timing a tackle and driving for metres. A run ends at the first miss. The first run each week moves one attribute by up to 0.05 (`CONFIG.pro.drill`), never past its ceiling; the rest is for a personal best. Simulated weeks never play them, so nobody has to.

## Reserve grade for a pro

NRL clubs have a reserve side in the game. NRLW, Super League and Championship clubs do not, so `reserves.js` makes both sides up on the day: whoever the clubs left out, and local players (`contract.clubId` `FIL`) who are removed at full-time and never saved. Women also play three State premiership games before the NRLW starts.

## From player to coach

When a pro retires, `second.js` offers three or four clubs in the same world. `takeOver` turns the pro's save into a coach's one and removes the player. The retired pro's own save stays, so their legacy screen still works. It replaces the coaching career on the phone, and says so first.

## Coaching a state or a country

`repjob.js` (rules) and `repjobui.js` (screens). States pick a coach in the pre-season and countries late in the season, by your standing in `jobs.js` against `CONFIG.repjob.need`. One job at a time, in `w.rep.job`. `rep.js` asks it for the side and the tactics, and tells it each result, so a game you skip counts just the same. Rep sides are clubs only in the copy of the world made for the match, so the match screen reads clubs through `mw()` in `app.js`, never through `W`.

## Targets, coaching skills and looking back

- **Targets** (`targets.js`): every few weeks you pick one of three, safe, solid or bold. The chance shown comes from your next opponents, and a harder target is worth more with the board. If you don't pick, the safe one runs. Numbers are in `CONFIG.targets`. Checked over 294 matches: the chances shown for single results land within about 7 points of what happens.
- **Coaching skills** (`coach.js`): games, targets and season results earn experience. Each level teaches one of three skills offered, and you keep them if you change clubs. Each skill is read where it acts with `CO.has(w, id)`.
- **Season review and premiers party** (`yearbook.js` finds the facts, `yearui.js` draws them): the ladder path, the moments that mattered, the people, and what comes next.
- **A pro's rival** (`prorival.js`): in Be a pro, a player in your position who is compared with you all career. A new one is named if they leave, join your club or fall well behind.

## Medal race, records and goals

- Every match gives 3, 2 and 1 votes to its best three players. The count is sealed halfway through the season and opened in envelopes on medal night. Rules are in `awards.js`.
- The record book tracks club and league season records, starting from the real ones, and the club greats you honour when they retire. Rules are in `records.js`.
- In Be a pro you pick a season goal each year: safe, solid or bold.
- `awardsui.js` holds the screens for both modes. The numbers are under `awards`, `records`, `match.share` and `pro.goal` in `config.js`.

## Be a pro: decisions, abilities and combinations

- **Chained decisions** (`data/propaths.js`): a choice in a match can lead straight to another one, or come back later in the same game. `OPENERS` start a play, `STEPS` continue it, and `FOLLOW` holds what can come after any break, steal, mistake or try. `PRE` and `HALFTIME` are one choice each with no dice, and only come up in games you play yourself. `STORIES` are career events that lead to each other.
- **What a choice will do:** `preview()` and `chipsOf()` in `pro.js` read the same numbers the rules use, so the screen can't disagree with the result.
- **Abilities** (`data/proskills.js`): 38 to learn, and 19 pairs that combine into one. A combination takes one slot and gives a signature play each game. Undoing it returns the points.
- **Origin and Tests** (`rep.js`): picked for your state or country, you play the game yourself, right after your club game that week, or after the grand final for Tests. `originNow()` and `nextTest()` set a game up with both sides picked, and `bankOrigin()` and `bankTest()` store it, whoever played it out. The coach's game sims them all at once. `match.repSwing` sets how unpredictable they are.
- Numbers are in `CONFIG.pro` (`follow`, `steps`, `hot`, `lift`, `sig`, `combo`). `lift` caps what all abilities together can add to one choice.

## Deploying

Run `python3 tools/stamp.py` before each commit. It adds a version to every module import so browsers load the new files straight away instead of a cached copy.

## Keyboard

`1` to `6` switch between Home, Inbox, Squad, Match, Scouting and More. `Esc` closes a sheet.

## Files

- `index.html` styles and page shell
- `app.js` UI and screens; `matchui.js`, `lifeui.js` screen parts
- `engine.js` tackle-by-tackle match engine (seeded, replays exactly)
- `season.js`, `loop.js` fixtures, ladders, weekly loop and finals
- `cup.js`, `cupui.js` knockout cups
- `club.js`, `market.js`, `career.js`, `scout.js`, `plan.js`, `people.js`, `pers.js`, `rep.js`, `dev.js` game systems
- `universe.js` what makes a career unique: club drift, themes, rival coaches, the people around you
- `stories.js` branching storylines; `voices.js` fans, press, board promises, match openings; `storyui.js` their screens
- `world.js`, `gen.js`, `config.js`, `rng.js` world building and tuning
- `save.js` saving, import and export
- `data/` squad lists per competition
