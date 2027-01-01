/* 暮卜先知 · Service Worker（stale-while-revalidate：先回快取秒開，背景更新） */
const CACHE = 'mubu-v88';
const PRECACHE = [
  './', 'index.html', 'css/style.css', 'css/more.css', 'icon.svg', 'manifest.webmanifest',
  '../../street/kit.css', '../../street/mubu.css', '../../street/sign.woff2', '../../street/sign-mubu.woff2', '../../street/sky.svg', '../../street/sun.svg', '../../street/ridge.svg', '../../street/ridge-plain.svg', '../../street/shop-mubu.svg', '../../street/front-mubu.svg', '../../street/awning-mubu.svg', '../../street/clip.css', '../../street/clip.js', 'media/intro-cover.webp',
  'js/core/icons.js', 'js/core/astro.js', 'js/core/ganzhi.js', 'js/core/birth.js', 'js/core/ai.js', 'js/core/extras.js', 'js/core/insight.js', 'js/core/deep.js',
  'js/data/hexagram-data.js', 'js/data/tarot-data.js', 'js/data/qian-data.js', 'js/data/name-chars.js', 'js/data/name-premium.js', 'js/data/name-mainland.js', 'js/data/name-korean.js', 'js/data/name-singles.js', 'js/data/name-themes.js', 'js/data/name-freq.js', 'js/data/name-taiwan.js', 'js/data/kangxi-strokes.js', 'js/data/cities.js', 'js/data/vsop87d.js', 'js/data/yao-data.js', 'js/data/astro-text.js', 'js/data/ziwei-text.js', 'js/data/rarity.js', 'js/core/xieji.js',
  'js/deep/meihua.js', 'js/deep/bazi.js', 'js/deep/tarot.js', 'js/deep/astrology.js', 'js/deep/xiaoliuren.js', 'js/deep/ziwei.js', 'js/deep/qimen.js', 'js/deep/qian.js', 'js/deep/almanac.js', 'js/deep/zeri.js', 'js/deep/liuyao.js', 'js/deep/daliuren.js', 'js/deep/fortune.js', 'js/deep/numerology.js', 'js/deep/naming.js', 'js/deep/namematch.js', 'js/deep/hehun.js', 'js/deep/synastry.js', 'js/deep/combo.js',
  'js/app.js',
  'js/modules/meihua.js', 'js/modules/bazi.js', 'js/modules/tarot.js', 'img/tarot/back.webp', 'img/tarot/window.webp',
  'js/modules/astrology.js', 'js/modules/xiaoliuren.js', 'js/modules/ziwei.js',
  'js/modules/qimen.js', 'js/modules/qian.js', 'js/modules/almanac.js', 'js/modules/zeri.js',
  'js/modules/liuyao.js', 'js/modules/daliuren.js', 'js/modules/fortune.js', 'js/modules/numerology.js',
  'js/modules/naming.js', 'js/modules/namematch.js', 'js/modules/hehun.js', 'js/modules/synastry.js',
  'js/modules/combo.js'
];

self.addEventListener('install', (e) => {
  // 不經過瀏覽器自己的 10 分鐘快取，不然新頁面會配到舊樣式
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // API 呼叫等不快取
  if (url.pathname.endsWith('.mp4')) return; // 會動的牌面和介紹短片分段載入，交給瀏覽器自己處理
  e.respondWith(
    caches.open(CACHE).then(async (c) => {
      const cached = await c.match(e.request, { ignoreSearch: true });
      if (cached && url.pathname.includes('/img/tarot/')) return cached; // 牌圖不會變，看過就不再抓
      const fetched = fetch(e.request, { cache: 'no-cache' }).then((res) => {
        if (res.ok) c.put(url.origin + url.pathname, res.clone()); // 不含 ?v=，同一個檔只留一份
        return res;
      }).catch(() => cached);
      return cached || fetched;
    })
  );
});
