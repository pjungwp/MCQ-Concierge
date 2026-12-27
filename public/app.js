// Routing, drawing and events. Every screen is a function in V; every button is an action in A.
const OLD = { 'write-plan': 'studio-design', 'write-items': 'studio-develop', 'write-try': 'studio-try', 'write-export': 'studio-finalize', check: 'import', prompt: 'toolkit-prove', learn: 'toolkit-guide', sets: 'projects', 'ws-design': 'workshop' };
let shown = '', lastHash = null, held = false, waiting = false;
function calm() { const e = document.activeElement; if (/INPUT|TEXTAREA|SELECT/.test(e?.tagName || '') && !/checkbox|file/.test(e.type) && !e.hasAttribute('data-paste')) { if (!e.dataset.calm) { e.dataset.calm = '1'; e.addEventListener('blur', () => setTimeout(render, 160), { once: true }); } } else render(); }
const letGo = () => setTimeout(() => { held = false; if (waiting) render(); }, 40);
addEventListener('pointerdown', () => { held = true; }, true); addEventListener('pointerup', letGo, true); addEventListener('pointercancel', letGo, true); addEventListener('click', () => { held = false; }, true);
function render() {
  if (held) { waiting = true; return; } waiting = false; // a redraw between press and release would swallow the tap
  const act0 = document.activeElement, focus = act0?.id, caret = /TEXTAREA|INPUT/.test(act0?.tagName || '') && act0.type !== 'number' ? act0.selectionStart : null;
  let h = decodeURIComponent(location.hash.slice(1)) || 'home', sec = ''; if (/^(learn|guide)-/.test(h)) { sec = h.replace(/^(learn|guide)-/, ''); h = 'toolkit-guide'; } if (OLD[h]) { history.replaceState(null, '', '#' + OLD[h]); h = OLD[h]; }
  const v = V[h] ? h : 'home', ch = location.hash !== lastHash, y = scrollY, open = {}, typed = {}, same = v === shown;
  if (same) { document.querySelectorAll('details[data-k]').forEach((d) => { open[d.dataset.k] = d.open; }); document.querySelectorAll('[id^="paste-"],#pw,#cover,#change,#wsrules').forEach((e) => { typed[e.id] = e.value; }); } const sx = $('.strip')?.scrollLeft || 0;
  gates = 0; main.innerHTML = V[v]();
  scheduleScene();
  if (same) { document.querySelectorAll('details[data-k]').forEach((d) => { if (d.dataset.k in open && !('force' in d.dataset)) d.open = open[d.dataset.k]; }); for (const k in typed) { const e = document.getElementById(k); if (e && typed[k]) e.value = typed[k]; } if ($('.strip')) $('.strip').scrollLeft = sx; const f = focus && focus !== 'main' && document.getElementById(focus); if (f) { f.focus({ preventScroll: true }); if (caret != null && f.setSelectionRange) try { f.setSelectionRange(caret, caret); } catch (e) { /* not a text field */ } } }
  shown = v; lastHash = location.hash; showSaved(); if (ch && sec) document.getElementById('s-' + sec)?.scrollIntoView(); else scrollTo(0, ch ? 0 : y);
  const nav = /^(home|new|import|studio)/.test(v) ? 'studio' : v === 'projects' ? 'projects' : /^(workshop|ws)/.test(v) ? 'workshop' : /^toolkit/.test(v) ? 'toolkit' : '';
  document.querySelectorAll('header nav a').forEach((a) => { const on = a.dataset.n === nav; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); }); document.title = v === 'home' ? 'MCQ Concierge' : `${$('main h1')?.textContent || 'MCQ Concierge'} | MCQ Concierge`;
}
addEventListener('hashchange', () => { if (dlg.open) dlg.close(); S.sure = null; change = change?.go && location.hash === '#studio-develop' ? change : null; editing = ''; render(); main.focus({ preventScroll: true }); });
setInterval(() => { const a = $('#aclk'), r = $('#rclk'), put = (e, l) => { const t = mmss(l); if (e.textContent !== t) e.textContent = t; e.classList.toggle('over', l < 0); }; if (a) { put(a, leftOf(act(a.dataset.k))); const n = $('#segnow'); if (n) n.textContent = 'Now: ' + segNow(a.dataset.k); } if (r) put(r, leftOf(S.run)); }, 500);
const swapIn = (q, state, html) => { const e = $(q); if (!e || e.dataset.state === state) return; e.dataset.state = state; const d = {}; e.querySelectorAll('details[data-k]').forEach((x) => { d[x.dataset.k] = x.open; }); gates = 0; e.innerHTML = html(); e.querySelectorAll('details[data-k]').forEach((x) => { if (x.dataset.k in d) x.open = d[x.dataset.k]; }); };

