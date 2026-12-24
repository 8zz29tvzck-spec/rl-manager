// Find: one box for any player, club or page. PAGES also builds the More page, so a new page only needs adding here.
import { rating } from './club.js?v=20261224233024';
import * as SC from './scout.js?v=20261224233024';
import { esc } from './lifeui.js?v=20261224233024';

const more = m => ({ tab: 'more', more: m });
// key: [name, group, other words people might type, where it is, sheet to open there]
export const PAGES = {
  board: ['Board and finances', 'club', 'money bank budget building projects stadium academy training centre confidence chair', more('club')],
  staff: ['Backroom staff', 'club', 'assistant physio doctor coaches duties delegate who decides hire', more('staff')],
  jobs: ['Coaching jobs', 'club', 'vacancies apply move club career', more('jobs')],
  coach: ['You as a coach', 'club', 'skills level experience perks learn', more('coach')],
  story: ['Your story', 'club', 'timeline background career', more('story')],
  people: ['People and rivals', 'club', 'coaches chair journalists fans', more('people')],
  honours: ['Awards and honours', 'club', 'trophies premiers legacy goals medal', more('honours')],
  trophies: ['Trophy room', 'club', 'achievements awards cabinet challenge career unlock', more('trophies')],
  race: ['Medal race and stat leaders', 'league', 'votes tries tackles points metres dally m', more('race')],
  power: ['Power rankings', 'league', 'form finals chances odds prediction predicted who will win', more('power')],
  jersey: ['Your jersey', 'club', 'kit strip shirt design hoops colours shop uniform', more('jersey')],
  keeps: ['Derby trophies', 'club', 'rivals rivalry derby shelf old enemy', more('keeps')],
  rules: ['Rulebook', 'league', 'rules laws vote interchange sin bin golden point six again', more('rules')],
  tips: ['Tipping competition', 'league', 'tips tipping pick winners predict the dog', more('tips')],
  grading: ['Club grading', 'league', 'img grade a b promotion relegation super league place championship points', more('grading')],
  records: ['Record book', 'league', 'club greats all time most games tries', more('records')],
  rep: ['Origin and Tests', 'league', 'state of origin queensland new south wales kangaroos kiwis international representative', more('rep')],
  comps: ['Other competitions', 'league', 'super league nrlw championship cup ladder', more('comps')],
  browse: ['Every club and player', 'league', 'browse squads teams rosters', { ...more('browse'), browseClub: null }],
  cup: ['Challenge Cup', 'league', 'wembley knockout world club challenge draw trophy', more('cup')],
  media: ['Headlines', 'league', 'news media results', more('media')],
  settings: ['Settings and saves', 'game', 'backup back up export import load save appearance dark light theme swipe new career restart sim season put away swap second another slot', more('settings')],
  help: ['Help and tour', 'game', 'tutorial hints how to', more('help')],
  contracts: ['Contracts and salary cap', '', 'wages re-sign resign extend expiring', { tab: 'squad', squadView: 'contracts' }],
  academy: ['Academy', '', 'juniors youth prospects', { tab: 'squad', squadView: 'academy' }],
  loans: ['Loans', '', 'loan lend borrow young players game time recall', { tab: 'squad', squadView: 'players' }, 'loans'],
  mood: ['Player mood', '', 'morale unhappy promises dressing room', { tab: 'squad', squadView: 'mood' }],
  leaders: ['Captain and leaders', '', 'leadership group vice captain meeting', { tab: 'squad', squadView: 'leaders' }],
  sheet: ['Team sheet', '', 'lineup pick side selection jersey bench', { tab: 'team', teamView: 'sheet' }],
  depth: ['Depth chart', '', 'positions cover backup', { tab: 'team', teamView: 'depth' }],
  tactics: ['Tactics', '', 'style attack defence ruck kicking game plan', { tab: 'team', teamView: 'tactics', tacView: 'style' }],
  plays: ['Set plays', '', 'playbook practise design draw create your own play designer', { tab: 'team', teamView: 'tactics', tacView: 'plays' }],
  fixtures: ['Fixtures and results', '', 'draw schedule games calendar', { tab: 'team', teamView: 'fixtures' }],
  ladder: ['Ladder', '', 'table standings', { tab: 'team', teamView: 'ladder' }],
  market: ['Transfer market', '', 'bids races swaps trades', { tab: 'scout', scView: 'market' }],
  search: ['Player search', '', 'free agents position filter', { tab: 'scout', scView: 'search' }],
  lists: ['Shortlist and watch list', '', 'targets', { tab: 'scout', scView: 'lists' }],
  scouts: ['Scouts', '', 'scouting assign opponent report', { tab: 'scout', scView: 'scouts' }],
  trials: ['Trialists', '', 'free agents invite pre-season', { tab: 'scout', scView: 'trials' }],
};
const tile = k => `<button data-page="${k}">${esc(PAGES[k][0])}</button>`;
export const tiles = group => `<div class="tiles">${Object.keys(PAGES).filter(k => PAGES[k][1] === group).map(tile).join('')}</div>`;

