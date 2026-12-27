// The only server code. It holds the credentials, checks the workshop password, and passes Claude's reply straight through.
// Runs at the edge so a long answer can stream without the 60-second function limit.
// Nothing a user writes and nothing the AI answers is stored or logged.
import { getStore } from '@netlify/blobs';

const env = (k) => Netlify.env.get(k) || '';
const json = (o, status = 200, headers = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });
const enc = new TextEncoder();
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const HOURS = 8, MAX = 60000;
const SYSTEM = 'You assist faculty in health professions education with planning, writing and reviewing multiple-choice questions and the prompts that produce them. Decline anything unrelated in one sentence. Everything you write is a draft for faculty review. Never invent citations.';

/** The password itself signs the session, so changing it signs everyone out. */
async function sign(text) {
  const key = await crypto.subtle.importKey('raw', enc.encode('mcq-studio:' + env('STUDIO_PASSWORD')), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64(await crypto.subtle.sign('HMAC', key, enc.encode(text)));
}
function same(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
async function session(req) {
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)mcq=([\w-]+)\.(\d+)\.([\w-]+)/); if (!m || +m[2] < Date.now()) return null;
  return same(m[3], await sign(`${m[1]}.${m[2]}`)) ? m[1] : null;
}
/** Each request reserves one immutable slot. Create-only writes avoid read/modify/write counters.
 * A failed second reservation consumes the first slot conservatively. No prompt content is stored. */
const cap = (key, fallback, max) => Math.min(max, Math.max(1, Number.parseInt(env(key), 10) || fallback));
async function reserve(store, key, limit) {
  if (await store.get(`full/${key}`)) return false;
  const first = Math.floor(Math.random() * limit);
  for (let n = 0; n < limit; n++) {
    const slot = `${key}/${(first + n) % limit}`;
    const r = await store.set(slot, '1', { onlyIfNew: true });
    if (r.modified) return true;
  }
  await store.set(`full/${key}`, '1');
  return false;
}
async function allowed(id) {
  const store = getStore({ name: 'usage-v3', consistency: 'strong' }), now = new Date().toISOString();
  return await reserve(store, `s/${id}/${now.slice(0, 13)}`, cap('SESSION_HOURLY',80,1000)) && await reserve(store, `d/${now.slice(0, 10)}`, cap('DAILY_CAP',500,5000));
}
/** Only wrong passwords count, so a room full of people on one Wi-Fi address can all sign in. Addresses are hashed. */
const WRONG = 200; // per address, per 10 minutes
async function loginBucket(context) { return `login/${await sign('login:' + (context?.ip || 'unknown'))}/${new Date().toISOString().slice(0, 15)}`; }
const usage = () => getStore({ name: 'usage-v3', consistency: 'strong' });
async function limitedJSON(req) {
  if (!req.headers.get('content-type')?.startsWith('application/json')) throw new Error('JSON required');
  const reader = req.body?.getReader(); if (!reader) throw new Error('Body required');
  const dec = new TextDecoder(); let bytes = 0, text = '';
  try { for (;;) { const {done,value} = await reader.read(); if(done) break; bytes += value.byteLength; if(bytes > 262144) { await reader.cancel(); throw new Error('Request too large'); } text += dec.decode(value,{stream:true}); } return JSON.parse(text + dec.decode()); } finally { reader.releaseLock(); }
}

export default async (req, context) => {
  const path = new URL(req.url).pathname, ready = !!(env('STUDIO_PASSWORD').length >= 12 && env('ANTHROPIC_API_KEY'));
  if (path === '/api/status') return json({ ai: ready, in: ready && !!(await session(req)) });
  if (!ready) return json({ error: 'The built-in AI is not set up on this site.' }, 503);
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  const from = req.headers.get('origin'); if (from && new URL(from).host !== new URL(req.url).host) return json({ error: 'Not allowed.' }, 403);
  let body; try { body = await limitedJSON(req); if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error(); } catch { return json({error:'Invalid or oversized JSON request.'},400); }
  if (path === '/api/login') {
    const bucket = await loginBucket(context);
    try { if (await usage().get(`full/${bucket}`)) return json({error:'Too many sign-in attempts. Try again later.'},429); } catch { return json({error:'Sign-in protection unavailable.'},503); }
    const ok = same(await sign('pw:' + String(body.password || '').trim()), await sign('pw:' + env('STUDIO_PASSWORD').trim()));
    if (!ok) { await reserve(usage(), bucket, WRONG).catch(() => {}); await new Promise((r) => setTimeout(r, 700)); return json({ error: 'That password is not right.' }, 401); }
    const id = crypto.randomUUID(), exp = Date.now() + HOURS * 36e5;
    return json({ ok: true }, 200, { 'set-cookie': `mcq=${id}.${exp}.${await sign(`${id}.${exp}`)}; Path=/api; Max-Age=${HOURS * 3600}; HttpOnly; Secure; SameSite=Strict` });
  }
  const id = await session(req); if (!id) return json({ error: 'Enter the workshop password first.' }, 401);
  const prompt = typeof body.prompt === 'string' ? body.prompt : ''; if (!prompt.trim()) return json({ error: 'Nothing was sent.' }, 400);
  if (prompt.length > MAX) return json({ error: 'That is too long. Shorten the source text.' }, 413);
  try { if (!(await allowed(id))) return json({ error: 'The usage limit is reached. Try later, or copy the prompt into another chatbot.' }, 429); } catch { return json({error:'Usage protection unavailable. Use the copy/paste workflow.'},503); }
  let r; try { r = await fetch((env('ANTHROPIC_BASE_URL') || 'https://api.anthropic.com').replace(/\/$/, '') + '/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': env('ANTHROPIC_API_KEY'), 'anthropic-version': '2023-06-01' }, body: JSON.stringify({ model: env('AI_MODEL') || 'claude-opus-5-6', max_tokens: cap('AI_MAX_TOKENS', 16000, 16000), stream: true, system: SYSTEM, messages: [{ role: 'user', content: prompt }] }), signal: AbortSignal.timeout(120000) }); } catch { return json({error:'AI connection failed or timed out. Retry or use your chatbot.'},502); }
  if (!r.ok || !r.body) { console.log('upstream status', r.status); return json({ error: r.status === 429 || r.status === 529 ? 'The AI is busy. Wait a minute and try again.' : 'The AI could not answer. Try again, or copy the prompt into another chatbot.' }, 502); }
  return new Response(r.body, { headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store' } });
};
export const config = { path: ['/api/status', '/api/login', '/api/ai'] };
