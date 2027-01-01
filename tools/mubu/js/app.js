/* 暮卜先知 · 主程式（路由＋共用元件） */
const App = (() => {
  const modules = {};
  const order = [];
  let currentId = '';

  function register(mod) { modules[mod.id] = mod; order.push(mod.id); }
  function currentTitle() { return modules[currentId] ? modules[currentId].title : '占卜結果'; }

  const $main = () => document.getElementById('main');

  // ---------- 每日運勢卡 ----------
  function dailyCardHTML() {
    if (typeof AlmanacEngine === 'undefined' || typeof QIAN_DATA === 'undefined') return '';
    const n = new Date();
    const info = AlmanacEngine.info(n.getFullYear(), n.getMonth() + 1, n.getDate());
    if (!info.lunar) return '';
    const q = QIAN_DATA[info.jdn % QIAN_DATA.length]; // 每日一籤（依日期固定）
    const week = ['日', '一', '二', '三', '四', '五', '六'][n.getDay()];
    return `<div class="panel" style="margin-bottom:6px">
      <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center">
        <div style="text-align:center;min-width:120px">
          <div class="muted">${n.getFullYear()}/${n.getMonth() + 1}/${n.getDate()} 週${week}</div>
          <div style="font-size:26px;color:var(--navy);font-weight:700">${info.lunar.monthName}${info.lunar.dayName} ${info.phase.icon}</div>
          <div class="muted">${info.yp.name}年 ${info.dp.name}日</div>
          ${info.fests.length ? `<div style="color:var(--cinnabar);font-size:13px">${Icons.svg('festival')} ${info.fests.join('、')}</div>` : ''}
        </div>
        <div style="flex:1;min-width:220px">
          <div><span class="tag gold">${info.jc.name}日</span><span class="tag">沖${Ganzhi.SHENGXIAO[info.chongZhi]}</span><span class="tag ${info.xiuGood ? 'gold' : ''}">${info.xiu}宿</span></div>
          <div style="font-size:13.5px;margin-top:6px"><b style="color:var(--gold-deep)">宜</b> ${info.yi.filter(t => t !== '求醫').slice(0, 6).join('、') || '沒有特別適合的事'}<br><b style="color:var(--cinnabar)">忌</b> ${info.ji.filter(t => t !== '求醫').slice(0, 6).join('、') || '沒有特別要避的事'}</div>
        </div>
        <div style="flex:1;min-width:220px;border-left:1px dashed var(--panel-border);padding-left:18px">
          <div class="muted" style="font-size:12.5px">每日一籤（本站自寫） · 第${q.id}籤（${q.level}）</div>
          <div style="font-size:14.5px;letter-spacing:.08em;line-height:1.9">${(q.level === '下下' ? q.poem.slice(2) : q.poem.slice(0, 2)).join('，')}。</div>
          <a href="#/qian" style="color:var(--gold-deep);font-size:13px">想問事？誠心求一籤 →</a>
        </div>
      </div>
    </div>`;
  }

  // ---------- 頁尾（樣子在 street/kit.css 的 .sdf）----------
  const FOOT = `<footer class="sdf site-foot"><div class="sdf-in"><div class="sdf-id"><a class="sdf-brand" href="../../" title="回日落工作室首頁"><svg aria-hidden="true" viewBox="0 0 64 64"><clipPath id="sdf-logo"><circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#sdf-logo)"><rect width="64" height="64" fill="#1e3554"/><path d="M8 32v-2a24 22 0 0 1 48 0v2z" fill="#e8b84b"/><path d="M8 36h48v4H8zM12 44h40v4H12zM20 52h24v4H20z" fill="#ffffff"/><circle cx="32" cy="32" r="30.500" fill="none" stroke="#fff1d6" stroke-width="3"/></g></svg><span><b>日落工作室</b><small>Dayligone Studio</small></span></a><span class="sdf-sns"><a class="sdf-x" href="https://x.com/dayligonestudio" target="_blank" rel="noopener" aria-label="X" title="X"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/></svg></a><a class="sdf-ig" href="https://www.instagram.com/dayligonestudio/" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.1"><rect x="1.5" y="1.5" width="21" height="21" rx="6"/><circle cx="12" cy="12" r="4.9"/></g><circle cx="18" cy="6" r="1.4"/></svg></a><a class="sdf-th" href="https://www.threads.com/@dayligonestudio" target="_blank" rel="noopener" aria-label="Threads" title="Threads"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z"/></svg></a><a class="sdf-fb" href="https://www.facebook.com/dayligonestudio/" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.101 24v-8.289H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246V24z"/></svg></a></span></div><div class="sdf-more"><p>所有占卜結果僅供參考娛樂，人生方向由你自己掌握 ✦ 排盤在你的瀏覽器裡算，本站不留你的資料；只有按「AI 深度解讀」時才會送到 AI（預設是 Google）</p><p>暮卜先知　© 2025–2026 日落工作室</p></div></div></footer>`;

  // ---------- 首頁 ----------
  function renderHome() {
    const el = $main();
    el.innerHTML = `
      <header class="site">
        <span class="taiji" style="padding:4px;animation:none"><svg width="52" height="52" viewBox="0 0 64 64" aria-hidden="true"><clipPath id="mb-logo"><circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#mb-logo)"><rect width="64" height="64" fill="#2f5482"/><circle cx="32" cy="30" r="21" fill="#fff0b8"/><circle cx="41" cy="24" r="17.500" fill="#2f5482"/><path d="M44 13q1.500 8.500 10 10q-8.500 1.500-10 10q-1.500-8.500-10-10q8.500-1.500 10-10z" fill="#fff0b8"/><path d="M-4 68V53Q14 45 28 51T68 49V68z" fill="#14233a"/><circle cx="32" cy="32" r="30.500" fill="none" stroke="#2f5482" stroke-width="3"/></g></svg></span>
        <h1>暮卜先知</h1>
        <div class="sub">日暮觀星 · 未卜先知</div>
        <div class="free-badge">完全免費 · 無需註冊 · 排盤全在你的瀏覽器運算</div>
        <button type="button" class="st-clip" data-clip="media/intro.mp4" aria-haspopup="dialog" aria-label="看 30 秒介紹短片，有聲音"><span class="st-clip-face"><img src="media/intro-cover.webp" alt="" width="540" height="960" decoding="async"><span class="st-clip-play" aria-hidden="true"></span><span class="st-clip-label">30 秒<wbr>介紹</span></span></button>
      </header>
      ${dailyCardHTML()}
      <div class="menu-grid" id="menu"></div>
      ${FOOT}`;
    const menu = el.querySelector('#menu');
    for (const id of order) {
      const m = modules[id];
      const card = document.createElement('button');
      card.className = 'menu-card' + (m.wide ? ' wide' : '');
      card.innerHTML = `<span class="free-tag">免費</span><span class="icon">${m.icon}</span><h3>${m.title}</h3><p>${m.desc}</p>`;
      card.addEventListener('click', () => { location.hash = '#/' + id; });
      menu.appendChild(card);
    }
  }

  // ---------- 模組頁 ----------
  function renderModule(id) {
    const m = modules[id];
    if (!m) { location.hash = ''; return; }
    const el = $main();
    el.innerHTML = `
      <div class="module-view">
        <div class="topbar">
          <button class="btn-back">← 回首頁</button>
          <h2>${m.icon} ${m.title}</h2>
        </div>
        <div id="module-body"></div>
      </div>
      ${FOOT}`;
    el.querySelector('.btn-back').addEventListener('click', () => { location.hash = ''; });
    window.scrollTo(0, 0);
    const body = el.querySelector('#module-body'), open = () => { if (body.isConnected) m.render(body); };
    if (Deep.ready(id)) return open();
    body.innerHTML = '<div class="panel"><p class="muted">載入中</p></div>';
    Deep.load(id).then(open, () => {
      if (!body.isConnected) return;
      body.innerHTML = '<div class="panel"><p>這一頁的內容沒載到，可能是網路斷了一下。</p><button class="btn small" style="margin-top:10px">再試一次</button></div>';
      body.querySelector('button').addEventListener('click', () => renderModule(id));
    });
  }

  function route() {
    const h = location.hash.replace(/^#\/?/, '');
    currentId = modules[h] ? h : '';
    if (h && modules[h]) renderModule(h); else renderHome();
  }

  // ---------- 共用：出生資料表單 ----------
  // opts: {gender, time, city, noTime 可勾不知道時間, solar 可換真太陽時, custom:false 不給自訂經緯度, lunar 可填農曆, key 存在這台裝置的名稱}
  // html 放進頁面後呼叫 bind(root)；read(root) 讀出換算好的時間，填錯時顯示原因並回傳 null
  const cityOptions = (sel) => MUBU_CITIES.map((c, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${c[0]}</option>`).join('');
  function birthForm(opts = {}) {
    const wantGender = opts.gender !== false, wantTime = opts.time !== false;
    const custom = opts.custom !== false; // 自訂經緯度每一頁都能選，換頁才不會掉回台北
    const wantCity = wantTime && opts.city !== false, wantLunar = opts.lunar !== false;
    const LS = 'mubu.birth' + (opts.key ? '.' + opts.key : '');
    let v = { y: 1990, m: 1, d: 1, hh: 12, mi: 0, g: opts.defGender || 'M', c: 0, cal: 's' };
    try { v = { ...v, ...JSON.parse(localStorage.getItem(LS) || '{}') }; } catch (e) { /* 用預設值 */ }
    if (!(v.c >= -1 && v.c < MUBU_CITIES.length) || (v.c === -1 && !custom)) v.c = 0;
    const num = (cls, label, val, min, max, w) => `<div class="field"><label>${label}</label><input type="number" inputmode="numeric" class="${cls}" min="${min}" max="${max}" value="${val}" style="width:${w}px"></div>`;
    let html = `<div class="form-grid bf-grid">
      ${wantLunar ? `<div class="field"><label>曆別</label><select class="bf-cal"><option value="s">國曆</option><option value="l"${v.cal === 'l' ? ' selected' : ''}>農曆</option></select></div>` : ''}
      ${num('bf-y', '出生年（西元或民國）', v.y, 1, 2100, 110)}${num('bf-m', '月', v.m, 1, 12, 70)}${num('bf-d', '日', v.d, 1, 31, 70)}
      ${wantLunar ? `<div class="field bf-leapbox" style="display:none"><label>閏月</label><select class="bf-leap"><option value="">不是</option><option value="1"${v.leap ? ' selected' : ''}>閏月</option></select></div>` : ''}`;
    if (wantTime) html += `
      ${num('bf-h bf-time', '時（0-23）', v.hh, 0, 23, 80)}${num('bf-mi bf-time', '分', v.mi, 0, 59, 70)}`;
    if (wantGender) html += `
      <div class="field"><label>性別</label><select class="bf-g" style="width:80px">
        <option value="M">男</option><option value="F"${v.g === 'F' ? ' selected' : ''}>女</option></select></div>`;
    if (wantCity) html += `
      <div class="field"><label>出生地</label><select class="bf-c">${cityOptions(v.c)}${custom ? `<option value="-1"${v.c === -1 ? ' selected' : ''}>自訂經緯度…</option>` : ''}</select></div>`;
    if (wantCity && custom) html += [['bf-lat', '緯度', v.lat ?? 25.04, 90], ['bf-lon', '經度', v.lon ?? 121.51, 90], ['bf-tz', '時區(UTC+)', v.tz ?? 8, 80]]
      .map(([k, l, x, w]) => `<div class="field bf-custom" style="display:none"><label>${l}</label><input class="${k}" type="number" step="any" value="${esc(x)}" style="width:${w}px"></div>`).join('');
    html += `</div>
      ${wantTime && opts.noTime ? `<label class="bf-check"><input type="checkbox" class="bf-no"${v.no ? ' checked' : ''}> 不知道出生時間</label>` : ''}
      <div class="bf-note" aria-live="polite"></div><div class="bf-err" role="alert"></div>`;

    let flags = { solar: !!v.solar, late: !!v.late };
    // 讀欄位；err 是要顯示給使用者看的原因
    function parse(root) {
      const q = (c) => root.querySelector(c), n = (c, def) => { const e = q(c); return e ? (e.value.trim() === '' ? NaN : +e.value) : def; };
      const r = { cal: q('.bf-cal') ? q('.bf-cal').value : 's', m: n('.bf-m'), d: n('.bf-d'), hh: n('.bf-h', 12), mi: n('.bf-mi', 0), leap: !!(q('.bf-leap') && q('.bf-leap').value), g: q('.bf-g') ? q('.bf-g').value : v.g, no: !!(q('.bf-no') && q('.bf-no').checked), c: q('.bf-c') ? +q('.bf-c').value : 0 };
      const iy = n('.bf-y');
      r.roc = iy >= 1 && iy <= 189; r.y = r.roc ? iy + 1911 : iy;
      const int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
      const err = (sel, t) => ({ ...r, err: t, at: sel });
      if (!int(r.y, 1901, 2099)) return err('.bf-y', '出生年請填西元 1901 到 2099，或民國年。');
      if (!int(r.m, 1, 12)) return err('.bf-m', '月份請填 1 到 12。');
      if (r.no) { r.hh = 12; r.mi = 0; }
      if (!int(r.hh, 0, 23)) return err('.bf-h', '小時請填 0 到 23，晚上 8 點是 20。');
      if (!int(r.mi, 0, 59)) return err('.bf-mi', '分鐘請填 0 到 59。');
      if (r.cal === 'l') {
        const t = int(r.d, 1, 30) && Birth.fromLunar(r.y, r.m, r.d, r.leap);
        if (!t) return err('.bf-d', r.leap ? `農曆 ${r.y} 年沒有閏 ${r.m} 月 ${r.d || ''} 日。` : `農曆 ${r.y} 年 ${r.m} 月沒有 ${r.d || '這個'} 日。`);
        r.sol = t;
      } else {
        if (!int(r.d, 1, 31) || !Birth.validDate(r.y, r.m, r.d)) return err('.bf-d', `${r.y} 年 ${r.m} 月沒有 ${Number.isNaN(r.d) ? '這個' : r.d} 日。`);
        r.sol = { y: r.y, m: r.m, d: r.d };
      }
      if (r.c === -1) {
        r.lat = n('.bf-lat'); r.lon = n('.bf-lon'); r.tz = n('.bf-tz');
        if (!(Math.abs(r.lat) <= 90)) return err('.bf-lat', '緯度請填 -90 到 90。');
        if (!(Math.abs(r.lon) <= 180)) return err('.bf-lon', '經度請填 -180 到 180。');
        if (!(r.tz >= -12 && r.tz <= 14)) return err('.bf-tz', '時區請填 -12 到 14。');
        r.city = ['自訂', r.lat, r.lon, r.tz];
      } else r.city = MUBU_CITIES[r.c];
      return r;
    }
    const build = (r) => {
      const solar = !!(opts.solar && flags.solar && !r.no), late = !!(opts.late !== false && flags.late && !r.no);
      return Birth.convert({ ...r.sol, hh: r.hh, mi: r.mi }, r.city, { solar, late });
    };
    // 排盤時間跟填的不一樣時，說明原因
    function why(r, c) {
      const t = [];
      if (r.no) {
        const mp = (h, i) => Ganzhi.monthPillar(r.sol.y, r.sol.m, r.sol.d, h, i).n;
        if (opts.late !== false && mp(0, 0) !== mp(23, 59)) t.push(Ganzhi.yearPillar(r.sol.y, r.sol.m, r.sol.d, 0, 0).n !== Ganzhi.yearPillar(r.sol.y, r.sol.m, r.sol.d, 23, 59).n ? '這天剛好立春，時間不詳時年柱、月柱和生肖都可能不一樣' : '這天剛好換節氣，時間不詳時月柱可能差一個月');
        return t;
      }
      if (c.shifted) t.push(`${c.raw.y < 1946 && c.city[4] === 'Asia/Taipei' ? '當時台灣用日本時間' : '當時是日光節約時間'}，鐘快 ${c.shifted / 60} 小時，換回 ${Birth.hm(c.std)}${c.std.d !== c.raw.d ? '（前一天）' : ''}`);
      return t;
    }
    function refresh(root) {
      const r = parse(root), note = root.querySelector('.bf-note');
      root.querySelectorAll('.bf-custom').forEach(e => { e.style.display = r.c === -1 ? '' : 'none'; });
      root.querySelectorAll('.bf-time').forEach(e => { e.disabled = r.no; });
      const lb = root.querySelector('.bf-leapbox'); if (lb) lb.style.display = r.cal === 'l' ? '' : 'none';
      root.querySelector('.bf-err').textContent = '';
      if (r.err) { note.innerHTML = ''; return; }
      const c = build(r), lines = [];
      if (r.cal === 'l') lines.push(`國曆 ${r.sol.y}/${r.sol.m}/${r.sol.d}`);
      else if (r.roc) lines.push(`西元 ${r.y} 年`);
      lines.push(...why(r, c));
      if (r.c === -1) lines.push('自訂地點不會自動換日光節約時間，當時有撥快的話，請先減 1 小時再填');
      let h = lines.length ? `<p>${lines.join('。')}。</p>` : '';
      if (opts.solar && !r.no && (c.solarDiffers || flags.solar)) h += `<label class="bf-check"><input type="checkbox" class="bf-solar"${flags.solar ? ' checked' : ''}> 改用真太陽時 ${Birth.hm(c.solar)} 排盤${c.solarDiffers ? '（時辰會不同）' : ''}</label>`;
      if (opts.late !== false && !r.no && wantTime && c.hh === 23) h += `<label class="bf-check"><input type="checkbox" class="bf-late"${flags.late ? ' checked' : ''}> 晚上 11 點後算隔天</label><p class="muted">沒勾：日柱算當天，時柱用隔天的子時。</p>`;
      note.innerHTML = h;
      for (const k of ['solar', 'late']) { const e = note.querySelector('.bf-' + k); if (e) e.addEventListener('change', () => { flags[k] = e.checked; refresh(root); }); }
    }
    return {
      html,
      bind(root) {
        root.querySelectorAll('.bf-grid input, .bf-grid select, .bf-no').forEach(e => e.addEventListener(e.tagName === 'INPUT' && e.type !== 'checkbox' ? 'input' : 'change', () => refresh(root)));
        refresh(root);
      },
      read(root) {
        const r = parse(root), eb = root.querySelector('.bf-err');
        eb.textContent = r.err || '';
        if (r.err) { const f = root.querySelector(r.at); if (f) f.focus(); return null; }
        const c = build(r);
        try { localStorage.setItem(LS, JSON.stringify({ y: r.y, m: r.m, d: r.d, hh: +(root.querySelector('.bf-h') || { value: v.hh }).value, mi: +(root.querySelector('.bf-mi') || { value: v.mi }).value, g: r.g, c: r.c, cal: r.cal, leap: r.leap, no: r.no, lat: r.lat, lon: r.lon, tz: r.tz, ...flags })); } catch (e) { /* 無痕模式存不了就算了 */ }
        const notes = why(r, c);
        if (opts.solar && flags.solar && !r.no) notes.push(`用真太陽時 ${Birth.hm(c.solar)} 排盤`);
        if (c.late) notes.push('晚上 11 點後算隔天');
        const w = c.raw;
        return {
          ...c, gender: r.g, noHour: r.no, cityName: r.city[0], lat: r.city[1], lon: r.city[2], notes,
          label: `國曆 ${w.y}/${w.m}/${w.d}${r.no ? '（時間不詳）' : ` ${Birth.hm(w)}`}`
        };
      }
    };
  }

  // 上次在這台裝置填過的生日（換成國曆），沒有就回傳 null
  function savedBirth() {
    try {
      const v = JSON.parse(localStorage.getItem('mubu.birth') || 'null');
      if (!v) return null;
      return v.cal === 'l' ? (Birth.fromLunar(v.y, v.m, v.d, v.leap) || null) : { y: v.y, m: v.m, d: v.d };
    } catch (e) { return null; }
  }

  // ---------- 共用：起課時間（現在或指定） ----------
  function whenField() {
    return {
      html: `<div class="field"><label>起課時間</label><select class="wf-k"><option value="">現在</option><option value="1">指定時間</option></select></div>
        <div class="field wf-box" style="display:none"><label>日期時間</label><input type="datetime-local" class="wf-t" min="1901-01-01T00:00" max="2099-12-31T23:59"></div>`,
      bind(root) {
        const k = root.querySelector('.wf-k'), t = root.querySelector('.wf-t');
        k.addEventListener('change', () => {
          root.querySelector('.wf-box').style.display = k.value ? '' : 'none';
          if (k.value && !t.value) { const n = new Date(); t.value = new Date(n - n.getTimezoneOffset() * 60000).toISOString().slice(0, 16); }
        });
      },
      read(root) {
        const k = root.querySelector('.wf-k'), t = root.querySelector('.wf-t');
        let date = new Date();
        if (k.value) { const x = new Date(t.value); if (!Number.isNaN(x.getTime()) && x.getFullYear() >= 1901 && x.getFullYear() <= 2099) date = x; else { t.focus(); return null; } }
        const m = Birth.moment(date);
        return { ...m, date, text: `${m.y}/${m.m}/${m.d} ${Birth.hm(m)}` };
      }
    };
  }

  // 使用者打的字放進畫面前先跳脫
  function esc(t) { return String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

  function aspectGrid(pairs) {
    return `<div class="aspect-grid">${pairs.map(([k, v]) => `<div class="aspect"><b>${k}</b>${v}</div>`).join('')}</div>`;
  }

  function fortuneClass(level) {
    if (/上|吉|大吉/.test(level) && !/不/.test(level)) return 'good';
    if (/凶|下/.test(level)) return 'bad';
    return 'mid';
  }

  // ---------- 啟動 ----------
  function init() {
    // 設定按鈕
    const fab = document.createElement('button');
    fab.className = 'settings-fab';
    fab.innerHTML = `${Icons.svg('settings')} 設定`;
    fab.addEventListener('click', () => AI.openSettings());
    document.body.appendChild(fab);

    window.addEventListener('hashchange', route);
    route();

    // PWA：註冊 Service Worker（離線可用）
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(() => { /* 靜默失敗 */ });
    }
  }

  return { register, init, birthForm, whenField, savedBirth, cityOptions, esc, aspectGrid, fortuneClass, currentTitle };
})();
window.App = App;

document.addEventListener('DOMContentLoaded', App.init);
