// Lets people reopen pages without internet. Always tries the network first, so updates show straight away.
const CACHE = 'shujaa-1';
const CORE = ["index.html", "About.html", "Program.html", "Impact_Advocacy.html", "Fund.html", "Support.html", "Session.html", "Tools.html", "assets/tools.js", "Brave_step.html", "assets/step.js", "Review_2026.html", "Learn.html", "Stories.html", "Kiswahili.html", "What%27s_haemo.html", "Self_advocacy_skills.html", "Mental_health%26coping.html", "Family_dynamics.html", "Stigma%26misconceptions.html", "assets/site.css", "assets/site.js", "assets/config.js", "assets/session.js", "assets/favicon.svg", "assets/fonts/atkinson-400.woff2", "assets/fonts/atkinson-700.woff2", "assets/fonts/bricolage-grotesque.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('shujaa-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.status === 200) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
