// The Studio: two ways in, then Design, Develop, Validate and Finalize on one project.
const studioScenes = ['mentors.webp', 'mcq-1.webp', 'mcq-2.webp', 'mcq-3.webp', 'mcq-4.webp', 'mcq-5.webp'];
let studioScene = studioScenes[0], sceneTimer, remainingScenes = studioScenes.slice(1);
const stillArt = window.matchMedia('(prefers-reduced-motion: reduce)');
function scheduleScene() {
  clearTimeout(sceneTimer);
  const art = document.querySelector('.studio-intro img');
  if (!art || document.hidden || stillArt.matches) return;
  sceneTimer = setTimeout(async () => {
    if (!remainingScenes.length) remainingScenes = studioScenes.slice();
    const choices = remainingScenes.filter(src => src !== studioScene);
    const next = choices[Math.floor(Math.random() * choices.length)];
    remainingScenes.splice(remainingScenes.indexOf(next), 1);
    const preload = new Image();
    preload.src = next;
    try { await preload.decode(); }
    catch { if (art.isConnected) scheduleScene(); return; }
    if (!art.isConnected || document.hidden || stillArt.matches) return;
    studioScene = next;
    art.src = next;
    art.animate([{ opacity: .65 }, { opacity: 1 }], 500);
    scheduleScene();
  }, 20000 + Math.random() * 10000);
}
document.addEventListener('visibilitychange', scheduleScene);
stillArt.addEventListener('change', scheduleScene);
const STAGES = [['design', 'Plan'], ['develop', 'Create'], ['validate', 'Review'], ['finalize', 'Export']];
const doneStage = (s, k) => ({ design: !!s.approved || s.items.length > 0, develop: s.items.length > 0 && !todo(s).length, validate: s.items.length > 0 && !todo(s).length && s.items.every(C.signed), finalize: !!s.exported }[k]);
const frame = (k, f) => { const s = cur(); if (!s) return '<section class="band"><div class="in narrow"><h1>No project is open</h1><p>Start a new one, or open one you saved.</p><div class="row"><a class="btn go" href="#home">Start</a><a class="btn" href="#projects">My projects</a></div></div></section>'; if (STAGES.some(([x]) => x === k) && s.stage !== k) { s.stage = k; keep(); }
  return `${wsBar(s)}<div class="bar"><div class="in"><b class="ttl">${esc(s.title || s.ask || 'Untitled project')}</b><span class="saved"></span></div><nav class="stages" aria-label="Stages">${STAGES.map(([i, t], n) => `<a href="#studio-${i}" class="${i === k ? 'on' : ''} ${doneStage(s, i) ? 'done' : ''}" ${i === k ? 'aria-current="step"' : ''}><i>${doneStage(s, i) ? '✓' : n + 1}</i>${t}</a>`).join('')}</nav></div><section class="band"><div class="in">${f(s)}</div></section>`; };

/* ---------- landing ---------- */
const recent = () => Object.values(S.sets).sort((a, b) => b.updated - a.updated);
const tally = (s) => `${plural(s.rows.length, 'question')} · ${s.items.length < s.rows.length ? `${s.items.length} written` : `${s.items.filter(C.signed).length} approved`}`;
const studioChoice = (path, art, title, description) => `
  <a class="studio-choice" href="#${path}">
    ${art}<span><strong>${title}</strong><small>${description}</small></span>
    <i aria-hidden="true">→</i>
  </a>`;
A.studioMenu = () => dialog('Studio menu', `<div class="stack">
  <a class="btn" href="#projects">My projects</a>
  <a class="btn" href="#toolkit">Toolkit</a>
  <button data-a="textsize">Text size</button>
  <button data-a="share">Share with a QR code</button>
  <a class="btn" href="#about">About</a>
</div>`);
V.home = () => { const L = recent().slice(0, 3); return `<section class="studio-home">
<div class="studio-intro">
  <div>
    <p class="studio-label">Assessment studio</p>
    <h1>Write better <em>questions.</em></h1>
    <div class="studio-choices">
      ${studioChoice('new', ART.create, 'Create questions', 'Start with a topic or learning objective.')}
      ${studioChoice('import', ART.improve, 'Review an MCQ', 'Check and improve an existing question.')}
      ${studioChoice('workshop', ART.workshop, 'Workshop', 'Beyond Prompting · 75 minutes')}
    </div>
  </div>
  <img src="${studioScene}" width="950" height="950" fetchpriority="high" alt="">
</div>
${L.length ? `<div class="stack home-recent"><div class="row between"><h2>Recent projects</h2><a href="#projects">View all</a></div><div class="recent">${L.map((s) => `<button data-a="open" data-v="${s.id}"><b>${esc(s.title || s.ask || 'Untitled project')}</b><span>${tally(s)}</span></button>`).join('')}</div></div>` : ''}
</section>`; };

