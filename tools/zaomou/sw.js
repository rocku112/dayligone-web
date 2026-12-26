/* 早謀遠算 · Service Worker
   network-first：有網路時一律取最新版、順便更新快取；離線時才用快取。
   不用 stale-while-revalidate，避免新舊版本的 ES module 混用而載入失敗。 */
const CACHE = 'zaomou-v12';
const PRECACHE = [
  './', 'index.html', 'app.html', 'easy.html', 'zitui.html', 'manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png',
  'css/app.css', 'css/landing.css', 'css/easy.css',
  'js/app.js', 'js/engine.js', 'js/state.js', 'js/data.js', 'js/charts.js', 'js/landing.js', 'js/easy.js', 'js/zitui.js',
  '../../street/kit.css', '../../street/zaomou.css', '../../street/sign.woff2', '../../street/sign-zaomou.woff2', '../../street/sky.svg', '../../street/sun.svg', '../../street/ridge.svg', '../../street/ridge-plain.svg', '../../street/shop-zaomou.svg', '../../street/front-zaomou.svg', '../../street/awning-zaomou.svg', '../../street/sky-night.svg', '../../street/sun-night.svg', '../../street/ridge-night.svg', '../../street/ridge-plain-night.svg',
];

self.addEventListener('install', (e) => {
  // 不經過瀏覽器自己的 10 分鐘快取，不然新頁面會配到舊樣式
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('zaomou-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameOrigin && !isFont) return;
  if (url.pathname.endsWith('.mp4')) return; // 介紹短片不進離線快取，直接走網路
  e.respondWith(
    fetch(req, sameOrigin ? { cache: 'no-cache' } : undefined).then((res) => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone(); // 必須在回傳前複製，頁面讀走 body 後就不能再 clone
        caches.open(CACHE).then((c) => c.put(sameOrigin ? url.origin + url.pathname : req, copy)); // 不含 ?v=，同一個檔只留一份
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: sameOrigin }).then((hit) => hit || (req.mode === 'navigate' ? caches.match('app.html') : Response.error()))),
  );
});
