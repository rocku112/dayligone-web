/* 暮卜先知 · 擇日工具（《協紀辨方書》宜忌＋黃黑道＋破日、沖煞） */
(() => {
  // kw 用古書原詞；via：書裡沒有這一項，用哪一項代看
  const ACTIVITIES = [
    { key: 'jiaqu', label: '嫁娶／訂婚', kw: ['嫁娶'], sanniang: true },
    { key: 'kaishi', label: '開市／開幕／開工', kw: ['開市'] },
    { key: 'dongtu', label: '動土／裝修／修造', kw: ['動土', '修造'] },
    { key: 'anchuang', label: '安床', kw: ['安床'] },
    { key: 'chuxing', label: '出行／遠行', kw: ['出行'] },
    { key: 'qianyi', label: '搬家／入宅／遷移', kw: ['移徙'] },
    { key: 'dingmeng', label: '簽約／訂盟／納采', kw: ['立券', '交易', '訂盟', '納采'] },
    { key: 'shangren', label: '上任／入職', kw: ['赴任'] },
    { key: 'qifu', label: '祈福／祭祀', kw: ['祈福', '祭祀'] },
    { key: 'qiuyi', label: '健檢（能自己挑日子的）', kw: ['求醫'], poOk: true },
    { key: 'ruxue', label: '入學／考試', kw: ['入學'] },
    { key: 'naicai', label: '納財／收帳／入倉', kw: ['納財'] },
    { key: 'anzang', label: '安葬', kw: ['安葬'] },
    { key: 'anxiang', label: '安神位', kw: ['祭祀'], via: '書裡沒有「安神位」，用「祭祀」的日子代看' },
    { key: 'zuozao', label: '安瓦斯爐／修廚房', kw: ['修造'], via: '書裡沒有「作灶」，用「修造」的日子代看' },
    { key: 'lifa', label: '理髮', kw: ['理髮'] },
    { key: 'saoshe', label: '大掃除', kw: ['掃舍', '解除'], poOk: true },
    { key: 'poWu', label: '拆除', kw: ['破屋', '壞垣'], poOk: true }
  ];
  const SANNIANG = new Set([3, 7, 13, 18, 22, 27]);
  const LUCK = { 大吉: 1.5, 吉: 1, 中: 0, 凶: -1 };

  function rate(y, m, d, act, avoid) {
    const info = AlmanacEngine.info(y, m, d);
    const good = act.kw.filter(k => info.yi.includes(k)), bad = act.kw.filter(k => info.ji.includes(k));
    // 宜裡沒寫到，又註明「諸事不宜」的，等於不能用
    const none = !good.length && info.ji.includes('諸事不宜');
    const po = [info.suipo ? '歲破' : '', info.yuepo ? '月破' : ''].filter(Boolean);
    if (bad.length || none || (po.length && !act.poOk)) return null;
    const lj = info.li, sn = act.sanniang && SANNIANG.has(info.lunar.day);
    const hit = avoid.filter(z => info.chongZhi === z);
    const plus = [], minus = [];
    let score = 0;
    if (good.length) { score += 4 + good.length; plus.push(`古書宜${good.join('、')}`); }
    if (info.huangdao) { score += 1.5; plus.push(`${info.shen}黃道`); } else { score -= 0.5; }
    score += LUCK[info.jc.luck] || 0;
    if (info.xiuGood) score += 0.5;
    if (hit.length) { score -= 6; minus.push(`沖${hit.map(z => Ganzhi.SHENGXIAO[z]).join('、')}`); }
    if (lj) { score -= 3; minus.push(`${lj}日，大事少用`); }
    if (sn) { score -= 3; minus.push('三娘煞，民間不喜用來結婚'); }
    const hours = AlmanacEngine.goodHours(info.dp.zhiIdx).filter(h => h >= 3 && h <= 10 && !avoid.includes((h + 6) % 12));
    return { y, m, d, info, match: good.length ? 'good' : 'neutral', hit, score, plus, minus, hours, weekday: new Date(y, m - 1, d).getDay() };
  }

  function scanDays(y, m, d, days, act, avoid, weekend) {
    const out = [];
    for (let i = 0; i < days; i++) {
      const t = new Date(Date.UTC(y, m - 1, d + i));
      if (weekend && t.getUTCDay() % 6 !== 0) continue;
      const r = rate(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), act, avoid);
      if (r) out.push(r);
    }
    const n = (r) => r.y * 10000 + r.m * 100 + r.d;
    return out.sort((a, b) => b.score - a.score || n(a) - n(b));
  }
  window.ZeriEngine = { ACTIVITIES, scanDays, rate, liJue: AlmanacEngine.liJue };

  function render(el) {
    const now = new Date();
    const zodiac = (id) => `<select id="${id}" style="width:100px"><option value="">不限</option>${Ganzhi.SHENGXIAO.map((s, i) => `<option value="${i}">${s}</option>`).join('')}</select>`;
    el.innerHTML = `
      <div class="panel">
        <h3>擇日查詢</h3>
        <div class="form-grid">
          <div class="field"><label>想做的事</label><select id="zr-act" style="width:240px;max-width:100%">
            ${ACTIVITIES.map(a => `<option value="${a.key}">${a.label}</option>`).join('')}
          </select></div>
          <div class="field"><label>從此日期起算</label><input type="date" id="zr-date" value="${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}"></div>
          <div class="field"><label>查詢範圍</label><select id="zr-range" style="width:140px">
            <option value="30">未來 30 天</option><option value="60" selected>未來 60 天</option><option value="90">未來 90 天</option><option value="180">未來 180 天</option><option value="365">未來一年</option></select></div>
          <div class="field"><label>當事人生肖（可留空）</label>${zodiac('zr-zhi')}</div>
          <div class="field"><label>另一位生肖（可留空）</label>${zodiac('zr-zhi2')}</div>
          <div class="field"><label>週末</label><select id="zr-we" style="width:130px"><option value="">都可以</option><option value="1">只看六、日</option></select></div>
        </div>
        <button class="btn" id="zr-go" style="margin-top:14px">${Icons.svg('zeri')} 開始查詢</button>
        <p class="muted" style="margin-top:8px">宜忌照清代《協紀辨方書》的規則算。寫「忌」的日子、歲破和月破日已經拿掉，沖到生肖的排到後面。先後是本站算的。身體不舒服就直接去看醫生，不用等日子。</p>
      </div>
      <div id="zr-result"></div>`;

    el.querySelector('#zr-go').addEventListener('click', () => {
      const act = ACTIVITIES.find(a => a.key === el.querySelector('#zr-act').value);
      const [y, m, d] = el.querySelector('#zr-date').value.split('-').map(Number);
      const days = +el.querySelector('#zr-range').value;
      const avoid = ['#zr-zhi', '#zr-zhi2'].map(s => el.querySelector(s).value).filter(v => v !== '').map(Number);
      const resEl = el.querySelector('#zr-result');
      if (!y || y < 1901 || y > 2098) { resEl.innerHTML = '<div class="panel result"><p style="color:var(--cinnabar)">請選 1901 到 2098 年的日期。</p></div>'; return; }
      const all = scanDays(y, m, d, days, act, avoid, !!el.querySelector('#zr-we').value);
      const named = all.filter(r => r.match === 'good' && !r.hit.length);
      const top = (named.length >= 3 ? named : all).slice(0, 8);
      const best = (r, i) => i === 0 && r.match === 'good' && !r.hit.length; // 書上寫明適合的才標首選
      const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
      const hr = (h) => `${Ganzhi.ZHI[h]}時（${String((h * 2 + 23) % 24).padStart(2, '0')}–${String((h * 2 + 1) % 24).padStart(2, '0')}）`;

      const html = `<div class="panel result">
        <h3>「${act.label}」推薦吉日（未來 ${days} 天內）</h3>
        <p class="muted">${act.via ? act.via + '。' : ''}書上寫明適合的有 ${named.length} 天${named.length > 8 ? '，列出最好的 8 天' : ''}。</p>
        ${top.length ? top.map((r, i) => `
          <div class="aspect" style="margin-bottom:8px;${best(r, i) ? 'border-color:rgba(240,194,104,.55)' : ''}">
            <b style="color:${best(r, i) ? 'var(--gold-bright)' : 'var(--ink)'}">${r.y}/${r.m}/${r.d}（週${WEEK[r.weekday]}）${best(r, i) ? ' ★首選' : ''}</b>
            <span class="tag ${r.info.jc.luck === '凶' ? '' : 'gold'}">${r.info.jc.name}日・${r.info.jc.luck}</span>
            <span class="tag ${r.info.xiuGood ? 'gold' : ''}">${r.info.xiu}宿</span>
            ${r.plus.map(t => `<span class="tag gold">${t}</span>`).join('')}
            ${r.minus.map(t => `<span class="tag" style="color:var(--cinnabar);border-color:rgba(176,48,32,.4)">⚠ ${t}</span>`).join('')}
            <div style="margin-top:4px">吉時：${r.hours.map(hr).join('、') || '白天沒有合適的'}</div>
            <div class="muted" style="margin-top:4px;font-size:12.5px">農曆${r.info.lunar.monthName}${r.info.lunar.dayName}・${r.info.dp.name}日・沖${Ganzhi.SHENGXIAO[r.info.chongZhi]}${r.info.fests.length ? '・' + r.info.fests.join('、') : ''}</div>
          </div>`).join('') : '<p class="muted">這段期間找不到合適的日子，把範圍拉長再查一次。</p>'}
        ${Deep.zeri({ act, top, all, avoid, days, y, m, d, weekend: !!el.querySelector('#zr-we').value })}
        <p class="muted" style="margin-top:10px">※ 各家通書取捨不同。結婚、動土、安葬請再請擇日師配合當事人八字看過。</p>
      </div>`;
      resEl.innerHTML = '';
      const div = document.createElement('div');
      div.innerHTML = html;
      resEl.appendChild(div);

      if (top.length) {
        AI.attach(div.querySelector('.panel'), () =>
          `請以擇日專家角度，針對「${act.label}」這件事，評比以下候選日期，選出最推薦的1-2天並說明理由，也提醒需要注意的地方。宜忌依《協紀辨方書》規則，日期資料已由程式算好，請直接採用，不要自己重算。
${avoid.length ? `當事人生肖：${avoid.map(z => Ganzhi.SHENGXIAO[z]).join('、')}\n` : ''}候選日期：
${top.map(r => `${r.y}/${r.m}/${r.d} 週${WEEK[r.weekday]}，農曆${r.info.lunar.monthName}${r.info.lunar.dayName}，${r.info.dp.name}日，${r.info.jc.name}日${r.info.jc.luck}，${r.info.shen}${r.info.huangdao ? '黃道' : '黑道'}，${r.info.xiu}宿${r.info.xiuGood ? '吉' : '凶'}，沖${Ganzhi.SHENGXIAO[r.info.chongZhi]}；${[...r.plus, ...r.minus].join('、') || '書上沒特別寫'}；吉時${r.hours.map(h => Ganzhi.ZHI[h]).join('')}`).join('\n')}`);
      }
    });
  }

  App.register({
    id: 'zeri',
    icon: Icons.svg('zeri'),
    title: '擇日工具',
    desc: '輸入想做的事（嫁娶／開市／動土／搬家等），照古書宜忌挑出未來適合的日子。',
    render
  });
})();
