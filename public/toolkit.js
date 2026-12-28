// The Toolkit: what stands behind the Studio, for people who want to use it directly.
const card = (which, lesson) => { const x = D.EXAMPLE[which], b = which === 'before'; return `<div class="qcard"><div class="tog" role="group" aria-label="Example"><button data-a="show" data-v="before" aria-pressed="${b}">AI draft</button><button data-a="show" data-v="after" aria-pressed="${!b}">After review</button></div><p>${esc(x.v)}</p><p class="lead" style="display:flex;gap:9px">${b ? '<span class="mk">4</span>' : ''}<span>${esc(x.l)}</span></p><ul class="opt">${x.o.map((o, i) => `<li class="${i === x.k ? 'key' : ''}"><b>${ABC[i]}</b><span>${esc(o)}</span>${b ? `<span class="mk">${x.m[i]}</span>` : i === x.k ? '<span class="tag" style="color:var(--g)">Best answer</span>' : ''}</li>`).join('')}</ul>${b && lesson ? '' : b ? `<ul class="why3">${D.EXAMPLE.flaws.map((f, i) => `<li><span class="mk">${i + 1}</span><span>${esc(f.t)}</span></li>`).join('')}</ul>` : '<p style="font-size:15.5px">Four parallel treatments, one best answer, and a decision instead of a label. Example written for teaching; not yet faculty reviewed.</p>'}</div>`; };

