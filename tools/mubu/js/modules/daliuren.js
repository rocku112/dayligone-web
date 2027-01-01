/* 暮卜先知 · 大六壬神課（天地盤・四課・三傳・貴神） */
(() => {
  const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const ZHI_WX = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];
  const YINYANG = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0]; // 1陽0陰（子陽丑陰…）
  const GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const GAN_WX = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'];
  const GAN_YY = [1, 0, 1, 0, 1, 0, 1, 0, 1, 0];
  // 十二將神名
  const JIANG = { 0: '神后', 1: '大吉', 2: '功曹', 3: '太衝', 4: '天罡', 5: '太乙', 6: '勝光', 7: '小吉', 8: '傳送', 9: '從魁', 10: '河魁', 11: '登明' };
  // 日干寄宮
  const JIGONG = { 甲: 2, 乙: 4, 丙: 5, 丁: 7, 戊: 5, 己: 7, 庚: 8, 辛: 10, 壬: 11, 癸: 1 };
  // 中氣 k → 月將地支
  const YUEJIANG = { 1: 0, 3: 11, 5: 10, 7: 9, 9: 8, 11: 7, 13: 6, 15: 5, 17: 4, 19: 3, 21: 2, 23: 1 };
  // 三刑
  const XING = { 0: 3, 3: 0, 2: 5, 5: 8, 8: 2, 1: 10, 10: 7, 7: 1, 4: 4, 6: 6, 9: 9, 11: 11 };
  const SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
  const KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };

  // 十二天將（貴人起）
  const TIANJIANG = ['貴人', '螣蛇', '朱雀', '六合', '勾陳', '青龍', '天空', '白虎', '太常', '玄武', '太陰', '天后'];
  // 晝夜貴人（日干 → [晝, 夜]）
  const GUIREN = { 甲: [1, 7], 戊: [1, 7], 庚: [1, 7], 乙: [0, 8], 己: [0, 8], 丙: [11, 9], 丁: [11, 9], 壬: [5, 3], 癸: [5, 3], 辛: [6, 2] };

  const wxKe = (a, b) => KE[a] === b; // a 剋 b

  // 九宗門：這一課怎麼取出初傳，代表事情的型態
  const METHOD_INFO = {
    元首課: '四課裡只有一處上剋下。事情由上面、外面的人主導，名正言順，照規矩走就順。先動的一方有利。',
    重審課: '四課裡只有一處下剋上。事情由下面的人或自己先發動，起頭會有反覆，要多想一次再做。後動的一方有利。',
    比用課: '四課裡有兩處以上相剋，取跟日干同陰陽的那一個。眼前不只一條路，選跟自己性質相近、熟悉的人與方法。也叫知一課。',
    涉害課: '幾處相剋又分不出陰陽，取受剋最深的那一個。過程要闖好幾關，拖得比想像久，撐到最後才看得到結果。',
    '遙剋・蒿矢': '四課上下不相剋，外面有神來剋日干。別人先對你有動作，但力道不強，像草做的箭，嚇人多過傷人。',
    '遙剋・彈射': '四課上下不相剋，由日干去剋外面的神。是你主動去追，距離遠、力氣要用得久才有回應。',
    '昴星・虎視': '四課無剋，陽日看酉位上面的神。像老虎盯著看，表面安靜、暗地緊張。先守住，出門與簽約都要小心。',
    '昴星・掩目': '四課無剋，陰日看酉落在哪裡。看不清對方的意思，心裡有話不說。適合等、適合打聽，不適合出手。',
    別責課: '四課只剩三課，缺一角，要借外面的力量才湊得齊。事情條件不完整，靠合作、找替代方案才能成。',
    八專課: '日干與日支同位，四課只剩兩課。兩個人擠在一起，內外不分，合作要先把界線畫清楚，感情上防有第三人。',
    '伏吟・有剋': '天地盤不動。事情卡在原地，但裡面已經有拉扯，不能完全不管。',
    '伏吟・自任': '天地盤不動，陽日。靠自己硬撐，走不開也放不下。守住現況，等時機自己動。',
    '伏吟・自信': '天地盤不動，陰日。心裡有想法但沒說出口，外面看不出來。先待在原地，把話講清楚。',
    '反吟・有剋': '天地盤對沖。來來回回、說好又變，去的會回來、來的會走。凡事做兩手準備。',
    '反吟・井欄射': '天地盤對沖又無剋，取驛馬發用。沒有靠山，得自己跑。變動是必然的，早點動比被動好。'
  };
  const methodInfo = (m) => METHOD_INFO[m] || '';
  // 十二天將：落在三傳、用神上時帶來的人與事
  const TJ_INFO = {
    貴人: { good: true, t: '有地位、說話算話的人出面' }, 螣蛇: { good: false, t: '驚慌、怪事、睡不安，多是虛驚' }, 朱雀: { good: false, t: '文書、訊息、口舌，留意說錯話' },
    六合: { good: true, t: '合作、媒介、私下談成' }, 勾陳: { good: false, t: '拖延、牽連、房地或公家的事' }, 青龍: { good: true, t: '錢財、喜事、正當的進展' },
    天空: { good: false, t: '落空、不實的話，先查證' }, 白虎: { good: false, t: '急、傷、病，動作要慢' }, 太常: { good: true, t: '飲食、衣物、宴會、穩定的收入' },
    玄武: { good: false, t: '暗中損失、遺失、有人隱瞞' }, 太陰: { good: true, t: '暗地裡的幫忙，低調進行較好' }, 天后: { good: true, t: '女性貴人、恩惠、感情的事' }
  };

  // 三傳生剋速斷（初傳→中傳→末傳的五行流通）
  function chuanFlow(chuWx, zhongWx, mid2Wx) {
    const rel = (a, b) => a === b ? '比和' : SHENG[a] === b ? '相生' : KE[a] === b ? '相剋(前剋後)' : KE[b] === a ? '相剋(後剋前)' : '無直接關係';
    const r1 = rel(chuWx, zhongWx), r2 = rel(zhongWx, mid2Wx);
    const goodFlow = (r1 === '相生' || r1 === '比和') && (r2 === '相生' || r2 === '比和');
    const badFlow = r1.includes('相剋') && r2.includes('相剋');
    let verdict;
    if (goodFlow) verdict = '三傳一氣流通，主事情發展順暢、善始善終，過程雖有波折但整體是往好的方向推進。';
    else if (badFlow) verdict = '三傳層層剋制，主過程阻礙重重、一波未平一波又起，需要突破多重關卡才能見到結果，宜有心理準備、步步為營。';
    else verdict = '三傳生剋參半，主事情有起有伏、好壞交織，關鍵在中傳（過程）的應對是否得當，能否化解阻力、順勢借力。';
    return { r1, r2, verdict };
  }

  function findYuejiang(y, m, d, hh, mi) {
    const jd = Astro.toJD(y, m, d, hh, mi);
    // 找最近的「中氣」（奇數 k）之前
    let best = null;
    for (const yy of [y - 1, y, y + 1]) {
      for (const k of [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23]) {
        const tj = Astro.solarTerm(yy, k);
        if (tj <= jd && (!best || tj > best.jd)) best = { jd: tj, k, name: Astro.TERM_NAMES[k] };
      }
    }
    return { zhi: YUEJIANG[best.k], term: best.name };
  }

  const CLASH = (z) => (z + 6) % 12;
  // 地支與寄在該支的天干，算涉害深淺用
  const HOUSED = {}; for (const [g, z] of Object.entries(JIGONG)) (HOUSED[z] = HOUSED[z] || []).push(GAN_WX[GAN.indexOf(g)]);

  /* 取三傳（九宗門）。dayGanIdx、dayZhi、offset（月將加時的位移）→ {courses, chu, zhong, mo, method}
   * 規則依《大六壬大全》：賊剋、比用、涉害（先比深淺，再比孟仲季，再分剛柔日）、遙剋、昴星、別責、八專、伏吟、反吟 */
  function transmissions(dayGanIdx, dayZhi, offset) {
    const tian = (z) => (z + offset) % 12, diOf = (t) => ((t - offset) % 12 + 12) % 12;
    const ji = JIGONG[GAN[dayGanIdx]], yang = !!GAN_YY[dayGanIdx], dw = GAN_WX[dayGanIdx];
    const u1 = tian(ji), u2 = tian(u1), u3 = tian(dayZhi), u4 = tian(u3);
    const courses = [
      { u: u1, d: ji, isGan: true, label: '一課(干陽)' }, { u: u2, d: u1, label: '二課(干陰)' },
      { u: u3, d: dayZhi, label: '三課(支陽)' }, { u: u4, d: u3, label: '四課(支陰)' }];
    const lower = (i) => i === 0 ? dw : ZHI_WX[courses[i].d];
    const uniq = (a) => [...new Set(a)];
    const zei = uniq(courses.filter((c, i) => wxKe(lower(i), ZHI_WX[c.u])).map(c => c.u));
    const ke = uniq(courses.filter((c, i) => wxKe(ZHI_WX[c.u], lower(i))).map(c => c.u));
    // 涉害深淺：從所臨地盤走回本位，沿路的支與寄干有幾個相剋
    const depth = (t, type) => {
      let n = 0;
      for (let z = diOf(t), k = 0; k < 12 && (k === 0 || z !== t); z = (z + 1) % 12, k++)
        for (const w of [ZHI_WX[z], ...(HOUSED[z] || [])]) if (type === '賊' ? wxKe(w, ZHI_WX[t]) : wxKe(ZHI_WX[t], w)) n++;
      return n;
    };
    const rank = (t) => [2, 5, 8, 11].includes(diOf(t)) ? 0 : [0, 3, 6, 9].includes(diOf(t)) ? 1 : 2;
    function choose(cands, type) {
      if (cands.length === 1) return { t: cands[0], how: '' };
      const same = cands.filter(t => YINYANG[t] === GAN_YY[dayGanIdx]);
      if (same.length === 1) return { t: same[0], how: '比用' };
      let pool = same.length ? same : cands;
      const dm = Math.max(...pool.map(t => depth(t, type))); pool = pool.filter(t => depth(t, type) === dm);
      const rm = Math.min(...pool.map(rank)); pool = pool.filter(t => rank(t) === rm);
      const prefer = yang ? u1 : u3;
      return { t: pool.includes(prefer) ? prefer : pool[0], how: '涉害' };
    }
    const done = (method, chu, zhong, mo) => ({ courses, method, chu, zhong, mo, tian, diOf });
    const chain = (method, t) => done(method, t, tian(t), tian(tian(t)));
    const hit = zei.length ? choose(zei, '賊') : ke.length ? choose(ke, '剋') : null;

    if (offset === 0) { // 伏吟：有剋取剋，無剋剛日取干上、柔日取支上；中末取刑，自刑則換另一邊，再不行取沖
      const chu = hit ? hit.t : yang ? u1 : u3;
      let zhong = XING[chu];
      if (zhong === chu) { zhong = chu === u1 ? u3 : u1; if (zhong === chu) zhong = CLASH(chu); }
      let mo = XING[zhong];
      if (mo === zhong || mo === chu) mo = CLASH(zhong);
      return done(hit ? '伏吟・有剋' : yang ? '伏吟・自任' : '伏吟・自信', chu, zhong, mo);
    }
    if (offset === 6) { // 反吟：有剋照剋取，無剋取日支驛馬，中傳支上、末傳干上
      if (hit) return chain('反吟・有剋', hit.t);
      return done('反吟・井欄射', YIMA[dayZhi], u3, u1);
    }
    if (hit) return chain(hit.how ? hit.how + '課' : zei.length ? '重審課' : '元首課', hit.t);
    if (ji === dayZhi) { // 八專：剛日干上順數三位、柔日四課上逆數三位，中末都是干上
      return done('八專課', yang ? (u1 + 2) % 12 : (u4 + 10) % 12, u1, u1);
    }
    // 遙剋：先看二三四課上神剋日干，沒有再看日干剋上神
    const far = [u2, u3, u4], hao = uniq(far.filter(t => wxKe(ZHI_WX[t], dw))), tan = uniq(far.filter(t => wxKe(dw, ZHI_WX[t])));
    if (hao.length) return chain('遙剋・蒿矢', choose(hao, '剋').t);
    if (tan.length) return chain('遙剋・彈射', choose(tan, '賊').t);
    if (uniq([ji, u1, dayZhi, u3]).length === 3) { // 別責：剛日取合干寄宮上神，柔日取支前三合；中末都是干上
      return done('別責課', yang ? tian(JIGONG[GAN[(dayGanIdx + 5) % 10]]) : (dayZhi + 4) % 12, u1, u1);
    }
    return yang ? done('昴星・虎視', tian(9), u3, u1) : done('昴星・掩目', diOf(9), u1, u3);
  }
  const YIMA = { 8: 2, 0: 2, 4: 2, 2: 8, 6: 8, 10: 8, 5: 11, 9: 11, 1: 11, 11: 5, 3: 5, 7: 5 }; // 日支驛馬

  // w：起課時刻 {y,m,d,hh,mi,term}
  function buildCourse(w) {
    const dp = Ganzhi.dayPillar(w.y, w.m, w.d), T = w.term || w;
    const hourIdx = Math.floor(((w.hh + 1) % 24) / 2) % 12;
    const yj = findYuejiang(T.y, T.m, T.d, T.hh, T.mi);
    const mp = Ganzhi.monthPillar(T.y, T.m, T.d, T.hh, T.mi);
    const offset = ((yj.zhi - hourIdx) % 12 + 12) % 12; // 月將加時：地盤 z 的上神 = z + offset
    const r = transmissions(dp.ganIdx, dp.zhiIdx, offset);

    // 貴人（卯到申時用晝貴）落地盤亥子丑寅卯辰順布，巳到戌逆布
    const dayHours = hourIdx >= 3 && hourIdx <= 8, gz = GUIREN[dp.gan][dayHours ? 0 : 1];
    const shun = [11, 0, 1, 2, 3, 4].includes(r.diOf(gz));
    const tjOf = {};
    for (let i = 0; i < 12; i++) tjOf[shun ? (gz + i) % 12 : (gz - i + 12) % 12] = TIANJIANG[i];

    // 旬空、遁干
    const head = dp.n - dp.n % 10, headZ = head % 12;
    const kong = [(headZ + 10) % 12, (headZ + 11) % 12];
    const dun = (z) => { const k = (z - headZ + 12) % 12; return k < 10 ? GAN[k] : ''; };
    return {
      ...r, dp, mp, hourIdx, yj, offset, isFuyin: offset === 0, isFanyin: offset === 6,
      jigong: JIGONG[dp.gan], dayGan: dp.gan, dayGanIdx: dp.ganIdx, daySupport: dp.zhiIdx,
      gz, dayHours, tjOf, shun, kong, dun, yima: YIMA[dp.zhiIdx], lu: [2, 3, 5, 6, 5, 6, 8, 9, 11, 0][dp.ganIdx]
    };
  }

  // ── 斷課要素：三傳六親、用神取用、年命上神 ──
  // 六親：以日干五行為我
  function liuqinOf(dayGanWx, zhiWx) {
    if (zhiWx === dayGanWx) return '兄弟';
    if (SHENG[zhiWx] === dayGanWx) return '父母';
    if (SHENG[dayGanWx] === zhiWx) return '子孫';
    if (KE[zhiWx] === dayGanWx) return '官鬼';
    return '妻財';
  }
  const LIUQIN_MEAN = {
    父母: '主長輩、文書、契約、宅舍與庇蔭，亦主辛勞操煩。',
    兄弟: '主同輩、同事、競爭者與分奪，逢之多主耗財、口舌或需與人共分。',
    子孫: '主福德、解憂、子女與晚輩，是解神——逢之憂疑可散、病訟得解，惟不利求官。',
    妻財: '主錢財、妻妾、實質收穫與所求之物，求財問婚見之為吉。',
    官鬼: '主官職、名位、丈夫，亦主疾病、訟事與壓力——求官見之吉，問病問訟見之凶。'
  };
  // 各問類的用神六親；婚姻看性別
  const CAT_USE = { 綜合: null, 求財: '妻財', 事業官運: '官鬼', 考試文書: '父母', 疾病: '官鬼', 出行: '父母', 尋人失物: '妻財', 訴訟: '官鬼' };
  const useOf = (cat, g) => cat === '婚姻感情' ? (g === 'F' ? '官鬼' : '妻財') : CAT_USE[cat];
  const CAT_USE_NOTE = {
    求財: '求財看妻財。', 事業官運: '求職、升遷看官鬼，最怕子孫來剋。', 考試文書: '考試、合約、證件看父母，最怕妻財來剋。',
    疾病: '看病以官鬼為病、子孫為藥。', 出行: '出門看父母（車船、道路）。', 尋人失物: '找東西看妻財，看它在哪個方位、空不空。', 訴訟: '打官司以官鬼為對方與官府，子孫能解。',
    婚姻感情: '感情上男看妻財、女看官鬼。', 綜合: '沒有指定問什麼，看三傳整體往哪裡走。'
  };
  const QCATS = ['綜合', '求財', '事業官運', '考試文書', '婚姻感情', '疾病', '出行', '尋人失物', '訴訟'];
  const DIRS = ['正北', '東北偏北', '東北偏東', '正東', '東南偏東', '東南偏南', '正南', '西南偏南', '西南偏西', '正西', '西北偏西', '西北偏北'];

  // 綜合判斷：每一條理由都列出來，加總得結論
  function judge(q, cat, use) {
    const dw = GAN_WX[q.dayGanIdx], why = [], bad = cat === '疾病' || cat === '訴訟'; // 病與官司：用神越弱越好
    const add = (n, t) => why.push({ n, t });
    const ch = [q.chu, q.zhong, q.mo], isK = (z) => q.kong.includes(z);
    const gan = q.courses[0].u, zhiUp = q.courses[2].u;
    if (SHENG[ZHI_WX[gan]] === dw) add(1, '日干上面的神生你，有人幫、自己狀態好');
    else if (KE[ZHI_WX[gan]] === dw) add(-1, '日干上面的神剋你，自己這邊壓力大');
    else if (SHENG[dw] === ZHI_WX[gan]) add(-1, '你去生日干上面的神，付出多、會累');
    if (KE[ZHI_WX[gan]] === ZHI_WX[zhiUp]) add(1, '你這邊壓得住對方');
    else if (KE[ZHI_WX[zhiUp]] === ZHI_WX[gan]) add(-1, '對方或環境壓過你');
    if (use) {
      const ins = ch.map((z, i) => ({ z, i })).filter(x => liuqinOf(dw, ZHI_WX[x.z]) === use);
      if (!ins.length) {
        const c4 = q.courses.some(c => liuqinOf(dw, ZHI_WX[c.u]) === use);
        add(bad ? 1 : c4 ? 0 : -1, c4 ? `${use}不在三傳、只在四課，事情有苗頭但還沒動起來` : `${use}不在三傳四課，${bad ? '病或對手不強' : '眼前還沒看到著落'}`);
      } else {
        const x = ins[ins.length - 1], ss = Ganzhi.season(ZHI_WX[x.z], q.mp.zhiIdx), nm = ['初傳', '中傳', '末傳'][x.i];
        const strong = ss === '旺' || ss === '相';
        if (isK(x.z)) add(bad ? 2 : -2, `${use}在${nm}（${ZHI[x.z]}）但逢空，${bad ? '問題沒有想像中嚴重' : '現在是空的，要等出空才算數'}`);
        else {
          add(bad ? -1 : 2, `${use}在${nm}（${ZHI[x.z]}），${bad ? '問題確實存在' : '所求的事有著落'}`);
          add(strong ? (bad ? -1 : 1) : (bad ? 1 : -1), `${use}在這個月屬「${ss}」，${strong ? '有力' : '力氣不夠'}`);
        }
        const tj = q.tjOf[x.z];
        if (!bad) add(TJ_INFO[tj].good ? 1 : -1, `${use}帶${tj}：${TJ_INFO[tj].t}`);
      }
      if (bad || cat === '事業官運') {
        const zs = ch.filter(z => liuqinOf(dw, ZHI_WX[z]) === '子孫' && !isK(z)).length;
        if (zs) add(bad ? 2 : -1, bad ? '子孫進三傳，有解、有藥、有人能調停' : '子孫進三傳會剋官鬼，現職或主管那邊有變數');
      }
    }
    const moQ = liuqinOf(dw, ZHI_WX[q.mo]);
    if (isK(q.mo)) add(-1, '末傳逢空，結尾容易不了了之');
    else if (moQ === '父母') add(1, '末傳生你，最後有收穫');
    else if (moQ === '官鬼' && use !== '官鬼') add(-1, '末傳剋你，最後要承擔壓力');
    if (isK(q.chu)) add(-1, '初傳逢空，起頭是虛的，先別當真');
    if (ch.every(isK)) add(-2, '三傳全空，事情多半不成形');
    const n = why.reduce((a, x) => a + x.n, 0);
    const v = cat === '疾病' ? ['身體的事看醫生', 'mid', '課不能判斷病情，該看就去看，不要延後。'] : n >= 4 ? ['可以進行', 'good', '條件大致齊了，照計畫走。'] : n >= 1 ? ['有機會，要花力氣', 'good', '方向可行，把下面不利的地方先處理掉。']
      : n >= -2 ? ['還沒定', 'mid', '好壞各半，先問清楚、留後路，再決定。'] : ['先緩一緩', 'bad', '眼前阻力大於助力，勉強做會吃虧，換時間或換方法。'];
    return { n, why, label: v[0], cls: v[1], advice: v[2] };
  }

  // 應期：用神（沒有就末傳）逢空等出空，不空看逢合、逢值的日子
  function timing(q, w, use) {
    const dw = GAN_WX[q.dayGanIdx], ch = [q.chu, q.zhong, q.mo];
    const z = (use && ch.slice().reverse().find(x => liuqinOf(dw, ZHI_WX[x]) === use)) ?? q.mo;
    const f = (d) => `${d.m}/${d.d}（${d.name}日）`;
    if (q.kong.includes(z)) {
      const left = 10 - q.dp.n % 10, t = Astro.fromJD(Astro.toJD(w.y, w.m, w.d, 12) + left);
      let i = 0, d = { y: t.y, m: t.m, d: t.d };
      let p = Ganzhi.dayPillar(d.y, d.m, d.d);
      while (p.zhiIdx !== z && i++ < 12) { const n = Astro.fromJD(Astro.toJD(d.y, d.m, d.d, 12) + 1); d = { y: n.y, m: n.m, d: n.d }; p = Ganzhi.dayPillar(d.y, d.m, d.d); }
      return `${ZHI[z]}現在落空，要等下一旬出空、遇到${ZHI[z]}日才有動靜，最近是 ${d.m}/${d.d}（${p.name}日）。`;
    }
    return `留意${ZHI[z]}日 ${f(Ganzhi.nextBranchDay(w, z))}，或跟它相合的${ZHI[Ganzhi.LIUHE[z]]}日 ${f(Ganzhi.nextBranchDay(w, Ganzhi.LIUHE[z]))}。大一點的事把「日」看成「月」。`;
  }

  // 給 AI 解讀附的事實：四課三傳的生剋、六親、空亡、天將吉凶
  function aiFacts(q, use) {
    const dw = GAN_WX[q.dayGanIdx], isK = (z) => q.kong.includes(z), W = (z) => ZHI_WX[z], lq = (z) => liuqinOf(dw, W(z));
    const luck = (z) => q.tjOf[z] + (TJ_INFO[q.tjOf[z]].good ? '吉' : '凶');
    const ch = [['初傳', q.chu], ['中傳', q.zhong], ['末傳', q.mo]], all = ['妻財', '官鬼', '父母', '子孫', '兄弟'];
    const inC = (z) => ch.filter(x => x[1] === z).map(x => x[0]).join('、'), nm = (c) => c.label.slice(0, 2);
    const no = all.filter(k => !ch.some(x => lq(x[1]) === k)), kc = q.courses.filter(c => isK(c.u)).map(nm), kz = ch.filter(x => isK(x[1])).map(x => x[0]);
    const c4 = q.courses.map(c => [nm(c) + '上神', c.u]), spots = [ch, c4].map(l => l.filter(x => lq(x[1]) === use)).find(l => l.length) || [];
    return AI.facts([
      `四課：${q.courses.map(c => `${nm(c)}${Ganzhi.wxSay('上神' + ZHI[c.u], W(c.u), c.isGan ? '日干' + q.dayGan : '下神' + ZHI[c.d], c.isGan ? dw : W(c.d))}，上神是${lq(c.u)}、${luck(c.u)}`).join('；')}`,
      `三傳：${ch.map(([n, z]) => `${Ganzhi.wxSay(n + ZHI[z], W(z), '日干' + q.dayGan, dw)}，${luck(z)}`).join('；')}`,
      `${Ganzhi.wxSay('初傳' + ZHI[q.chu], W(q.chu), '中傳' + ZHI[q.zhong], W(q.zhong))}；${Ganzhi.wxSay('中傳' + ZHI[q.zhong], W(q.zhong), '末傳' + ZHI[q.mo], W(q.mo))}`,
      `空亡：四課${kc.length ? '只有' + kc.join('、') + '的上神' : '都不空'}；三傳${kz.length ? '只有' + kz.join('、') : '都不空'}`,
      no.length && `三傳沒有${no.join('、')}`,
      use && `用神${use}${spots.length ? (no.includes(use) ? '不在三傳，只在' : '在') + spots.map(x => x[0] + ZHI[x[1]] + (isK(x[1]) ? '，逢空亡、現在是虛的' : '，不空')).join('；') : '三傳四課都沒有'}`,
      `日馬${inC(q.yima) ? '在' + inC(q.yima) : '不在三傳'}；日祿${inC(q.lu) ? '在' + inC(q.lu) : '不在三傳'}`
    ]);
  }

  function render(el) {
    const wf = App.whenField();
    el.innerHTML = `
      <div class="panel">
        <h3>起課</h3>
        <div class="form-grid" style="margin-bottom:10px">
          <div class="field" style="flex:1 1 220px"><label>所問之事</label><input class="dl-q" style="width:100%"></div>
          <div class="field"><label>問類</label><select class="dl-cat">${QCATS.map(c => `<option>${c}</option>`).join('')}</select></div>
          <div class="field"><label>性別</label><select class="dl-g" style="width:80px"><option value="M">男</option><option value="F">女</option></select></div>
          <div class="field"><label>出生年（西元，可留空）</label><input class="dl-by" type="number" inputmode="numeric" style="width:110px"></div>
          ${wf.html}
        </div>
        <button class="btn" id="dl-go">${Icons.svg('daliuren')} 起 課</button>
        <p class="muted" style="margin-top:10px">用月將加時辰排天地盤，看四課、三傳和十二天將。填出生年會多看本命和今年行年。涉害比深淺，貴人用甲戊庚牛羊，卯到申時算白天；晚上 11 點後仍算當天。加減分是本站自訂的。</p>
      </div>
      <div id="dl-result"></div>`;
    wf.bind(el);

    el.querySelector('#dl-go').addEventListener('click', () => {
      const resEl = el.querySelector('#dl-result');
      const w = wf.read(el);
      if (!w) return;
      resEl.innerHTML = '';
      const q = buildCourse(w);
      const question = App.esc(el.querySelector('.dl-q').value.trim());
      const cat = el.querySelector('.dl-cat').value, sex = el.querySelector('.dl-g').value;
      const dw = GAN_WX[q.dayGanIdx], use = useOf(cat, sex);
      const lq = (z) => liuqinOf(dw, ZHI_WX[z]);
      const isK = (z) => q.kong.includes(z);
      const J = judge(q, cat, use), when = timing(q, w, use);
      const chuan = [['初傳', q.chu, '起因'], ['中傳', q.zhong, '過程'], ['末傳', q.mo, '結果']];
      const kongTag = (z) => isK(z) ? '<span style="color:var(--cinnabar);font-size:12px">空</span>' : '';

      // 本命上神、行年上神（男一歲起寅順數，女一歲起申逆數，虛歲）
      const byRaw = +el.querySelector('.dl-by').value, by = byRaw >= 1 && byRaw <= 189 ? byRaw + 1911 : byRaw;
      const curY = Ganzhi.yearPillar(w.term.y, w.term.m, w.term.d, w.term.hh, w.term.mi).year;
      const self = by >= 1900 && by <= curY ? (() => {
        const nz = ((by - 4) % 12 + 12) % 12, age = curY - by + 1;
        const xn = sex === 'M' ? (2 + age - 1) % 12 : ((8 - (age - 1)) % 12 + 12) % 12;
        return [['本命', nz], ['今年行年', xn]].map(([k, z]) => { const s = q.tian(z); return { k, z, s, tj: q.tjOf[s], lq: lq(s), inC: chuan.some(c => c[1] === s) }; });
      })() : null;

      const courseCells = q.courses.map((c) => `
        <div style="text-align:center;padding:4px 8px">
          <div style="color:var(--cinnabar);font-size:13px">${q.tjOf[c.u]}</div>
          <div style="font-size:18px;color:var(--navy);font-weight:700">${ZHI[c.u]}${kongTag(c.u)}</div>
          <div style="font-size:17px">${c.isGan ? q.dayGan : ZHI[c.d]}</div>
          <div class="muted" style="font-size:12px">${c.label}</div>
        </div>`).reverse().join('');

      const chuanHTML = chuan.map(([n, z, r]) => `
        <div class="aspect" style="text-align:center;flex:1;padding:10px 6px${use && lq(z) === use ? ';border-color:var(--gold-mid)' : ''}">
          <b>${n}・${r}</b>
          <div style="color:var(--cinnabar);font-size:13px">${q.tjOf[z]}</div>
          <div style="font-size:22px;color:var(--navy);font-weight:700">${q.dun(z)}${ZHI[z]}${kongTag(z)}</div>
          <div class="muted" style="font-size:12px">${JIANG[z]}・${ZHI_WX[z]}・${Ganzhi.season(ZHI_WX[z], q.mp.zhiIdx)}</div>
          <div style="font-size:13px;color:var(--gold-deep);font-weight:600">${lq(z)}</div>
        </div>`).join('');

      // 天地盤：地盤十二支照方位排一圈（上南下北）
      const POS = [5, 6, 7, 8, 4, null, 9, 3, 10, 2, 1, 0, 11];
      const plate = `<div class="lr-ring">${POS.map(z => z === null
        ? `<div class="lr-mid"><b>${q.dp.name}日 ${ZHI[q.hourIdx]}時</b><br>月將${ZHI[q.yj.zhi]}${JIANG[q.yj.zhi]}<br>${q.dayHours ? '晝' : '夜'}貴人${ZHI[q.gz]}・${q.shun ? '順' : '逆'}行<br>旬空 ${q.kong.map(k => ZHI[k]).join('')}</div>`
        : `<div class="qm-cell"><div style="color:var(--cinnabar);font-size:12px">${q.tjOf[q.tian(z)]}</div><div class="star">${ZHI[q.tian(z)]}${kongTag(q.tian(z))}</div><div class="gong">地盤${ZHI[z]}</div></div>`).join('')}</div>`;

      const flow = chuanFlow(ZHI_WX[q.chu], ZHI_WX[q.zhong], ZHI_WX[q.mo]);
      const extra = [q.yima, q.lu].map((z, i) => chuan.filter(c => c[1] === z).map(c => i ? `${c[0]}是日祿，有薪水或固定收入的底` : `${c[0]}是驛馬，事情會動、要跑一趟`)).flat();
      const seek = cat === '尋人失物' ? (() => { const z = [q.chu, q.zhong, q.mo].find(x => lq(x) === '妻財') ?? q.mo; return `先往${DIRS[q.diOf(z)]}找（${ZHI[z]}落在地盤${ZHI[q.diOf(z)]}）。`; })() : '';

      const div = document.createElement('div');
      div.innerHTML = `<div class="panel result">
        <div style="text-align:center">
          <div class="muted">${question ? `所問：${question}（${cat}） · ` : cat + ' · '}${w.text}</div>
          <div class="muted">${q.dp.name}日 ${ZHI[q.hourIdx]}時 · 月將${ZHI[q.yj.zhi]}（${q.yj.term}後）· ${q.dayHours ? '晝貴' : '夜貴'} · 旬空${q.kong.map(k => ZHI[k]).join('')}</div>
          <span class="fortune-level ${J.cls}">${J.label}</span>
          ${cat === '疾病' ? '<p><b>身體的事以醫生說的為準，該看就去看，不要因為這一課延後。</b></p>' : `<p>${J.advice}</p>`}
        </div>
        <ul class="why">${J.why.map(x => `<li class="${x.n > 0 ? 'up' : x.n < 0 ? 'down' : ''}">${x.t}</li>`).join('')}</ul>
        <p><b>時間：</b>${when}${seek ? `<br><b>方位：</b>${seek}` : ''}</p>
        <hr class="divider">
        <h4>三傳</h4>
        <div style="display:flex;gap:8px">${chuanHTML}</div>
        <p style="margin-top:8px">${chuan.map(([n, z, r]) => `<b>${r}</b>：${lq(z)}帶${q.tjOf[z]}，${TJ_INFO[q.tjOf[z]].t}${isK(z) ? '，但逢空，力道虛' : ''}。`).join('<br>')}</p>
        <p style="margin-top:6px">${flow.verdict}${extra.length ? extra.join('；') + '。' : ''}</p>
        <h4>${q.method}</h4>
        <p>${methodInfo(q.method)}</p>
        <h4>四課</h4>
        <div style="display:flex;justify-content:center;gap:4px;flex-wrap:wrap;border:1px solid var(--panel-border);border-radius:10px;padding:6px">${courseCells}</div>
        <p class="muted" style="text-align:center;font-size:12px">由右往左讀：一、二課看自己，三、四課看對方或環境</p>
        <h4>天地盤</h4>
        ${plate}
        <hr class="divider">
        <h4>六親與用神</h4>
        <p>${CAT_USE_NOTE[cat]}</p>
        ${[...new Set(chuan.map(c => lq(c[1])))].map(k => `<p class="muted" style="margin-top:4px"><b style="color:var(--ink)">${k}</b>${k === use ? ' <span class="tag gold">用神</span>' : ''}：${LIUQIN_MEAN[k]}</p>`).join('')}
        ${self ? `<h4>本命與行年</h4>${self.map(x => `<div class="aspect" style="margin-top:6px"><b>${x.k}${ZHI[x.z]}，上面是${ZHI[x.s]}（${x.tj}、${x.lq}）${x.inC ? ' <span class="tag gold">入三傳</span>' : ''}</b>${TJ_INFO[x.tj].t}。${x.inC ? '這件事跟你切身有關，感受會很直接。' : x.k === '本命' ? '這件事對你影響較間接。' : '今年的處境跟這件事關聯不大。'}</div>`).join('')}` : ''}
      </div>`;
      resEl.appendChild(div);

      AI.attach(div.querySelector('.panel'), () =>
        `請以大六壬為以下課例斷課。
所問之事：${question || '（未明說）'}（問類：${cat}，${sex === 'M' ? '男' : '女'}）
時間：${w.text}，${q.mp.name}月 ${q.dp.name}日 ${ZHI[q.hourIdx]}時，月將${ZHI[q.yj.zhi]}（${JIANG[q.yj.zhi]}），旬空${q.kong.map(k => ZHI[k]).join('')}
課體：${q.method}（${methodInfo(q.method)}）
四課（上神/下神，附天將）：
${q.courses.map((c) => `${c.label}：上${ZHI[c.u]}(${JIANG[c.u]}/${q.tjOf[c.u]}) 下${c.isGan ? q.dayGan : ZHI[c.d]}`).join('\n')}
三傳：${chuan.map(([n, z]) => `${n}${q.dun(z)}${ZHI[z]}（${q.tjOf[z]}，${lq(z)}，${Ganzhi.season(ZHI_WX[z], q.mp.zhiIdx)}${isK(z) ? '，空亡' : ''}）`).join('、')}
貴人在${ZHI[q.gz]}（${q.dayHours ? '晝' : '夜'}貴），天將${q.shun ? '順' : '逆'}布；日馬${ZHI[q.yima]}，日祿${ZHI[q.lu]}
用神：${use || '不專取'}。
${self ? self.map(x => `${x.k}${ZHI[x.z]}上乘${ZHI[x.s]}（${x.tj}，${x.lq}）`).join('、') + '\n' : ''}本站初步判斷：${J.label}（結論照這個，不要講得更滿）；理由：${J.why.map(x => x.t).join('；')}。應期：${when}
${aiFacts(q, use)}
請依課體、三傳六親與生剋、神將吉凶、旬空旺衰，結合所問之事，判斷：1) 起因、發展、結果 2) 用神所示的成敗關鍵 3) 神將所主的人事 4) 應期 5) 具體建議。`);
    });
  }

  window.LiurenEngine = { transmissions, buildCourse };

  App.register({
    id: 'daliuren',
    icon: Icons.svg('daliuren'),
    title: '大六壬',
    desc: '月將加時布天地盤，看四課三傳、十二天將，直接說成不成、什麼時候有動靜。',
    render
  });
})();
