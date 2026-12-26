// 店門口立牌的介紹短片：按下去才下載、才播；關掉就停。
(function () {
  var btn, box, video, err;
  function build() {
    box = document.createElement('dialog');
    box.className = 'st-clip-box';
    box.setAttribute('aria-label', '介紹短片');
    box.innerHTML = '<button type="button" class="st-clip-x">關閉</button><p class="st-clip-err" role="alert" hidden>影片載不下來，關掉再按一次試試。</p><video controls playsinline preload="none"></video>';
    video = box.querySelector('video');
    err = box.querySelector('.st-clip-err');
    video.poster = btn.querySelector('img').src;
    video.addEventListener('error', function () { err.hidden = false; });
    box.addEventListener('click', function (e) { if (e.target === box || e.target.closest('.st-clip-x')) { video.pause(); box.close(); } });
    box.addEventListener('keydown', function (e) { e.stopPropagation(); });   // 別讓頁面自己的快捷鍵搶走空白鍵和方向鍵
    box.addEventListener('cancel', function () { video.pause(); });   // Esc、手機的返回
    box.addEventListener('close', function () { video.pause(); });
    document.body.appendChild(box);
  }
  // 掛在整頁上：暮卜先知的首頁是程式畫的，換頁回來立牌會重畫
  document.addEventListener('click', function (e) {
    btn = e.target.closest && e.target.closest('.st-clip');
    if (!btn) return;
    if (!window.HTMLDialogElement) { location.href = btn.dataset.clip; return; }
    if (!box) build();
    if (!video.src || video.error) { err.hidden = true; video.src = btn.dataset.clip; }
    if (video.ended) video.currentTime = 0;
    box.showModal();
    video.focus({ preventScroll: true });   // 空白鍵是暫停，不是關閉
    var p = video.play();
    if (p) p.catch(function () {});   // 瀏覽器不讓自動開始時，控制列還在，自己按播放
  });
})();
