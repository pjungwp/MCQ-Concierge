# MCQ Concierge

Plan, write, check and export multiple-choice questions with AI. Companion app to **Beyond Prompting: Evidence-Based Assessment Design With Artificial Intelligence** (APGO Faculty Development Seminar 2027) and a standalone MCQ concierge.

| Section | What it does |
| --- | --- |
| Write | Describe what to test, approve a blueprint, get drafted questions, review, sign off, export (Word, CSV) |
| Check | Paste a question: instant flaw check, then an AI review and a better version |
| Prompt | PROVE prompt builder with a coverage check, stress test and seven ready-made prompts |
| Workshop | 75-minute runner: topics, roles, timers, worksheets, facilitator run sheet, group packet |
| Learn | The three mini-lectures as short reads, with references |

The engine is Dr. Lin's **OB/GYN MCQ Designer v2.1** (`prompts/`), preserved through `public/prompt21.js`, with a specialty-neutral v3 orchestration layer and separate Bloom/difficulty controls. To move to a new prompt version, replace that text and keep its `##` headings, which `core.js` cuts by.

## Branches

Work goes to `preview` first. `main` is the live site and changes only on Dr. Lin’s explicit approval.

## Put it on Netlify

1. Netlify: **Add new project > Import from GitHub > MCQ-Concierge**. Settings come from `netlify.toml`.
2. **Project configuration > Build & deploy > Branches**: turn on branch deploys for `preview`.
3. To turn on the built-in AI, add environment variables (scope: Functions), then redeploy:

| Variable | Needed | Meaning |
| --- | --- | --- |
| `STUDIO_PASSWORD` | Yes | Workshop password. Without it the built-in AI stays off. Changing it signs everyone out. Use a unique password of at least 12 characters. |
| `ANTHROPIC_API_KEY` | No | Leave unset to use Netlify AI Gateway, billed to your Netlify credits ($1 of AI use = 180 credits). Set it to bill an Anthropic Console account instead. Never put it in client code. |
| `AI_MODEL` | No | Default `claude-opus-5-6`. `claude-sonnet-5-6` costs about half. |
| `AI_MAX_TOKENS` | No | Output cap per request, default and maximum 16000. |
| `SESSION_HOURLY` | No | Requests per signed-in device per hour. Default 80. |
| `DAILY_CAP` | No | Requests per day for the whole site. Default 500. Raise it for the workshop day. |

AI Gateway starts working after the first production deploy. The password must be at least 12 characters or the built-in AI stays off. Only wrong passwords count toward the sign-in limit (200 per address in 10 minutes), so a room on one Wi-Fi network can all sign in.

Without any of this the site still works: every AI step has a "copy the prompt, paste the answer" path for any chatbot.

A 10-question set uses about 6 requests, plus 2 for each question sent to the second reader.

## Privacy

No accounts and no analytics. Work is saved in the visitor's browser. The server streams AI replies; the provider receives submitted prompts. Netlify Blobs stores immutable request reservation slots and hashed login-bucket identifiers, not prompts. Request caps are not currency spending caps; set provider budget controls as well. Slots require retention cleanup after the relevant time window. People confirm they will not enter patient, learner or secure exam content, and a simple screen catches obvious identifiers. The screen is not a guarantee.

## Develop

```bash
npm install
npm test          # prompts, parser, flaw checks, key balance, item analysis
npx netlify dev   # local site with the server function
```

No build step. `public/` is the site: `data.js` (all teaching content), `core.js` (prompts and checks, no DOM), `app.js` (screens), `docx.js` (docx library, MIT).

## Changes

**3.1** Fixes: a tap right after typing no longer gets lost; getting a second reader, rewording the description or searching for sources no longer clears reviews; learner results are never deleted by an edit (if the wording changes they are kept, marked and left out of exports); sign-in works for a whole room. Simpler: start with the question box, one main button on the plan, details behind Adjust, the handout's four sign-off checks beside the question, one privacy tick, specialty used in every prompt. Netlify AI Gateway works again.

**3.0** Independent learner, task, Bloom and intended difficulty; specialty selection; sign-off expires when the evidence or question changes; before/after comparison; request reservation.

What clears what:

| Change | Sign-off | AI review | Learner results |
| --- | --- | --- | --- |
| Question or its plan | Cleared | Cleared | Kept; marked if the wording changed |
| Sources, pearl, claims | Cleared | Kept | Kept |
| Set title or description | Kept | Kept | Kept |

## Still to do

- Faculty review of the teaching content, the example question and v2.1 itself (beta, not clinician validated)
- Test about 10 real questions per workshop topic
- Load test before the session