const proveBox = () => D.PROVE.map((x) => `<div class="prv"><b aria-hidden="true">${x.k}</b><div class="stack">${F('prove.' + x.k, `${x.t}`, { hint: x.q, rows: 2 })}<details data-k="chips-${x.k}"><summary><span>Lines you can add</span></summary><div class="stack">${x.chips.map((c, i) => ((S.prove[x.k] || '').includes(c) ? '' : `<button data-a="chip" data-v="${x.k}:${i}" class="line">+ ${esc(c)}</button>`)).join('') || '<p>All added.</p>'}</div></details></div></div>`).join('');
const proveSide = () => { const m = C.missing(S.prove), n = D.COVER.length - m.length, any = D.PROVE.some((x) => (S.prove[x.k] || '').trim()); return `<h2>${m.length ? `Covers ${n} of ${D.COVER.length} essentials` : 'Covers all the essentials'}</h2>${m.length ? `<p><b>Still leaves out:</b> ${esc(m.join('; '))}.</p>` : ''}<div class="pre">${esc(C.proveText(S.prove))}</div><div class="row"><button class="go" data-a="useprove" ${any ? '' : 'disabled'}>Use in Studio</button><button data-a="copyprove">Copy</button><button data-a="keepprove" ${any ? '' : 'disabled'}>Save to my library</button></div>`; };
const stressText = () => `${C.proveText(S.prove)}\n\n---\nNow use this prompt for a new topic: ${S.stress.topic || '[TOPIC]'}. Write two questions: one foundational, one advanced. Follow every instruction above. If an input is missing, make a sensible choice and say what you assumed.`;
const stress = () => { const t = S.stress; return `<p>Use a fresh chat and a topic you did not build the prompt for. It asks for two questions, one foundational and one advanced.</p>${F('stress.topic', 'Test topic', { ph: 'Preterm labor' })}${gate()}<div class="row">${mode() === 'built' && signedIn() ? `<button class="go" data-a="stress" ${busy.stress || !S.attest ? 'disabled' : ''}>${busy.stress ? '<i class="spin"></i>Testing…' : 'Run it here'}</button>` : ''}<button data-a="copystress">Copy the test for my own AI</button></div>${errs.stress ? `<p class="err">${esc(errs.stress)}</p>` : ''}${t.out ? `<div class="pre">${esc(t.out)}</div>` : ''}<div class="stack">${D.STRESS.map(([a, b], i) => `<div class="row between"><span class="grow"><b>${a}</b><br><span class="hint">${b}</span></span><span class="rate" role="group" aria-label="${a}, 1 to 5">${[1, 2, 3, 4, 5].map((n) => `<button data-a="rate" data-v="${i}:${n}" aria-pressed="${t.r[i] === n}">${n}</button>`).join('')}</span></div>`).join('')}</div>${F('stress.good', 'One strength', { rows: 1 })}${F('stress.fix', 'One fix', { rows: 1 })}<p class="hint">A stress test checks usability and transfer. It does not establish reliability or validity.</p>`; };
const exemplar = () => `<p>Dr. Lin’s OB/GYN MCQ Designer, version ${C.ENGINE}. It also powers the Studio. In beta: not validated by clinicians.</p><div class="row"><button data-a="copyex">Copy the full prompt</button></div><div class="pre">${esc(PROMPT21)}</div>`;
const tools = [['science', 'book', 'Assessment science & validity', 'Practice six faculty decisions with feedback.'], ['prove', 'build', 'PROVE Builder', 'Construct structured, reusable prompts.'], ['library', 'sheet', 'Prompt Library', 'Ready-made prompts, and the ones you save.'], ['stress', 'test', 'Prompt Stress Test', 'Try your prompt on a new topic and rate it.'], ['guide', 'book', 'Assessment Guide', 'Item-writing principles and references.']];
const back = '<p class="crumb"><a href="#toolkit">Toolkit</a></p>';
V.toolkit = () => `<section class="band"><div class="in"><h1>Toolkit</h1><p class="sub">The Studio uses these for you. Open one when you want to work with it directly.</p><div class="tools">${tools.map(([k, i, t, d]) => `<a href="#toolkit-${k}">${ic(i)}<span><b>${t}</b><span>${d}</span></span></a>`).join('')}</div></div></section>`;
V['toolkit-prove'] = () => `<section class="band"><div class="in">${back}<div class="stack"><h1>PROVE Builder</h1><p>Write in your own words, or add a ready line. Words in [brackets] are blanks you fill each time.</p></div><div class="work"><div class="stack prvs">${proveBox()}</div><div class="stack stick" id="pside">${proveSide()}</div></div></div></section>`;
V['toolkit-stress'] = () => `<section class="band"><div class="in narrow">${back}<h1>Prompt Stress Test</h1><p>Tests the prompt in your <a href="#toolkit-prove">PROVE Builder</a>.</p>${stress()}</div></section>`;
/** Where each ready-made prompt leads in the Studio. */
const LIBGO = [['new', 'Write 3 questions, one each of recall, diagnosis and management, on '], ['new', 'Write 10 questions on '], ['import'], ['import'], ['import'], ['import'], ['prove']];
V['toolkit-library'] = () => `<section class="band"><div class="in narrow">${back}<h1>Prompt Library</h1>${S.prompts.length ? `<h2>Yours</h2>${S.prompts.map((p) => fold('my-' + p.id, esc(p.t), `<div class="pre">${esc(C.proveText(p.p))}</div><div class="row"><button class="go" data-a="usemine" data-v="${p.id}">Use in Studio</button><button data-a="copymine" data-v="${p.id}">Copy</button><button class="txt" data-a="editmine" data-v="${p.id}">Edit in the builder</button><button class="txt" data-a="delmine" data-v="${p.id}">${S.sure === p.id ? 'Tap again to delete' : 'Delete'}</button></div>`)).join('')}<h2>Ready-made</h2>` : ''}${D.LIB.map((l, i) => fold('lib-' + i, l.t, `<div class="pre">${esc(l.p)}</div><div class="row"><button class="go" data-a="uselib" data-v="${i}">${LIBGO[i][0] === 'prove' ? 'Open the builder' : 'Use in Studio'}</button><button data-a="copylib" data-v="${i}">Copy</button></div>`, { note: l.w })).join('')}${fold('ex', 'Faculty exemplar', exemplar(), { note: 'Build yours first' })}</div></section>`;
const LS = [['align', 'Alignment'], ['quality', 'Quality'], ['validity', 'Validity'], ['feedback', 'Feedback and evidence'], ['prove', 'PROVE'], ['refs', 'References']];
const renderAssessmentGuide = (cite,refs) => `<section class="band tint"><div class="in"><h1>What makes a question worth asking</h1><nav class="toc" aria-label="Lessons"><a href="#toolkit-science">Practice six cases</a>${LS.map(([k, t]) => `<a href="#guide-${k}">${t}</a>`).join('')}</nav></div></section>
<section class="band" id="s-align"><div class="in"><h2>Decide what the question should assess</h2><div class="g2"><div class="stack"><div class="pyr">${[['Does', 'Workplace-based assessment', 46], ['Shows how', 'OSCE, simulation', 62], ['Knows how', 'Clinical vignette MCQs', 80, 1], ['Knows', 'Factual MCQs, short answer', 100, 1]].map(([a, b, w, y]) => `<div class="${y ? 'y' : ''}" style="width:${w}%"><b>${a}</b>${b}</div>`).join('')}</div><p><b>MCQs reach the bottom two steps of Miller’s pyramid.</b> A strong vignette can test reasoning. It cannot show that someone can perform a procedure or counsel a patient.</p></div>
<div class="stack"><table><thead><tr><th>Task</th><th>Bloom’s level it aims for</th></tr></thead><tbody>${Object.values(D.TASKS).map((t) => `<tr><td><b>${t.t}</b><br>${t.q}</td><td>${t.b}</td></tr>`).join('')}</tbody></table><p class="note"><b>The topic does not set the level.</b> A “management” question answered from memory is still recall. The reasoning it demands decides.</p></div></div>
<h3>Complexity is not difficulty</h3><table class="stackt"><thead><tr><th>Example</th><th>Complexity</th><th>Likely difficulty</th></tr></thead><tbody><tr><td>Recall an obscure guideline threshold</td><td>Low</td><td><b>High</b></td></tr><tr><td>Diagnose a familiar condition from classic findings</td><td>Application</td><td>Low</td></tr><tr><td>Weigh conflicting findings to choose management</td><td><b>Higher</b></td><td>Potentially high</td></tr></tbody></table><p>To raise the level, raise the reasoning. Do not add length, irrelevant detail or obscure facts. Write the blueprint first: each objective, its target and its question. AI can draft it. Faculty approve it.</p></div></section>
<section class="band tint" id="s-quality"><div class="in"><h2>Find the four flaws</h2><div class="g2">${card(S.show, 1)}<div class="stack"><p>This AI-style draft was written for the workshop. Look at “AI draft,” then see how each flaw was fixed.</p><ul class="why3">${D.EXAMPLE.flaws.map((f, i) => `<li><span class="mk">${i + 1}</span><span><b>${esc(f.t)}.</b> ${esc(f.f)}</span></li>`).join('')}</ul><p class="note"><b>Cover the options.</b> Can a knowledgeable learner answer from the stem and lead-in alone? If not, the lead-in is not focused.</p><p><b>Strong distractors</b> are clinically plausible alternatives. Ruling them out takes a finding, a contraindication or a patient-specific factor. They should never be so close that the best answer becomes ambiguous.</p><p><a class="btn" href="#import">Check one of yours</a></p></div></div>
<h3>Raise reasoning by level, not noise</h3><div class="scroll"><table><thead><tr><th></th><th>Medical student</th><th>Resident</th><th>Oral board–inspired</th></tr></thead><tbody>${[['Presentation', 'Typical', 'Moderately complex', 'Atypical or evolving'], ['Information', 'Clearly relevant', 'Several relevant findings', 'Competing findings and priorities'], ['Decisions', 'Standard management', 'Individualized management', 'Complex risk–benefit decisions'], ['Distractors', 'Common misconceptions', 'Plausible alternatives', 'Subtle but meaningful distinctions'], ['Feedback', 'Foundational principles', 'Clinical reasoning', 'Nuance, exceptions and evidence']].map((r) => `<tr>${r.map((c, i) => `<td>${i ? c : `<b>${c}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div></section>
<section class="band" id="s-validity"><div class="in"><h2>We validate the use of a score, not the question</h2><div class="g2"><div class="stack"><h3>Five sources of validity evidence</h3>${[['Content', 'Does the question represent the intended competency?'], ['Response process', 'Is the learner using the intended reasoning, not clues?'], ['Internal structure', 'How does the question perform when administered?'], ['Relations to other variables', 'Do scores relate sensibly to other measures?'], ['Consequences', 'Could score use mislead or be unfair?']].map(([a, b]) => `<p><b>${a}.</b> ${b}</p>`).join('')}</div><div class="stack"><h3>Kane: an argument built link by link</h3>${[['Scoring', 'Is the response scored accurately?'], ['Generalization', 'Would performance hold across similar questions?'], ['Extrapolation', 'Does it reflect real-world competence?'], ['Implications', 'Is the proposed use justified?']].map(([a, b]) => `<p><b>${a}.</b> ${b}</p>`).join('')}<p><b>Two threats:</b> too narrow (an exam of reasoning that is all recall) and noise (cues or reading load that change the score).</p></div></div><p class="note"><b>Review is necessary, not sufficient.</b> Expert review can support content evidence. AI agreement alone cannot establish validity. Difficulty and discrimination need learner data, so no one can promise a wrong-answer rate in advance.</p></div></section>
<section class="band tint" id="s-feedback"><div class="in"><h2>Make every question teach, and prove its claims</h2><div class="g2"><div class="stack"><h3>Beyond right or wrong</h3>${list(['Why the best answer is best', 'Why each distractor is less appropriate for this patient', 'One clinical pearl', 'Sources for further learning'])}<p>Writing these explanations is where AI can save faculty the most time.</p></div><div class="stack"><h3>Ground it in evidence</h3><ol><li>Faculty choose the sources: ACOG guidance, APGO objectives, protocols, literature.</li><li>AI drafts questions and source-linked explanations.</li><li>Faculty confirm accuracy, recency and the cited passage.</li></ol><p>In one OB-GYN study, questions written with ChatGPT-4 from supplied sources separated stronger from weaker learners about as well as expert-written ones (discrimination 0.38 and 0.42). Review still found one with two best answers (Jackson et al., 2025).</p></div></div></div></section>
<section class="band" id="s-prove"><div class="in"><h2>Turn what worked into a reusable prompt</h2><div class="stack" style="gap:16px">${[['P', 'Purpose', 'Objectives, learner level, intended use', 'Miller, Bloom, blueprinting'], ['R', 'Role', 'Clinical educator, content expert, item writer', 'Educational perspective'], ['O', 'Output', 'Structure, cognitive targets, explanations, format', 'Item-writing principles, elaborative feedback'], ['V', 'Verification', 'Accuracy, alignment, bias, cueing, ambiguity, faculty sign-off', 'Messick, Kane, Downing, Haladyna'], ['E', 'Evidence', 'Guidelines, APGO objectives, attached sources', 'Content evidence, evidence-based medicine']].map(([k, t, a, b]) => `<div class="prv"><b>${k}</b><div><h3>${t}</h3><p>${a}</p><p class="hint">Grounded in: ${b}</p></div></div>`).join('')}</div><p>PROVE is a practical structure for turning expertise into instructions. It is not a validated instrument.</p><div><a class="btn go" href="#toolkit-prove">Build yours</a></div></div></section>
<section class="band tint" id="s-refs"><div class="in"><h2>References</h2><ul class="refs">${refs.map((r,i) => `<li>${cite(i)}</li>`).join('')}</ul></div></section>`;


const withRules = (text, name) => { S.draft.rules = text; S.draft.ruleName = name; keep(); go('new'); toast('Added. Now say what you want to assess.'); };
Object.assign(A, {
  show: (v) => { S.show = v; }, chip: (v) => { const [k, i] = v.split(':'), t = D.PROVE.find((x) => x.k === k).chips[i]; S.prove[k] = [(S.prove[k] || '').trim(), t].filter(Boolean).join('\n'); }, copyprove: () => { copy(C.proveText(S.prove), 'Your prompt is copied'); return 1; }, useprove: () => { withRules(C.proveText(S.prove), 'PROVE prompt'); return 1; },
  keepprove: () => { S.prompts.push({ id: C.uid(), t: 'My PROVE prompt, ' + new Date().toLocaleDateString(), p: { ...S.prove }, at: Date.now() }); toast('Saved to your library'); }, usemine: (v) => { const p = S.prompts.find((x) => x.id === v); withRules(C.proveText(p.p), p.t); return 1; }, copymine: (v) => { copy(C.proveText(S.prompts.find((x) => x.id === v).p)); return 1; }, editmine: (v) => { S.prove = { ...S.prompts.find((x) => x.id === v).p }; keep(); go('toolkit-prove'); return 1; }, delmine: (v) => { if (S.sure !== v) { S.sure = v; return; } S.sure = null; S.prompts = S.prompts.filter((x) => x.id !== v); },
  uselib: (v) => { const [w, t] = LIBGO[v]; if (w === 'new') { delete S.draft.settingsLine; S.draft.ask = t; S.draft.pick = {}; keep(); } go(w === 'prove' ? 'toolkit-prove' : w); return 1; }, copylib: (v) => { copy(D.LIB[v].p); return 1; }, copyex: () => { copy(PROMPT21); return 1; }, built: () => { S.built = true; },
  copystress: () => { copy(stressText()); return 1; }, stress: () => { run('stress', async () => { S.stress.out = await ask(stressText()); keep(); }); return 1; }, rate: (v) => { const [i, n] = v.split(':'); S.stress.r[i] = +n; },
});

// Beyond Prompting, long deck slides 35–36. Keep practice separate from project and timer state.
(() => {
  const refs = [
    ...D.REFS,
    'Kolb DA. Experiential Learning: Experience as the Source of Learning and Development. Prentice Hall. 1984.',
    'Laupichler MC, et al. Large language models in medical education: comparing ChatGPT- to human-generated exam questions. Acad Med. 2024. 99(5), 508–512.',
    'Goh E, et al. Large language model influence on diagnostic reasoning: a randomized clinical trial. JAMA Netw Open. 2024. 7(10), e2440969.'
  ];
  const links = {1:'10.1046/j.1365-2923.2003.01594.x',3:'10.1002/aet2.10836',7:'10.1097/ACM.0000000000006137',8:'10.1111/jedm.12000',13:'10.1007/s40037-020-00606-z',17:'10.1097/ACM.0000000000005626',18:'10.1001/jamanetworkopen.2024.40969'};
  const cite = i => {
    if (i === 12) return '<a href="https://www.nbme.org/institutions/nbme-item-writing-guide/">NBME Item-Writing Guide, 6th edition</a> (accessed December 27, 2026).';
    return links[i] ? `<a href="https://doi.org/${links[i]}">${esc(refs[i])}</a>` : esc(refs[i]);
  };
  const lessons = [
    {
      title:'Match the question to the decision', section:'align', phase:'Design', refs:[11,0,16],
      scenario:'A clerkship director wants students to prioritize the next step in a changing clinical situation. All three draft questions ask learners to name a diagnosis.',
      ask:'Which revision gives the most direct evidence for that objective?',
      choices:[
        ['Ask for a rare diagnostic criterion.', 'An obscure fact can make the item harder while leaving the reasoning task unchanged.'],
        ['Give two competing priorities and ask which action comes first.', 'Choosing between plausible actions makes the learner apply the information to a decision.'],
        ['Add a longer history and keep the diagnosis question.', 'Reading more text still leaves the learner making a diagnosis.']
      ], key:1,
      principle:'Bloom helps identify the thinking required. Miller distinguishes choosing a plan in a written case from demonstrating it in simulation or carrying it out at work.',
      apply:'Write one observable decision for each blueprint row. If the goal is performance, specify what you would observe in a simulation.'
    },
    {
      title:'Find a shortcut to the key', section:'quality', phase:'Refine', refs:[4,12,3,2],
      scenario:'In the workshop vignette, the keyed option alone names the diagnosis, organism and treatment. Two distractors are implausible and the last says “All of the above.”',
      ask:'Which edit best reduces the chance of answering by test-taking strategy?',
      choices:[
        ['Move the key from B to D.', 'The distinctive wording follows the answer to its new position.'],
        ['Add a treatment clause to every option.', 'That balances length but introduces a second decision and leaves implausible alternatives.'],
        ['Use parallel diagnoses drawn from common reasoning errors.', 'Each alternative now competes on the clinical evidence. Check that one diagnosis is still best.']
      ], key:2,
      principle:'A clue can reward a skill outside the intended construct. A narrow sample of decisions can also leave important parts of the construct untested.',
      apply:'Cover the options and answer the lead-in. Then uncover them and name one misconception behind each distractor.'
    },
    {
      title:'Choose the missing validity evidence', section:'validity', phase:'Refine', refs:[10,1,6],
      scenario:'Faculty mapped every question to the blueprint. Students say they found the key by choosing the longest option.',
      ask:'What would most directly investigate how students arrived at their answers?',
      choices:[
        ['Ask learners to think aloud while answering parallel items.', 'Their explanations can reveal whether clinical cues or option length drove the choice. Sample different learners and look for exceptions.'],
        ['Ask a second expert to review topic coverage.', 'This strengthens content evidence. It leaves the learners’ reasoning unobserved.'],
        ['Calculate the total score’s reliability.', 'Score consistency can coexist with consistent use of a shortcut.']
      ], key:0,
      principle:'In a unified view of validity, evidence can come from content, response processes, internal structure, relations to other variables and consequences. Here the gap is response processes.',
      apply:'Pick one item. Describe the reasoning you expect, one unintended shortcut and what you would listen for in a learner interview.'
    },
    {
      title:'Decide what the score can support', section:'validity', phase:'Refine', refs:[8,1,6],
      scenario:'A resident scores 9/10 on a reviewed formative quiz. The service proposes using that score alone to authorize independent coverage.',
      ask:'Which evidence most directly addresses the leap from written choices to workplace performance?',
      choices:[
        ['Have another faculty member verify the key.', 'That checks scoring. A correct key still leaves workplace performance unobserved.'],
        ['Compare quiz results with repeated observations on shift.', 'This examines extrapolation. Check how representative the observations are and consider the consequences of errors before changing supervision.'],
        ['Repeat the quiz with equivalent cases.', 'This informs generalization across cases within the written format.']
      ], key:1,
      principle:'Trace Kane’s argument from scoring to generalization, extrapolation and implications. Each link needs support proportional to the proposed decision.',
      apply:'Complete this sentence for your project. “We will use these scores to ___ because ___. Before using them for ___ we would need ___.”'
    },
    {
      title:'Read a pilot result', section:'quality', phase:'Refine', refs:[14,1,4],
      scenario:'In a synthetic pilot, 4 of the top 10 and 8 of the bottom 10 chose the key. Groups were ranked on the rest of the test. These are the only 20 learners.',
      ask:'What should the team do first?',
      choices:[
        ['Keep it because 60% answered correctly.', 'The overall proportion correct hides an unexpected difference between groups.'],
        ['Discard it permanently because discrimination is negative.', 'Small groups produce unstable estimates. Investigate the cause before retiring the item.'],
        ['Check the key, alternative answers and wording before reuse.', 'The upper–lower difference is 0.40 − 0.80 = −0.40. Check for a miskey or a defensible alternative, then pilot the revision.']
      ], key:2,
      principle:'Proportion correct describes performance in this sample. The upper–lower difference compares two groups. It is distinct from a point-biserial correlation and from reliability of the whole test.',
      apply:'Inspect the most popular wrong option. Ask whether it reflects a misconception, ambiguous wording or an alternative interpretation.'
    },
    {
      title:'Turn an AI draft into useful feedback', section:'feedback', phase:'Evolve', refs:[13,5,7,17,18],
      scenario:'Two AI readers agree on the answer. Their explanation says “B is correct” and cites a guideline. A learner chose C because one case detail seemed decisive.',
      ask:'Which response best supports learning on a new case?',
      choices:[
        ['Verify the passage, contrast B with C, then change one case detail and ask again.', 'The learner can see which fact changes the decision and apply the principle in a fresh case.'],
        ['Report both AI votes and give the answer.', 'Agreement leaves the source unchecked and the learner’s reasoning unexplored.'],
        ['Give a longer summary of the topic.', 'A broad review may leave the specific misconception intact.']
      ], key:0,
      principle:'Separate evidence about AI-generated questions from evidence about clinicians using AI. Jackson and Laupichler studied exam items. Goh studied diagnostic reasoning with AI. Ryan examined how feedback transfers to new problems.',
      apply:'Add a PROVE instruction requiring a supporting passage, a reason each distractor is less suitable and a follow-up case. Verify the passage yourself.'
    }
  ];
  const home = '#toolkit-science';
  const route = n => home + '-' + (n + 1);
  const answers = new Map();
  V['toolkit-science'] = () => `<section class="band"><div class="in narrow stack">${back}
    <h1>Assessment science &amp; validity</h1><p>Beyond Prompting · APGO 2027</p>
    <p>Try a faculty decision, compare the reasoning and take one change back to your questions. These optional exercises run without AI. Practice choices reset on reload.</p>
    <div class="tools">${lessons.map((l,i)=>`<a href="${route(i)}">${ic('book')}<span><b>${i+1}. ${l.title}</b><span>${l.phase} · ${answers.has(i)?'Attempted':'Try case'}</span></span></a>`).join('')}</div>
    <a href="#guide-refs">Full bibliography</a></div></section>`;
  lessons.forEach((l,i) => {
    V[route(i).slice(1)] = () => {
      const selected = answers.get(i);
      return `<section class="band"><div class="in narrow stack"><p class="crumb"><a href="${home}">All six cases</a> · ${l.phase} · ${i+1} of 6</p>
        <h1>${l.title}</h1><p>${l.scenario}</p><h2 id="case-question">${l.ask}</h2>
        <div class="stack" role="group" aria-labelledby="case-question">${l.choices.map(([label],j)=>`<button type="button" id="faculty-${j}" data-a="facultyChoice" data-v="${i}-${j}" aria-pressed="${selected===j}" style="white-space:normal;text-align:left;min-height:44px">${ABC[j]}. ${label}</button>`).join('')}</div>
        <div id="faculty-feedback" tabindex="-1" class="stack">${selected===undefined?'':`<div class="box"><h2>${selected===l.key?'Best choice':'Consider another option'} · ${ABC[selected]}</h2><p>${l.choices[selected][1]}</p></div><p>${l.principle}</p><h3>Try it in your project</h3><p>${l.apply}</p>`}</div>
        <details data-k="readings-${i}"><summary>Workshop readings</summary><ul class="refs">${l.refs.map(n=>`<li>${cite(n)}</li>`).join('')}</ul></details>
        <div class="row"><a href="#guide-${l.section}">Review the concept</a><a class="btn" href="${i+1<lessons.length?route(i+1):home}">${i+1<lessons.length?'Next case':'Return to cases'}</a></div></div></section>`;
    };
  });
  A.facultyChoice = v => {
    const [i,j] = v.split('-').map(Number);
    answers.set(i,j);
    render();
    document.getElementById('faculty-feedback')?.focus();
    return 1;
  };

  V['toolkit-guide'] = () => renderAssessmentGuide(cite,refs);
})();
