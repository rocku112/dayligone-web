/* 暮卜先知 · 西洋占星（Placidus 宮位制＋SVG 星盤） */
(() => {
  const RAD = Math.PI / 180;
  const SIGNS = [
    { name: '牡羊座', sym: '♈', elem: '火', mode: '本位' },
    { name: '金牛座', sym: '♉', elem: '土', mode: '固定' },
    { name: '雙子座', sym: '♊', elem: '風', mode: '變動' },
    { name: '巨蟹座', sym: '♋', elem: '水', mode: '本位' },
    { name: '獅子座', sym: '♌', elem: '火', mode: '固定' },
    { name: '處女座', sym: '♍', elem: '土', mode: '變動' },
    { name: '天秤座', sym: '♎', elem: '風', mode: '本位' },
    { name: '天蠍座', sym: '♏', elem: '水', mode: '固定' },
    { name: '射手座', sym: '♐', elem: '火', mode: '變動' },
    { name: '摩羯座', sym: '♑', elem: '土', mode: '本位' },
    { name: '水瓶座', sym: '♒', elem: '風', mode: '固定' },
    { name: '雙魚座', sym: '♓', elem: '水', mode: '變動' }
  ];
  const MOON_TRAIT = [
    '情緒來得快去得也快，需要立即行動或發洩才能安定下來，安全感來自能自主掌控局面而非依賴他人。',
    '情緒穩定緩慢、一旦受觸動便難以轉念，安全感來自穩定的物質基礎與熟悉的日常節奏，情感表達偏向沉默而實際的付出。',
    '情緒容易被新鮮資訊牽動，透過談話與交流來梳理感受，安全感來自暢通的溝通管道與不被侷限的自由。',
    '情緒細膩敏感、容易共感他人，安全感來自親密家人與熟悉的窩，情感表達直接濃烈，容易隨環境陰晴起伏。',
    '情緒需要被看見與讚賞才能真正安放，安全感來自他人的肯定與舞台上的存在感，表達方式熱烈大方卻也怕被忽視。',
    '情緒容易被瑣事與不完美觸發焦慮，透過整理、分析與實際幫助他人來獲得安定，安全感來自秩序與可控的生活細節。',
    '情緒容易受人際關係與環境和諧與否牽動，透過討論與尋求共識來安撫內心，安全感來自穩定和睦的關係氛圍。',
    '情緒強烈而深藏、觸動時容易鑽牛角尖，安全感來自絕對的信任與情感的深度連結，表達含蓄卻一旦爆發便驚人。',
    '情緒來得直接也去得爽快，需要空間與新鮮體驗來釋放壓力，安全感來自自由不受拘束、能隨時出走的餘裕。',
    '情緒習慣被理智包裹、不輕易外露，安全感來自實際的成果與對未來的掌控感，表達方式內斂克制、習慣獨自消化。',
    '情緒容易抽離、以旁觀者角度看待自己的感受，安全感來自思想自由與不被情感綁架的空間，表達方式理性甚至疏離。',
    '情緒如潮水般敏感、易感染他人氛圍，安全感來自被無條件包容與心靈相通的連結，表達方式浪漫卻容易迷失界線。'
  ];
  const PLANETS = [
    { id: 'sun', name: '太陽', sym: '☉', mean: '核心自我與生命方向' },
    { id: 'moon', name: '月亮', sym: '☽', mean: '情緒需求與內在安全感' },
    { id: 'mercury', name: '水星', sym: '☿', mean: '思考與溝通方式' },
    { id: 'venus', name: '金星', sym: '♀', mean: '愛情觀與審美價值' },
    { id: 'mars', name: '火星', sym: '♂', mean: '行動力與慾望展現' },
    { id: 'jupiter', name: '木星', sym: '♃', mean: '幸運擴張與人生信念' },
    { id: 'saturn', name: '土星', sym: '♄', mean: '課題考驗與責任所在' },
    { id: 'uranus', name: '天王星', sym: '♅', mean: '突變革新（世代）' },
    { id: 'neptune', name: '海王星', sym: '♆', mean: '夢想消融（世代）' },
    { id: 'pluto', name: '冥王星', sym: '♇', mean: '深層蛻變（世代）' }
  ];
  const ASPECTS = [
    { angle: 0, orb: 7, name: '合相', sym: '☌', good: null },
    { angle: 60, orb: 5, name: '六分相', sym: '⚹', good: true },
    { angle: 90, orb: 6, name: '四分相', sym: '□', good: false },
    { angle: 120, orb: 6, name: '三分相', sym: '△', good: true },
    { angle: 180, orb: 7, name: '對分相', sym: '☍', good: false }
  ];
  const PERSONAL_PLANETS = new Set(['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn']);
  function aspectText(x) {
    const [good, hard] = ASTRO_TEXT.pair(x.a.id, x.b.id);
    const gen = !PERSONAL_PLANETS.has(x.a.id) && !PERSONAL_PLANETS.has(x.b.id);
    return gen && x.asp.good === null ? good : x.asp.good === true ? good : x.asp.good === false ? hard : `${good}影響很強，也要留意：${hard}`;
  }
  // ── 傳統七政必然尊貴（傳統 essential dignity）：廟(domicile)／旺(exaltation)／陷(detriment)／弱(fall) ──
  const DIGNITY = {
    sun:     { 廟: ['獅子座'], 旺: '牡羊座', 陷: ['水瓶座'], 弱: '天秤座' },
    moon:    { 廟: ['巨蟹座'], 旺: '金牛座', 陷: ['摩羯座'], 弱: '天蠍座' },
    mercury: { 廟: ['雙子座', '處女座'], 旺: '處女座', 陷: ['射手座', '雙魚座'], 弱: '雙魚座' },
    venus:   { 廟: ['金牛座', '天秤座'], 旺: '雙魚座', 陷: ['牡羊座', '天蠍座'], 弱: '處女座' },
    mars:    { 廟: ['牡羊座', '天蠍座'], 旺: '摩羯座', 陷: ['天秤座', '金牛座'], 弱: '巨蟹座' },
    jupiter: { 廟: ['射手座', '雙魚座'], 旺: '巨蟹座', 陷: ['雙子座', '處女座'], 弱: '摩羯座' },
    saturn:  { 廟: ['摩羯座', '水瓶座'], 旺: '天秤座', 陷: ['巨蟹座', '獅子座'], 弱: '牡羊座' }
  };
  function dignityOf(id, signName) {
    const d = DIGNITY[id];
    if (!d) return null; // 天海冥為現代行星，不論傳統廟旺
    if (d.廟.includes(signName)) return { key: '廟', label: '入廟', good: true, note: '落於自己守護的星座，力量純粹而強盛，此領域天賦充沛、施展自如，是本命的一大優勢。' };
    if (d.旺 === signName) return { key: '旺', label: '曜升', good: true, note: '處於擢升（旺）星座，能量被抬升彰顯，表現亮眼、易受賞識，宜大方發揮。' };
    if (d.陷.includes(signName)) return { key: '弱', label: '失勢', good: false, note: '落於守護的對宮（弱），力量受制、施展彆扭，此領域需後天刻意磨練方能轉為助力。' };
    if (d.弱 === signName) return { key: '陷', label: '落陷', good: false, note: '處於擢升的對宮（陷），能量最受壓抑，是本命較費力的一環，宜正視並主動補強。' };
    return { key: '平', label: '平勢', good: null, note: '於此星座無特殊尊貴或失格（平勢），力量中性，端看相位與宮位如何引導。' };
  }
  // 上升守護＝命主星（傳統守護星；天蠍/水瓶/雙魚另註現代共治）
  const SIGN_RULER = {
    牡羊座: 'mars', 金牛座: 'venus', 雙子座: 'mercury', 巨蟹座: 'moon', 獅子座: 'sun', 處女座: 'mercury',
    天秤座: 'venus', 天蠍座: 'mars', 射手座: 'jupiter', 摩羯座: 'saturn', 水瓶座: 'saturn', 雙魚座: 'jupiter'
  };
  const MODERN_CORULER = { 天蠍座: '冥王星', 水瓶座: '天王星', 雙魚座: '海王星' };
  // 臨界度數（傳統關鍵度）：29°臨界（anaretic）、0°初度
  function critDeg(lon) {
    const x = Astro.norm360(lon) % 30;
    if (x >= 29) return { tag: '臨界29°' };
    if (x < 1) return { tag: '初度0°' };
    return null;
  }

  // 兩經度最短角距
  function angSep(l1, l2) { let d = Math.abs(Astro.norm360(l1 - l2)); return d > 180 ? 360 - d : d; }

  // 月相人格（Rudhyar 月相週期八分法：以日月夾角 elongation 判出生月相原型）
  const MOON_PHASES = [
    { name: '新月', en: 'New Moon' },
    { name: '眉月', en: 'Crescent' },
    { name: '上弦月', en: 'First Quarter' },
    { name: '盈凸月', en: 'Gibbous' },
    { name: '滿月', en: 'Full Moon' },
    { name: '虧凸月', en: 'Disseminating' },
    { name: '下弦月', en: 'Last Quarter' },
    { name: '殘月', en: 'Balsamic' }
  ];
  function moonPhase(sunLon, moonLon) {
    const elong = Astro.norm360(moonLon - sunLon);
    const idx = Math.floor(elong / 45) % 8;
    const illum = (1 - Math.cos(elong * RAD)) / 2; // 受照比例
    return { ...MOON_PHASES[idx], elong, illum, waxing: elong < 180 };
  }

  // 行運（Transit）：現在天上的行星對本命盤的觸動——聚焦木土天海冥（慢星，主題深遠）
  const TRANSIT_ACTORS = ['jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  // 中點：兩經度連線之近側中點
  function midpoint(a, b) { let d = Astro.norm360(b - a); if (d > 180) d -= 360; return Astro.norm360(a + d / 2); }

  // 只要相位名稱時用（統整分析）
  function aspectsOf(positions) {
    const out = [];
    for (let i = 0; i < positions.length; i++) for (let j = i + 1; j < positions.length; j++) {
      const d = angSep(positions[i].lon, positions[j].lon), asp = ASPECTS.find(a => Math.abs(d - a.angle) <= a.orb);
      if (asp) out.push({ a: positions[i], b: positions[j], asp });
    }
    return out;
  }
  // 從相位清單與行星位置偵測相位格局（回傳 [{type, planets:[...], sign?}]）
  function detectPatterns(aspList, positions) {
    const rel = {};
    aspList.forEach(x => { rel[x.a.id + '|' + x.b.id] = x.asp.name; rel[x.b.id + '|' + x.a.id] = x.asp.name; });
    const A = (p, q) => rel[p.id + '|' + q.id] || null;
    const out = [], seen = new Set();
    const key = (arr) => arr.map(p => p.id).sort().join(',');
    const push = (type, arr, sign) => { const k = type + ':' + key(arr) + (sign || ''); if (!seen.has(k)) { seen.add(k); out.push({ type, planets: arr, sign }); } };
    const N = positions.length;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const oij = A(positions[i], positions[j]);
      // 大三角：i-j-k 三邊皆三分
      if (oij === '三分相') for (let k = j + 1; k < N; k++)
        if (A(positions[i], positions[k]) === '三分相' && A(positions[j], positions[k]) === '三分相') push('大三角', [positions[i], positions[j], positions[k]]);
      // 對分為 T三角/大十字之骨幹
      if (oij === '對分相') {
        for (let k = 0; k < N; k++) if (k !== i && k !== j && A(positions[i], positions[k]) === '四分相' && A(positions[j], positions[k]) === '四分相') {
          // 檢查是否再有一星與 k 對分 → 大十字，否則 T三角
          let cross = null;
          for (let m = 0; m < N; m++) if (m !== i && m !== j && m !== k && A(positions[k], positions[m]) === '對分相' && A(positions[i], positions[m]) === '四分相' && A(positions[j], positions[m]) === '四分相') cross = m;
          if (cross !== null) push('大十字', [positions[i], positions[j], positions[k], positions[cross]]);
          else push('T三角', [positions[i], positions[j], positions[k]]);
        }
      }
    }
    // 星群：同星座 ≥3
    const bySign = {};
    positions.forEach(p => { (bySign[p.sign.name] = bySign[p.sign.name] || []).push(p); });
    Object.entries(bySign).forEach(([sn, arr]) => { if (arr.length >= 3) push('星群', arr, sn); });
    return out;
  }
  const ZODIAC_ICON_ORDER = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces'];
  const ASPECT_ICON = { 合相: 'conjunction', 六分相: 'sextile', 四分相: 'square', 三分相: 'trine', 對分相: 'opposition' };
  const zodiacIcon = (sign, opts) => Icons.svg(ZODIAC_ICON_ORDER[SIGNS.indexOf(sign)], opts || { size: 16 });
  const planetIcon = (p, opts) => Icons.svg(p.id, opts || { size: 15 });
  const aspectIcon = (asp, opts) => Icons.svg(ASPECT_ICON[asp.name], opts || { size: 13 });
  const HOUSE_MEAN = ['自我形象', '金錢價值', '溝通學習', '家庭根基', '創造戀愛', '工作健康', '伴侶關係', '共享轉化', '遠行信念', '事業成就', '朋友願景', '潛意識靈性'];

  const signOf = (lon) => SIGNS[Math.floor(Astro.norm360(lon) / 30)];
  function degInSign(lon) { const x = Astro.norm360(lon) % 30; return `${Math.floor(x)}°${String(Math.floor((x % 1) * 60)).padStart(2, '0')}'`; }

  // 上升／天頂／Placidus 宮首／行星落宮／均時差：改用 Astro 共用引擎（Astro.ascMc/placidusHouses/houseOf/equationOfTime）

  // ---------- SVG 星盤 ----------
  function wheelSVG(positions, cusps, asc, mc, noHouses) {
    const CX = 210, CY = 210, R_SIGN = 200, R_SIGN_IN = 170, R_PLANET = 140, R_HOUSE = 108, R_INNER = 78;
    const A = (lon) => (180 - (lon - asc)) * RAD; // 上升點固定在左側
    const pt = (lon, r) => [CX + r * Math.cos(A(lon)), CY + r * Math.sin(A(lon))];
    let s = `<svg viewBox="0 0 420 420" style="max-width:460px;width:100%;display:block;margin:0 auto" xmlns="http://www.w3.org/2000/svg">`;
    s += `<circle cx="${CX}" cy="${CY}" r="${R_SIGN}" fill="#FFFDF6" stroke="#C9960A" stroke-width="1.5"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="${R_SIGN_IN}" fill="none" stroke="#DDD6C8"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="${R_HOUSE}" fill="none" stroke="#DDD6C8"/>`;
    s += `<circle cx="${CX}" cy="${CY}" r="${R_INNER}" fill="#F5F0E8" stroke="#DDD6C8"/>`;
    // 星座區隔與符號
    const ELEM_COLOR = { 火: '#A8502F', 土: '#8a5e00', 風: '#2D4A6E', 水: '#3A6599' };
    for (let i = 0; i < 12; i++) {
      const [x1, y1] = pt(i * 30, R_SIGN_IN), [x2, y2] = pt(i * 30, R_SIGN);
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#DDD6C8"/>`;
      const [tx, ty] = pt(i * 30 + 15, (R_SIGN + R_SIGN_IN) / 2);
      s += `<text x="${tx}" y="${ty}" font-size="17" text-anchor="middle" dominant-baseline="central" fill="${ELEM_COLOR[SIGNS[i].elem]}">${SIGNS[i].sym}</text>`;
    }
    // 每 10° 刻度
    for (let d = 0; d < 360; d += 10) {
      const [x1, y1] = pt(d, R_SIGN_IN), [x2, y2] = pt(d, R_SIGN_IN - 5);
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#C9B98A" stroke-width=".7"/>`;
    }
    // 宮首線與宮號（未知出生時間則不繪）
    for (let h = 1; !noHouses && h <= 12; h++) {
      const bold = h === 1 || h === 10 || h === 4 || h === 7;
      const [x1, y1] = pt(cusps[h], R_INNER), [x2, y2] = pt(cusps[h], R_SIGN_IN);
      s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${bold ? '#B03020' : '#B8AE9C'}" stroke-width="${bold ? 1.6 : .8}"/>`;
      const mid = cusps[h] + Astro.norm360(cusps[h % 12 + 1] - cusps[h]) / 2;
      const [nx, ny] = pt(mid, (R_HOUSE + R_INNER) / 2);
      s += `<text x="${nx}" y="${ny}" font-size="10" text-anchor="middle" dominant-baseline="central" fill="#8A96A8">${h}</text>`;
    }
    // ASC / MC 標籤（未知出生時間則不繪）
    if (!noHouses) {
    const [ax, ay] = pt(asc, R_SIGN + 1); // 左緣
    s += `<text x="${ax + 4}" y="${ay - 6}" font-size="11" fill="#B03020" font-weight="bold">ASC</text>`;
    const [mx, my] = pt(mc, R_SIGN_IN - 12);
    s += `<text x="${mx}" y="${my}" font-size="11" text-anchor="middle" fill="#B03020" font-weight="bold">MC</text>`;
    }
    // 行星（重疊時分層）
    const sorted = [...positions].sort((a, b) => a.lon - b.lon);
    let lastLon = -99, layer = 0;
    for (const p of sorted) {
      if (Astro.norm360(p.lon - lastLon) < 9 && lastLon > -90) layer = (layer + 1) % 3; else layer = 0;
      lastLon = p.lon;
      const r = R_PLANET + [14, -2, -18][layer];
      const [x, y] = pt(p.lon, r);
      const [tx1, ty1] = pt(p.lon, R_SIGN_IN), [tx2, ty2] = pt(p.lon, R_SIGN_IN - 8);
      s += `<line x1="${tx1}" y1="${ty1}" x2="${tx2}" y2="${ty2}" stroke="#C9960A" stroke-width="1.2"/>`;
      s += `<text x="${x}" y="${y}" font-size="15" text-anchor="middle" dominant-baseline="central" fill="#1E3554" font-weight="bold">${p.sym}</text>`;
      s += `<text x="${x}" y="${y + 13}" font-size="8" text-anchor="middle" fill="#8A96A8">${Math.floor(Astro.norm360(p.lon) % 30)}°${p.retro ? '℞' : ''}</text>`;
    }
    s += `</svg>`;
    return s;
  }

  // 排盤：b 是 App.birthForm 讀出來的資料，tnow 是看行運的時間
  function chart(b, tnow = new Date()) {
    const noTime = b.noHour; // 沒有時間就用中午 12 點算行星，上升和宮位都不列
    const { cityName, lat, lon, tz } = b, raw = b.raw;
    const jdUT = Astro.toJD(raw.y, raw.m, raw.d, raw.hh, raw.mi) - tz / 24;
    const jde = jdUT + Astro.deltaT(raw.y) / 86400;

    // 行星位置＋逆行
    const positions = [];
    for (const p of PLANETS) {
      const calc = (t) => p.id === 'sun' ? Astro.sunLongitude(t) : p.id === 'moon' ? Astro.moonLongitude(t) : Astro.planetLongitude(p.id, t);
      const lonNow = calc(jde);
      const lonNext = calc(jde + 0.05); // 用於入相位／出相位判定
      const retro = p.id !== 'sun' && p.id !== 'moon' && Astro.norm360(calc(jde + 0.05) - calc(jde - 0.05)) > 180;
      positions.push({ ...p, lon: lonNow, lonNext, sign: signOf(lonNow), retro });
    }
    // 宮位（共用 Astro 引擎）
    const pc = Astro.placidusHouses(jdUT, lat, lon);
    const ascSign = signOf(pc.asc), mcSign = signOf(pc.mc);
    positions.forEach(p => { p.house = Astro.houseOf(p.lon, pc.cusps); });

    // 沒有出生時間時，看月亮那天有沒有換星座
    const moon0 = signOf(Astro.moonLongitude(jde - 0.5)), moon1 = signOf(Astro.moonLongitude(jde + 0.5));
    const moonSure = !noTime || moon0 === moon1;
    const sun0 = signOf(Astro.sunLongitude(jde - 0.5)), sun1 = signOf(Astro.sunLongitude(jde + 0.5));
    const sunSure = !noTime || sun0 === sun1;
    // 北交點、福點（白天生用 上升＋月亮－太陽，晚上生反過來）
    const node = Astro.meanNode(jde);
    const dayBirth = Astro.houseOf(positions[0].lon, pc.cusps) >= 7;
    const fortune = Astro.norm360(pc.asc + (dayBirth ? 1 : -1) * (positions[1].lon - positions[0].lon));

    // 真太陽時
    const eot = Astro.equationOfTime(jde);
    const meanOffsetMin = (lon - tz * 15) * 4; // 地方平時 − 標準時（分）
    const trueSolarMin = raw.hh * 60 + raw.mi + meanOffsetMin + eot;
    const tsT = ((Math.round(trueSolarMin) % 1440) + 1440) % 1440, tsH = Math.floor(tsT / 60), tsM = tsT % 60;

    // 相位
    const aspList = [];
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        let diff = Math.abs(Astro.norm360(positions[i].lon - positions[j].lon));
        if (diff > 180) diff = 360 - diff;
        for (const a of ASPECTS) {
          if (Math.abs(diff - a.angle) <= a.orb) {
            // 入相位／出相位：比較當下與稍後的容許度，逼近正相位＝入相位
            const orbNow = Math.abs(angSep(positions[i].lon, positions[j].lon) - a.angle);
            const orbNext = Math.abs(angSep(positions[i].lonNext, positions[j].lonNext) - a.angle);
            const applying = orbNext < orbNow;
            aspList.push({ a: positions[i], b: positions[j], asp: a, orb: Math.abs(diff - a.angle).toFixed(1), applying });
            break;
          }
        }
      }
    }
    const patterns = detectPatterns(aspList, positions); // 相位格局（現代心理占星）
    const elemCount = { 火: 0, 土: 0, 風: 0, 水: 0 };
    positions.forEach(p => elemCount[p.sign.elem]++);
    const topEl = Object.keys(elemCount).filter(k => elemCount[k] === Math.max(...Object.values(elemCount)));

    // 七政必然尊貴＋命主星＋臨界度
    const dignified = positions.map(p => ({ p, dig: dignityOf(p.id, p.sign.name) })).filter(x => x.dig && x.dig.key !== '平');
    const rulerP = positions.find(p => p.id === SIGN_RULER[ascSign.name]);
    const rulerDig = dignityOf(rulerP.id, rulerP.sign.name);
    const crits = positions.map(p => ({ p, c: critDeg(p.lon) })).filter(x => x.c);

    // 月相人格（Rudhyar 月相週期）
    const mphase = moonPhase(positions[0].lon, positions[1].lon);
    // 宮主星飛宮：各宮宮首星座守護星落在哪一宮
    const pById = {}; positions.forEach(p => { pById[p.id] = p; });
    const houseRulers = [];
    for (let h = 1; h <= 12; h++) {
      const cuspSign = signOf(pc.cusps[h]);
      const rid = SIGN_RULER[cuspSign.name];
      const rp = pById[rid];
      houseRulers.push({ house: h, cuspSign, rulerP: rp, inHouse: rp.house, coRuler: MODERN_CORULER[cuspSign.name] });
    }

    // 今日行運（Transit）：當前慢星位置＋對本命盤的相位＋落本命宮
    const tjdUT = Astro.toJD(tnow.getFullYear(), tnow.getMonth() + 1, tnow.getDate(), tnow.getHours(), tnow.getMinutes()) + tnow.getTimezoneOffset() / 1440;
    const tjde = tjdUT + Astro.deltaT(tnow.getFullYear()) / 86400;
    const transits = TRANSIT_ACTORS.map(id => {
      const P = PLANETS.find(x => x.id === id);
      const tl = Astro.planetLongitude(id, tjde);
      const retro = Astro.norm360(tl - Astro.planetLongitude(id, tjde - 3)) > 180;
      return { ...P, lon: tl, sign: signOf(tl), retro, house: Astro.houseOf(tl, pc.cusps) };
    });
    const natalTargets = [
      ...positions.filter(p => ['sun', 'moon', 'mercury', 'venus', 'mars'].includes(p.id)).map(p => ({ name: p.name, id: p.id, lon: p.lon })),
      ...(noTime ? [] : [{ name: '上升', id: 'asc', lon: pc.asc }, { name: '天頂MC', id: 'mc', lon: pc.mc }])
    ];
    const tAspects = [];
    for (const t of transits) for (const nt of natalTargets) {
      const diff = angSep(t.lon, nt.lon);
      for (const a of ASPECTS) {
        const orb = (a.angle === 0 || a.angle === 180) ? 3 : 2.5; // 行運取較緊容許度
        if (Math.abs(diff - a.angle) <= orb) { tAspects.push({ t, nt, asp: a, orb: Math.abs(diff - a.angle).toFixed(1) }); break; }
      }
    }
    // 依觸動深度排序：冥天土 > 木；再依容許度
    const T_WEIGHT = { pluto: 0, uranus: 1, neptune: 1, saturn: 2, jupiter: 3 };
    tAspects.sort((m, n) => (T_WEIGHT[m.t.id] - T_WEIGHT[n.t.id]) || (+m.orb) - (+n.orb));

    // 二次推運（Secondary Progression，一日一年）：出生後第 N 日的天象＝第 N 歲的內在演進
    const ageYears = (tjdUT - jdUT) / 365.2422;
    const pjde = jde + ageYears;               // 出生 JDE 往後推「年齡」天
    const progSun = Astro.sunLongitude(pjde), progMoon = Astro.moonLongitude(pjde);
    const progSunSign = signOf(progSun), progMoonSign = signOf(progMoon);
    const progSunMoved = signOf(positions[0].lon) !== progSunSign;
    // 推運月亮換座：往後逐日掃描下次進入新星座的時刻
    let nextMoonSignJde = pjde, guard = 0;
    while (signOf(Astro.moonLongitude(nextMoonSignJde)) === progMoonSign && guard++ < 4000) nextMoonSignJde += 0.02;
    const yearsToNextSeason = nextMoonSignJde - pjde;   // 推運日＝實際年
    const nextSeasonSign = signOf(Astro.moonLongitude(nextMoonSignJde));
    const nextSeasonDate = new Date(tnow.getTime() + yearsToNextSeason * 365.2422 * 86400000);

    // 中點（Ebertin 宇宙生物學）：核心三組整合點，並找出被本命行星啟動者（緊容許度 1.5°）
    const MID_DEFS = [
      { key: '日/月', ids: ['sun', 'moon'], a: positions[0].lon, b: positions[1].lon, mean: '意志與情感的整合點，代表你內在陰陽的匯流之處，也是親密關係與身心合一的核心議題。' },
      { key: '金/火', ids: ['venus', 'mars'], a: pById.venus.lon, b: pById.mars.lon, mean: '愛與慾的整合點，代表你情感吸引力與行動熱情如何結合，是感情能量的引擎。' },
      ...(noTime ? [] : [{ key: 'ASC/MC', ids: [], a: pc.asc, b: pc.mc, mean: '個人與世界的整合點，代表你如何把自我形象轉化為社會定位與人生成就。' }])
    ];
    const midpoints = MID_DEFS.map(md => {
      const lon = midpoint(md.a, md.b);
      const hits = positions.filter(p => !md.ids.includes(p.id)).filter(p => {
        const d = angSep(p.lon, lon);
        return d <= 1.5 || Math.abs(d - 90) <= 1.5 || Math.abs(d - 180) <= 1.5; // 硬相位軸（合/刑/沖）啟動
      });
      return { ...md, lon, sign: signOf(lon), house: Astro.houseOf(lon, pc.cusps), hits };
    });
    return { noTime, cityName, lat, lon, tz, raw, positions, pc, ascSign, mcSign, moon0, moon1, moonSure, sun0, sun1, sunSure, node, fortune, tsH, tsM, aspList, patterns, elemCount, topEl, dignified, rulerP, rulerDig, crits, mphase, pById, houseRulers, tnow, transits, tAspects, ageYears, progSunSign, progMoonSign, progSunMoved, yearsToNextSeason, nextSeasonSign, nextSeasonDate, midpoints };
  }

  // 詳細分析要的資料（文字在 js/deep/astrology.js）
  function deepArg(d) {
    const ascX = Astro.norm360(d.pc.asc) % 30, ai = SIGNS.indexOf(d.ascSign), ascNear = ascX < 1.5 ? SIGNS[(ai + 11) % 12].name : ascX > 28.5 ? SIGNS[(ai + 1) % 12].name : '';
    const coName = MODERN_CORULER[d.ascSign.name], co = PLANETS.find(p => p.name === coName);
    return {
      SIGNS, P: d.positions, asps: d.aspList, patterns: d.patterns, noTime: d.noTime, moonSure: d.moonSure, sunSure: d.sunSure, moonDay: [d.moon0, d.moon1],
      sunAlt: d.positions[0].sign === d.sun0 ? d.sun1 : d.sun0, asc: d.ascSign, mc: d.mcSign, ascDeg: degInSign(d.pc.asc), ascNear, cusps: [null, ...d.houseRulers.map(r => r.cuspSign)],
      ruler: d.rulerP, rulerId: SIGN_RULER, coRuler: coName, coId: co && co.id, houseRulers: d.houseRulers, elem: d.elemCount, phase: d.mphase, phaseSure: !d.noTime || Math.floor(Astro.norm360(d.mphase.elong - 6.5) / 45) === Math.floor(Astro.norm360(d.mphase.elong + 6.5) / 45), nodeSign: signOf(d.node), nodeHouse: Astro.houseOf(d.node, d.pc.cusps),
      fortuneHouse: Astro.houseOf(d.fortune, d.pc.cusps), transits: d.transits, tAsps: d.tAspects, age: d.ageYears, birthYear: d.raw.y, today: `${d.tnow.getFullYear()}/${d.tnow.getMonth() + 1}/${d.tnow.getDate()}`,
      progSun: d.progSunSign, progMoon: d.progMoonSign, progSunMoved: d.progSunMoved, nextSign: d.nextSeasonSign, nextDate: `${d.nextSeasonDate.getFullYear()}年${d.nextSeasonDate.getMonth() + 1}月`, dig: dignityOf, crit: critDeg
    };
  }

  function render(el) {
    const bf = App.birthForm({ gender: false, noTime: true, custom: true, late: false });
    el.innerHTML = `
      <div class="panel">
        <h3>輸入出生資料</h3>
        ${bf.html}
        <button class="btn" id="as-go" style="margin-top:14px">${Icons.svg('astrology')} 排星盤</button>
        <p class="muted" style="margin-top:8px">填出生地當時鐘上的時間就好，時區和日光節約時間會自動換算。宮位用 Placidus 制。</p>
      </div>
      <div id="as-result"></div>`;
    bf.bind(el);

    el.querySelector('#as-go').addEventListener('click', () => {
      const b = bf.read(el);
      if (!b) return;
      const resEl = el.querySelector('#as-result');
      resEl.innerHTML = '';
      const D = chart(b), { noTime, cityName, lat, lon, tz, raw, positions, pc, ascSign, mcSign, moon0, moon1, moonSure, sun0, sun1, sunSure, node, fortune, tsH, tsM, aspList, patterns, elemCount, topEl, dignified, rulerP, rulerDig, crits, mphase, pById, houseRulers, tnow, transits, tAspects, ageYears, progSunSign, progMoonSign, progSunMoved, yearsToNextSeason, nextSeasonSign, nextSeasonDate, midpoints } = D;
      const darg = deepArg(D), deep = Deep.astrology(darg);
      const rank = (z) => (PERSONAL_PLANETS.has(z.a.id) ? 0 : 1) + (PERSONAL_PLANETS.has(z.b.id) ? 0 : 1);
      const others = aspList.filter(x => !darg.covered.has(x.a.id + x.b.id)).sort((m, n) => rank(m) - rank(n) || (+m.orb) - (+n.orb));

      const div = document.createElement('div');
      div.innerHTML = `<div class="panel result">
        <h3>本命星盤</h3>
        <div class="muted" style="text-align:center">${b.label}（UTC${tz >= 0 ? '+' : ''}${tz}）· ${cityName}（${lat.toFixed(2)}°, ${lon.toFixed(2)}°）<br>
        ${noTime ? '<b style="color:var(--cinnabar)">沒有出生時間</b>，上升、天頂和宮位不列。' : `真太陽時 ${String(tsH).padStart(2, '0')}:${String(tsM).padStart(2, '0')} · 宮位制：${pc.system}`}${b.notes.length ? `<br>${b.notes.join('。')}。` : ''}</div>
        ${noTime ? `<div class="aspect" style="border-left:3px solid var(--cinnabar);margin:8px 0"><p>上升星座大約兩小時換一個，沒有時間就不能算。${moonSure ? `月亮那天整天都在${moon0.name}，月亮星座可以放心看。` : `月亮那天從${moon0.name}換到${moon1.name}，兩個都看看哪個像你。`}${sunSure ? '' : `太陽那天也從${sun0.name}換到${sun1.name}，兩個都看看。`}月亮的度數最多差 7 度，跟月亮有關的相位、格局、中點和推運時間先參考就好。</p></div>` : ''}
        ${wheelSVG(positions, pc.cusps, noTime ? 0 : pc.asc, pc.mc, noTime)}
        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin:12px 0">
          <div class="aspect" style="text-align:center;min-width:130px"><b>${Icons.svg('sun', { size: 16 })} 太陽星座</b><span style="font-size:22px">${zodiacIcon(positions[0].sign, { size: 22 })} ${positions[0].sign.name}</span></div>
          <div class="aspect" style="text-align:center;min-width:130px"><b>${Icons.svg('moon', { size: 16 })} 月亮星座</b><span style="font-size:22px">${zodiacIcon(positions[1].sign, { size: 22 })} ${positions[1].sign.name}</span>${moonSure ? '' : `<br><small style="color:var(--cinnabar)">也可能是${(positions[1].sign === moon0 ? moon1 : moon0).name}</small>`}</div>
          ${noTime ? '' : `<div class="aspect" style="text-align:center;min-width:130px"><b>${Icons.svg('ascendant', { size: 16 })} 上升星座</b><span style="font-size:22px">${zodiacIcon(ascSign, { size: 22 })} ${ascSign.name}</span></div>`}
        </div>
        <table class="chart astro-table">
          <tr><th>行星</th><th>星座</th><th>度數</th><th>宮位</th><th>意涵</th></tr>
          ${positions.map(p => { const d = dignityOf(p.id, p.sign.name); const dm = d && d.key !== '平' ? ` <small style="color:${d.good ? 'var(--gold-bright)' : 'var(--cinnabar)'}">${d.key}</small>` : ''; return `<tr><td>${planetIcon(p)} ${p.name}${p.retro ? ' <b style="color:var(--cinnabar)">℞</b>' : ''}</td><td>${zodiacIcon(p.sign)} ${p.sign.name}${dm}</td><td>${degInSign(p.lon)}</td><td>${noTime ? '<span class="muted">—</span>' : `第${p.house}宮<span class="muted">（${HOUSE_MEAN[p.house - 1]}）</span>`}</td><td class="muted">${p.mean}</td></tr>`; }).join('')}
          ${noTime ? '' : `<tr><td>${Icons.svg('ascendant', { size: 14 })} 上升</td><td>${zodiacIcon(ascSign)} ${ascSign.name}</td><td>${degInSign(pc.asc)}</td><td>第1宮首</td><td class="muted">外在形象與人生舞台入口</td></tr>`}
          ${noTime ? '' : `<tr><td>${Icons.svg('midheaven', { size: 14 })} MC 天頂</td><td>${zodiacIcon(mcSign)} ${mcSign.name}</td><td>${degInSign(pc.mc)}</td><td>${pc.system === 'Placidus' ? '第10宮首' : '天頂'}</td><td class="muted">事業志向與社會成就</td></tr>`}
          <tr><td>☊ 北交點（平均）</td><td>${zodiacIcon(signOf(node))} ${signOf(node).name}</td><td>${degInSign(node)}</td><td>${noTime ? '<span class="muted">—</span>' : `第${Astro.houseOf(node, pc.cusps)}宮`}</td><td class="muted">這輩子要練習的方向</td></tr>
          ${noTime ? '' : `<tr><td>⊗ 福點</td><td>${zodiacIcon(signOf(fortune))} ${signOf(fortune).name}</td><td>${degInSign(fortune)}</td><td>第${Astro.houseOf(fortune, pc.cusps)}宮<span class="muted">（${HOUSE_MEAN[Astro.houseOf(fortune, pc.cusps) - 1]}）</span></td><td class="muted">容易得到滿足和好處的地方</td></tr>`}
        </table>
        <hr class="divider">
        <p style="margin-top:8px">星盤元素${topEl.length > 1 ? `<b style="color:var(--gold-bright)">${topEl.join('、')}象</b>一樣多` : `以<b style="color:var(--gold-bright)">${topEl[0]}象</b>為主`}（火${elemCount.火}・土${elemCount.土}・風${elemCount.風}・水${elemCount.水}）。${positions.filter(p => p.retro).length ? `逆行行星：${positions.filter(p => p.retro).map(p => p.name).join('、')}。` : ''}</p>
        ${deep}
        <h4 style="margin-top:22px">盤上的資料</h4>
        <h4>主要相位</h4>
        <p>${aspList.length ? aspList.map(x => `<span class="tag ${x.asp.good === true ? 'gold' : ''}" ${x.asp.good === false ? 'style="color:var(--cinnabar)"' : ''}>${planetIcon(x.a)}${x.a.name} ${aspectIcon(x.asp)} ${planetIcon(x.b)}${x.b.name}（差${x.orb}°，${x.applying ? '入' : '出'}相位）</span>`).join('') : '無明顯主要相位'}</p>
        ${others.length ? `<details class="more"><summary>上面沒細講的相位（${others.length}）</summary>${others.map(x => `<div class="aspect" style="margin-top:6px;border-left:3px solid ${x.asp.good === true ? 'var(--gold-mid)' : x.asp.good === false ? 'var(--cinnabar)' : 'var(--panel-border)'}">
          <b>${planetIcon(x.a)}${x.a.name} ${aspectIcon(x.asp)} ${x.asp.name} ${planetIcon(x.b)}${x.b.name}</b> <span class="muted">差 ${x.orb}°</span>
          <p style="margin-top:3px">${aspectText(x)}</p></div>`).join('')}</details>` : ''}
        ${patterns.length ? `<p>格局：${patterns.map(pt => `<span class="tag">${pt.type}${pt.sign ? `於${pt.sign}` : ''}：${pt.planets.map(p => p.name).join('、')}</span>`).join('')}</p>` : ''}
        <hr class="divider">
        <h4>${Icons.svg('ascendant', { size: 16 })} ${noTime ? '' : '命主星和'}七政旺弱</h4>
        ${noTime ? '<p class="muted">沒有出生時間，命主星不列。旺弱只看星座，不受時間影響。</p>' : `<p>命主星（上升守護）：<b>${planetIcon(rulerP)}${rulerP.name}</b>，${rulerP.sign.name}第${rulerP.house}宮${rulerDig && rulerDig.key !== '平' ? `，${rulerDig.label}` : ''}${MODERN_CORULER[ascSign.name] ? `（現代共治：${MODERN_CORULER[ascSign.name]}）` : ''}</p>`}
        <p>${dignified.length ? dignified.map(x => `<span class="tag ${x.dig.good ? 'gold' : ''}" ${x.dig.good === false ? 'style="color:var(--cinnabar)"' : ''}>${x.p.name}${x.p.sign.name} ${x.dig.label}</span>`).join('') : '日月到土星七顆都是平勢，沒有特別旺或弱。'}${crits.map(x => `<span class="tag">${x.p.name} ${x.c.tag}</span>`).join('')}</p>
        <p class="muted" style="font-size:12px">旺弱照傳統七政必然尊貴，入廟、曜升有力，失勢、落陷較弱。天王、海王、冥王不論旺弱。</p>
        <h4>${Icons.svg('moon', { size: 16 })} 出生月相</h4>
        <p><b>${mphase.name}</b>，日月相距 ${mphase.elong.toFixed(0)}°，受照 ${(mphase.illum * 100).toFixed(0)}%（${mphase.waxing ? '漸盈' : '漸虧'}）。<span class="muted">照 Rudhyar 月相八分法。</span></p>
        ${noTime && Math.floor(Astro.norm360(mphase.elong - 6.5) / 45) !== Math.floor(Astro.norm360(mphase.elong + 6.5) / 45) ? '<p class="muted" style="color:var(--cinnabar)">※ 那天剛好在兩種月相的交界，沒有出生時間不能確定是哪一種。</p>' : ''}
        <h4>${Icons.svg('astrology', { size: 16 })} 今日行運（${tnow.getFullYear()}/${tnow.getMonth() + 1}/${tnow.getDate()}）</h4>
        <p>${transits.map(t => `<span class="tag">${planetIcon(t)}${t.name} ${zodiacIcon(t.sign, { size: 13 })}${t.sign.name}${t.retro ? '℞' : ''}${noTime ? '' : `（本命第${t.house}宮）`}</span>`).join('')}</p>
        <p>${tAspects.length ? tAspects.map(x => `<span class="tag ${x.asp.good === true ? 'gold' : ''}" ${x.asp.good === false ? 'style="color:var(--cinnabar)"' : ''}>行運${x.t.name} ${aspectIcon(x.asp)}${x.asp.name} 本命${x.nt.name}（差${x.orb}°）</span>`).join('') : '木星到冥王星目前跟你的日月水金火、上升、天頂沒有緊密角度。'}</p>
        <p class="muted" style="font-size:12px">只看走得慢的木土天海冥，容許度 2.5 到 3 度，以你打開這頁的時刻計算。</p>
        <h4>${Icons.svg('moon', { size: 16 })} 二次推運（約 ${Math.floor(ageYears)} 歲）</h4>
        <p><span class="tag">推運月亮 ${zodiacIcon(progMoonSign)}${progMoonSign.name}</span><span class="tag">約 ${nextSeasonDate.getFullYear()}/${nextSeasonDate.getMonth() + 1}（${yearsToNextSeason.toFixed(1)} 年後）換到${nextSeasonSign.name}</span><span class="tag">推運太陽 ${zodiacIcon(progSunSign)}${progSunSign.name}${progSunMoved ? `（從${positions[0].sign.name}走過來）` : '（還在本命星座）'}</span></p>
        <p class="muted" style="font-size:12px">一日一年法：出生後第幾天的天象，對應第幾歲。</p>
        <details class="more"><summary>宮首、宮主星、中點</summary>
        ${noTime ? '' : `<h4>宮首一覽（${pc.system}）</h4>
        <p>${[1,2,3,4,5,6,7,8,9,10,11,12].map(h => `<span class="tag">${h}宮 ${zodiacIcon(signOf(pc.cusps[h]), { size: 14 })}${degInSign(pc.cusps[h])}</span>`).join('')}</p>`}
        ${noTime ? '' : `<h4>${Icons.svg('ascendant', { size: 16 })} 宮主星飛宮（宮位連動）</h4>
        <p class="muted" style="margin-top:-2px">每一宮宮首所落星座的守護星，實際坐落在哪一宮——代表該生命領域的能量最終「流向、連結」到哪個領域，是傳統占星看宮位互涉的關鍵鑰匙。</p>
        <table class="chart astro-table hr-tbl">
          <tr><th>宮位</th><th>宮首</th><th>宮主星</th><th>落宮</th><th>連動意涵</th></tr>
          ${houseRulers.map(r => `<tr><td>${r.house}宮<span class="muted">（${HOUSE_MEAN[r.house - 1]}）</span></td><td>${zodiacIcon(r.cuspSign)}${r.cuspSign.name}</td><td>${planetIcon(r.rulerP)}${r.rulerP.name}${r.coRuler ? `<span class="muted">/${r.coRuler}</span>` : ''}</td><td>第${r.inHouse}宮</td><td class="muted">${r.house === r.inHouse ? '宮主坐本宮——該領域自主穩固、能量內守' : `「${HOUSE_MEAN[r.house - 1]}」牽動「${HOUSE_MEAN[r.inHouse - 1]}」`}</td></tr>`).join('')}
        </table>
        <p class="muted" style="font-size:11.5px;margin-top:4px">※ 守護星採傳統七政系統（天蠍/水瓶/雙魚另註現代共治星）。宮主落本宮主自主穩固，落對宮主拉扯外求，宜綜合全盤判讀。</p>`}
        <h4>${Icons.svg('astrology', { size: 16 })} 中點整合（Midpoint · Ebertin 宇宙生物學）</h4>
        <p class="muted" style="margin-top:-2px">中點是兩顆行星「連線的正中央」，代表兩股能量融合後的敏感點。當有行星恰好落在中點的合／刑／沖軸上，該整合議題就被強烈啟動——這是技術流占星最精微的一層。</p>
        ${midpoints.map(md => `<div class="aspect" style="margin-top:6px;border-left:3px solid ${md.hits.length ? 'var(--gold-mid)' : 'var(--panel-border)'}">
          <b>${md.key} 中點：${zodiacIcon(md.sign)}${md.sign.name} ${degInSign(md.lon)}${noTime ? '' : `（第${md.house}宮）`}</b>${md.hits.length ? ` <span class="tag gold">被${md.hits.map(h => h.name).join('、')}啟動</span>` : ''}
          <p style="margin-top:3px">${md.mean}${md.hits.length ? `你的<b>${md.hits.map(h => h.name).join('、')}</b>正落在此中點軸上——代表這股行星能量直接介入了這個整合點，使該議題在你身上格外鮮明、反覆浮現，是人格中極具辨識度的一環。` : '此中點目前未被本命行星緊密啟動，議題以背景基調的方式運作，不特別突顯。'}</p>
        </div>`).join('')}
        <p class="muted" style="font-size:11.5px;margin-top:4px">※ 中點採 <b>Ebertin 宇宙生物學</b>取向，列日/月、金/火、ASC/MC 三組核心中點；啟動判定取 1.5° 緊容許度的合、刑、沖軸。</p>
        </details>
      </div>`;
      resEl.appendChild(div);

      AI.attach(div.querySelector('.panel'), () =>
        `請為以下西洋占星本命盤做深度解讀。
出生：${b.label}（UTC${tz >= 0 ? '+' : ''}${tz}），${cityName}（${lat}°, ${lon}°）${noTime ? '' : `，宮位制：${pc.system}`}
${noTime ? `【重要】本次未提供出生時間，行星位置以正午 12:00 推算。因此：上升、天頂、宮位、宮主星、命主星一律無法判定，請「絕對不要」臆測或提及上升星座與任何宮位落點；${moonSure ? '月亮那天沒有換星座，月亮星座可以確定。' : `月亮那天從${moon0.name}換到${moon1.name}，請兩種都說明。`}${sunSure ? '' : `太陽那天從${sun0.name}換到${sun1.name}，請兩種都說明。`}請只就行星星座、沒有月亮的相位、七政旺弱作答；跟月亮有關的相位、格局、中點和推運月亮可能有約 7 度誤差，提到時要說不確定。` : ''}
星盤已由程式精算，請直接採用，不要自己重算。
行星位置（含宮位與逆行）：
${positions.map(p => `${p.name}：${p.sign.name} ${degInSign(p.lon)}${noTime ? '' : `，第${p.house}宮`}${p.retro ? '，逆行' : ''}`).join('\n')}
北交點：${signOf(node).name} ${degInSign(node)}${noTime ? '' : `，第${Astro.houseOf(node, pc.cusps)}宮；福點：${signOf(fortune).name} ${degInSign(fortune)}，第${Astro.houseOf(fortune, pc.cusps)}宮`}
${noTime ? '（上升、天頂、宮首：因出生時間未知，不予計算）' : `上升：${ascSign.name} ${degInSign(pc.asc)}，天頂MC：${mcSign.name} ${degInSign(pc.mc)}
宮首：${[1,2,3,4,5,6,7,8,9,10,11,12].map(h => `${h}宮${signOf(pc.cusps[h]).name}`).join('、')}`}
主要相位：${aspList.map(x => `${x.a.name}${x.asp.name}${x.b.name}（容許度${x.orb}°，${x.applying ? '入相位' : '出相位'}）`).join('、') || '無'}
相位格局：${patterns.map(pt => `${pt.type}${pt.sign ? '於' + pt.sign : ''}(${pt.planets.map(p => p.name).join('')})`).join('、') || '無明顯格局'}
${noTime ? '' : `命主星（上升守護）：${rulerP.name} 於 ${rulerP.sign.name} 第${rulerP.house}宮${rulerDig && rulerDig.key !== '平' ? '（' + rulerDig.label + '）' : ''}`}
七政必然尊貴（傳統廟旺弱陷）：${dignified.length ? dignified.map(x => `${x.p.name}${x.dig.label}於${x.p.sign.name}`).join('、') : '七政皆平勢'}${crits.length ? `；臨界度：${crits.map(x => x.p.name + x.c.tag).join('、')}` : ''}
出生月相：${mphase.name}（${mphase.en}，日月相距${mphase.elong.toFixed(0)}°，${mphase.waxing ? '漸盈' : '漸虧'}）
${noTime ? '' : `宮主星飛宮：${houseRulers.map(r => `${r.house}宮主${r.rulerP.name}落${r.inHouse}宮`).join('、')}`}
元素分布：火${elemCount.火} 土${elemCount.土} 風${elemCount.風} 水${elemCount.水}
【今日行運 Transit】(${tnow.getFullYear()}/${tnow.getMonth() + 1}/${tnow.getDate()})當前慢星：${transits.map(t => `${t.name}${t.sign.name}${t.retro ? '逆' : ''}${noTime ? '' : `(本命第${t.house}宮)`}`).join('、')}
行運相位：${tAspects.length ? tAspects.map(x => `行運${x.t.name}${x.asp.name}本命${x.nt.name}(差${x.orb}°)`).join('、') : '無緊密相位'}
【二次推運 Secondary Progression】現年約${Math.floor(ageYears)}歲：推運太陽${progSunSign.name}${progSunMoved ? `（已由本命${positions[0].sign.name}推進）` : '（仍在本命座）'}、推運月亮${progMoonSign.name}（情緒季節，約${yearsToNextSeason.toFixed(1)}年後轉入${nextSeasonSign.name}）
【中點 Midpoint · Ebertin】${midpoints.map(md => `${md.key}中點於${md.sign.name}${degInSign(md.lon)}${noTime ? '' : `第${md.house}宮`}${md.hits.length ? `（被${md.hits.map(h => h.name).join('、')}啟動）` : ''}`).join('；')}
${noTime ? '請以現代心理占星取向分析（跳過所有需要上升與宮位的項目）：' : '請以現代心理占星取向分析：'}1) ${noTime ? '太陽與月亮的人格組合（不談上升）' : '太陽月亮上升三位一體人格'} 2) 出生月相（Rudhyar 週期）反映的內在情感節奏與人生階段原型${noTime ? '' : ' 3) 行星落宮的生命領域重點'} 4) 水金火的溝通/感情/行動風格 5) 木土的機會與課題（含逆行課題）6) 重要相位與相位格局——特別留意入相位（能量漸強、更關鍵）與出相位的差別 7) ${noTime ? '七政旺弱（入廟曜升為天賦、失勢落陷為課題；此項不受出生時間影響）' : '命主星落點與七政旺弱（入廟曜升為天賦、失勢落陷為課題）'}${noTime ? '' : ' 8) 宮主星飛宮串起的宮位連動（哪些生命領域彼此牽引）'} 9) 今日行運：當前木土天海冥${noTime ? '' : '落本命宮位與'}對本命的相位，代表現階段的人生課題與機會（流年運勢重點）10) 二次推運：推運太陽的自我演化階段、推運月亮的情緒季節（現在的內心狀態與下一季的轉變）——請對比「行運＝外在際遇」與「推運＝內在成熟」兩者是否同步 11) 中點整合（被行星啟動者尤其重要）12) 綜合本命天賦、當前行運與內在推運，給出適合的發展方向與近期建議。`);
    });
  }

  // 供三合一綜合命盤共用（傳統必然尊貴／命主星）
  window.AstroTools = { PLANETS, detectPatterns, aspectsOf, MOON_TRAIT, dignityOf, SIGN_RULER, MODERN_CORULER, critDeg };

  App.register({
    id: 'astrology',
    icon: Icons.svg('astrology'),
    title: '西洋占星',
    desc: 'Placidus 宮位制、SVG 星盤、逆行標示、行星落點與相位逐條解讀、今年運勢。',
    render
  });
})();
