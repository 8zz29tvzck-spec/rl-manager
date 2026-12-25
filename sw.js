// Keeps the game playable with no connection. Only runs on the live site (see boot.js).
// The page itself always comes from the network when there is one, so a new version shows at once; the saved copy is for when there is not.
// tools/stamp.py fills in V and FILES, so every deploy is a new version here too.
const V = '20261225000402', FILES = ['academy.js', 'academyui.js', 'app.js', 'awards.js', 'awardsui.js', 'bench.js', 'bet.js', 'body3d.js', 'boot.js', 'boxui.js', 'camp.js', 'capfix.js', 'capui.js', 'card.js', 'career.js', 'challenge.js', 'chat.js', 'club.js', 'clubnight.js', 'clubnightui.js', 'clubprofile.js', 'coach.js', 'compareui.js', 'config.js', 'cup.js', 'cupui.js', 'data/bets.js', 'data/byes.js', 'data/calls.js', 'data/ch.js', 'data/chiefs.js', 'data/cups.js', 'data/dayjobs.js', 'data/grading.js', 'data/groupchat.js', 'data/home.js', 'data/keeps.js', 'data/moves.js', 'data/names.js', 'data/nines.js', 'data/nrl.js', 'data/nrlw.js', 'data/occasions.js', 'data/origin.js', 'data/overseas.js', 'data/papers.js', 'data/pressmore.js', 'data/proask.js', 'data/probye.js', 'data/procaptain.js', 'data/procareer.js', 'data/proheir.js', 'data/prolast.js', 'data/prolife.js', 'data/promile.js', 'data/promoments.js', 'data/pronick.js', 'data/proother.js', 'data/propaths.js', 'data/proplace.js', 'data/propre.js', 'data/prorehab.js', 'data/prorite.js', 'data/proshowtalk.js', 'data/prosib.js', 'data/proskills.js', 'data/prosky.js', 'data/protalks.js', 'data/sheds.js', 'data/sl.js', 'data/switchers.js', 'data/town.js', 'data/trips.js', 'data/voices.js', 'deals.js', 'dealui.js', 'delegate.js', 'design.js', 'designui.js', 'dev.js', 'director.js', 'directorui.js', 'drills.js', 'engine.js', 'expansion.js', 'find.js', 'gen.js', 'grading.js', 'gradingui.js', 'guide.js', 'haggle.js', 'highlights.js', 'hooks.js', 'impact.js', 'impactui.js', 'interview.js', 'jobs.js', 'keepsake.js', 'keepui.js', 'kick.js', 'kit.js', 'lastcall.js', 'lastcallui.js', 'lastday.js', 'lastdayui.js', 'leaders.js', 'leadui.js', 'lifeui.js', 'loans.js', 'loanui.js', 'look3d.js', 'looks.js', 'lookui.js', 'loop.js', 'market.js', 'matchui.js', 'media.js', 'medical.js', 'mentors.js', 'mentorui.js', 'motion.js', 'nav.js', 'nextgen.js', 'nick.js', 'nines.js', 'ninesui.js', 'occasions.js', 'paper.js', 'parttime.js', 'people.js', 'pers.js', 'pitch2d.js', 'pitch3d.js', 'plan.js', 'playbook.js', 'playerdraft.js', 'playerdraftui.js', 'positions.js', 'posui.js', 'pov.js', 'povui.js', 'power.js', 'powerui.js', 'press.js', 'pro.js', 'proapp.js', 'prorival.js', 'proshow.js', 'proshowui.js', 'prospend.js', 'proui.js', 'records.js', 'rehab.js', 'rep.js', 'repjob.js', 'repjobui.js', 'replay.js', 'reserves.js', 'rite.js', 'rng.js', 'rulebook.js', 'ruleui.js', 'save.js', 'scandals.js', 'scenario.js', 'scenarioui.js', 'scout.js', 'season.js', 'second.js', 'sheds.js', 'shelf.js', 'shelfui.js', 'sibling.js', 'simstop.js', 'sound.js', 'staff.js', 'stories.js', 'storyui.js', 'swipe.js', 'switch.js', 'targets.js', 'theme.js', 'tips.js', 'tipsui.js', 'town.js', 'trophies.js', 'trophyui.js', 'universe.js', 'venue.js', 'voices.js', 'weather.js', 'whatsnew.js', 'works.js', 'world.js', 'yearbook.js', 'yearui.js'];
const NAME = `rlm-${V}`, SHARED = 'rlm-shared'; // SHARED: files whose address changes when they do (the font, the 3D library, the player model)
const shared = u => u.origin !== location.origin || /\/(vendor|assets|icons)\//.test(u.pathname);

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(NAME); await c.addAll([new Request('./', { cache: 'reload' }), ...FILES.map(f => `${f}?v=${V}`)]);
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('rlm-') && k !== NAME && k !== SHARED) await caches.delete(k);
  await self.clients.claim();
})()));
// The live page, or the saved one if there is no answer within four seconds.
async function page(req) {
  const c = await caches.open(NAME), kept = await c.match('./'); const net = fetch(req);
  if (!kept) return net;
  try { const r = await Promise.race([net, new Promise((_, no) => setTimeout(no, 4000, new Error('slow')))]); return r.ok ? r : kept; } catch { net.catch(() => {}); return kept; }
}
async function file(req, name) {
  const c = await caches.open(name), hit = await c.match(req); if (hit) return hit;
  const r = await fetch(req); if (r.ok) c.put(req, r.clone()).catch(() => {}); return r;
}
self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url); if (req.method !== 'GET' || !/^https?:$/.test(u.protocol)) return;
  if (req.mode === 'navigate') return e.respondWith(page(req));
  if (u.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  if (shared(u)) return e.respondWith(file(req, SHARED));
  if (u.searchParams.get('v') === V) e.respondWith(file(req, NAME));
});
