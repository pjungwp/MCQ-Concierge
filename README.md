# MCQ Concierge v3.0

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

Use a preview deployment for faculty review before production.

## Put it on Netlify

1. Netlify: **Add new project > Import from GitHub > MCQ-Concierge**. Settings come from `netlify.toml`.
2. **Project configuration > Build & deploy > Branches**: turn on branch deploys for `preview`.
3. To turn on the built-in AI, add environment variables (scope: Functions), then redeploy:

| Variable | Needed | Meaning |
| --- | --- | --- |
| `STUDIO_PASSWORD` | Yes | Workshop password. Without it the built-in AI stays off. Changing it signs everyone out. Use a unique password of at least 12 characters. |
| `ANTHROPIC_API_KEY` | Yes | Server-side Anthropic API key; never put it in client code. No automatic AI Gateway fallback is implemented. |
| `AI_MODEL` | Yes | Explicit model ID enabled for your Anthropic account. |
| `AI_MAX_TOKENS` | No | Output cap per request, default 8000 (maximum 16000). |
| `SESSION_HOURLY` | No | Requests per signed-in device per hour. Default 80. |
| `DAILY_CAP` | No | Requests per day for the whole site. Default 500. Raise it for the workshop day. |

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

## v3 changes

Independent learner, task, Bloom and intended difficulty controls; specialty selection; review-context invalidation; before/after revisions; dashboard entry cards; explicit AI configuration and fail-closed request reservation. Existing v2.1 prompt, workshop, item analysis, exports and offline flow are retained.

## Still to do

- Faculty review of the teaching content, the example question and v2.1 itself (beta, not clinician validated)
- Test about 10 real questions per workshop topic
- Load test before the session
