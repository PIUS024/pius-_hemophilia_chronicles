// Lets people reopen pages without internet. Always tries the network first, so updates show straight away.
const CACHE = 'shujaa-6';
const CORE = ["index.html", "About.html", "Program.html", "Impact_Advocacy.html", "Fund.html", "Support.html", "Session.html", "Tools.html", "assets/tools.js", "Brave_step.html", "assets/step.js", "Review_2026.html", "Learn.html", "Stories.html", "Kiswahili.html", "What%27s_haemo.html", "Self_advocacy_skills.html", "Mental_health%26coping.html", "Family_dynamics.html", "Stigma%26misconceptions.html", "assets/site.css", "assets/site.js", "assets/ask.js", "assets/config.js", "assets/session.js", "assets/favicon.svg", "assets/fonts/atkinson-400.woff2", "assets/fonts/atkinson-700.woff2", "assets/fonts/bricolage-grotesque.woff2"];
// Some hosts send Page.html on to /Page. Browsers refuse to open a saved copy that remembers a redirect, so store a clean one.
const plain = r => r.redirected ? r.blob().then(b => new Response(b, { status: r.status, headers: { 'Content-Type': r.headers.get('Content-Type') || '' } })) : r;
// Match by the readable path: the same page can be written with & or %26, and with or without .html
const path = u => decodeURIComponent(new URL(u).pathname);
const saved = async q => {
  const c = await caches.open(CACHE), keys = await c.keys(), p = path(q.url);
  const k = keys.find(k => path(k.url) === p) || keys.find(k => path(k.url) === p + '.html');
  return k && c.match(k);
};
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => fetch(u, { cache: 'reload' }).then(plain).then(r => { if (!r.ok) throw Error(u); return c.put(u, r); })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('shujaa-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.status === 200) { const copy = r.clone(); e.waitUntil(Promise.all([caches.open(CACHE), plain(copy)]).then(([c, p]) => c.put(e.request, p))); }
    return r;
  }).catch(() => saved(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