document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.tagName === 'A') e.preventDefault(); const f = A[b.dataset.a]; if (!f) return; const r = f(b.dataset.v, b); if (r !== 1) { keep(); render(); } });
document.addEventListener('submit', (e) => { e.preventDefault(); SUBMIT[e.target.dataset.f]?.(e.target); });
document.addEventListener('input', (e) => { const el = e.target;
  if (el.dataset.pilot) { const [id, g, n] = el.dataset.pilot.split(':'), s = cur(), x = s.items.find((i) => i.id === id), p = C.pilotNow(x, true); p[g][n] = el.value === '' ? '' : Math.max(0, +el.value); p.at = Date.now(); save(s); return; }
  if ('wsrules' in el.dataset) { const s = wsSet(); if (s) { s.rules = el.value; save(s); } return; }
  const b = el.dataset.b; if (!b) return; const m = b.match(/^set\.items\.(\d+)\./); if (m) { const x = cur().items[m[1]]; if (editing !== x.id) { C.remember(x, 'Before your edit'); editing = x.id; } }
  const [o, k] = at(b); if (!o) return; o[k] = b === 'draft.ask' ? readRequest(S.draft, el.value) : 'num' in el.dataset ? (el.value === '' ? '' : +el.value) : el.value;
  if (b.startsWith('set.')) save(); else keep();
  if (b === 'draft.ask') { const w = bad(el.value), q = $('#askwarn'); q.hidden = !w; q.textContent = w; const c = C.configure(S.draft); swapIn('#setup', JSON.stringify(c), setup); }
  if ((b === 'draft.ask' || b === 'draft.sources') && $('#full-prove')) $('#full-prove').textContent = advancedText();
  if (el.dataset.live === 'found') swapIn('#found', el.value, found);
  if (/^set\.(rows|sources|ask)/.test(b) && $('#planact')) { swapIn('#planact', planState(cur()), () => planAct(cur())); }
  if (b.startsWith('prove.') && $('#pside')) $('#pside').innerHTML = proveSide(); });
document.addEventListener('change', async (e) => { const el = e.target;
  if (el.dataset.pick) { setPick(el.dataset.pick, 'num' in el.dataset ? +el.value : el.value); keep(); render(); } else if (el.dataset.ikey) { S.imp.keys[el.dataset.ikey] = el.value === '' ? undefined : +el.value; keep(); } else if (el.tagName === 'SELECT' && /^set\./.test(el.dataset.b || '')) render();
  else if (el.id === 'ifile' || el.id === 'rfile') { const f = el.files[0]; if (!f) return; try { const t = await readFile(f); if (el.id === 'rfile' || /\.json$/i.test(f.name)) { restoreBackup(t); go('projects'); } else { S.imp.text = t.slice(0, 200000); keep(); render(); } } catch (x) { toast(x.message); } el.value = ''; } });
(async () => { if (!inClaude) return; try {
  const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]); if (!db || !user) return;
  const id = await user.id(); if (!id) return; const snap = await db.collection('data/users/' + id).get(), have = new Map();
  snap.docs.forEach((d) => { const v = C.clone(d.data()); if (!v.id || !Array.isArray(v.rows) || !Array.isArray(v.items)) return; have.set(v.id, v.updated); if (!S.gone.includes(v.id) && (!S.sets[v.id] || S.sets[v.id].updated < v.updated)) S.sets[v.id] = C.upgrade(v); });
  cloud = (x) => db.doc('data/users/' + id + '/' + x); Object.values(S.sets).forEach((s) => { if (!(have.get(s.id) >= s.updated)) dirty.add(s.id); }); keep(); push(); calm();
} catch (e) { /* saved in this browser only */ } })();
$('#ver').textContent = 'Version ' + D.VERSION; startAI(); render();
if (!inClaude && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
window.MCQ = { get S() { return S; } };
