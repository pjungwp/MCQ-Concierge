// Network first, so a new release always wins; the saved copy keeps the workshop usable on bad conference Wi-Fi.
const C = 'mcq-concierge-4.1-studio-b-settings';
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.addAll(['./', 'data.js', 'prompt21.js', 'core.js', 'qr.js', 'state.js', 'ai.js', 'header.js', 'studio.js', 'export.js', 'toolkit.js', 'workshop.js', 'app.js', 'style.css', 'avatar.webp', 'mentors.webp', 'mcq-1.webp', 'mcq-2.webp', 'mcq-3.webp', 'mcq-4.webp', 'mcq-5.webp', 'photo.webp', 'docx.js', 'icon.svg', 'manifest.webmanifest']))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== C).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin || new URL(e.request.url).pathname.startsWith('/api/')) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok || r.type === 'opaque') { const k = r.clone(); caches.open(C).then((c) => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
