// Shared state: what is saved, where, and whether saving worked. Classic scripts, loaded in order; no build step.
const $ = (s) => document.querySelector(s), main = $('#main'), D = DATA, C = CORE, ABC = C.ABC, LSK = 'ai-mcq-v1';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inClaude = !!window.claude?.use;
const WK = ['baseline', 'design', 'refine', 'evolve', 'wrap'];
const freshWS = () => ({ topic: '', own: '', step: '', pid: '', baseline: { prompt: '', qs: '', at: 0 }, reflect: ['', ''], change: ['', ''], done: 0, act: {} });
const fresh = () => ({ v: 4, sets: {}, cur: null, gone: [], draft: { ask: '', pick: {}, sources: '', rules: '', ruleName: '' }, imp: { text: '', level: 2, specialty: 'OB/GYN', keys: {} }, ai: '', attest: false, show: 'before', prove: { P: '', R: '', O: '', V: '', E: '' }, prompts: [], stress: { topic: '', out: '', r: [0, 0, 0, 0, 0], good: '', fix: '' }, built: false, ws: freshWS(), run: { i: 0, left: D.AGENDA[0].m * 60e3, end: null } });
let S = fresh();
const saved = { ok: true, at: 0 };
(() => {
  let raw = null; try { raw = localStorage.getItem(LSK); } catch (e) { saved.ok = false; return; }
  if (!raw) return; let o; try { o = JSON.parse(raw); } catch (e) { return; }
  if (o.v !== 4) { // saved by 3.x: keep an untouched copy, carry the work over, start the new screens fresh
    try { localStorage.setItem(LSK + '-before-4', raw); } catch (e) { /* no room for a copy */ }
    const b = o.ws?.baseline || {}; S = { ...S, sets: o.sets || {}, cur: o.cur || null, gone: o.gone || [], attest: !!o.attest, prove: { ...S.prove, ...o.prove }, stress: { ...S.stress, ...o.stress }, built: !!o.built };
    S.draft.ask = o.draft?.ask || ''; S.draft.sources = o.draft?.sources || ''; S.imp.text = o.paste?.text || ''; S.ws.topic = o.ws?.topic || ''; S.ws.baseline = { prompt: b.prompt || '', qs: b.qs || '', at: 0 };
  } else S = { ...S, ...o };
  for (const id in S.sets) try { C.upgrade(S.sets[id]); } catch (e) { console.warn('Could not read project', id); }
})();
let cloud = null, sending = false, timer = 0; const dirty = new Set();
const cur = () => S.sets[S.cur];
/** Writes to this browser. If that fails the person is told, and can download a backup. */
function keep() { try { localStorage.setItem(LSK, JSON.stringify(S)); saved.ok = true; saved.at = Date.now(); } catch (e) { saved.ok = false; } showSaved(); return saved.ok; }
function save(s = cur()) { if (s) { C.refreshReview(s); s.updated = Date.now(); dirty.add(s.id); } keep(); clearTimeout(timer); timer = setTimeout(push, 1500); }
function showSaved() {
  const t = saved.ok ? (saved.at ? 'Saved on this device, ' + new Date(saved.at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'Saved on this device') : 'Not saved';
  document.querySelectorAll('.saved').forEach((e) => { e.textContent = t; e.classList.toggle('no', !saved.ok); }); $('#nosave').hidden = saved.ok;
}
async function push() {
  if (!cloud || sending) return; sending = true;
  for (const id of [...dirty]) { dirty.delete(id); try { if (S.sets[id]) await cloud(id).set(C.clone(S.sets[id])); else await cloud(id).delete(); } catch (e) { /* the browser copy stays */ } }
  sending = false; if (dirty.size) timer = setTimeout(push, 3000);
}
/** Another tab saved: take its newer projects, keep ours where ours are newer. */
addEventListener('storage', (e) => { if (e.key !== LSK || !e.newValue) return; let o; try { o = JSON.parse(e.newValue); } catch (x) { return; } if (o.v !== 4) return;
  (o.gone || []).forEach((id) => { if (!S.gone.includes(id)) { S.gone.push(id); delete S.sets[id]; if (S.cur === id) S.cur = null; } });
  for (const id in o.sets) if (!S.gone.includes(id) && (!S.sets[id] || S.sets[id].updated < o.sets[id].updated)) S.sets[id] = C.upgrade(o.sets[id]); S.prompts = [...S.prompts, ...(o.prompts || []).filter((p) => !S.prompts.some((q) => q.id === p.id))]; calm(); });
const rowOf = (s, x) => s.rows.find((r) => r.id === x.row);
const itemOf = (s, r) => s.items.find((i) => i.row === r?.id);
const now = () => { const s = cur(); if (!s || !s.rows.length) return {}; s.at = Math.max(0, Math.min(s.at || 0, s.rows.length - 1)); const r = s.rows[s.at]; return { s, r, x: itemOf(s, r) }; };
const todo = (s) => s.rows.filter((r) => !itemOf(s, r));
const blanks = (s) => s.rows.filter((r) => !r.objective.trim());
const sortItems = (s) => { const p = new Map(s.rows.map((r, i) => [r.id, i])); s.items.sort((a, b) => p.get(a.row) - p.get(b.row)); };
function openSet(s, stage) { S.sets[s.id] = s; S.cur = s.id; if (stage) s.stage = stage; T = newTry(); save(s); go('studio-' + s.stage); }
const go = (h) => { if (location.hash === '#' + h) render(); else location.hash = h; };
const bad = (t) => { const p = C.phi(t || ''); return p.length ? `This looks like it contains ${p.join(' and ')}. Remove it before you continue.` : ''; };

/* ---------- small pieces ---------- */
const toast = (t) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); };
const copy = async (t, m = 'Copied') => { try { await navigator.clipboard.writeText(t); toast(m); return true; } catch (e) { const x = document.createElement('textarea'); x.value = t; document.body.append(x); x.select(); const ok = document.execCommand('copy'); x.remove(); toast(ok ? m : 'Copy was blocked. Select the text and copy it.'); return ok; } };
const at = (p) => { const o = p.startsWith('set.') ? cur() : S, k = p.replace(/^set\./, '').split('.'), l = k.pop(); return [k.reduce((a, x) => a?.[x], o), l]; };
const F = (b, label, { hint = '', rows = 0, ph = '', id = 'f-' + b.replace(/\./g, '-') } = {}) => { const [o, k] = at(b), v = esc(o?.[k] ?? ''); return `<label class="f">${label}${hint ? `<small>${hint}</small>` : ''}${rows ? `<textarea id="${id}" data-b="${b}" rows="${rows}" placeholder="${esc(ph)}">${v}</textarea>` : `<input id="${id}" data-b="${b}" value="${v}" placeholder="${esc(ph)}">`}</label>`; };
const pickSel = (b, id, label, opts, v, num) => `<label class="f">${label}<select id="${id}" data-b="${b}" ${num ? 'data-num' : ''}>${opts.map(([k, x]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
const list = (a) => `<ul>${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
const fold = (k, title, body, { open = false, note = '', force = false } = {}) => `<details data-k="${k}" ${open ? 'open' : ''} ${force ? 'data-force' : ''}><summary><span>${title}</span>${note ? `<em>${note}</em>` : ''}</summary><div class="stack">${body}</div></details>`;
const mmss = (ms) => { const s = Math.round(Math.abs(ms) / 1000); return (ms < -500 ? '+' : '') + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const V = {}, A = {}, SUBMIT = {}; // screens, actions, forms
