// One AI service for the whole app. Built-in AI and a person's own chatbot get the same prompt, the same shape and the same checks.
let sample = null, web = false, dl = null, srv = null; const busy = {}, errs = {}, hand = {};
const use = (n, f) => { if (inClaude) try { window.claude.use(n).then((x) => { if (x) { f(x); calm(); } }, () => {}); } catch (e) { /* not offered */ } };
const canBuilt = () => !!sample || !!srv, signedIn = () => !!sample || !!srv?.ok, mode = () => (canBuilt() && S.ai !== 'own' ? 'built' : 'own'), autoAI = () => S.attest && S.ai === 'built' && signedIn();
function startAI() {
  use('sample', (x) => { sample = x; Promise.resolve(x.limits?.()).then((l) => { if (l?.webSearch) { web = true; calm(); } }, () => {}); }); use('downloads', (x) => { dl = x; });
  if (!inClaude && location.protocol.startsWith('http')) fetch('/api/status').then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.ai) { srv = { ok: !!j.in }; calm(); } }).catch(() => {});
}
const MSG = { rate_limited: 'The AI is busy or your usage limit is reached. Wait a minute, or use your own AI.', not_granted: 'AI is not allowed for this page. You can still use your own AI.' };
async function ask(input, { onText, webSearch } = {}) {
  if (sample) { const r = await sample(input, { cache: false, ...(onText ? { onText } : {}), ...(webSearch ? { webSearch: true } : {}) }); if (r.truncated) throw new C.Fail('The answer was cut off before the end. Try again.'); return webSearch ? r : r.text; }
  const r = await fetch('/api/ai', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ prompt: input }) });
  if (r.status === 401) { srv.ok = false; const e = new Error('Your session ended. Enter the password again.'); e.code = 'login'; throw e; }
  if (!r.ok) { const e = new Error((await r.json().catch(() => ({}))).error || 'The AI did not answer. Try again.'); if (r.status === 429) e.code = 'limit'; throw e; }
  const rd = r.body.getReader(), td = new TextDecoder(); let buf = '', text = '', stop = '';
  for (;;) { const { done, value } = await rd.read(); if (done) break; buf += td.decode(value, { stream: true }); const parts = buf.split('\n\n'); buf = parts.pop(); for (const p of parts) { const l = p.split('\n').find((x) => x.startsWith('data:')); if (!l) continue; let e; try { e = JSON.parse(l.slice(5)); } catch (x) { continue; } if (e.type === 'error') throw new Error('The AI stopped early. Try again.'); if (e.delta?.type === 'text_delta') { text += e.delta.text; onText?.({ text }); } if (e.delta?.stop_reason) stop = e.delta.stop_reason; } }
  if (stop === 'max_tokens') throw new Error('The answer was cut off before the end. Try fewer questions at once.'); if (!text || stop === 'refusal') throw new Error('The AI did not answer this request. Reword it and try again.'); return text;
}
const why = (e) => { const m = MSG[e?.code] || e?.message || 'The AI did not answer. Try again.'; return /failed to fetch|networkerror|load failed/i.test(m) ? 'The connection dropped. Your work is saved. Try again.' : m; };

/* ---------- jobs: what is sent, what must not change meanwhile, and how the answer is used ----------
 * A job target is kept as ids and looked up again when the answer arrives, so an answer can never land on another question or project. */