/* ---------- way in 1: say what to assess ---------- */
const src3 = (w, k) => (w.from[k] === 'request' ? '<em class="fromreq">from your request</em>' : '');
const setup = () => { const d = S.draft, c = C.configure(d), counts = [1, 3, 5, 10]; if (!counts.includes(c.count)) counts.push(c.count);
  return `<details data-k="prefs" class="prefs"><summary><span class="pref-chips"><span>${esc(c.specialty)}</span><span>${esc(C.lvl(c.level).s)}</span><span>${plural(c.count, 'question')}</span><span>${esc(c.difficulty)} difficulty</span></span><span class="customize-toggle">Customize <span aria-hidden="true">⌄</span></span></summary><div class="stack"><div class="g2 tight"><label class="f"><span>Learner ${src3(c, 'level')}</span><select id="d-level" data-pick="level" data-num>${D.LEVELS.map((l) => `<option value="${l.n}" ${l.n === c.level ? 'selected' : ''}>${esc(l.t)}</option>`).join('')}</select></label>
<div class="f"><span>Number of questions ${src3(c, 'count')}</span><div class="seg" role="group" aria-label="Number of questions">${counts.sort((a, b) => a - b).map((n) => `<button type="button" id="count-${n}" data-a="pick" data-v="count:${n}" aria-pressed="${n === c.count}">${n}</button>`).join('')}</div></div></div>
<div class="g2 tight"><label class="f">Specialty<select id="d-spec" data-pick="specialty">${D.SPECIALTIES.map((x) => `<option ${x === c.specialty ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label><label class="f">Intended difficulty<select id="d-diff" data-pick="difficulty">${['Mixed', ...D.DIFFICULTY].map((x) => `<option ${x === c.difficulty ? 'selected' : ''}>${x}</option>`).join('')}</select></label><label class="f">Answer options<select id="d-opt" data-pick="options" data-num>${[3, 4, 5].map((x) => `<option ${x === c.options ? 'selected' : ''}>${x}</option>`).join('')}</select></label></div>
<div class="f"><b>How many of each</b><div class="mix">${Object.entries(D.TASKS).map(([k, t]) => `<div>${t.t}<div class="n"><button type="button" id="less-${k}" data-a="mix" data-v="${k}:-1" aria-label="Fewer ${t.t}">−</button><b>${c.mix[k]}</b><button type="button" id="more-${k}" data-a="mix" data-v="${k}:1" aria-label="More ${t.t}">+</button></div></div>`).join('')}</div></div></div></details>`; };
const srcField = (b) => F(b, 'Your sources', { rows: 3, hint: 'Paste the guideline passage, protocol or objectives to rely on, with the document name. Without them, faculty must verify every claim.' });
// Keep the editable topic separate from the generated settings line. This
// prevents the example and the default settings from feeding back into infer().
function requestLine(d) {
  const c = C.configure(d), m = c.mix;
  const who = ['', 'pre-clinical students', 'clinical medical students', 'junior residents', 'senior residents', 'board-level learners'][c.level];
  const mix = d.pick.mix ? ` (${m.recall} recall, ${m.dx} diagnosis, ${m.mgmt} management)` : '';
  return `Create ${plural(c.count, 'question')} for ${who} in ${c.specialty} with ${c.options} options each and ${c.difficulty.toLowerCase()} difficulty${mix}.`;
}
function requestExample(d) {
  const topic = {'OB/GYN':'preeclampsia','Family medicine':'preventive care','Internal medicine':'heart failure','Emergency medicine':'acute chest pain',Pediatrics:'childhood asthma',Surgery:'appendicitis',Psychiatry:'depression'}[C.configure(d).specialty] || 'patient communication';
  return requestLine(d) + ' Topic: ' + topic + '.';
}
function syncRequest() {
  const d = S.draft, c = C.configure(d);
  if (!d.ask.trim()) { d.settingsLine = requestLine(d); return; }
  // Only replace explicit request wording. Never replace numbers in a case.
  if (d.pick.count || d.pick.mix) {
    d.ask = d.ask.replace(/\b(?:\d{1,2}|a|one|single|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)\s+((?:(?:easy|moderate|challenging|hard|mixed|clinical|case-based|board-style|multiple-choice)\s+)*)(questions?|mcqs?|items?|vignettes?)\b/i,
      (_, adj, noun) => c.count + ' ' + adj + noun.replace(/s$/i, '') + (c.count === 1 ? '' : 's'));
  }
  if (d.pick.level) {
    const learners = ['', 'pre-clinical students', 'clinical medical students', 'junior residents', 'senior residents', 'board-level learners'];
    d.ask = d.ask.replace(/\bfor (?:the )?(?:(?:first|second|third|fourth|[1-4](?:st|nd|rd|th))[- ]year |junior |senior |pre-?clinical |clinical |board-level )?(?:medical students?|students?|residents?|interns?|learners?|MS[1-4]s?|PGY-?[1-7]s?)\b/i, 'for ' + learners[c.level]);
  }
  if (d.pick.difficulty) d.ask = d.ask.replace(/\b(easy|moderate|challenging|hard|mixed)(?=\s+(?:questions?|mcqs?|items?|vignettes?)\b)/i, c.difficulty.toLowerCase());
  if (d.pick.options) d.ask = d.ask.replace(/\b(?:[345]|three|four|five)(?= (?:answer )?(?:options|choices)\b)/i, String(c.options));
  // Normalize only conventional request openings. Preserve the topic, clinical
  // details, additional sentences, and any inferred settings removed here.
  const body = d.ask.replace(/^\s*(?:(?:create|write|make|generate|draft|give me)\s+)?(?:\d{1,2}|a|one|single|two|three|four|five|six|seven|eight|nine|ten|twelve|fifteen|twenty)\s+(?:(?:easy|moderate|challenging|hard|mixed|multiple-choice)\s+)?(?:questions?|mcqs?|items?)\s+(?:on|about|regarding|covering)\s+/i, '');
  if (body !== d.ask) {
    const clean = body.replace(/\s+for (?:the )?(?:(?:first|second|third|fourth|[1-4](?:st|nd|rd|th))[- ]year |junior |senior |pre-?clinical |clinical |board-level )?(?:medical students?|students?|residents?|interns?|learners?|MS[1-4]s?|PGY-?[1-7]s?)(?=[.,;!?]|$)/i, '');
    if (clean.trim()) {
      d.ask = clean;
      const after = C.configure(d);
      for (const k of ['count','level','difficulty','specialty']) {
        if (after[k] !== c[k]) d.pick[k] = c[k];
      }
    }
  }
  d.settingsLine = requestLine(d);
}
function requestValue(d) {
  return d.settingsLine ? d.settingsLine + ' Topic: ' + d.ask : d.ask;
}
function readRequest(d, value) {
  const prefix = d.settingsLine + ' Topic: ';
  if (d.settingsLine && value.startsWith(prefix)) return value.slice(prefix.length);
  // Allow direct edits to the generated sentence without stacking a new one.
  const edited = value.match(/^Create (\d{1,2}) questions? for (.+?) in (.+?) with ([345]) options each and (mixed|easy|moderate|challenging) difficulty(?: \((\d+) recall, (\d+) diagnosis, (\d+) management\))?\. Topic: (.*)$/is);
  if (d.settingsLine && edited && +edited[1] > 0 && +edited[1] <= 20) {
    const [, n, audience, specialty, options, diff, recall, dx, mgmt, topic] = edited;
    const i = C.infer(audience);
    d.pick = { ...d.pick, count: +n, options: +options, difficulty: diff[0].toUpperCase() + diff.slice(1).toLowerCase() };
    if (i.level) d.pick.level = i.level;
    if (D.SPECIALTIES.includes(specialty)) d.pick.specialty = specialty;
    if (+recall + +dx + +mgmt === +n) d.pick.mix = { recall: +recall, dx: +dx, mgmt: +mgmt };
    else delete d.pick.mix;
    d.settingsLine = value.slice(0, value.length - topic.length - ' Topic: '.length);
    return topic;
  }
  if (!value.trim()) delete d.settingsLine;
  else if (!value.includes('. Topic: ')) delete d.settingsLine;
  else if (d.settingsLine) {
    const at = value.indexOf('. Topic: ');
    d.settingsLine = value.slice(0, at + 1);
    return value.slice(at + 9);
  }
  return value;
}
function promptProblem(d) {
  return !d.ask.trim() ? 'Say what you want to assess first.' : bad(d.ask) || bad(d.sources) || bad(d.rules);
}
function advancedText() {
  const d = S.draft;
  return promptProblem(d) || C.directPrompt(d, requestValue(d));
}
A.copyFull = () => {
  const error = promptProblem(S.draft);
  if (error) { $('#ask').focus(); toast(error); return 1; }
  if (!S.attest) { $('#attest').focus(); toast('Tick the privacy line first.'); return 1; }
  copy(advancedText(), 'Full PROVE prompt copied. Paste it into your AI.');
  return 1;
};
const intake = (standalone = true) => { const d = S.draft; return `<form data-f="create" class="stack intake-card"><${standalone ? 'h1' : 'h2'}>What would you like to assess?</${standalone ? 'h1' : 'h2'}><textarea id="ask" class="big" data-b="draft.ask" rows="3" aria-label="What would you like to assess?" placeholder="${esc(requestExample(d))}">${esc(requestValue(d))}</textarea>
<p class="err" id="askwarn" role="alert" ${bad(d.ask) ? '' : 'hidden'}>${esc(bad(d.ask))}</p>
${d.rules ? `<p class="note row between"><span>Using your prompt: <b>${esc(d.ruleName || 'PROVE prompt')}</b></span><button type="button" class="txt" data-a="norules">Remove</button></p>` : ''}
<div id="setup" class="stack">${setup()}</div>${fold('dsrc', 'Add teaching material', srcField('draft.sources'), { note: 'Optional', open: !!d.sources })}
${fold('advanced', 'Advanced prompt · PROVE', '<pre class="prompt-text" id="full-prove">' + esc(advancedText()) + '</pre>', { note: 'Included' })}
${gate()}<div class="row intake-action"><button type="button" data-a="copyFull">Copy full prompt</button><button class="go" type="submit">Create blueprint <span aria-hidden="true">→</span></button></div><small class="hint">Copy for your own AI, or create a blueprint here. The prompt includes your teaching material.</small></form>`; };
V.new = () => `<section class="band"><div class="in narrow">${intake()}</div></section>`;
SUBMIT.create = () => { const d = S.draft; if (!d.ask.trim()) { $('#ask').focus(); return toast('Say what you want to assess first.'); } if (!S.attest) { $('#attest').focus(); return toast('Tick the privacy line first.'); } const stop = bad(d.ask) || bad(d.sources); if (stop) return toast(stop);
  const s = C.project(d); if (d.settingsLine) s.ask = requestValue(d).trim(); S.draft = { ...fresh().draft }; openSet(s, 'design'); if (autoAI()) setTimeout(() => job('plan', { s: s.id }), 60); };

/* ---------- way in 2: bring questions ---------- */
const found = () => { const i = S.imp, stop = bad(i.text), Q = C.parseMany(i.text); if (!i.text.trim()) return '<p class="hint">Put each option on its own line, starting with A., B., C. and D. Add “Answer: B” if you have it. You can paste several questions at once.</p>'; if (stop) return `<p class="err" role="alert">${esc(stop)}</p>`; if (!Q.length) return '<p class="note">No question can be read yet. Each option needs its own line, starting with A., B., C. and D.</p>';
  return `<h2>${plural(Q.length, 'question')} found</h2><div class="found">${Q.map((q, n) => { const k = q.key >= 0 ? q.key : i.keys[C.version(q)] ?? -1; return `<div><b>${n + 1}</b><p>${esc((q.vignette + ' ' + q.leadin).trim().slice(0, 150))}${(q.vignette + q.leadin).length > 150 ? '…' : ''}</p>${q.key >= 0 ? `<span class="tag">Answer ${ABC[q.key]}</span>` : `<label class="f">Best answer<select id="ik-${n}" data-ikey="${C.version(q)}"><option value="">Choose</option>${q.options.map((o, x) => `<option value="${x}" ${x === k ? 'selected' : ''}>${ABC[x]}. ${esc(o.t.slice(0, 50))}</option>`).join('')}</select></label>`}</div>`; }).join('')}</div><button class="go big" data-a="doimport">Open ${Q.length === 1 ? 'it' : 'them'} in the Studio</button>`; };
V.import = () => `<section class="band"><div class="in narrow"><h1>Improve your questions</h1><label class="f"><span>Paste one or more questions</span><textarea id="itext" class="big" data-b="imp.text" data-live="found" rows="8" placeholder="Stem and question&#10;A. …&#10;B. …&#10;C. …&#10;D. …&#10;Answer: B">${esc(S.imp.text)}</textarea></label><div class="row"><label class="btn">Open a file<input type="file" id="ifile" accept=".txt,.md,.json,text/plain,application/json" hidden></label>${S.imp.text ? '' : '<button class="txt" data-a="demo">Try a flawed example</button>'}</div>
<div class="g2 tight">${pickSel('imp.level', 'i-level', 'Learner', D.LEVELS.map((l) => [l.n, l.t]), S.imp.level, 1)}${pickSel('imp.specialty', 'i-spec', 'Specialty', D.SPECIALTIES.map((x) => [x, x]), S.imp.specialty)}</div><p class="hint">Do not paste secure exam questions.</p>${gate()}<div id="found" class="stack">${found()}</div></div></section>`;

/* ---------- design: the blueprint ---------- */
const chips2 = (r) => [D.TASKS[r.task].t, r.bloom && r.bloom !== 'Auto' ? r.bloom : D.TASKS[r.task].b.split(',')[0].split(' and')[0]].join(' · ');
const rowEdit = (r, i, one) => `<div class="bp-row">${one ? '' : `<span class="no">${i + 1}</span>`}<div><textarea rows="1" id="ro-${i}" aria-label="Question ${i + 1} objective" data-b="set.rows.${i}.objective" placeholder="Learning objective">${esc(r.objective)}</textarea>
<details class="adj" data-k="adj-${r.id}"><summary><span>${esc(chips2(r))}${r.level !== cur().level ? ' · ' + esc(C.lvl(r.level).s) : ''}</span><u>Adjust</u></summary><div class="stack"><div class="g2 tight">${pickSel(`set.rows.${i}.task`, 'rt-' + i, 'Task', Object.entries(D.TASKS).map(([k, x]) => [k, x.t]), r.task)}${pickSel(`set.rows.${i}.bloom`, 'rb-' + i, 'Reasoning (Bloom)', D.BLOOM.map((x) => [x, x]), r.bloom || 'Auto')}${pickSel(`set.rows.${i}.level`, 'rl-' + i, 'Learner', D.LEVELS.map((l) => [l.n, l.t]), r.level, 1)}${pickSel(`set.rows.${i}.difficulty`, 'rd-' + i, 'Intended difficulty', D.DIFFICULTY.map((x) => [x, x]), r.difficulty || 'Moderate')}</div>${F(`set.rows.${i}.target`, 'What it turns on', { rows: 1, hint: 'The one decision or finding that settles the answer.' })}${one ? '' : `<button class="txt" data-a="delrow" data-v="${i}">${S.sure === r.id ? 'It has a written question. Tap again to remove both' : 'Remove this question'}</button>`}</div></details></div></div>`;
const planAct = (s) => { const left = todo(s), stop = bad(s.sources) || bad(s.ask), n = left.length;
  if (stop) return `<p class="err" role="alert">${esc(stop)}</p>`; if (!s.rows.length) return '<p>Add a question to begin.</p>';
  if (blanks(s).length) return `<p>${blanks(s).length === s.rows.length ? 'Type your own objectives above, or have AI draft them.' : `${plural(blanks(s).length, 'objective')} still blank.`}</p>${aiUI('plan', { s: s.id }, { label: blanks(s).length === s.rows.length ? 'Draft the objectives' : 'Draft the missing ones' })}`;
  return `${n ? `<button class="go big" data-a="approve">${s.rows.length === 1 ? 'Approve and write the question' : n < s.rows.length ? `Approve and write ${n} more` : 'Approve and generate questions'}</button>` : '<a class="btn go big" href="#studio-develop">Continue to the questions</a>'}${fold('replan', 'Suggest different objectives', aiUI('plan', { s: s.id, fresh: 1 }, { label: 'Replace the objectives', main: false }), { note: '' })}`; };
const planState = (s) => [blanks(s).length, todo(s).length, bad(s.sources) || bad(s.ask), s.rows.length].join('|');
V['studio-design'] = () => frame('design', (s) => { const one = s.rows.length === 1, wait = busy[keyOf('plan', { s: s.id })] || busy[keyOf('plan', { s: s.id, fresh: 1 })];
  return `<div class="narrow2 stack"><div><h1>${one ? 'Confirm the plan' : 'Your assessment blueprint'}</h1><p class="sub">${esc([s.specialty, C.lvl(s.level).s, plural(s.rows.length, 'question')].join(' · '))}</p></div>${s.note ? `<p class="note">${esc(s.note)}</p>` : ''}
<div class="bp ${wait ? 'wait' : ''}" aria-busy="${!!wait}">${s.rows.map((r, i) => rowEdit(r, i, one)).join('')}</div>${one ? '' : `<p class="balance"><b>Assessment balance</b> <span id="bal">${C.balance(s.rows)}</span></p>`}
<div class="stack" id="planact" data-state="${esc(planState(s))}">${planAct(s)}</div>
<div class="folds"><button class="txt" data-a="addrow">Add a question</button>${fold('src', 'Sources and requirements', srcField('set.sources') + F('set.rules', 'Your own requirements', { rows: 2, hint: 'Applied to every question, for example from a prompt you built.' }), { note: s.sources ? 'Added' : 'None yet' })}${fold('about', 'Title, request and specialty', F('set.title', 'Title') + F('set.ask', 'What this set assesses', { rows: 2 }) + `<div class="g2 tight">${pickSel('set.specialty', 'set-spec', 'Specialty', D.SPECIALTIES.map((x) => [x, x]), C.spec(s))}${pickSel('set.options', 'set-opt', 'Answer options', [3, 4, 5].map((x) => [x, x]), s.options, 1)}</div>`)}</div></div>`; });

/* ---------- the question component, used by Develop and Validate ---------- */
const optList = (x, show = true) => `<ul class="opt">${x.options.map((o, i) => `<li class="${show && i === x.key ? 'key' : ''}"><b>${ABC[i]}</b><span>${esc(o.t)}</span>${show && i === x.key ? '<span class="tag">Best answer</span>' : ''}</li>`).join('')}</ul>`;
const question = (x) => `<div class="q">${x.vignette ? `<p>${esc(x.vignette)}</p>` : ''}<p class="lead">${esc(x.leadin)}</p>${optList(x)}</div>`;
const pillOf = (s, r, x) => { const st = C.stateOf(s, r, x); return `<span class="st ${st.k}">${st.t}</span>`; };
const strip = (s) => (s.rows.length < 2 ? '' : `<div class="strip" role="group" aria-label="Questions">${s.rows.map((r, i) => { const x = itemOf(s, r), st = C.stateOf(s, r, x); return `<button data-a="at" data-v="${i}" class="${st.k}" aria-pressed="${i === s.at}" aria-label="Question ${i + 1}, ${busy[r.id] ? 'being written' : st.t}">${busy[r.id] ? '<i class="spin"></i>' : i + 1}</button>`; }).join('')}</div>`);
const FROM = { rule: 'Automatic check', app: 'Needs rechecking', blind: 'Second reader', expert: 'Expert review' };
const concern = (c, { top, off } = {}) => `<div class="con ${c.sev}"><div><small>${FROM[c.from]} · ${esc(c.where)}</small><b>${esc(c.what)}</b><p>${esc(c.fix)}</p></div><div class="row">${c.act === 'realign' ? '<button data-a="realign" data-v="1">Update the objective</button><button class="txt" data-a="realign">Keep the current one</button>' : c.act === 'whys' ? `<button data-a="rewhy">Rewrite them</button><button class="txt" data-a="whysok">They still fit</button>` : `<button data-a="fixit" data-v="${c.id}">Fix this</button>${c.sev === 'error' ? '' : `<button class="txt" data-a="dismiss" data-v="${c.id}">Not a problem</button>`}`}</div></div>`;
const claimsUI = (x) => `${C.claims(x).length ? `<p>Tick each claim once you have checked it against a source.</p><div class="stack">${C.claims(x).map((c, i) => `<label class="c"><input type="checkbox" id="cl-${i}" data-a="claim" data-v="${C.hash(c)}" ${(x.verified || []).includes(C.hash(c)) ? 'checked' : ''}><span>${esc(c)}</span></label>`).join('')}</div>` : '<p>No claims were listed. Check the key and explanations yourself.</p>'}${C.numbers(x).length ? `<p><b>Numbers to check:</b> ${C.numbers(x).map(esc).join(', ')}</p>` : ''}<h3>Sources</h3>${x.sources.length ? `<ul>${x.sources.map((q) => `<li>${esc(q.t)}${q.where ? `: “${esc(q.where)}”` : ''} <span class="hint">${q.basis === 'supplied' ? 'From the text you supplied' : 'Named by AI, not checked'}</span></li>`).join('')}</ul>` : '<p>None given. Add your own before use.</p>'}${web && sample ? `<button data-a="find" ${busy.find ? 'disabled' : ''}>${busy.find ? 'Searching…' : 'Look for sources online'}</button>` : ''}${errs.find ? `<p class="err">${esc(errs.find)}</p>` : ''}${x.found ? `<div class="box"><p style="white-space:pre-wrap">${esc(x.found.t)}</p>${x.found.s.length ? `<ul>${x.found.s.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title || l.url)}</a></li>`).join('')}</ul>` : ''}<p class="hint">Open each source and read the passage yourself.</p></div>` : ''}`;
const whysUI = (x) => `${x.options.map((o, i) => `<p><b>${i === x.key ? `Why ${ABC[i]} is best:` : `Not ${ABC[i]}:`}</b> ${esc(o.why) || '<span class="hint">No explanation yet.</span>'}</p>`).join('')}${x.pearl ? `<p class="note"><b>Clinical pearl:</b> ${esc(x.pearl)}</p>` : ''}`;
const editUI = (s, x) => { const b = `set.items.${s.items.indexOf(x)}`; return `${F(b + '.vignette', 'Vignette', { rows: 4 })}${F(b + '.leadin', 'Lead-in', { rows: 1 })}${x.options.map((o, i) => `<div class="card">${F(`${b}.options.${i}.t`, 'Option ' + ABC[i], { rows: 1 })}${F(`${b}.options.${i}.why`, i === x.key ? 'Why it is best' : 'Why it is wrong here', { rows: 2 })}${i === x.key ? '<span class="tag">Best answer</span>' : `<button class="txt" data-a="setkey" data-v="${i}">Make ${ABC[i]} the best answer</button>`}</div>`).join('')}${F(b + '.pearl', 'Clinical pearl', { rows: 1 })}<button data-a="doneedit">Done editing</button>`; };
const historyUI = (x) => `${x.history.length ? `<p>Restoring keeps today’s version here too.</p>${x.history.map((h, i) => `<div class="card"><p><b>${esc(h.note || 'Earlier version')}</b>${h.approved ? ' <span class="tag">Was approved</span>' : ''}<br><span class="hint">${h.at ? new Date(h.at).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : ''}</span></p><p class="pre">${esc(C.itemText(h))}</p><button class="txt" data-a="restore" data-v="${i}">Restore this version</button></div>`).reverse().join('')}` : '<p>No earlier versions yet.</p>'}`;

/* ---------- develop ---------- */
let change = null; // the revision being asked for: { x, ask, scope, label }
const revising = (x) => change?.x === x.id && change;
function proposalUI(s, r, x) { const p = x.proposal, stale = p.from !== C.whyContext(x) || (p.plan && p.plan !== C.hash(rowKey(r))), df = C.diff(x, p.item), whyOf = (name) => p.changed.find((c) => c.part && name.toLowerCase().includes(c.part.toLowerCase())) ;
  if (stale) return `<div class="prop"><h2>This revision is out of date</h2><p>The question changed after the revision was written, so accepting it would undo your newer work.</p><div class="row"><button class="go" data-a="reject">Keep my version</button></div></div>`;
  const body = df.d.filter((c) => c.k !== 'why' && c.k !== 'pearl'), wh = df.d.filter((c) => c.k === 'why' || c.k === 'pearl'), re = [df.answer && 'the best answer', (df.wording || df.answer) && !df.whys && 'the explanations', p.objective && 'the objective', (x.solve || x.audit) && (df.wording || df.answer) && 'the AI review', C.signed(x) && 'your approval'].filter(Boolean);
  return `<div class="prop"><h2>Compare the revision</h2><p class="hint">You asked: ${esc(p.ask)}</p>${[...body, ...(body.length ? [] : wh)].map((c) => `<div class="cmp"><h3>${esc(c.name)}</h3><div><small>Now</small><p>${esc(c.a) || '<i>Empty</i>'}</p></div><div class="new"><small>Revised</small><p>${esc(c.b) || '<i>Removed</i>'}</p></div></div>`).join('')}${body.length && wh.length ? fold('pwhy', `${plural(wh.length, 'explanation')} updated to match`, wh.map((c) => `<p><b>${esc(c.name)}:</b> ${esc(c.b)}</p>`).join('')) : ''}
${p.changed.length ? `<div><h3>Why</h3><ul>${p.changed.map((c) => `<li>${esc(c.what)}${c.why ? ' ' + esc(c.why) : ''}</li>`).join('')}</ul></div>` : ''}<p><b>Unchanged:</b> ${esc(df.same.length ? shortNames(df.same) : 'nothing')}.${p.over ? ' The AI also tried to change other parts; those were left as they are.' : ''}</p>
${p.objective ? `<p class="err">This changes what the question assesses. Suggested objective: ${esc(p.objective)}</p>` : ''}${re.length ? `<p class="note"><b>To recheck after accepting:</b> ${esc(re.join(', '))}.</p>` : ''}<div class="row"><button class="go" data-a="accept">Accept revision</button><button data-a="reject">Keep original</button></div></div>`; }
const shortNames = (a) => { const o = a.filter((n) => /^Option/.test(n)).map((n) => n.slice(7)), w = a.filter((n) => /^Explanation/.test(n)).map((n) => n.slice(16)); return [...a.filter((n) => !/^(Option|Explanation)/.test(n)).map((n) => n.toLowerCase()), o.length && `option${o.length > 1 ? 's' : ''} ${o.join(', ')}`, w.length && `explanation${w.length > 1 ? 's' : ''} for ${w.join(', ')}`].filter(Boolean).join('; '); };
const refineUI = (s, r, x) => { const t = revising(x), key = keyOf('fix', { s: s.id, x: x.id }); if (busy[key]) return `<div class="box" role="status"><p><i class="spin"></i>Revising: ${esc(t?.label || 'your request')}</p></div>`;
  if (t?.go) return `<div class="box"><p><b>Revise:</b> ${esc(t.label || t.ask)}</p>${aiUI('fix', { s: s.id, x: x.id, ask: t.ask, scope: t.scope, label: t.label }, { label: 'Suggest a revision' })}<button class="txt" data-a="norevise">Cancel</button></div>`;
  return `<div class="refine"><h3>How can we improve this question?</h3><div class="chips">${C.suggest(s, r, x).slice(0, 3).map((g) => `<button data-a="refine" data-v="${g.i}">${g.t}</button>`).join('')}</div><form data-f="change" class="refine-form"><textarea id="change" rows="2" aria-label="Say what to change" placeholder="Tell me what you would like to change…">${esc(t?.ask && !t.go ? t.ask : '')}</textarea><button>Suggest revision</button></form></div>`; };
const missing = (s) => { const left = todo(s), ids = left.map((r) => r.id), k = wkey(s); return `<div class="box"><h2>${left.length === s.rows.length ? `Ready to write ${plural(left.length, 'question')}` : `${plural(left.length, 'question')} still to write`}</h2>${s.items.length ? '<p>The questions you have stay as they are.</p>' : ''}${blanks(s).length ? '<p>Some objectives are blank.</p><a class="btn go" href="#studio-design">Finish the blueprint</a>' : aiUI('write', { s: s.id, rows: ids }, { label: left.length === s.rows.length ? 'Write the questions' : `Write the missing ${left.length}` })}</div>`; };
V['studio-develop'] = () => frame('develop', (s) => { if (!s.rows.length) return '<h1>No questions planned</h1><p><a class="btn go" href="#studio-design">Add one to the blueprint</a></p>';
  const { r, x } = now(), left = todo(s), writing = busy[wkey(s)], n = s.rows.length, prog = writing ? `<div class="prog" role="status"><p>${s.items.length} of ${n} ready</p><progress max="${n}" value="${s.items.length}"></progress></div>` : '';
  if (!x) return `${strip(s)}${prog}${busy[r.id] ? '<div class="box mid"><h2><i class="spin"></i>Writing this one</h2><p>Each question appears as soon as it is ready.</p></div>' : writing ? '<div class="box mid"><h2>Waiting its turn</h2></div>' : missing(s)}<p class="hint">Question ${s.at + 1}: ${esc(r.objective || 'no objective yet')}</p>`;
  const L = C.concerns(s, r, x), last = s.at >= n - 1;
  return `${strip(s)}${prog}${errs[wkey(s)] && left.length ? `<p class="err" role="alert">${esc(errs[wkey(s)])}</p>` : ''}
<div class="work"><div class="stack"><div class="row between"><p class="where"><b>Question ${s.at + 1} of ${n}</b> · ${esc(chips2(r))}</p>${pillOf(s, r, x)}</div>${question(x)}<div class="row question-actions"><button class="txt" data-a="showedit">Edit question</button><button class="txt" data-a="showclaims">Evidence${C.openClaims(x).length ? ` · ${C.openClaims(x).length} to verify` : ''}</button></div></div>
<div class="stack">${x.proposal ? proposalUI(s, r, x) : `${L.length ? `<div>${concern(L[0], { top: 1 })}${L.length > 1 ? `<p class="hint"><a href="#studio-develop" data-a="showall">${plural(L.length - 1, 'more finding')}</a></p>` : ''}</div>` : '<p class="good">No problems found by the automatic checks.</p>'}
${refineUI(s, r, x)}<div class="cta">${left.length && !writing && last ? `<button class="go big" data-a="at" data-v="${s.rows.indexOf(left[0])}">Write the missing ${left.length}</button>` : last ? '<a class="btn go big" href="#studio-validate">Review questions</a>' : `<button class="go big" data-a="at" data-v="${s.at + 1}">Next question</button>`}</div>`}</div></div>
<div class="folds">${fold('edit', 'Edit question', editUI(s, x))}${fold('whys', 'Explanations', whysUI(x))}${fold('all', 'All quality findings', L.length ? L.map((c) => concern(c)).join('') : '<p>Nothing to show.</p>', { note: String(L.length) })}${fold('obj', 'Objective and reasoning level', `<p><b>Objective:</b> ${esc(r.objective) || 'Not written yet.'}</p><p><b>It turns on:</b> ${esc(r.target) || 'Not stated.'}</p><p><b>Learner:</b> ${esc(C.lvl(r.level).t)}. <b>Bloom:</b> ${esc(x.bloom || r.bloom)}. <b>Intended difficulty:</b> ${esc(r.difficulty)}, not measured.</p><a href="#studio-design">${r.objective ? 'Change the plan' : 'Add the objective'}</a>`)}${fold('srcs', 'Claims and sources', claimsUI(x), { note: C.openClaims(x).length ? `${C.openClaims(x).length} to verify` : '' })}${fold('hist', 'Earlier versions', historyUI(x), { note: String(x.history.length) })}</div>`; });

/* ---------- validate ---------- */
const signUI = (s, r, x) => { const n = D.SIGN.filter((c) => x.checks?.[c.k]).length; return `<section class="layer" id="signoff"><div class="lh">${ic('sign')}<h3>Faculty approval</h3><b>${n}/${D.SIGN.length}</b></div>${x.reopened && n < 4 ? `<p class="note">${esc(x.reopened)}</p>` : ''}${D.SIGN.map((c) => `<label class="c"><input type="checkbox" id="ck-${c.k}" data-a="sign" data-v="${c.k}" ${x.checks?.[c.k] ? 'checked' : ''}><span><b>${c.t}</b><small>${c.h}</small></span></label>`).join('')}<p class="hint">${C.signed(x) ? 'Approved for formative use. Difficulty is unknown until learners answer it.' : 'Complete all four before approval. AI never ticks these for you.'}</p></section>`; };
const readUI = (s, r, x, L) => { const t = { s: s.id, x: x.id }, k = keyOf('read', t), v = x.solve, a = x.audit, both = v && a, mine = L.filter((c) => c.from === 'blind' || c.from === 'expert'), major = mine.filter((c) => c.sev !== 'consider').length, e = errs[k];
  const body = busy[k] ? '<p role="status"><i class="spin"></i>Two readers are looking at this question…</p>' : `${x.expired && !v && !a ? '<p class="note">The earlier AI review was cleared because the question, plan, specialty or evidence changed.</p>' : ''}${v ? `<p class="${v.a === x.key ? 'good' : 'warn'}">${v.a === x.key ? 'Answering without the key, it also chose' : 'Answering without the key, it chose'} ${ABC[v.a]}${v.conf ? ` (${esc(v.conf)} confidence)` : ''}.</p>` : ''}${mine.map((c) => concern(c)).join('')}${both && !mine.length ? '<p class="good">No concerns.</p>' : ''}${v || a ? fold('reason', 'Full reasoning', `${v ? `<p><b>With the options covered:</b> ${esc(v.open)}</p>` : ''}${a ? `<p><b>It really requires:</b> ${esc([a.real, a.bloom && `(${a.bloom})`].filter(Boolean).join(' ') || 'not stated')}</p><p><b>Verdict:</b> ${esc(a.verdict)}</p>` : ''}`) : ''}${e ? `<p class="err" role="alert">${esc(e)}</p>` : ''}
${both ? '' : mode() === 'built' && S.ai && S.attest && signedIn() ? `<button data-a="read">${e ? 'Try again' : v || a ? 'Finish the review' : 'Get an AI review'}</button><p class="hint">Sends this question to this site’s AI (Claude). <button class="txt" data-a="ai" data-v="own">Use my own AI instead</button></p>` : !S.attest || (canBuilt() && !S.ai) ? aiUI('solve', t, { main: false }) : fold('ownread', v ? 'Next: the expert review' : 'Start with the blind answer', aiUI(v ? 'audit' : 'solve', t, { main: false }), { note: v ? 'Step 2 of 2' : 'Step 1 of 2' })}`;
  return `<section class="layer"><div class="lh">${ic('reader')}<h3>Independent AI review</h3><b>${busy[k] ? 'Reading' : both ? (major ? plural(major, 'concern') : 'No major concerns') : v || a ? 'Half done' : 'Not run'}</b></div>${body}</section>`; };
const ruleUI = (L) => { const m = L.filter((c) => c.from === 'rule' || c.from === 'app'), er = m.filter((c) => c.sev === 'error'), ot = m.filter((c) => c.sev !== 'error'); return `<section class="layer"><div class="lh">${ic('rules')}<h3>Technical review</h3><b>${er.length ? plural(er.length, 'error') : ot.length ? plural(ot.length, 'possible issue') : 'Passed'}</b></div>${er.length ? `<p class="hint">Must be corrected</p>${er.map((c) => concern(c)).join('')}` : ''}${ot.length ? `<p class="hint">Worth a look. These are patterns, not proof of a flaw.</p>${ot.map((c) => concern(c)).join('')}` : ''}${m.length ? '' : '<p class="good">No structural errors or cues found.</p>'}</section>`; };
V['studio-validate'] = () => frame('validate', (s) => { const next = C.nextAction(s); if (!s.items.length) return '<h1>Nothing to validate yet</h1><p><a class="btn go" href="#studio-develop">Write the questions first</a></p>'; const { r, x } = now(), n = s.rows.length, sc = C.setChecks(s), un = s.items.filter((y) => !(y.solve && y.audit)).length, ra = 'readall:' + s.id;
  const over = n > 1 ? `<div class="stack"><div class="row between"><h1>Question review</h1><p class="sub">${s.items.filter(C.signed).length} of ${n} approved</p></div><details data-k="overview" class="review-overview"><summary><span>All questions</span><em>${s.items.filter(C.signed).length}/${n} approved</em></summary><div class="over">${s.rows.map((q, i) => { const y = itemOf(s, q), st = C.stateOf(s, q, y); return `<button data-a="at" data-v="${i}" data-stay aria-pressed="${i === s.at}"><i>${i + 1}</i><span>${esc(q.objective || y?.leadin || 'No objective')}</span><em class="st ${st.k}">${busy[keyOf('read', { s: s.id, x: y?.id })] ? 'Reading' : st.t}</em></button>`; }).join('')}</div></details>${sc.out.length ? `<p class="note"><b>Across the set:</b> ${esc(sc.out.join(' '))}</p>` : ''}
<div class="nextup"><p><b>Recommended next:</b> ${esc(next.t)}.</p>${next.k === 'done' ? '<a class="btn go" href="#studio-finalize">Export</a>' : next.i === s.at && next.k !== 'none' ? (next.k === 'src' ? '<button class="go" data-a="showclaims">Open the claims</button>' : '') : `<button class="go" data-a="${next.k === 'none' ? 'atdev' : 'at'}" data-v="${next.i}">Go to question ${next.i + 1}</button>`}</div>${un > 1 && mode() === 'built' && S.ai && signedIn() && S.attest ? `<div><button data-a="readall" ${busy[ra] ? 'disabled' : ''}>${busy[ra] ? '<i class="spin"></i>Reviewing…' : `Run the AI review on all ${un}`}</button>${errs[ra] ? `<p class="err">${esc(errs[ra])}</p>` : ''}</div>` : ''}</div>` : '<h1>Review your question</h1>';
  if (!x) return `${over}<div class="box"><h2>Question ${s.at + 1} is not written yet</h2><a class="btn go" href="#studio-develop">Write it</a></div>`; const L = C.concerns(s, r, x), done = C.signed(x);
  return `${over}<div class="work" id="one"><div class="stack stick"><div class="row between"><p class="where"><b>Question ${s.at + 1}</b> · ${esc(chips2(r))}</p>${pillOf(s, r, x)}</div>${r.objective ? `<p class="hint">Objective: ${esc(r.objective)}</p>` : '<p class="warn">It has no objective. <a href="#studio-design">Add one</a> so you can judge the fit.</p>'}${question(x)}${fold('whys', 'Explanations', whysUI(x))}${fold('srcs', 'Claims and sources', claimsUI(x), { note: C.openClaims(x).length ? `${C.openClaims(x).length} to verify` : '' })}<a href="#studio-develop">Edit or revise this question</a></div>
<div class="stack">${x.proposal ? '<p class="note">A suggested revision is waiting. <a href="#studio-develop">Compare it</a></p>' : ''}${L.some(c => c.from === 'rule' || c.from === 'app') ? ruleUI(L) : fold('rulepass', 'Technical review', ruleUI(L), { note: 'Passed' })}${x.solve && x.audit && !L.some(c => c.from === 'blind' || c.from === 'expert') && !busy[keyOf('read', { s: s.id, x: x.id })] ? fold('readpass', 'Independent AI review', readUI(s, r, x, L), { note: 'No concerns' }) : readUI(s, r, x, L)}${signUI(s, r, x)}${done ? `<div class="cta">${next.k === 'done' ? '<a class="btn go big" href="#studio-finalize">Export</a>' : `<button class="go big" data-a="${next.k === 'none' ? 'atdev' : 'at'}" data-v="${next.i}">Go to question ${next.i + 1}</button>`}</div>` : ''}</div></div>`; });

/* ---------- finalize ---------- */
const canSave = () => !!dl || !inClaude;
let drafts = false;
V['studio-finalize'] = () => frame('finalize', (s) => { if (!s.items.length) return '<h1>Nothing to finalize yet</h1><p><a class="btn go" href="#studio-develop">Write the questions first</a></p>'; const ok = s.items.filter(C.signed).length, un = s.items.length - ok, all = !un && !todo(s).length, bs = busy.docx;
  return `<div class="fin">${all ? ART.done : ''}<div class="stack"><h1>${all ? 'Your assessment is ready' : 'Finalize your assessment'}</h1><div class="nums"><div><b>${s.items.length}</b>Question${s.items.length === 1 ? '' : 's'}</div><div><b>${ok}</b>Approved</div><div class="${un ? 'un' : ''}"><b>${un}</b>Unverified draft${un === 1 ? '' : 's'}</div></div>${un ? `<p>${plural(un, 'question')} still need${un === 1 ? 's' : ''} your sign-off. <a href="#studio-validate">Finish the review</a></p>` : ''}${todo(s).length ? `<p>${plural(todo(s).length, 'planned question')} not written yet.</p>` : ''}</div></div>
<div class="outs"><a class="outc" href="#studio-try">${ic('eye')}<span><b>Preview as a learner</b><span>Take the questions without seeing the answers.</span></span></a>
<div class="outc">${ic('sheet')}<div><b>Student version</b><p>Questions only. ${un ? `${ok ? `The ${plural(ok, 'approved question')}.` : 'It holds approved questions only, and none are approved yet.'}` : 'All approved.'}</p>${un ? `<label class="c"><input type="checkbox" id="drafts" data-a="drafts" ${drafts ? 'checked' : ''}><span>Include ${plural(un, 'draft')}, marked as not approved, for colleagues to review</span></label>` : ''}<div class="row">${canSave() ? `<button class="go" data-a="docx" data-v="student" ${bs || !(ok || drafts) ? 'disabled' : ''}>Word file</button>` : ''}<button data-a="copyset" data-v="0" ${ok || drafts ? '' : 'disabled'}>Copy text</button></div></div></div>
<div class="outc">${ic('book')}<div><b>Instructor version</b><p>Answers, explanations, sources and review status. Drafts are marked.</p><div class="row">${canSave() ? `<button data-a="docx" data-v="instructor" ${bs ? 'disabled' : ''}>Word file</button>` : ''}<button data-a="copyset" data-v="1">Copy text</button></div></div></div></div>${bs ? '<p role="status"><i class="spin"></i>Making the file…</p>' : ''}${errs.docx ? `<p class="err">${esc(errs.docx)}</p>` : ''}
<div class="folds">${fold('more', 'Other formats', `<div class="row">${canSave() ? '<button data-a="csv">Spreadsheet (CSV)</button><button data-a="backup1">Project backup</button>' : ''}<button data-a="copycsv">Copy the table</button></div><p class="hint">The spreadsheet lists every question with its status. The backup can be opened from My Projects on another device.</p>`)}${fold('perf', 'Evaluate performance', evalUI(s), { note: 'After learners answer' })}${fold('reuse', 'Save as a reusable prompt', '<p>Turns this project’s settings and the changes you asked for into a PROVE prompt in your Toolkit.</p><button data-a="saveprompt">Save the prompt</button>')}</div>`; });
const evalUI = (s) => `<p>Split learners into higher and lower scorers on the whole test. For each question, enter how many in each group chose each option.</p>${s.items.map((x, i) => fold('pl-' + x.id, `Question ${s.rows.indexOf(rowOf(s, x)) + 1}`, pilotUI(s, x, i), { note: C.filled(C.pilotNow(x)) ? 'Entered' : C.pilotPast(x).length ? 'Earlier wording only' : '' })).join('')}`;
const statText = (a) => `<b>${Math.round(a.p * 100)}% answered correctly</b> (${a.n} learners). Discrimination ${a.d.toFixed(2)}: ${a.d < 0 ? 'lower scorers did better, so recheck the key.' : a.d < 0.2 ? 'it barely separates higher from lower scorers.' : 'higher scorers did better, as they should.'}${a.dead.length ? ` Almost no one chose ${a.dead.map((i) => ABC[i]).join(', ')}.` : ''}${a.n < 50 ? ' With this few learners, treat these numbers as rough.' : ''}`;
function pilotUI(s, x, i) { const p = C.pilotNow(x), a = C.analyse(x), past = C.pilotPast(x);
  return `${past.length ? `<p class="note">${plural(past.length, 'earlier result')} kept from a previous wording: ${past.map((q) => { const n = [...q.u, ...q.l].reduce((m, y) => m + (+y || 0), 0); return `${n} learners${q.at ? ', ' + new Date(q.at).toLocaleDateString() : ''}`; }).join('; ')}. They do not describe the current question.</p>` : ''}<table><thead><tr><th>Option</th><th>Higher</th><th>Lower</th></tr></thead><tbody>${x.options.map((_, n) => `<tr><td><b>${ABC[n]}</b>${n === x.key ? ' (key)' : ''}</td>${['u', 'l'].map((g) => `<td><input type="number" min="0" inputmode="numeric" id="pl-${i}-${g}-${n}" aria-label="Question ${i + 1}, option ${ABC[n]}, ${g === 'u' ? 'higher' : 'lower'} group" data-pilot="${x.id}:${g}:${n}" value="${esc(p?.[g]?.[n] ?? '')}"></td>`).join('')}</tr>`).join('')}</tbody></table><button data-a="redraw">Calculate</button>${a ? `<p>${statText(a)}</p>` : ''}`; }

/* ---------- preview as a learner ---------- */
const newTry = () => ({ i: 0, open: false, pick: -1, note: '', right: 0 });
let T = newTry();
V['studio-try'] = () => frame('try', (s) => { const L = s.items; if (!L.length) return '<h1>Nothing to preview yet</h1>'; if (T.i >= L.length) return `<h1>${T.right} of ${L.length} correct</h1><p>If you had to see the options to answer, the lead-in may not be focused enough.</p><div class="row"><a class="btn go" href="#studio-finalize">Back to finalize</a><button data-a="restart">Start over</button></div>`;
  const x = L[T.i], done = T.pick >= 0; return `<div class="narrow2 stack"><p class="where"><b>Question ${T.i + 1} of ${L.length}</b>${C.signed(x) ? '' : ' · Draft, not approved'}</p><div class="q">${x.vignette ? `<p>${esc(x.vignette)}</p>` : ''}<p class="lead">${esc(x.leadin)}</p></div>
${T.open ? `${T.note ? `<p class="note">With the options covered you said: ${esc(T.note)}</p>` : ''}<div class="picks">${x.options.map((o, i) => `<button data-a="pickopt" data-v="${i}" ${done ? 'disabled' : ''} class="${done && i === x.key ? 'right' : done && i === T.pick ? 'wrong' : ''}"><b>${ABC[i]}</b><span>${esc(o.t)}</span></button>`).join('')}</div>${done ? `<div class="box"><h2>${T.pick === x.key ? 'Correct' : `The best answer is ${ABC[x.key]}`}</h2>${T.pick === x.key ? '' : `<p><b>${ABC[T.pick]}:</b> ${esc(x.options[T.pick].why)}</p>`}<p>${esc(x.options[x.key].why)}</p>${x.pearl ? `<p><b>Clinical pearl:</b> ${esc(x.pearl)}</p>` : ''}</div><button class="go big" data-a="nextq">${T.i + 1 < L.length ? 'Next question' : 'See the result'}</button>` : ''}` : `<label class="f">Cover the options: what would you answer?<small>The best test of a focused question. Leave it blank to skip.</small><input id="cover" value="${esc(T.note)}"></label><button class="go big" data-a="uncover">Show the options</button>`}</div>`; });

/* ---------- my projects and saved data ---------- */
const kb = () => { try { return Math.round(JSON.stringify(S).length / 1024); } catch (e) { return 0; } };
V.projects = () => { const L = recent(); return `<section class="band"><div class="in"><div class="row between"><h1>My projects</h1><a class="btn go" href="#home">New project</a></div>${L.length ? `<div class="projs">${L.map((s) => `<div class="proj"><button class="txt" data-a="open" data-v="${s.id}"><b>${esc(s.title || s.ask || 'Untitled project')}</b></button><p class="hint">${tally(s)} · ${STAGES.find(([k]) => k === s.stage)?.[1] || 'Design'} · ${new Date(s.updated).toLocaleDateString()}${s.ws ? ' · Workshop' : ''}</p><div class="row"><button data-a="open" data-v="${s.id}">Open</button><button class="txt" data-a="dup" data-v="${s.id}">Duplicate</button><button class="txt" data-a="${S.sure === s.id ? 'delyes' : 'del'}" data-v="${s.id}">${S.sure === s.id ? 'Tap again to delete' : 'Delete'}</button></div></div>`).join('')}</div>` : '<p>None yet. Everything you make appears here.</p>'}
<div class="box"><h2>Your saved data</h2><p>${inClaude && cloud ? 'Saved in this browser and privately in your Claude account.' : 'Saved only in this browser on this device. Clearing browser data removes it, so keep a backup.'} <span class="saved"></span>. About ${kb()} KB used.</p><div class="row">${canSave() && L.length ? '<button data-a="backup">Back up everything</button>' : ''}<label class="btn">Restore a backup<input type="file" id="rfile" accept=".json,application/json" hidden></label>${L.length ? `<button class="txt" data-a="${S.sure === 'all' ? 'wipe' : 'del'}" data-v="all">${S.sure === 'all' ? 'Tap again to delete all projects' : 'Delete all projects'}</button>` : ''}</div></div></div></section>`; };

/* ---------- actions ---------- */
let editing = ''; // the question being edited by hand; one copy is kept per editing session
const editable = (x, note) => { C.remember(x, note); };
function startFix(ask, scope, label) { const { s, x } = now(); change = { x: x.id, ask, scope, label, go: 1 }; if (location.hash !== '#studio-develop') go('studio-develop'); else render(); if (autoAI() && mode() === 'built') { job('fix', { s: s.id, x: x.id, ask, scope, label }).then?.(() => { if (!errs[keyOf('fix', { s: s.id, x: x.id })]) { change = null; render(); } }); } }
Object.assign(A, {
  open: (v) => { const s = S.sets[v]; S.cur = v; T = newTry(); if (s.ws) S.ws.pid = v; go('studio-' + (s.stage || 'design')); }, del: (v) => { S.sure = v; }, delyes: (v) => { drop(v); toast('Deleted'); }, wipe: () => { Object.keys(S.sets).forEach(drop); toast('All projects deleted'); },
  dup: (v) => { const s = C.clone(S.sets[v]), m = {}; s.id = C.uid(); s.title = (s.title || 'Project') + ' (copy)'; s.rows.forEach((r) => { m[r.id] = C.uid(); r.id = m[r.id]; }); s.items.forEach((i) => { i.id = C.uid(); i.row = m[i.row]; }); delete s.ws; s.made = Date.now(); S.sets[s.id] = s; save(s); toast('Copied'); },
  pick: (v) => { const [k, n] = v.split(':'); setPick(k, +n); }, mix: (v) => { const [k, n] = v.split(':'), m = { ...C.configure(S.draft).mix }; m[k] = Math.max(0, Math.min(10, m[k] + +n)); if (m.recall + m.dx + m.mgmt > 0) setPick('mix', m); }, norules: () => { S.draft.rules = ''; S.draft.ruleName = ''; },
  demo: () => { const x = D.EXAMPLE.before; S.imp.text = `${x.v} ${x.l}\n${x.o.map((o, i) => `${ABC[i]}. ${o}`).join('\n')}\nAnswer: ${ABC[x.k]}`; },
  doimport: () => { const i = S.imp, Q = C.parseMany(i.text); if (!S.attest) { $('#attest').focus(); toast('Tick the privacy line first.'); return 1; } const L = Q.map((q) => ({ ...q, key: q.key >= 0 ? q.key : i.keys[C.version(q)] ?? -1 })), no = L.findIndex((q) => q.key < 0); if (no >= 0) { $('#ik-' + no)?.focus(); toast(`Choose the best answer for question ${no + 1}.`); return 1; }
    const s = C.blank({ kind: 'import', specialty: i.specialty, level: i.level, options: L[0].options.length, title: L.length === 1 ? 'Imported question' : `${L.length} imported questions`, ask: 'Improve existing questions' }); L.forEach((q) => { const r = C.row(i.level, C.taskOf(q)), x = { id: C.uid(), row: r.id, vignette: q.vignette, leadin: q.leadin, options: C.clone(q.options), key: q.key, pearl: '', bloom: '', difficulty: '', verify: [], sources: [], flag: 'verify', flagWhy: '', checks: {}, history: [], by: 'imported' }; x.whyFor = C.whyContext(x); s.rows.push(r); s.items.push(x); }); s.approved = Date.now(); S.imp = fresh().imp; openSet(s, 'develop'); return 1; },
  addrow: () => { const s = cur(), l = s.rows[s.rows.length - 1]; if (s.rows.length >= 30) return toast('A project holds up to 30 questions.'); s.rows.push({ ...C.row(l?.level || s.level, l?.task || 'mgmt') }); save(); }, delrow: (v) => { const s = cur(), r = s.rows[+v]; if (itemOf(s, r) && S.sure !== r.id) { S.sure = r.id; return; } S.sure = null; s.rows.splice(+v, 1); s.items = s.items.filter((i) => i.row !== r.id); save(); },
  approve: () => { const s = cur(); s.approved = Date.now(); const left = todo(s); s.at = s.rows.indexOf(left[0]); save(s); go('studio-develop'); if (autoAI()) setTimeout(() => job('write', { s: s.id, rows: left.map((r) => r.id) }), 60); return 1; },
  at: (v, e) => { const s = cur(); s.at = +v; change = null; editing = ''; keep(); if (location.hash === '#studio-validate') { render(); document.getElementById('one')?.scrollIntoView({ block: 'start' }); return 1; } render(); scrollTo(0, 0); return 1; }, atdev: (v) => { cur().at = +v; go('studio-develop'); return 1; },
  redraw: () => {}, showedit: () => { const d = $('details[data-k=edit]'); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); } return 1; }, doneedit: () => { editing = ''; const d = $('details[data-k=edit]'); if (d) d.open = false; scrollTo(0, 0); }, showall: () => { const d = $('details[data-k=all]'); d.open = true; d.scrollIntoView({ block: 'center' }); return 1; },
  showclaims: () => { const d = $('details[data-k=srcs]'); d.open = true; d.scrollIntoView({ block: 'center' }); return 1; },
  refine: (v) => { const { s, r, x } = now(), g = C.suggest(s, r, x).find((y) => y.i === +v); startFix(g.ask, g.scope, g.t); return 1; }, fixit: (v) => { const { s, r, x } = now(), c = C.concerns(s, r, x).find((y) => y.id === v); startFix(`${c.where}: ${c.what} ${c.fix}`, c.scope, c.what); return 1; }, rewhy: () => { startFix(D.QUICK[6][1], 'why', 'Rewrite the explanations'); return 1; }, norevise: () => { change = null; },
  accept: () => { const { s, x } = now(), p = x.proposal; (x.asked ||= []).push(p.ask.slice(0, 140)); C.accept(s, x, p); change = null; save(s); toast('Revision accepted. The original is in Earlier versions.'); }, reject: () => { const { s, x } = now(); delete x.proposal; change = null; save(s); toast('Kept your version'); },
  whysok: () => { const { s, x } = now(); x.whyFor = C.whyContext(x); save(s); }, realign: (v) => { const { s, r, x } = now(); if (v) { r.objective = x.realign; r.target = ''; } delete x.realign; save(s); }, dismiss: (v) => { const { s, x } = now(); (x.dismissed ||= []).push(v); save(s); },
  claim: (v, e) => { const { s, x } = now(); x.verified = (x.verified || []).filter((c) => c !== v); if (e.checked) x.verified.push(v); save(s); }, setkey: (v) => { const { s, x } = now(); editable(x, 'Before changing the best answer'); x.key = +v; save(s); toast('Best answer changed. Recheck the explanations and approve again.'); },
  restore: (v) => { const { s, x } = now(); C.restore(s, x, +v); save(s); toast('Earlier version restored'); },
  sign: (v, e) => { editing = ''; const { s, r, x } = now(); if (e.checked) { const er = C.concerns(s, r, x).find((c) => c.sev === 'error'); if (er) { toast('Resolve this first: ' + er.what); return; } if (v === 'acc' && x.whyFor && x.whyFor !== C.whyContext(x)) { toast('Check first that the explanations still fit.'); return; } } if (!Object.values(x.checks || {}).some(Boolean)) x.checks = {}; x.checks[v] = e.checked; x.reviewContext = C.reviewContext(s, r, x); C.acknowledge(x, v); if (D.SIGN.every((c) => x.checks[c.k])) delete x.reopened; save(s); if (C.signed(x)) toast('Approved'); },
  read: () => { const { s, x } = now(); review(s, x); return 1; }, readall: () => { reviewAll(cur()); return 1; },
  find: () => { const { s, x } = now(), v = C.version(x); run('find', async () => { const r = await ask(C.sourcePrompt(x), { webSearch: true }); if (v !== C.version(x)) throw new Error('The question changed while searching. Search again.'); x.found = { t: r.text, s: C.arr(r.sources).filter((l) => /^https?:\/\//.test(l.url)).slice(0, 8).map((l) => ({ url: l.url, title: C.str(l.title, 200) })) }; save(s); }); return 1; },
  drafts: (v, e) => { drafts = e.checked; }, uncover: () => { T.note = $('#cover').value.trim(); T.open = true; }, pickopt: (v) => { T.pick = +v; if (T.pick === cur().items[T.i].key) T.right++; }, nextq: () => { T = { ...T, i: T.i + 1, open: false, pick: -1, note: '' }; scrollTo(0, 0); }, restart: () => { T = newTry(); },
  saveprompt: () => { const s = cur(), p = C.proveFrom(s); S.prompts.push({ id: C.uid(), t: s.title || 'My prompt', p, at: Date.now() }); S.prove = { ...p }; toast('Saved to your Toolkit'); keep(); go('toolkit-library'); return 1; },
});
function setPick(k, v) { const p = { ...S.draft.pick, [k]: v }; if (k === 'count') delete p.mix; if (k === 'mix') delete p.count; S.draft.pick = p; syncRequest(); }
function drop(id) { delete S.sets[id]; S.gone.push(id); if (S.cur === id) S.cur = null; if (S.ws.pid === id) S.ws.pid = ''; S.sure = null; dirty.add(id); keep(); clearTimeout(timer); push(); }
SUBMIT.change = () => { const v = $('#change').value.trim(); if (v.length < 4) return toast('Say what to change.'); const stop = bad(v); if (stop) return toast(stop); startFix(v, null, v.slice(0, 120)); };
