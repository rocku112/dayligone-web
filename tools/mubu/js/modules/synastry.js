/* 暮卜先知 · 占星合盤（Synastry 雙人契合） */
(() => {
  const SIGNS = ['牡羊座', '金牛座', '雙子座', '巨蟹座', '獅子座', '處女座', '天秤座', '天蠍座', '射手座', '摩羯座', '水瓶座', '雙魚座'];
  const ELEM = ['火', '土', '風', '水', '火', '土', '風', '水', '火', '土', '風', '水'];
  const MODE = ['本位', '固定', '變動', '本位', '固定', '變動', '本位', '固定', '變動', '本位', '固定', '變動'];
  const MODE_TEXT = {
    本位本位: { pts: -1, text: '雙方都是開創者，都習慣主導、發起行動，相處時容易變成「誰聽誰的」的拉鋸，學會輪流帶頭是關鍵。' },
    固定固定: { pts: -3, text: '雙方都極度堅持己見、不輕易妥協，一旦意見不合很容易陷入僵局，需要有一方先軟化才能化解。' },
    變動變動: { pts: -2, text: '雙方都靈活善變、隨性而至，關係新鮮有趣但也容易缺乏方向感，建議至少一方負責定錨與收尾。' },
    default: { pts: 3, text: '步調模式互異，通常能截長補短——一方發起、一方穩固、或一方調節，關係較有彈性。' }
  };
  const PLANETS = [
    { id: 'sun', name: '太陽', sym: '☉', w: 3 },
    { id: 'moon', name: '月亮', sym: '☽', w: 3 },
    { id: 'mercury', name: '水星', sym: '☿', w: 1.5 },
    { id: 'venus', name: '金星', sym: '♀', w: 2.5 },
    { id: 'mars', name: '火星', sym: '♂', w: 2 },
    { id: 'jupiter', name: '木星', sym: '♃', w: 1.2 },
    { id: 'saturn', name: '土星', sym: '♄', w: 1.2 }
  ];
  const ASPECTS = [
    { angle: 0, orb: 6, name: '合相', sym: '☌', q: 'mix' },
    { angle: 60, orb: 4, name: '六分相', sym: '⚹', q: 'good' },
    { angle: 90, orb: 5, name: '四分相', sym: '□', q: 'hard' },
    { angle: 120, orb: 5, name: '三分相', sym: '△', q: 'good' },
    { angle: 180, orb: 6, name: '對分相', sym: '☍', q: 'hard' }
  ];
  const signOf = (lon) => SIGNS[Math.floor(Astro.norm360(lon) / 30)];
  const elemOf = (lon) => ELEM[Math.floor(Astro.norm360(lon) / 30)];
  const modeOf = (lon) => MODE[Math.floor(Astro.norm360(lon) / 30)];
  const ZODIAC_ICON_ORDER = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  const ASPECT_ICON = { 合相: 'conjunction', 六分相: 'sextile', 四分相: 'square', 三分相: 'trine', 對分相: 'opposition' };
  const zodiacIconOf = (lon, opts) => Icons.svg(ZODIAC_ICON_ORDER[Math.floor(Astro.norm360(lon) / 30)], opts || { size: 14 });
  const planetIcon = (p, opts) => Icons.svg(p.id, opts || { size: 15 });
  const aspectIcon = (asp, opts) => Icons.svg(ASPECT_ICON[asp.name], opts || { size: 13 });

  // 依交互相位的行星組合分類，判定關係主要調性
  function relationType(inter) {
    const cat = { soul: 0, passion: 0, serious: 0, friend: 0 };
    for (const x of inter) {
      const w = Math.abs(x.pts);
      if (x.isLuminaryPair) cat.soul += w;
      if (x.isVenusMars) cat.passion += w;
      if (x.pa.id === 'saturn' || x.pb.id === 'saturn') cat.serious += w;
      if (x.pa.id === 'mercury' || x.pb.id === 'mercury') cat.friend += w;
    }
    const entries = Object.entries(cat).sort((a, b) => b[1] - a[1]);
    const [topKey, topVal] = entries[0];
    if (topVal === 0) return { key: 'none', name: '平行探索型', text: '兩人主要行星之間交集不算多，像兩條平行線，需要主動創造共同話題與相處時光才能加深連結。' };
    const MAP = {
      soul: { name: '靈魂共鳴型', text: '日月相位主導這段關係，連結超越言語表面，常有「好像很久以前就認識」的熟悉感，是深層的情感共振。' },
      passion: { name: '熱情吸引型', text: '金星火星相位主導，肢體與情慾層面的吸引力強烈，來電感十足，適合把握主動靠近的心動時刻。' },
      serious: { name: '穩重深刻型', text: '土星相位主導，帶著責任感的關係，初期可能感覺沉重或有壓力，但一旦穩定會非常長久踏實。' },
      friend: { name: '知己溝通型', text: '水星相位主導，你們更像是聊不完的朋友，思想同頻、話題不斷是這段關係最大的資產。' }
    };
    return { key: topKey, ...MAP[topKey] };
  }

  function chartOf(b) {
    const r = b.raw, jde = Astro.toJD(r.y, r.m, r.d, r.hh, r.mi) - b.tz / 24 + Astro.deltaT(r.y) / 86400;
    const moonOff = b.noHour && signOf(Astro.moonLongitude(jde - 0.5)) !== signOf(Astro.moonLongitude(jde + 0.5));
    const list = PLANETS.map(p => ({
      ...p,
      lon: p.id === 'sun' ? Astro.sunLongitude(jde) : p.id === 'moon' ? Astro.moonLongitude(jde) : Astro.planetLongitude(p.id, jde)
    }));
    list.moonOff = moonOff ? [signOf(Astro.moonLongitude(jde - 0.5)), signOf(Astro.moonLongitude(jde + 0.5))] : null;
    // 有出生時間才算宮位：看對方的行星落在自己哪一宮
    list.cusps = b.noHour ? null : Astro.placidusHouses(jde - Astro.deltaT(r.y) / 86400, b.lat, b.lon).cusps;
    return list;
  }

  // 一方的行星（P）落在另一方（O）的第幾宮
  const HOUSE_IN = {
    sun: ['P讓O更敢做自己', '兩人會談到錢和安全感', '話題多，常一起出門走走', 'P讓O有家的感覺', '有戀愛和玩樂的氣氛', '會互相照顧日常，也容易一直在忙事情', 'P很像O心裡的伴侶或合夥人', '感情深，也會牽涉到錢和秘密', 'P帶O看到更大的世界', 'P會影響O的事業和名聲', '先是朋友，有共同的目標', '關係比較私密，有些事說不清楚'],
    moon: ['P懂O的情緒', '在一起有踏實感', '什麼都能聊', '相處像家人', '相處輕鬆，愛撒嬌', 'P會照顧O的身體和作息', 'P很想跟O定下來', '情感很深，也容易吃醋', '一起旅行或學習最開心', 'P很關心O的工作', '像朋友一樣自在', 'P會默默替O擔心'],
    venus: ['P欣賞O的樣子', 'P捨得為O花錢', '說話甜', 'P喜歡待在O家', '很有戀愛感', 'P願意為O做小事', '適合長久交往', '吸引力強烈', '在一起會想去遠方', 'P讓O有面子', '從朋友變情人的機會大', '感情可能不想公開'],
    mars: ['P讓O有衝勁，也容易惹到O', '會為了錢爭執，也會一起拚', '講話容易起火花', '在家容易有摩擦', '吸引力和玩心都強', '一起做事有效率，P也會挑剔', '來電，也容易正面衝突', '慾望強，佔有欲也強', '會一起冒險', 'P會推O往上爬', '一起衝目標', 'P有不滿會悶著，O要主動問']
  };

  function synastry(A, B) {
    const ca = chartOf(A), cb = chartOf(B);
    const inter = [];
    let score = 50;
    for (const pa of ca) {
      for (const pb of cb) {
        let diff = Math.abs(Astro.norm360(pa.lon - pb.lon));
        if (diff > 180) diff = 360 - diff;
        for (const a of ASPECTS) {
          if (Math.abs(diff - a.angle) <= a.orb) {
            const w = (pa.w + pb.w) / 2;
            const isLuminaryPair = (pa.id === 'sun' && pb.id === 'moon') || (pa.id === 'moon' && pb.id === 'sun');
            const isVenusMars = (pa.id === 'venus' && pb.id === 'mars') || (pa.id === 'mars' && pb.id === 'venus');
            let pts;
            if (a.q === 'good') pts = Math.round(w * 2.2);
            else if (a.q === 'hard') {
              if (isLuminaryPair && a.angle === 180) pts = Math.round(w * 1.5); // 日月對分＝滿月軸，強烈互補吸引
              else if (isVenusMars) pts = Math.round(w * 0.8); // 金火相位再硬也是吸引力
              else pts = -Math.round(w * 1.6);
            }
            else pts = ['saturn'].includes(pa.id) || ['saturn'].includes(pb.id) ? Math.round(w * 0.6) : Math.round(w * 1.8); // 合相：土星合較沉重
            if (isLuminaryPair && pts > 0) pts = Math.round(pts * 1.6);
            else if (isLuminaryPair) pts = Math.round(pts * 1.3);
            if (isVenusMars && a.q !== 'hard') pts = Math.round(pts * 1.4);
            score += pts;
            inter.push({ pa, pb, asp: a, text: ASTRO_TEXT.syn(pa.id, pb.id)[a.q === 'good' ? 0 : a.q === 'hard' ? 1 : (pa.id === 'saturn' || pb.id === 'saturn' || pa.id === 'mars' && pb.id === 'mars') ? 1 : 0], orb: (diff - a.angle).toFixed(1).replace('-', ''), pts, isLuminaryPair, isVenusMars });
            break;
          }
        }
      }
    }
    // 元素互補
    const ea = {}, eb = {}, ma = {}, mb = {};
    ca.slice(0, 5).forEach(p => { ea[elemOf(p.lon)] = (ea[elemOf(p.lon)] || 0) + 1; ma[modeOf(p.lon)] = (ma[modeOf(p.lon)] || 0) + 1; });
    cb.slice(0, 5).forEach(p => { eb[elemOf(p.lon)] = (eb[elemOf(p.lon)] || 0) + 1; mb[modeOf(p.lon)] = (mb[modeOf(p.lon)] || 0) + 1; });
    const domA = Object.entries(ea).sort((x, y) => y[1] - x[1])[0][0];
    const domB = Object.entries(eb).sort((x, y) => y[1] - x[1])[0][0];
    const elemGood = domA === domB || ['火風', '風火', '土水', '水土'].includes(domA + domB);
    score += elemGood ? 6 : -3;

    // 三分法（本位/固定/變動）相容
    const modeA = Object.entries(ma).sort((x, y) => y[1] - x[1])[0][0];
    const modeB = Object.entries(mb).sort((x, y) => y[1] - x[1])[0][0];
    const modeKey = modeA === modeB ? modeA + modeB : 'default';
    const modeInfo = MODE_TEXT[modeKey] || MODE_TEXT.default;
    score += modeInfo.pts;

    const relType = relationType(inter);

    const raw = Math.round(score);
    score = Math.max(10, Math.min(98, raw));
    const pct = Insight.percentile('synastry', raw);
    const grade = pct >= 90 ? '靈魂共振' : pct >= 70 ? '天生合拍' : pct >= 40 ? '互有吸引' : pct >= 15 ? '需要磨合' : '挑戰型關係';
    return { ca, cb, inter, raw, pct, score, grade, domA, domB, elemGood, modeA, modeB, modeInfo, relType };
  }

  window.SynastryEngine = { synastry };

  App.register({
    id: 'synastry',
    icon: Icons.svg('synastry'),
    title: '占星合盤',
    desc: '雙人星盤互相位分析，日月金火加權，測你們的天體化學反應。',
    render(el) {
      const fa = App.birthForm({ gender: false, noTime: true, custom: true, late: false });
      const fb = App.birthForm({ gender: false, noTime: true, custom: true, late: false, key: 'b' });
      el.innerHTML = `
        <div class="panel">
          <h3>輸入兩人生日</h3>
          <div style="display:flex;gap:20px;flex-wrap:wrap">
            <div class="sy-a" style="flex:1;min-width:min(280px,100%)"><h4 style="margin-top:0">你</h4>${fa.html}</div>
            <div class="sy-b" style="flex:1;min-width:min(280px,100%)"><h4 style="margin-top:0">對方</h4>${fb.html}</div>
          </div>
          <button class="btn" id="sy-go" style="margin-top:14px">${Icons.svg('synastry')} 合 盤</button>
          <p class="muted" style="margin-top:8px">比對兩人七顆行星的角度。有出生時間的話，還會看對方落在你的哪一宮。</p>
        </div>
        <div id="sy-result"></div>`;
      const ra = el.querySelector('.sy-a'), rb = el.querySelector('.sy-b');
      fa.bind(ra); fb.bind(rb);

      el.querySelector('#sy-go').addEventListener('click', () => {
        const A = fa.read(ra), B = fb.read(rb);
        if (!A || !B) return;
        const resEl = el.querySelector('#sy-result');
        resEl.innerHTML = '';
        const r = synastry(A, B);
        const inHouse = (own, other, O, P) => own.cusps ? ['sun', 'moon', 'venus', 'mars'].map(id => { const p = other.find(x => x.id === id); const h = Astro.houseOf(p.lon, own.cusps); return { p, h, t: HOUSE_IN[id][h - 1].replace(/O/g, O).replace(/P/g, P) }; }) : null;
        const hA = inHouse(r.ca, r.cb, '你', '對方'), hB = inHouse(r.cb, r.ca, '對方', '你');
        const who = (n, b, c) => `${n} ${b.label.replace('國曆 ', '')}·${b.cityName}（${Icons.svg('sun', { size: 14 })}${signOf(c[0].lon)} ${Icons.svg('moon', { size: 14 })}${c.moonOff ? c.moonOff.join('或') : signOf(c[1].lon)}）`;
        const tense = (x) => x.text === ASTRO_TEXT.syn(x.pa.id, x.pb.id)[1]; // 說明文字是緊張的那句
        const goods = r.inter.filter(x => !tense(x)).sort((a, b) => b.pts - a.pts);
        const hards = r.inter.filter(tense).sort((a, b) => a.pts - b.pts);
        const color = r.pct >= 70 ? 'var(--gold-deep)' : r.pct >= 15 ? 'var(--ink-dim)' : 'var(--cinnabar)';

        const row = (x) => `<div class="aspect" style="margin-top:8px;border-left:3px solid ${x.pts > 0 ? 'var(--gold-mid)' : 'var(--cinnabar)'}">
          <div style="display:flex;justify-content:space-between;gap:10px"><span><b style="display:inline">你的${planetIcon(x.pa)}${x.pa.name} ${aspectIcon(x.asp)} 對方的${planetIcon(x.pb)}${x.pb.name}</b>
          <span class="muted">（${x.asp.name}，差${x.orb}°）</span>
          ${x.isLuminaryPair ? '<span class="tag gold">日月相位</span>' : ''}${x.isVenusMars ? '<span class="tag gold">金火相位・來電</span>' : ''}</span>
          <b style="color:${x.pts > 0 ? 'var(--gold-deep)' : 'var(--cinnabar)'}">${x.pts > 0 ? '+' : ''}${x.pts}</b></div>
          <p style="margin-top:3px">${x.text}</p></div>`;

        const div = document.createElement('div');
        div.innerHTML = `<div class="panel result">
          <div style="text-align:center">
            <div class="muted">${who('你', A, r.ca)}<br>${who('對方', B, r.cb)}</div>
            <div style="font-size:56px;font-weight:700;color:${color};line-height:1.4">${r.score}<span style="font-size:20px">分</span></div>
            <span class="fortune-level ${r.pct >= 70 ? 'good' : r.pct >= 15 ? 'mid' : 'bad'}">${r.grade}</span>
            ${Insight.pctLine('synastry', r.raw, '隨便兩個人配的')}
            <div style="margin-top:6px"><span class="tag gold">${r.relType.name}</span><span class="tag">你主${r.domA}象 × 對方主${r.domB}象（${r.elemGood ? '相容' : '互異'}）</span><span class="tag">你${r.modeA}／對方${r.modeB}</span><span class="tag">${r.inter.length} 組交互相位</span></div>
          </div>
          <hr class="divider">
          <p>${r.relType.text}</p>
          <p class="muted">步調模式：${r.modeInfo.text}</p>
          <hr class="divider">
          ${goods.length ? `<h4>${Icons.svg('star-filled', { color: 'var(--gold-mid)' })} 和諧相位（${goods.length}）</h4>${goods.map(row).join('')}` : ''}
          ${hards.length ? `<h4 style="margin-top:16px">${Icons.svg('bolt')} 張力相位（${hards.length}）</h4>${hards.map(row).join('')}` : ''}
          ${!r.inter.length ? '<p class="muted">兩人主要行星無明顯交互相位——像平行線，需要刻意創造交集。</p>' : ''}
          ${hA ? `<h4 style="margin-top:16px">對方在你的生活裡</h4><p>${hA.map(x => `<b>對方的${x.p.name}在你的第${x.h}宮</b>：${x.t}。`).join('<br>')}</p>` : ''}
          ${hB ? `<h4>你在對方的生活裡</h4><p>${hB.map(x => `<b>你的${x.p.name}在對方的第${x.h}宮</b>：${x.t}。`).join('<br>')}</p>` : ''}
          ${[[A, r.ca, '你'], [B, r.cb, '對方']].filter(x => x[1].moonOff).map(x => `<p class="muted" style="color:var(--cinnabar)">※ ${x[2]}沒有出生時間，那天月亮從${x[1].moonOff[0]}換到${x[1].moonOff[1]}，跟月亮有關的先參考就好。</p>`).join('')}
          ${A.noHour || B.noHour ? '<p class="muted">※ 有一方沒有出生時間，月亮最多差 7 度，分數可能差 5 到 10 分。</p>' : ''}
          <p class="muted" style="margin-top:12px">※ 張力相位不等於不合——沒有張力的關係往往也沒有火花；四分相是最容易「來電」的相位之一。</p>
        </div>`;
        resEl.appendChild(div);

        AI.attach(div.querySelector('.panel'), () =>
          `請做占星合盤（Synastry）深度分析。
你：${A.label}（${A.cityName}，UTC${A.tz >= 0 ? "+" : ""}${A.tz}），行星：${r.ca.map(p => `${p.name}${signOf(p.lon)}${Math.floor(Astro.norm360(p.lon) % 30)}°`).join('、')}
對方：${B.label}（${B.cityName}，UTC${B.tz >= 0 ? "+" : ""}${B.tz}），行星：${r.cb.map(p => `${p.name}${signOf(p.lon)}${Math.floor(Astro.norm360(p.lon) % 30)}°`).join('、')}
交互相位：${r.inter.map(x => `你的${x.pa.name}${x.asp.name}對方的${x.pb.name}（差${x.orb}°）`).join('；') || '無主要相位'}
綜合評分：${r.score}（${r.grade}），元素：你主${r.domA}象、對方主${r.domB}象；步調模式：你${r.modeA}、對方${r.modeB}；關係主要調性：${r.relType.name}
${hA ? `對方行星落在你的宮位：${hA.map(x => `${x.p.name}第${x.h}宮`).join('、')}
` : ''}${hB ? `你的行星落在對方宮位：${hB.map(x => `${x.p.name}第${x.h}宮`).join('、')}
` : ''}${(A.noHour || B.noHour) ? '【重要】沒有出生時間的那一方不要提上升或宮位；月亮以中午計算，請主動說明可能有誤差。\n' : ''}星盤已由程式精算，請直接採用。
請分析：1) 兩人吸引力的來源（哪些相位在放電）2) 情感需求是否互相滿足（月亮與金星互動）3) 溝通與價值觀（水星、太陽）4) 長期關係的挑戰點（土星與硬相位的課題）5) 相處建議與最佳互動模式。`);
      });
    }
  });
})();