function resolve(t) {
  const s = S.sets[t.s]; if (!s) throw new C.Fail('That project is no longer here, so the answer was not used.');
  const x = t.x && s.items.find((i) => i.id === t.x); if (t.x && !x) throw new C.Fail('That question is no longer in the project, so the answer was not used.');
  const rows = t.rows ? t.rows.map((id) => s.rows.find((r) => r.id === id)).filter(Boolean) : []; return { t, s, x, r: x && rowOf(s, x), rows };
}
const rowKey = (r) => [r.id, r.level, r.task, r.objective, r.target, r.bloom, r.difficulty];
const JOBS = {
  plan: { b: 'Draft the objectives', doing: 'Drafting objectives…', sends: 'your request, sources and question plan',
    ref: ({ s, t }) => C.hash([s.id, s.ask, C.spec(s), s.sources, s.rules, s.rows.map(rowKey), !!t.fresh]), prompt: ({ s, t }) => C.planPrompt(s, t.fresh), shape: ({ s }) => C.planShape(s),
    read: ({ s, t }, j) => { const a = C.arr(j.rows); if (!a.some((x) => C.str(x?.objective))) throw new C.Fail('No objectives were found in the answer.', true);
      if (s.auto?.specialty && D.SPECIALTIES.includes(j.specialty)) s.specialty = j.specialty; const lv = s.auto?.level && [1, 2, 3, 4, 5].includes(+j.level) ? +j.level : 0; if (lv) s.level = lv;
      s.rows.forEach((r, i) => { const o = C.str(a[i]?.objective, 300), g = C.str(a[i]?.target, 300); if (lv) r.level = lv; if (s.auto?.task && D.TASKS[a[i]?.task] && !itemOf(s, r)) r.task = a[i].task; if (r.bloom === 'Auto' && D.BLOOM.includes(a[i]?.bloom)) r.bloom = a[i].bloom; if (o && (t.fresh || !r.objective.trim())) { r.objective = o; r.target = g || r.target; } else if (g && !r.target.trim()) r.target = g; });
      s.auto = {}; s.title = C.str(j.title, 90) || s.title; s.note = C.str(j.note, 400); save(s); toast('Blueprint ready. Edit anything, then approve it.'); } },
  write: { b: 'Write the questions', doing: 'Writing…', sends: 'the blueprint, your request and your sources',
    ref: ({ s, rows }) => C.hash([s.id, C.spec(s), s.sources, s.rules, s.options, rows.map(rowKey)]), prompt: ({ s, rows }) => C.itemPrompt(s, rows), shape: ({ s }) => C.itemJSON(s.options),
    read: ({ s, rows }, j, by) => { const a = C.arr(j.items || (j.options && [j])); if (!a.length) throw new C.Fail('No questions were found in the answer.', true);
      const n = a.map((x) => +x?.n), numbered = new Set(n).size === a.length && n.every((x) => x >= 1 && x <= rows.length), miss = []; let got = 0, reason = '';
      rows.forEach((r, i) => { if (itemOf(s, r)) return; const y = numbered ? a[n.indexOf(i + 1)] : a[i]; try { if (!y) throw new C.Fail('it was missing from the answer', true); const x = C.cleanItem(y, s.options); C.place(x, C.nextLetter(s.items, s.options)); x.row = r.id; x.by = by; s.items.push(x); got++; } catch (e) { miss.push(s.rows.indexOf(r) + 1); reason ||= e.message; } });
      if (!got) throw new C.Fail(rows.length === 1 ? `The question could not be read: ${reason}.` : `None of the questions could be read. First problem: ${reason}.`, true);
      sortItems(s); save(s); if (miss.length) throw new C.Fail(`${plural(got, 'question')} saved. Question${miss.length > 1 ? 's' : ''} ${miss.join(', ')} could not be used: ${reason}.`); } },
  fix: { b: 'Suggest a revision', doing: 'Revising…', sends: 'this question, its objective and your sources',
    ref: ({ s, x, r, t }) => C.hash([x.id, C.auditContext(s, r, x), t.ask, t.scope]), prompt: ({ s, x, r, t }) => C.fixPrompt(s, x, r, t.ask, t.scope), shape: ({ x }) => C.fixShape(x.options.length),
    read: ({ s, x, r, t }, j, by) => { let n, out; try { n = C.cleanItem(C.arr(j.items)[0] || j, x.options.length); out = C.revise(x, n, t.scope, t.ask); } catch (e) { throw e.repair ? new C.Fail(`The revision could not be used: ${e.message}.`, true) : e; }
      const df = C.diff(x, out.item); if (!df.d.length) throw new C.Fail(out.over ? 'The AI changed other parts instead of the one you asked about, so nothing was used. Say more exactly what to change.' : 'The answer is the same as the question you have. Say more exactly what to change.');
      x.proposal = { item: out.item, over: out.over, ask: t.label || t.ask, scope: t.scope || null, changed: C.arr(j.changed).map((c) => ({ part: C.str(c?.part, 60), what: C.str(c?.what, 400), why: C.str(c?.why, 400) })).filter((c) => c.what).slice(0, 6), same: C.str(j.same, 300), objective: j.affects?.objective === true ? C.str(j.objective, 300) || 'Rewrite it to match the new question' : '', from: C.whyContext(x), by, plan: C.hash(rowKey(r)) }; save(s); } },
  solve: { b: 'Blind answer', doing: 'Reading…', sends: 'this question without its key', ref: ({ s, x }) => C.hash([x.id, 'solve', C.solveContext(s, x)]), prompt: ({ s, x }) => C.solvePrompt(x, s), shape: () => '{"open":"","answer":"A","confidence":"","also":[{"o":"B","why":""}],"missing":""}',
    read: ({ s, x }, j) => { const a = ABC.indexOf((C.str(j.answer).match(/\b[A-H]\b/i) || [''])[0].toUpperCase()); if (a < 0 || a >= x.options.length) throw new C.Fail('The second reader gave no answer letter.', true); x.solve = { a, open: C.str(j.open, 500), conf: C.str(j.confidence, 20), also: C.arr(j.also).map((o) => ({ o: C.str(o?.o, 2).toUpperCase(), why: C.str(o?.why, 400) })).filter((o) => o.why && ABC.indexOf(o.o) >= 0 && o.o !== ABC[a]), missing: C.str(j.missing, 400) }; x.solveContext = C.solveContext(s, x); x.expired = false; save(s); } },
  audit: { b: 'Expert review', doing: 'Reviewing…', sends: 'this question with its key, explanations and your sources', ref: ({ s, x, r }) => C.hash([x.id, 'audit', C.auditContext(s, r, x)]), prompt: ({ s, x, r }) => C.auditPrompt(x, r, s), shape: () => '{"real":"","bloom":"","aligned":true,"findings":[{"sev":"fix or consider","where":"","what":"","fix":""}],"verify":[""],"verdict":""}',
    read: ({ s, x, r }, j) => { if (!C.str(j.verdict) && !Array.isArray(j.findings)) throw new C.Fail('The answer has no findings and no verdict.', true); x.audit = { real: C.str(j.real, 30), bloom: C.str(j.bloom, 60), aligned: j.aligned !== false, findings: C.readFindings(j.findings), verdict: C.str(j.verdict, 300), verify: C.arr(j.verify).map((v) => C.str(v, 400)).filter(Boolean).slice(0, 8) }; x.auditContext = C.auditContext(s, r, x); x.expired = false; save(s); } },
};
const keyOf = (k, t) => `${k}:${t.x || (k === 'plan' && t.fresh ? 'new' : '')}:${t.s}`;
/** Reads an answer from either route. It is dropped if the question or plan it was written for has changed. */
function take(k, t, text, ref, by) {
  const c = resolve(t), live = JOBS[k].ref(c), j = C.readJSON(text), sent = by === 'built-in' ? ref : C.str(j.ref, 40) || ref;
  if (sent && sent !== live) throw new C.Fail(ref && sent !== ref && ref === live ? 'This answer belongs to a different request. Copy the prompt again, then paste its answer.' : 'This changed while the AI was working, so the answer was not used and your version was kept. Ask again.');
  JOBS[k].read(c, j, by);
}
async function run(key, fn) { if (busy[key]) return; busy[key] = true; errs[key] = ''; calm(); try { await fn(); } catch (e) { errs[key] = why(e); } finally { busy[key] = false; calm(); } }
/** Sends one job to the built-in AI. A misread answer is kept so it can be repaired. */
async function sendJob(k, t, repairOf) {
  const key = keyOf(k, t), c = resolve(t), ref = JOBS[k].ref(c); let raw = '';
  try { raw = await ask(repairOf ? C.repairPrompt(repairOf.err, JOBS[k].shape(c), ref, repairOf.raw) : C.sealed(JOBS[k].prompt(c), ref)); take(k, t, raw, ref, 'built-in'); delete hand[key]; } catch (e) { if (e.repair) hand[key] = { raw, err: e.message, t }; else delete hand[key]; throw e; }
}
const job = (k, t) => (k === 'write' ? writeAll(t) : run(keyOf(k, t), () => sendJob(k, t)));
const wkey = (s) => keyOf('write', { s: s.id });
/** Two questions per request, two requests at a time. Each is saved as it arrives; what fails can be retried alone. */
function writeAll(t) {
  const s = S.sets[t.s], ids = t.rows; if (!ids.length) return;
  return run(keyOf('write', t), async () => {
    const groups = []; for (let i = 0; i < ids.length; i += 2) groups.push(ids.slice(i, i + 2)); let fail = '';
    const worker = async () => { for (let g; (g = groups.shift());) { g.forEach((id) => { busy[id] = 1; }); calm(); try { await sendJob('write', { s: t.s, rows: g }); } catch (e) { fail = why(e); if (e?.code) groups.length = 0; } g.forEach((id) => { delete busy[id]; }); calm(); } };
    await Promise.all([worker(), worker()]); delete hand[keyOf('write', t)]; const left = S.sets[t.s] ? todo(s).length : 0; if (fail && left) throw new Error(`${fail}${s.items.length ? ` ${plural(s.items.length, 'question')} ready; ${left} still to write.` : ''}`); if (S.sets[t.s]) toast('All drafted. Start with question 1.');
  });
}
/** One reader answers cold; another reviews with the key. A result is kept even if the other fails. */
function review(s, x) { const t = { s: s.id, x: x.id }; return run(keyOf('read', t), async () => { const [a, b] = await Promise.allSettled([sendJob('solve', t), sendJob('audit', t)]); if (a.status === 'rejected') throw a.reason; if (b.status === 'rejected') throw b.reason; }); }
function reviewAll(s) { const q = s.items.filter((x) => !(x.solve && x.audit)); return run('readall:' + s.id, async () => { let fail; const worker = async () => { for (let x; (x = q.shift());) { await review(s, x); const e = errs[keyOf('read', { s: s.id, x: x.id })]; if (e) { fail = e; if (/limit|password|busy/i.test(e)) q.length = 0; } } }; await Promise.all([worker(), worker()]); if (fail) throw new Error(fail); toast('AI review finished.'); }); }

