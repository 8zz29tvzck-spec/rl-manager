// Two games share this page: the coach's career and Be a pro. The one you last used opens.
let mode = ''; try { mode = localStorage.getItem('rlm.mode') || ''; } catch {}
if (mode === 'pro') import('./proapp.js?v=20261224124010'); else import('./app.js?v=20261224124010');
// Play with no connection: sw.js keeps a copy of the game. Not on a computer running the files itself, where it would only get in the way.
if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.claude) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
