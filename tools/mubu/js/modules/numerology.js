/* 暮卜先知 · 數字能量（生命靈數＋手機號碼八星磁場） */
(() => {
  // ---------- 生命靈數（畢達哥拉斯系統） ----------
  const LIFE_PATH = {
    1: { name: '開創者', trait: '獨立自主、有領導力與開創精神，目標明確、行動力強。', challenge: '易固執、過於自我，學習傾聽與合作是課題。', career: '創業、領導、開拓性職務。' },
    2: { name: '協調者', trait: '溫和敏感、善解人意，是天生的協調者與合作夥伴。', challenge: '易優柔寡斷、依賴他人，需建立自信與界線。', career: '幕僚、公關、諮商、團隊協作。' },
    3: { name: '表現者', trait: '樂觀開朗、富創造力與表達力，社交魅力十足。', challenge: '易三分鐘熱度、逃避深度，需要專注與紀律。', career: '創作、演藝、行銷、教學。' },
    4: { name: '建構者', trait: '務實穩重、有紀律與執行力，是可靠的築基者。', challenge: '易固守成規、缺乏彈性，學習變通與放鬆。', career: '工程、財會、管理、技術專業。' },
    5: { name: '自由者', trait: '好奇多變、熱愛自由與冒險，適應力強、多才多藝。', challenge: '易善變、缺乏定性，需要在自由中找到承諾。', career: '業務、旅遊、媒體、多元斜槓。' },
    6: { name: '守護者', trait: '有責任感、重視家庭與愛，樂於付出與照顧他人。', challenge: '易過度犧牲、控制欲強，學習照顧自己。', career: '教育、醫護、服務、家庭事業。' },
    7: { name: '探索者', trait: '善於思考、追求真理與內在，具研究與洞察天賦。', challenge: '易孤僻多疑、想太多，需要與人連結。', career: '研究、學術、心靈、專業技術。' },
    8: { name: '權威者', trait: '企圖心強、重視成就與物質，具商業與管理才能。', challenge: '易工作狂、看重權力，學習平衡與慷慨。', career: '商業、金融、企業經營、投資。' },
    9: { name: '博愛者', trait: '理想主義、慈悲寬容，關懷群體、有藝術氣質。', challenge: '易情緒化、不切實際，學習務實與放下。', career: '公益、藝術、教育、助人工作。' },
    11: { name: '啟發者（大師數）', trait: '直覺敏銳、富靈性與感召力，是理想的啟發者。', challenge: '敏感易緊張，需將高頻能量落地實踐。', career: '心靈導師、創作、療癒、啟發性工作。' },
    22: { name: '建造大師（大師數）', trait: '兼具理想與實踐力，能把宏大願景化為現實。', challenge: '壓力極大，需相信自己並穩步實現。', career: '大型專案、社會工程、跨界整合。' },
    33: { name: '大愛導師（大師數）', trait: '無私奉獻、以愛服務眾生，具高度療癒與教化力。', challenge: '易背負過重，需先充滿自己才能給予。', career: '教育、公益、心靈導師、大愛志業。' }
  };
  function digitSum(n) { return String(n).split('').reduce((a, c) => a + (+c || 0), 0); }
  function reduceNum(n) {
    while (n > 9 && n !== 11 && n !== 22 && n !== 33) n = digitSum(n);
    return n;
  }
  function lifePath(y, m, d) {
    const total = digitSum(y) + digitSum(m) + digitSum(d);
    const lp = reduceNum(total);
    const birthNum = reduceNum(d); // 生日數（天賦）
    return { lp, birthNum, total };
  }

  // 流年數：出生月日加上那一年，加到個位數，九年一輪
  const personalYear = (year, m, d) => { let n = digitSum(year) + digitSum(m) + digitSum(d); while (n > 9) n = digitSum(n); return n; };
  const YEAR_TEXT = {
    1: ['開頭', '新工作、新計畫適合今年開始。想做很久的事，先做第一步。'],
    2: ['等待與合作', '進度慢是正常的，把關係顧好，合作的事會慢慢成形。'],
    3: ['表現', '人緣和創意都好，適合曝光、社交、作品發表。錢要抓緊。'],
    4: ['打基礎', '工作量大，適合考證照、存錢、整理健康，不適合冒險。'],
    5: ['變動', '搬家、轉職、旅行的機會多。變之前先留好退路。'],
    6: ['家庭與責任', '重心容易放在家裡。結婚、買房看你自己的狀況，不用趕。'],
    7: ['沉澱', '適合進修、想清楚下一步，大筆錢的決定多想幾天、多問人。'],
    8: ['收成', '事業和財運最明顯的一年，該談的薪水和案子去談。'],
    9: ['收尾', '結束不合適的事，清理人和物，為下一輪騰出空間。']
  };
  // 生日九宮格：哪些數字出現過、連成哪幾條線
  const NUM_MEAN = { 1: '獨立、主見', 2: '合作、敏感', 3: '表達、創意', 4: '務實、秩序', 5: '自由、方向', 6: '照顧、責任', 7: '思考、好運', 8: '執行、商業', 9: '理想、服務' };
  const LINES = [
    ['123', '藝術線', '有創意和表達天分'], ['456', '組織線', '做事有條理，會安排'], ['789', '貴人線', '常有人幫，容易有機會'],
    ['147', '物質線', '務實，重視實際收穫'], ['258', '情感線', '重感情，會表達心意'], ['369', '智慧線', '腦筋快，想得遠'],
    ['159', '事業線', '意志堅定，會做到底'], ['357', '人緣線', '會溝通，人緣好']
  ];
  function grid(y, m, d) {
    const c = {}; `${y}${m}${d}`.split('').forEach(x => { if (x !== '0') c[x] = (c[x] || 0) + 1; });
    return { c, lines: LINES.filter(l => l[0].split('').every(x => c[x])), miss: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(x => !c[x]) };
  }

  // ---------- 手機號碼八星磁場（號碼能量學） ----------
  const FIELD = {
    天醫: { luck: '吉', k: '財富・貴人・細心', d: '天醫磁場主錢財與貴人，心思細膩、財運順，人緣佳。' },
    延年: { luck: '吉', k: '領導・專業・毅力', d: '延年磁場主專業與領導，做事有始有終、責任心強。' },
    生氣: { luck: '吉', k: '貴人・樂觀・順遂', d: '生氣磁場主樂觀順遂，逢凶化吉、少煩惱、人緣好。' },
    伏位: { luck: '小吉', k: '蓄勢・穩定・專注', d: '伏位磁場主穩定與耐性，蓄勢待發、專注持久，但較保守。' },
    絕命: { luck: '凶', k: '波動・投資・大起大落', d: '絕命磁場主極端與冒險，聰明果決但情緒起伏、易大起大落。' },
    五鬼: { luck: '凶', k: '聰明・變動・不安', d: '五鬼磁場主聰明多變，才華洋溢但心緒不定、易招是非。' },
    六煞: { luck: '凶', k: '桃花・人際・情感糾纏', d: '六煞磁場主人際與桃花，感情豐富但易糾纏、為情所困。' },
    禍害: { luck: '凶', k: '口舌・是非・勞碌', d: '禍害磁場主口才與是非，能言善道但易有口角、身心勞碌。' }
  };
  // 兩位數字組合 → 磁場（河洛八星配對，含反序）
  const PAIR = {};
  const addPairs = (field, arr) => arr.forEach(p => { PAIR[p] = field; PAIR[p[1] + p[0]] = field; });
  addPairs('天醫', ['13', '68', '94', '72']);
  addPairs('延年', ['19', '87', '34', '26']);
  addPairs('生氣', ['14', '67', '93', '28']);
  addPairs('禍害', ['17', '89', '46', '23']);
  addPairs('六煞', ['16', '47', '38', '29']);
  addPairs('五鬼', ['18', '97', '36', '24']);
  addPairs('絕命', ['12', '96', '84', '37']);
  ['11', '22', '33', '44', '66', '77', '88', '99'].forEach(p => PAIR[p] = '伏位');

  function analyzePhone(raw) {
    const digits = raw.replace(/\D/g, '').replace(/^886(?=9\d{8}$|[2-8]\d{7,8}$)/, '0');
    if (digits.length < 4) return null;
    // 相鄰兩兩配對；0 和 5 本身不成磁場，夾在中間時往後找下一個數字配：有 5 力量加強，有 0 力量藏起來
    const pairs = [];
    const solid = [...digits].map((x, i) => [x, i]).filter(([x]) => x !== '0' && x !== '5');
    for (let i = 0; i < solid.length - 1; i++) {
      const [a, ia] = solid[i], [b, ib] = solid[i + 1];
      const mid = digits.slice(ia + 1, ib);
      pairs.push({ pair: digits.slice(ia, ib + 1), field: PAIR[a + b], note: mid.includes('5') && mid.includes('0') ? '有強有弱' : mid.includes('5') ? '加強' : mid.includes('0') ? '藏起來' : '' });
    }
    if (!pairs.length) return null;
    const tally = {};
    pairs.forEach(p => { if (p.field) tally[p.field] = (tally[p.field] || 0) + 1; });
    const goodCount = Object.entries(tally).filter(([f]) => ['天醫', '延年', '生氣', '伏位'].includes(f)).reduce((a, [, v]) => a + v, 0);
    const badCount = Object.entries(tally).filter(([f]) => ['絕命', '五鬼', '六煞', '禍害'].includes(f)).reduce((a, [, v]) => a + v, 0);
    // 末四碼權重最大（磁場學重尾數）
    const tail = pairs.slice(-3);
    const dominant = Object.entries(tally).sort((a, b) => b[1] - a[1])[0];
    const dominants = Object.keys(tally).filter(f => tally[f] === dominant[1]); // 一樣多就都列
    const score = Math.max(10, Math.min(98, 55 + (goodCount - badCount) * 7 + (tail.filter(p => p.field && ['天醫', '延年', '生氣', '伏位'].includes(p.field)).length) * 4));
    return { digits, pairs, tally, goodCount, badCount, dominant, dominants, score, tail };
  }

  window.NumberEngine = { analyzePhone };

  function render(el) {
    const sv = App.savedBirth() || { y: 1995, m: 1, d: 1 };
    el.innerHTML = `
      <div class="panel">
        <div class="form-grid" style="margin-bottom:8px">
          <div class="field"><label>模式</label>
            <select id="nu-mode"><option value="life">生命靈數（西方）</option><option value="phone">手機號碼能量（八星磁場）</option></select></div>
        </div>
        <div id="nu-life-in">
          <div class="form-grid">
            <div class="field"><label>國曆生日 年</label><input type="number" id="nu-y" min="1901" max="2099" value="${sv.y}" style="width:100px"></div>
            <div class="field"><label>月</label><input type="number" id="nu-m" min="1" max="12" value="${sv.m}" style="width:64px"></div>
            <div class="field"><label>日</label><input type="number" id="nu-d" min="1" max="31" value="${sv.d}" style="width:64px"></div>
          </div>
        </div>
        <div id="nu-phone-in" style="display:none">
          <div class="field"><label>手機或電話號碼（只填數字）</label>
            <input id="nu-phone" style="width:220px" inputmode="numeric"></div>
        </div>
        <button class="btn" id="nu-go" style="margin-top:14px">${Icons.svg('numerology')} 分析</button>
        <p class="muted" style="margin-top:8px">生命靈數＝出生年月日數字相加至個位（含大師數 11/22/33；也有人年、月、日分開加，大師數會不同）；手機能量依河洛八星磁場配對，末碼影響最大。</p>
      </div>
      <div id="nu-result"></div>`;

    const modeSel = el.querySelector('#nu-mode');
    modeSel.addEventListener('change', () => {
      el.querySelector('#nu-life-in').style.display = modeSel.value === 'life' ? '' : 'none';
      el.querySelector('#nu-phone-in').style.display = modeSel.value === 'phone' ? '' : 'none';
    });

    el.querySelector('#nu-go').addEventListener('click', () => {
      const resEl = el.querySelector('#nu-result');
      resEl.innerHTML = '';
      if (modeSel.value === 'life') {
        const y = +el.querySelector('#nu-y').value, m = +el.querySelector('#nu-m').value, d = +el.querySelector('#nu-d').value;
        if (!(y >= 1901 && y <= 2099) || !Birth.validDate(y, m, d)) { resEl.innerHTML = '<div class="panel result"><p style="color:var(--cinnabar)">日期不對，請檢查一下。</p></div>'; return; }
        const r = lifePath(y, m, d);
        const gr = grid(y, m, d), ty = new Date().getFullYear();
        const years = [ty, ty + 1].map(yy => [yy, personalYear(yy, m, d)]);
        const info = LIFE_PATH[r.lp];
        const bInfo = LIFE_PATH[r.birthNum];
        const div = document.createElement('div');
        div.innerHTML = `<div class="panel result">
          <div style="text-align:center">
            <div class="muted">${y}/${m}/${d} · 數字相加 ${r.total} →</div>
            <div style="font-size:52px;color:var(--navy);font-weight:700;line-height:1.3">${r.lp}</div>
            <div style="font-size:19px;color:var(--gold-deep)">生命靈數・${info.name}</div>
          </div>
          <hr class="divider">
          ${App.aspectGrid([['天賦特質', info.trait], ['人生課題', info.challenge], ['適合方向', info.career], [`生日數 ${r.birthNum}（先天天賦）`, bInfo.trait]])}
          <h4>今年和明年</h4>
          ${App.aspectGrid(years.map(([yy, n]) => [`${yy} 年・流年數 ${n}・${YEAR_TEXT[n][0]}`, YEAR_TEXT[n][1]]))}
          <h4>生日九宮格</h4>
          <div class="nu-grid">${[3, 6, 9, 2, 5, 8, 1, 4, 7].map(n => `<div class="${gr.c[n] ? 'on' : ''}"><b>${n}</b><span>${gr.c[n] ? '●'.repeat(gr.c[n]) : '—'}</span></div>`).join('')}</div>
          ${gr.lines.length ? `<p>${gr.lines.map(l => `<b>${l[1]}</b>（${l[0].split('').join('-')}）：${l[2]}`).join('<br>')}</p>` : '<p>沒有連成線，優點比較分散，做事靠後天練習。</p>'}
          ${gr.miss.length ? `<p class="muted">生日裡沒有 ${gr.miss.map(n => `${n}（${NUM_MEAN[n]}）`).join('、')}，這些可以多練習。</p>` : ''}
          <p class="muted" style="margin-top:10px">※ 流年數九年一輪，從國曆 1 月 1 日算起。</p>
        </div>`;
        resEl.appendChild(div);
        AI.attach(div.querySelector('.panel'), () =>
          `請以生命靈數（西方數字學）深度解讀。
生日：${y}/${m}/${d}，生命靈數 ${r.lp}（${info.name}），生日數 ${r.birthNum}。
流年數：${years.map(([yy, n]) => `${yy} 年 ${n}`).join('、')}；生日九宮格連線：${gr.lines.map(l => l[1]).join('、') || '無'}；缺數：${gr.miss.join('、') || '無'}。
請分析：1) 核心性格與天賦 2) 人生主要課題與盲點 3) 事業與財富傾向 4) 感情與人際模式 5) 給這個生命靈數的成長建議。`);
        return;
      }
      // 手機
      const raw = el.querySelector('#nu-phone').value;
      const r = analyzePhone(raw);
      if (!r) { resEl.innerHTML = '<div class="panel result"><p style="color:var(--cinnabar)">號碼至少要有 4 個數字，而且要有兩個以上不是 0 和 5。</p></div>'; return; }
      const color = r.score >= 70 ? 'var(--gold-deep)' : r.score >= 45 ? 'var(--ink-dim)' : 'var(--cinnabar)';
      const div = document.createElement('div');
      div.innerHTML = `<div class="panel result">
        <div style="text-align:center">
          <div class="muted" style="letter-spacing:.15em;font-size:16px">${r.digits}</div>
          <div style="font-size:48px;font-weight:700;color:${color};line-height:1.4">${r.score}<span style="font-size:18px">分</span></div>
          ${/^09\d{8}$/.test(r.digits) ? Insight.pctLine('phone', r.score, '亂數的手機號碼') : ''}
          <div class="muted">主磁場：<b style="color:var(--navy)">${r.dominants.join('、') || '—'}</b>（${r.goodCount} 吉場・${r.badCount} 凶場）</div>
        </div>
        <hr class="divider">
        <h4>磁場分佈</h4>
        <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center">
          ${r.pairs.map(p => `<span class="tag ${['天醫', '延年', '生氣', '伏位'].includes(p.field) ? 'gold' : ''}" ${['絕命', '五鬼', '六煞', '禍害'].includes(p.field) ? 'style="color:var(--cinnabar);border-color:rgba(176,48,32,.4)"' : ''}>${p.pair} ${p.field}${p.note ? `<small class="muted">（${p.note}）</small>` : ''}</span>`).join('')}
        </div>
        <p class="muted" style="text-align:center;margin-top:6px">末三組（尾數）影響最大：${r.tail.map(p => p.pair + (p.field || '')).join('、')}</p>
        <hr class="divider">
        ${Object.entries(r.tally).sort((a, b) => b[1] - a[1]).map(([f, n]) => `<div class="aspect" style="margin-top:8px;border-left:3px solid ${['天醫', '延年', '生氣', '伏位'].includes(f) ? 'var(--gold-mid)' : 'var(--cinnabar)'}">
          <b>${f} ×${n}（${FIELD[f].luck}）<span style="font-weight:400;color:var(--ink-dim)">${FIELD[f].k}</span></b>${FIELD[f].d}</div>`).join('')}
        <p class="muted" style="margin-top:10px">※ 號碼能量學為民俗數字學說，僅供參考。0 和 5 夾在中間時，5 讓前後兩個數字的力量變明顯，0 讓力量變不明顯；放在頭尾的不算。分數是本站自訂的，不用為了分數換門號。</p>
      </div>`;
      resEl.appendChild(div);
      AI.attach(div.querySelector('.panel'), () =>
        `請以號碼能量學（河洛八星磁場）解讀手機號碼 ${r.digits}。
磁場分佈：${Object.entries(r.tally).map(([f, n]) => f + '×' + n).join('、')}，吉場${r.goodCount}、凶場${r.badCount}，主磁場${r.dominants.join('、') || '無'}，尾數組${r.tail.map(p => p.pair + (p.field || '特殊')).join('、')}。
請分析：1) 這個號碼帶給使用者的整體能量傾向 2) 對財運、事業、人際、感情的影響 3) 尾數磁場的重點 4) 平常可以怎麼用這個號碼的長處。不要叫使用者換門號或買號碼。`);
    });
  }

  App.register({
    id: 'numerology',
    icon: Icons.svg('numerology'),
    title: '數字能量',
    desc: '西方生命靈數（含大師數）＋手機號碼八星磁場，一次看懂你的數字。',
    render
  });
})();
