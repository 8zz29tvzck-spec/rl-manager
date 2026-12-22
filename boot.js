// Two games share this page: the coach's career and Be a pro. The one you last used opens.
let mode = ''; try { mode = localStorage.getItem('rlm.mode') || ''; } catch {}
if (mode === 'pro') import('./proapp.js?v=20261222131752'); else import('./app.js?v=20261222131752');
