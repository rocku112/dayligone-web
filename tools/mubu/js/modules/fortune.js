/* 暮卜先知 · 每日運勢（生肖＋星座） */
(() => {
  const SHENGXIAO = ['鼠', '牛', '虎', '兔', '龍', '蛇', '馬', '羊', '猴', '雞', '狗', '豬'];
  const SIGNS = [
    { name: '牡羊座', sym: '♈', elem: '火', s: 321, e: 419 }, { name: '金牛座', sym: '♉', elem: '土', s: 420, e: 520 },
    { name: '雙子座', sym: '♊', elem: '風', s: 521, e: 621 }, { name: '巨蟹座', sym: '♋', elem: '水', s: 622, e: 722 },
    { name: '獅子座', sym: '♌', elem: '火', s: 723, e: 822 }, { name: '處女座', sym: '♍', elem: '土', s: 823, e: 922 },
    { name: '天秤座', sym: '♎', elem: '風', s: 923, e: 1023 }, { name: '天蠍座', sym: '♏', elem: '水', s: 1024, e: 1122 },
    { name: '射手座', sym: '♐', elem: '火', s: 1123, e: 1221 }, { name: '摩羯座', sym: '♑', elem: '土', s: 1222, e: 120 },
    { name: '水瓶座', sym: '♒', elem: '風', s: 121, e: 218 }, { name: '雙魚座', sym: '♓', elem: '水', s: 219, e: 320 }
  ];
  // 用太陽實際位置決定星座（台灣時間）；當天剛好換座時，兩個都回報
  function signOfBirth(y, m, d) {
    const at = (h) => Math.floor(Astro.norm360(Astro.sunLongitude(Astro.localToTT(Astro.toJD(y, m, d, h)))) / 30);
    const a = at(0), b = at(24), n = at(12);
    return { sign: SIGNS[n], cusp: a !== b ? [SIGNS[a], SIGNS[b]] : null };
  }
  const ZODIAC_ICON_ORDER = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  const zodiacIcon = (sign, opts) => Icons.svg(ZODIAC_ICON_ORDER[SIGNS.indexOf(sign)], opts || { size: 14 });
  const zhiRel = (a, b) => Ganzhi.zhiRelation(a, b);

  // 依關係給星等與短評
  function starOf(rel) {
    return ({ 六合: 5, 三合: 5, 同支: 4, 平: 3, 六害: 2, 相刑: 2, 自刑: 2, 六沖: 1 })[rel.type] || 3;
  }
  const starBar = (n) => Icons.starBarHTML(n);
  const lucky = { 1: '多留心', 2: '先緩緩', 3: '平', 4: '不錯', 5: '順利' };

  // 依分數（1-5）給四面向短語（deterministic，用星等挑）
  const ADVICE = {
    career: {
      5: '諸事順遂，主動出擊有斬獲，適合提案和談事情，該說的話大方說出口。合約照樣看清楚再簽。',
      4: '穩中有進，按計畫推進即可見效。不需要臨時打亂步調或求快，穩紮穩打的態度今天特別容易被上位者看見與肯定。',
      3: '平順無波，守成為主，勿強求突破。適合處理例行事務、整理進度，今天先把手邊的做完。',
      2: '易有阻滯與雜音，低調行事、避免衝突。若遇到意見不合，先聽再說，今天搶著表態容易把小事變成需要花更多力氣收拾的局面。',
      1: '今天跟你的生肖相沖，大決定可以緩一天。若有非做不可的事，盡量拆解成最小步驟謹慎進行，避免一次性投入太多資源。'
    },
    wealth: {
      5: '錢的事比較順，適合談合作。投資照平常的計畫，不用因為今天加碼。',
      4: '財運和順，正財穩定可期。薪資、業績等既定收入都能如期入帳，適合檢視預算、規劃儲蓄，把多出的餘裕轉為長期累積。',
      3: '收支平平，理性消費即可。沒有意外之財也沒有破財之憂，適合記帳盤點、比較大額採買的必要性，避免情緒性消費。',
      2: '今天借錢、代墊先緩一緩，付款前多看一次條款。',
      1: '慎防漏財與被騙，錢包看緊。不明來電、投資訊息與陌生連結今天都提高警覺，密碼與帳戶資訊收好，非必要不刷卡、不轉帳。'
    },
    love: {
      5: '桃花與感情皆旺，單身有緣、有伴甜蜜。單身者適合赴約或參加聚會，緣分主動找上門；有伴者安排一頓晚餐或小驚喜，感情更加溫。',
      4: '互動融洽，適合表白或約會。對方今天特別願意聽你說話，想約吃飯、想表明心意都是好時機，主動一點成功率更高。',
      3: '關係平穩，多點主動更好。沒有特別的起伏，適合傳個訊息問候、安排小小的相處時間，感情需要日常經營而非等待驚喜。',
      2: '易生口角誤會，多包容少計較。對方一句無心話今天容易被過度解讀，話說出口前先想想對方的立場，能不吵就不吵。',
      1: '情緒對沖，今日避免爭執與衝動決定。不管單身或有伴，今天都不適合談分手、攤牌或做關係上的重大決定，先讓情緒沉澱一晚再說。'
    },
    health: {
      5: '精神飽滿，適合運動與戶外。體力與專注力都在高點，安排一次流汗運動或戶外踏青，睡眠品質也會跟著提升。',
      4: '身心和諧，作息規律即佳。按平常的時間吃飯睡覺，不需要額外進補或勉強自己挑戰，維持節奏就是最好的養生。',
      3: '狀態平平，留意小疲勞。適合安排一次伸展或按摩，久坐久站中間記得起身走動，別讓小痠痛累積成大問題。',
      2: '易疲倦或小恙，早睡少熬夜。今天比較容易累，早點休息、吃清淡一點。',
      1: '氣場受沖，注意飲食與情緒、勿逞強。身體發出的疲累訊號別硬撐，激烈運動、生食冷飲今天都盡量避免，情緒低落時找人說說話比悶著好。'
    }
  };

  function zodiacDaily(zhiIdx, dp, dphase) {
    const rel = zhiRel(dp.zhiIdx, zhiIdx);
    const base = starOf(rel);
    // 四面向以基礎星等微調（用日五行對生肖五行）
    const dWx = Ganzhi.ZHI_WUXING[dp.zhiIdx], zWx = Ganzhi.ZHI_WUXING[zhiIdx];
    const sheng = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
    const ke = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
    const adj = (base, kind) => {
      let s = base;
      if (kind === 'wealth' && (dWx === zWx || sheng[dWx] === zWx)) s = Math.min(5, s + 1);
      if (kind === 'wealth' && ke[dWx] === zWx) s = Math.max(1, s - 1);
      if (kind === 'health' && ke[dWx] === zWx) s = Math.max(1, s - 1);
      if (kind === 'love' && rel.type === '六合') s = 5;
      return s;
    };
    return {
      overall: base, rel,
      career: adj(base, 'career'), wealth: adj(base, 'wealth'), love: adj(base, 'love'), health: adj(base, 'health')
    };
  }

  function zodiacYear(zhiIdx, year) {
    const taiZhi = ((year - 4) % 12 + 12) % 12; // 流年太歲支
    const rel = zhiRel(zhiIdx, taiZhi);
    const PO = [9, 4, 11, 6, 1, 8, 3, 10, 5, 0, 7, 2]; // 破：子酉 丑辰 寅亥 卯午 巳申 未戌
    let title, text;
    if (zhiIdx === taiZhi) { title = '值太歲（本命年）'; text = '本命年犯太歲，運勢起伏較大，凡事宜低調穩健，可佩戴紅色或安太歲以求安順。'; }
    else if ((zhiIdx + 6) % 12 === taiZhi) { title = '沖太歲'; text = '沖太歲之年，變動最大——工作、居所、感情易有轉折。變動中藏機會，但需謹慎決策、注意安全。'; }
    else if (rel.type === '六害') { title = '害太歲'; text = '害太歲之年，易有小人與是非口舌，人際上多留心，凡事留書面憑據。'; }
    else if (rel.type === '相刑') { title = '刑太歲'; text = '刑太歲之年，易有壓力與內耗，注意健康與情緒，避免官非與爭訟。'; }
    else if (zhiIdx + taiZhi === 13 && Math.abs(zhiIdx - taiZhi) === 3) { title = '刑太歲（也算合）'; text = '跟太歲又合又刑，有人幫忙，也容易有摩擦，說好的事留個紀錄。'; } // 巳申
    else if (rel.type === '六合') { title = '合太歲'; text = '與太歲相合，貴人運佳、諸事較順，適合把握機會拓展。'; }
    else if (rel.type === '三合') { title = '三合太歲'; text = '與太歲三合，整體順遂、助力多，是積極進取的好年份。'; }
    else if (PO[zhiIdx] === taiZhi) { title = '破太歲'; text = '多數宮廟只看值太歲和沖太歲，有些老師會把你也算進來。今年花錢和約定多確認一次就好。'; }
    else { title = '平順之年'; text = '與太歲無沖無合，運勢平穩，按部就班經營即可有成。'; }
    return { title, text, good: /值|刑|破/.test(title) ? false : rel.good };
  }

  // 星座每日：以今日月亮所在星座 vs 你的太陽星座（相位）
  function astroDaily(sign, jde) {
    const moonSignIdx = Math.floor(Astro.norm360(Astro.moonLongitude(jde)) / 30);
    const sunSignIdx = SIGNS.indexOf(sign);
    let diff = ((moonSignIdx - sunSignIdx) % 12 + 12) % 12;
    // 相位：0同座 4/8三分(拱) 2/10六合 3/9刑 6沖
    let star, note;
    if (diff === 0) { star = 4; note = '月亮行經你的本命星座，情緒與直覺強烈，是回到自己、充電的一天。'; }
    else if (diff === 4 || diff === 8) { star = 5; note = '月亮與你的星座成三分吉相，順風順水、心想事成，適合推進計畫。'; }
    else if (diff === 2 || diff === 10) { star = 4; note = '月亮與你成六分和諧相位，人際順暢、機會來敲門，主動些更好。'; }
    else if (diff === 3 || diff === 9) { star = 2; note = '月亮與你成四分挑戰相位，內外有些拉扯，宜緩不宜急、深呼吸再決定。'; }
    else if (diff === 6) { star = 2; note = '月亮與你的星座對沖，情緒起伏、關係易緊繃，今日多聽少說為上。'; }
    else { star = 3; note = '月亮相位平和，是尋常安穩的一天，做好日常即可。'; }
    return { star, note, moonSign: SIGNS[moonSignIdx] };
  }

  // 這一年木星走過哪些星座、哪天換（逐日算）
  function jupiterOf(year) {
    const out = [];
    for (let i = 0; i < 366; i++) {
      const t = new Date(Date.UTC(year, 0, 1 + i));
      if (t.getUTCFullYear() !== year) break;
      const idx = Math.floor(Astro.norm360(Astro.planetLongitude('jupiter', Astro.localToTT(Astro.toJD(year, t.getUTCMonth() + 1, t.getUTCDate(), 12)))) / 30);
      const last = out[out.length - 1];
      if (last && last.idx === idx) last.days++;
      else out.push({ idx, from: `${t.getUTCMonth() + 1}/${t.getUTCDate()}`, days: 1 });
    }
    return out;
  }
  function astroYear(sign, year, jupSignIdx) {
    const sunIdx = SIGNS.indexOf(sign);
    const jupSign = SIGNS[jupSignIdx];
    let star, note;
    let diff = ((jupSignIdx - sunIdx) % 12 + 12) % 12;
    if (diff === 0) { star = 5; note = `${year} 木星行經你的星座（每12年一次的大運年），擴展、機會與貴人齊來，是開創與播種的黃金年。`; }
    else if (diff === 4 || diff === 8) { star = 5; note = `${year} 木星跟你同是${sign.elem}象星座，運勢開闊，適合學習、遠行、拓展版圖。`; }
    else if (diff === 2 || diff === 10) { star = 4; note = `${year} 木星與你成和諧相位，貴人與機會零星到來，把握合作與人脈。`; }
    else if (diff === 6) { star = 3; note = `${year} 木星與你的星座對沖，關係與合作是主題，慎防過度樂觀與擴張。`; }
    else { star = 3; note = `${year} 木星位於你的${(diff) + 1}宮方向，成長來自日常累積，穩健為上。`; }
    return { star, note, jupSign };
  }

  // 某一天的完整結果
  function dayOf(zhiIdx, sign, y, m, d) {
    const dp = Ganzhi.dayPillar(y, m, d);
    const jde = Astro.localToTT(Astro.toJD(y, m, d, 12));
    return { dp, zd: zodiacDaily(zhiIdx, dp), ad: astroDaily(sign, jde) };
  }
  window.FortuneEngine = { signOfBirth, dayOf, zodiacYear, astroYear, jupiterOf };

  function render(el) {
    const now = new Date(), p2 = (n) => String(n).padStart(2, '0');
    const iso = (t) => `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())}`;
    const saved = App.savedBirth ? App.savedBirth() : null;
    el.innerHTML = `
      <div class="panel">
        <div class="form-grid">
          <div class="field"><label>出生年（西元）</label>
            <input type="number" class="ft-y" value="${saved ? saved.y : now.getFullYear() - 30}" min="1901" max="2099" style="width:110px"></div>
          <div class="field"><label>國曆生日（月／日）</label>
            <span><input type="number" class="ft-m" value="${saved ? saved.m : 1}" min="1" max="12" style="width:64px" aria-label="月">
            <input type="number" class="ft-d" value="${saved ? saved.d : 1}" min="1" max="31" style="width:64px" aria-label="日"></span></div>
          <div class="field"><label>看哪一天</label><input type="date" class="ft-day" value="${iso(now)}"></div>
          <button class="btn small" id="ft-go" style="align-self:flex-end">${Icons.svg('fortune')} 看運勢</button>
        </div>
        <p class="muted" style="margin-top:8px">生肖以立春為界，星座看出生那天太陽的實際位置。同一天結果固定。星等是用生肖和當天地支的合沖換算的，本站自訂。</p>
      </div>
      <div id="ft-result"></div>`;

    el.querySelector('#ft-go').addEventListener('click', () => {
      const y = +el.querySelector('.ft-y').value;
      const m = +el.querySelector('.ft-m').value, d = +el.querySelector('.ft-d').value;
      const resEl = el.querySelector('#ft-result');
      const chk = new Date(Date.UTC(y, m - 1, d));
      const [ty, tm, td] = el.querySelector('.ft-day').value.split('-').map(Number);
      if (!(y >= 1901 && y <= 2099) || chk.getUTCMonth() + 1 !== m || chk.getUTCDate() !== d || !(ty >= 1901 && ty <= 2098)) {
        resEl.innerHTML = '<div class="panel result"><p style="color:var(--cinnabar)">日期不對，請檢查一下。</p></div>';
        return;
      }
      resEl.innerHTML = '';
      const isToday = ty === now.getFullYear() && tm === now.getMonth() + 1 && td === now.getDate();
      const dayWord = isToday ? '今日' : `${tm}/${td} `;
      const zhiIdx = Ganzhi.yearPillar(y, m, d).zhiIdx; // 立春換生肖
      const lunarZhi = (((Astro.toLunar(y, m, d).lunarYear - 4) % 12) + 12) % 12; // 民間以正月初一換
      const { sign, cusp } = signOfBirth(y, m, d);

      const { dp, zd, ad } = dayOf(zhiIdx, sign, ty, tm, td);
      const hours = AlmanacEngine.goodHours(dp.zhiIdx).filter(h => (h + 6) % 12 !== zhiIdx && h >= 3 && h <= 11);
      // 太歲年立春換；年底和立春前，多列下一年
      const cur = Ganzhi.yearPillar(ty, tm, td).year;
      const zyears = (tm >= 10 || cur !== ty) ? [cur, cur + 1] : [cur];
      const ayears = tm >= 10 ? [ty, ty + 1] : [ty];
      const ay = ayears.map(yy => ({ yy, segs: jupiterOf(yy).map(s => ({ ...s, ...astroYear(sign, yy, s.idx) })) }));
      const week = [...Array(7)].map((_, i) => {
        const t = new Date(Date.UTC(ty, tm - 1, td + i));
        const r = dayOf(zhiIdx, sign, t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
        return { t: `${t.getUTCMonth() + 1}/${t.getUTCDate()}`, w: '日一二三四五六'[t.getUTCDay()], ...r };
      });

      const aspectBlock = (label, star, text) => `<div class="aspect"><b>${label} ${starBar(star)} ${lucky[star]}</b>${text}</div>`;

      const div = document.createElement('div');
      div.innerHTML = `<div class="panel result">
        <div style="text-align:center">
          <div style="font-size:22px;color:var(--navy);font-weight:700">屬${SHENGXIAO[zhiIdx]} · ${zodiacIcon(sign, { size: 20 })}${sign.name}</div>
          <div class="muted">${ty}/${tm}/${td} ${dp.name}日</div>
          ${lunarZhi !== zhiIdx ? `<p class="muted">你生在立春和農曆過年之間，照過年算是屬${SHENGXIAO[lunarZhi]}。</p>` : ''}
          ${cusp ? `<p class="muted">你出生那天太陽剛好從${cusp[0].name}換到${cusp[1].name}，要有出生時間才能確定，可以到占星星盤看。</p>` : ''}
        </div>
        <hr class="divider">
        <h4>${Icons.svg('paw')} 生肖${isToday ? '今日' : '當日'}（屬${SHENGXIAO[zhiIdx]}）<span class="muted" style="font-weight:400">　${dayWord}${dp.zhi}日與你生肖${zd.rel.type}</span></h4>
        <div style="text-align:center;margin:6px 0"><span class="fortune-level ${zd.overall >= 4 ? 'good' : zd.overall <= 2 ? 'bad' : 'mid'}">${starBar(zd.overall)} ${lucky[zd.overall]}</span></div>
        <div class="aspect-grid">
          ${aspectBlock('事業', zd.career, ADVICE.career[zd.career])}
          ${aspectBlock('財運', zd.wealth, ADVICE.wealth[zd.wealth])}
          ${aspectBlock('感情', zd.love, ADVICE.love[zd.love])}
          ${aspectBlock('健康', zd.health, ADVICE.health[zd.health])}
        </div>
        <p style="margin-top:10px">重要的事排在${hours.map(h => `<b>${Ganzhi.ZHI[h]}時</b>（${p2((h * 2 + 23) % 24)}–${p2((h * 2 + 1) % 24)}）`).join('、')}。</p>
        <h4 style="margin-top:16px">${Icons.svg('astrology')} 星座${isToday ? '今日' : '當日'}（${sign.name}）</h4>
        <p>${starBar(ad.star)} ${lucky[ad.star]}　<span class="muted">${dayWord}月亮在${zodiacIcon(ad.moonSign)}${ad.moonSign.name}</span></p>
        <p>${ad.note}</p>
        <h4>接下來七天</h4>
        <div class="ft-week">${week.map(w => `<div class="aspect"><b>${w.t}（${w.w}）</b><span class="fortune-level ${w.zd.overall >= 4 ? 'good' : w.zd.overall <= 2 ? 'bad' : 'mid'}">${lucky[w.zd.overall]}</span><span class="muted">${w.dp.name}・${w.zd.rel.type}</span></div>`).join('')}</div>
        <hr class="divider">
        ${zyears.map(yy => { const zy = zodiacYear(zhiIdx, yy); return `<h4>${Icons.svg('almanac')} ${yy} 生肖流年（屬${SHENGXIAO[zhiIdx]}）</h4>
        <p><span class="tag ${zy.good === false ? '' : 'gold'}" ${zy.good === false ? 'style="color:var(--cinnabar)"' : ''}>${zy.title}</span>　<span class="muted">${Ganzhi.pillar((((yy - 4) % 60) + 60) % 60).name}年，從 ${yy} 年立春算起</span></p>
        <p>${zy.text}</p>`; }).join('')}
        ${ay.map(a => `<h4>${Icons.svg('astrology')} ${a.yy} 星座流年（${sign.name}）</h4>
        ${a.segs.map((s, i) => `<p>${starBar(s.star)}　<span class="muted">${i ? `${s.from} 起，` : a.segs.length > 1 ? `${a.segs[1].from} 以前，` : ''}木星在${zodiacIcon(s.jupSign)}${s.jupSign.name}</span><br>${s.note}</p>`).join('')}`).join('')}
        <p class="muted" style="margin-top:10px">※ 宮廟多半只看值太歲和沖太歲（同生肖、差六歲），刑、害、破是命理老師的算法。這裡只看生肖和星座，想看自己的細節請用八字或紫微。</p>
      </div>`;
      resEl.appendChild(div);

      AI.attach(div.querySelector('.panel'), () =>
        `請為以下對象做當日與流年運勢綜合解讀。
生肖：${SHENGXIAO[zhiIdx]}；星座：${sign.name}
日期（${ty}/${tm}/${td}，${dp.name}日）：生肖與當日${zd.rel.type}，星座逢月亮在${ad.moonSign.name}
流年：${zyears.map(yy => `${yy} 生肖${zodiacYear(zhiIdx, yy).title}`).join('；')}；${ay.map(a => `${a.yy} 木星${a.segs.map((s, i) => (i ? s.from + '起' : '') + '在' + s.jupSign.name).join('、')}`).join('；')}
請用溫暖具體的語氣，給出當日的行動建議（事業、財運、感情、健康各一句），並點出今年整體的重點與提醒。`);
    });

    el.querySelector('#ft-go').click();
  }

  App.register({
    id: 'fortune',
    icon: Icons.svg('fortune'),
    title: '每日運勢',
    desc: '生肖＋星座的今日與流年運勢，依當日干支與月亮實際過境計算。',
    render
  });
})();