/* ---------- the panel every AI step uses ---------- */
let gates = 0;
const gate = () => (S.attest || gates++ ? '' : '<label class="c gate"><input type="checkbox" id="attest" data-a="attest"><span>I will not enter patient information, identifiable learner data or secure exam questions.</span></label>');
const login = () => `<form class="box" data-f="login"><label class="f">Workshop password<small>Turns on the built-in AI for 8 hours. Not needed if you use your own AI.</small><input id="pw" type="password" autocomplete="current-password"></label><button>Turn on</button>${errs.login ? `<p class="err" role="alert">${esc(errs.login)}</p>` : ''}</form>`;
const tdata = (k, t) => `data-k2="${k}" data-t="${esc(JSON.stringify(t))}"`;
const chooseAI = (k, t) => `<div class="stack"><h3>Continue with your preferred AI</h3><div class="two"><button class="choice" data-a="ai" data-v="built" ${tdata(k, t)}>${ic('spark')}<b>Generate here</b><span>Use the integrated AI assistant.</span></button><button class="choice" data-a="ai" data-v="own">${ic('swap')}<b>Use my own AI</b><span>Continue in ChatGPT or Claude.</span></button></div><p class="hint">You choose once. You can switch at any step.</p></div>`;
/** t: ids of what the job works on. main: this is the screen's one primary action. */
function jobPreview(k, t) {
  const c = resolve(t), j = JOBS[k];
  return fold('prompt-' + keyOf(k,t), 'Advanced prompt · PROVE', '<pre class="prompt-text">' + esc(C.sealed(j.prompt(c), j.ref(c))) + '</pre>', { note: 'Included' });
}
function aiUI(k, t, { label = JOBS[k].b, dis = '', main: big = true } = {}) {
  const key = keyOf(k, t), j = JOBS[k], h = hand[key], built = mode() === 'built', err = errs[key];
  if (!S.attest) return gate();
  if (canBuilt() && !S.ai) return chooseAI(k, t);
  const other = canBuilt() ? `<button class="txt" data-a="ai" data-v="${built ? 'own' : 'built'}">${built ? 'Use my own AI instead' : 'Use the built-in AI instead'}</button>` : '', trouble = err ? `<p class="err" role="alert">${esc(err)}</p>` : '';
  if (built) return `<div class="stack ai">${trouble}${!signedIn() ? login() : `${h ? `<button class="go" data-a="repair" ${tdata(k, t)} ${busy[key] ? 'disabled' : ''}>${busy[key] ? 'Repairing…' : 'Ask the AI to repair its answer'}</button>` : ''}<button class="${big && !h ? 'go' : ''}" data-a="job" ${tdata(k, t)} ${busy[key] || dis ? 'disabled' : ''}>${busy[key] ? `<i class="spin"></i>${esc(j.doing)}` : esc(err && !h ? 'Try again' : label)}</button>`}${dis ? `<p class="hint">${esc(dis)}</p>` : ''}<p class="hint">Sends ${j.sends} to this site’s AI (Claude). ${other}</p></div>`;
  return `<div class="stack ai handoff"><p class="away">${ic('out')}<span><b>This leaves the app.</b> The prompt holds ${j.sends}. Your AI provider will receive it.</span></p>${dis ? `<p class="hint">${esc(dis)}</p>` : ''}
<div><b>1. Copy the prompt and open your AI</b><div class="row"><button class="${big ? 'go' : ''}" data-a="copyjob" data-v="chatgpt" ${tdata(k, t)} ${dis ? 'disabled' : ''}>ChatGPT</button><button class="${big ? 'go' : ''}" data-a="copyjob" data-v="claude" ${tdata(k, t)} ${dis ? 'disabled' : ''}>Claude</button><button data-a="copyjob" data-v="" ${tdata(k, t)} ${dis ? 'disabled' : ''}>Copy only</button></div><p class="hint">Paste it there and send it.${k === 'solve' ? ' Use a new chat, so it cannot see the key.' : ''}</p></div>
${['plan','write'].includes(k) ? jobPreview(k,t) : ''}
<label class="f">2. Paste its whole answer here<textarea id="paste-${esc(key)}" rows="2" data-paste></textarea></label>${trouble}${h ? `<div class="row"><button class="go" data-a="copyrepair" ${tdata(k, t)}>Copy a repair prompt</button></div><p class="hint">Send it in the same chat, then paste the new answer above. Nothing you have is lost.</p>` : ''}<div class="row"><button data-a="paste" ${tdata(k, t)} ${dis ? 'disabled' : ''}>Use this answer</button>${other}</div></div>`;
}
const target = (e) => [e.dataset.k2, JSON.parse(e.dataset.t)];
Object.assign(A, {
  attest: () => { S.attest = true; }, ai: (v, e) => { S.ai = v; if (v === 'built' && e.dataset.t && signedIn()) { keep(); job(...target(e)); return 1; } },
  job: (v, e) => { job(...target(e)); return 1; },
  repair: (v, e) => { const [k, t] = target(e), h = hand[keyOf(k, t)]; run(keyOf(k, t), () => sendJob(k, t, h)); return 1; },
  copyjob: (v, e) => { const [k, t] = target(e), key = keyOf(k, t); let c; try { c = resolve(t); } catch (x) { toast(x.message); return; } const ref = JOBS[k].ref(c); hand['ref:' + key] = { ref, t }; copy(C.sealed(JOBS[k].prompt(c), ref), 'Prompt copied. Paste it into your AI.'); if (v) window.open(v === 'claude' ? 'https://claude.ai/new' : 'https://chatgpt.com/', '_blank', 'noopener'); return 1; },
  copyrepair: (v, e) => { const [k, t] = target(e), h = hand[keyOf(k, t)], c = resolve(t); copy(C.repairPrompt(h.err, JOBS[k].shape(c), JOBS[k].ref(c), h.raw), 'Repair prompt copied. Send it in the same chat.'); return 1; },
  paste: (v, e) => { const [k, t0] = target(e), key = keyOf(k, t0), box = document.getElementById('paste-' + key), sent = hand['ref:' + key], t = sent && k === 'write' ? sent.t : t0; errs[key] = '';
    try { take(k, t, box.value, sent?.ref, 'own AI'); box.value = ''; delete hand[key]; } catch (x) { errs[key] = why(x); if (x.repair) hand[key] = { raw: box.value, err: x.message, t }; else { delete hand[key]; if (k === 'write' && cur()?.items.length && todo(cur()).length < t.rows.length) box.value = ''; } } },
});
SUBMIT.login = () => { const pw = $('#pw').value; errs.login = ''; fetch('/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: pw }) }).then(async (r) => { if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || 'That did not work. Try again.'); srv.ok = true; $('#pw').value = ''; toast('Built-in AI is on'); }).catch((x) => { errs.login = x.message; }).finally(render); };