const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f'’.-]/g, '').toLowerCase();
const r1 = v => (Math.round(v * 10) / 10).toFixed(1);
export function results(W, q, recent, badge) {
  const words = plain(q).trim().split(/\s+/).filter(Boolean), hit = s => words.every(w => s.includes(w));
  const row = p => { const mine = p.contract.clubId === W.userClub; return `<li><button data-player="${p.id}"><span class="grow"><b>${esc(p.name)}</b><span class="sub">${esc(p.pos.join('/'))} · ${p.age} · ${esc(W.clubs[p.contract.clubId]?.short || 'Free agent')}</span></span><span class="big">${mine ? r1(rating(p)) : SC.fmtR(SC.view(W, p).ca)}</span></button></li>`; };
  if (!words.length) {
    const ps = recent.map(id => W.players[id]).filter(Boolean);
    return `${ps.length ? `<h2>Looked at lately</h2><ul class="pick">${ps.map(row).join('')}</ul>` : ''}<h2>Go to</h2><div class="tiles">${Object.keys(PAGES).filter(k => !PAGES[k][1]).map(tile).join('')}</div><h2>Your career</h2>${tiles('club')}<h2>Around the game</h2>${tiles('league')}<h2>The game</h2>${tiles('game')}`;
  }
  const one = words.join(' ').length < 2, pages = Object.keys(PAGES).filter(k => hit(plain(PAGES[k][0] + ' ' + PAGES[k][2])));
  const starts = (p, w) => plain(p.name).split(' ').some(x => x.startsWith(w));
  const g = W.clubs[W.userClub].gender, clubs = Object.values(W.clubs).filter(c => c.comp && hit(plain(`${c.name} ${c.short}`))).slice(0, 4);
  const all = one ? [] : Object.values(W.players).filter(p => p.contract.clubId !== 'RET' && hit(plain(p.name))).map(p => [p, (p.contract.clubId === W.userClub ? 8 : 0) + (p.gender === g ? 4 : 0) + (starts(p, words[0]) ? 6 : 0) + SC.midR(SC.view(W, p).ca) / 10]).sort((a, b) => b[1] - a[1]);
  if (!pages.length && !clubs.length && !all.length) return `<p class="empty">${one ? 'Keep typing.' : 'Nothing found. Try a surname, a club or a word like cap or ladder.'}</p>`;
  return `${pages.length ? `<h2>Pages</h2><div class="tiles">${pages.slice(0, 6).map(tile).join('')}</div>` : ''}
  ${all.length ? `<h2>Players</h2><ul class="pick">${all.slice(0, 20).map(x => row(x[0])).join('')}</ul>${all.length > 20 ? `<p class="sub">Showing 20 of ${all.length}. Type more of the name to narrow it down.</p>` : ''}` : ''}
  ${clubs.length ? `<h2>Clubs</h2><ul class="pick">${clubs.map(c => `<li><button data-club="${c.id}">${badge(c)}<span class="grow"><b>${esc(c.name)}</b></span><span aria-hidden="true">›</span></button></li>`).join('')}</ul>` : ''}`;
}
export const sheet = (W, O, recent, badge) => `<div class="pc findpc"><h1>Find</h1><input id="findq" type="search" value="${esc(O.q || '')}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="Find a player, club or page" placeholder="Player, club or page"><div id="findres">${results(W, O.q || '', recent, badge)}</div></div>`;
