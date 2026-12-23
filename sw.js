// نقاء — يعمل بدون إنترنت.
// عند رفع نسخة جديدة من index.html غيّري رقم الإصدار هنا (v3 ثم v4 ...).
const CACHE = 'naqaa-v4';
const SHELL = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  // نجلب أحدث نسخة من الخادم مباشرة (لا من ذاكرة المتصفح)
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))));
  // أول تثبيت يعمل فورًا؛ أما التحديث فينتظر ضغط «تحديث الآن»
  if (!self.registration.active) self.skipWaiting();
});

self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  // لا نخزّن طلبات العدّاد والملاحظات؛ فقط ملفات التطبيق والخطوط
  if (u.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => {
      if (r && (r.ok || r.type === 'opaque')) c.put(e.request, r.clone());
      return r;
    }).catch(() => hit || (e.request.mode === 'navigate' ? c.match('./index.html') : undefined));
    return hit || net;
  }));
});
