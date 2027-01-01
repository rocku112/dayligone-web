/* 暮卜先知 · 六爻卜卦（京房納甲・文王卦） */
// 問題是不是在講懷孕生產（preg）或身體病痛（sick）；梅花、六爻、奇門、大六壬、小六壬共用。
// 這兩種問題不給成敗、不給日期，只在算完之後換掉標籤和建議，分數照算。
window.BodyAsk = (() => {
  const NOT = /生產(線|力|部|管理|成本|設備|計畫|製造|商|量|基地|機|效率|訂單|流程|排程)|(工廠|大量|停止|恢復|產品|投入|國內|海外|委外|代工)生產|輪胎|車胎|換胎|爆胎|補胎|備胎|舊胎|新胎|胎壓|胎紋|健康食品|毛病|通病|電腦病毒/g;
  const PREG = /孕|胎|生產|待產|早產|難產|順產|自然產|產檢|產房|產後|預產|臨盆|分娩|剖腹|流產|小產|月子|試管|求子(?!公司)|不孕|懷上|生個?(小孩|孩子|寶寶|兒子|女兒)|想要(有|個)*(小孩|孩子|寶寶)/;
  const ILL = /病|癌|腫瘤|住院|開刀|手術|化療|治療|看醫生|發燒|症狀|吃藥/;
  const kind = (q) => { const t = String(q || '').replace(NOT, ''); return /生男生女/.test(t) || PREG.test(t.replace(/[陌學女男先醫新養人]生/g, '')) ? 'preg' : Deep.topic(t) === 'health' || (ILL.test(t) && Deep.topic(t) !== 'law') ? 'sick' : ''; };
  const say = (k, w) => k === 'preg' ? { label: '這件事看產檢', cls: 'mid', advice: `${w}不拿來推斷順不順，也看不出孩子的狀況，以產檢和醫生說的為準。有不舒服直接聯絡醫院，不要等。` }
    : { label: '身體的事看醫生', cls: 'mid', advice: `身體的事以醫生說的為準，該看就去看，不要因為這一${w}延後。` };
  const topic = (q) => Deep.topic(String(q || '').replace(NOT, '')); // 「健康食品」「毛病」不算問身體
  // 問身體卻選了別的問類時，改用「疾病」那一類；問題同時講到工作、錢這些，而且問類是自己挑的，就照他選的
  const ALSO = /工作|上班|公司|職|同事|老闆|主管|錢|費|賺|賠|保險|生意|買|賣|考|官司|告|感情|喜歡|復合|交往|分手|旅|出國|找|丟/;
  const toSick = (q, cat, sickId, allId) => cat !== sickId && kind(q) === 'sick' && (cat === allId || !ALSO.test(q));
  return { kind, say, topic, toSick, NODATE: '不看日期，照產檢和回診排的時間' };
})();
(() => {
  const ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  const ZHI_WX = ['水', '土', '木', '木', '土', '火', '火', '土', '金', '金', '土', '水'];
  // 八卦（bottom→top 三爻）
  const TRI = {
    乾: { lines: [1, 1, 1], wx: '金' }, 兌: { lines: [1, 1, 0], wx: '金' },
    離: { lines: [1, 0, 1], wx: '火' }, 震: { lines: [1, 0, 0], wx: '木' },
    巽: { lines: [0, 1, 1], wx: '木' }, 坎: { lines: [0, 1, 0], wx: '水' },
    艮: { lines: [0, 0, 1], wx: '土' }, 坤: { lines: [0, 0, 0], wx: '土' }
  };
  const triByLines = (l) => Object.keys(TRI).find(k => TRI[k].lines[0] === l[0] && TRI[k].lines[1] === l[1] && TRI[k].lines[2] === l[2]);

  // 京房納甲：各卦 6 地支序（初→上）＋天干（內/外）
  const NAJIA = {
    乾: { zhi: [0, 2, 4, 6, 8, 10], gan: ['甲', '壬'] }, // 子寅辰午申戌
    震: { zhi: [0, 2, 4, 6, 8, 10], gan: ['庚', '庚'] },
    坎: { zhi: [2, 4, 6, 8, 10, 0], gan: ['戊', '戊'] }, // 寅辰午申戌子
    艮: { zhi: [4, 6, 8, 10, 0, 2], gan: ['丙', '丙'] }, // 辰午申戌子寅
    坤: { zhi: [7, 5, 3, 1, 11, 9], gan: ['乙', '癸'] }, // 未巳卯丑亥酉
    巽: { zhi: [1, 11, 9, 7, 5, 3], gan: ['辛', '辛'] }, // 丑亥酉未巳卯
    離: { zhi: [3, 1, 11, 9, 7, 5], gan: ['己', '己'] }, // 卯丑亥酉未巳
    兌: { zhi: [5, 3, 1, 11, 9, 7], gan: ['丁', '丁'] }  // 巳卯丑亥酉未
  };

  // 生成京房八宮表：宮 → 8 卦（本一二三四五游歸），世爻位置
  const PALACE_ORDER = ['乾', '兌', '離', '震', '巽', '坎', '艮', '坤'];
  const PALACE_WX = { 乾: '金', 兌: '金', 離: '火', 震: '木', 巽: '木', 坎: '水', 艮: '土', 坤: '土' };
  const WORLD_POS = [6, 1, 2, 3, 4, 5, 4, 3];          // 世爻（本一二三四五游歸）
  const FLIP = [[], [1], [1, 2], [1, 2, 3], [1, 2, 3, 4], [1, 2, 3, 4, 5], [1, 2, 3, 5], [5]];

  let PALACE_MAP = null; // key: 6-line string → {palace, wx, world, resp}
  function buildPalaces() {
    PALACE_MAP = {};
    for (const pg of PALACE_ORDER) {
      const base = [...TRI[pg].lines, ...TRI[pg].lines];
      for (let i = 0; i < 8; i++) {
        const lines = [...base];
        for (const p of FLIP[i]) lines[p - 1] ^= 1;
        const world = WORLD_POS[i];
        const resp = world > 3 ? world - 3 : world + 3;
        PALACE_MAP[lines.join('')] = { palace: pg, wx: PALACE_WX[pg], world, resp };
      }
    }
  }

  // 六親（宮五行為我）
  const SHENG = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
  const KE = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
  function liuqin(gongWx, yaoWx) {
    if (yaoWx === gongWx) return '兄弟';
    if (SHENG[yaoWx] === gongWx) return '父母';
    if (SHENG[gongWx] === yaoWx) return '子孫';
    if (KE[yaoWx] === gongWx) return '官鬼';
    return '妻財';
  }

  // 六神（依日干）
  const LIUSHEN = ['青龍', '朱雀', '勾陳', '螣蛇', '白虎', '玄武'];
  function liushenStart(dayGanIdx) {
    return [0, 0, 1, 1, 2, 3, 4, 4, 5, 5][dayGanIdx]; // 甲乙青龍…壬癸玄武
  }

  // 裝卦：回傳 6 爻（初→上）
  // ── 斷卦要素（依《增刪卜易》野鶴老人法）──
  // 旬空：日柱在六十甲子中的旬，該旬所缺兩支即空亡
  function xunKong(dayGanIdx, dayZhiIdx) {
    const start = ((dayZhiIdx - dayGanIdx) % 12 + 12) % 12; // 旬首地支（甲所在支）
    return [(start + 10) % 12, (start + 11) % 12];          // 旬末後兩支為空
  }
  // 四神：用神之外的原神（生用神）、忌神（剋用神）、仇神（剋原神＝生忌神）
  const LIUQIN_ORDER = ['父母', '兄弟', '子孫', '妻財', '官鬼'];
  function fourGods(useGod, gongWx) {
    // 以「六親相對關係」推：用神五行為基準
    const wxOf = (lq) => {
      if (lq === '兄弟') return gongWx;
      if (lq === '父母') return Object.keys(SHENG).find(k => SHENG[k] === gongWx);
      if (lq === '子孫') return SHENG[gongWx];
      if (lq === '妻財') return KE[gongWx];
      return Object.keys(KE).find(k => KE[k] === gongWx); // 官鬼＝剋我
    };
    const uWx = wxOf(useGod);
    const yuanWx = Object.keys(SHENG).find(k => SHENG[k] === uWx);  // 生用神
    const jiWx = Object.keys(KE).find(k => KE[k] === uWx);          // 剋用神
    const chouWx = Object.keys(KE).find(k => KE[k] === yuanWx);     // 剋原神
    const back = (wx) => LIUQIN_ORDER.find(lq => wxOf(lq) === wx);
    return { uWx, 原神: back(yuanWx), 忌神: back(jiWx), 仇神: back(chouWx) };
  }
  // 進神／退神：動爻變出同五行且地支順進為進神、後退為退神
  // 進神序：亥→子(水)、寅→卯(木)、巳→午(火)、申→酉(金)、丑→辰→未→戌→丑(土)
  const JIN_TUI = { 11: 0, 2: 3, 5: 6, 8: 9, 1: 4, 4: 7, 7: 10, 10: 1 };
  function jinTui(y, by) {
    if (y.wx !== by.wx) return null;
    if (JIN_TUI[y.zhiIdx] === by.zhiIdx) return { t: '化進神', good: true, why: '動爻化出同五行而地支順進，主事情向前推展、力量增長，所求之事漸入佳境。' };
    if (JIN_TUI[by.zhiIdx] === y.zhiIdx) return { t: '化退神', good: false, why: '動爻化出同五行而地支後退，主事情退縮回頭、力量遞減，宜守不宜進。' };
    return null;
  }
  // 六沖卦／六合卦（本宮八純與特定卦為六沖；八組為六合）
  const LIUCHONG = ['乾為天', '坤為地', '震為雷', '巽為風', '坎為水', '離為火', '艮為山', '兌為澤', '天雷无妄', '雷天大壯'];
  const LIUHE_HEX = ['地天泰', '天地否', '雷地豫', '地雷復', '澤水困', '水澤節', '火山旅', '山火賁'];
  function hexTypeOf(name) {
    if (!name) return null;
    if (LIUCHONG.includes(name)) return { t: '六沖卦', good: false, why: '六沖卦主沖散、變動不定——求財求合多不成，但若問疾病、訟事、脫困則反吉（沖散災厄）。' };
    if (LIUHE_HEX.includes(name)) return { t: '六合卦', good: true, why: '六合卦主和合、事情易成而持久——求財求婚問合作皆吉，但問疾病訟事則主纏綿難解。' };
    return null;
  }

  // gongWx：算六親用的宮五行；變卦要用本卦的宮
  function dressHexagram(lines, gongWx) {
    if (!PALACE_MAP) buildPalaces();
    const lower = triByLines(lines.slice(0, 3));
    const upper = triByLines(lines.slice(3, 6));
    const info = PALACE_MAP[lines.join('')];
    const yaos = [];
    for (let i = 0; i < 6; i++) {
      const tri = i < 3 ? lower : upper;
      const nj = NAJIA[tri];
      const zhiIdx = nj.zhi[i]; // 初三用0-2，四六用3-5（序列已對齊）
      const gan = i < 3 ? nj.gan[0] : nj.gan[1];
      const wx = ZHI_WX[zhiIdx];
      yaos.push({
        pos: i + 1, yang: lines[i] === 1,
        gan, zhi: ZHI[zhiIdx], zhiIdx, wx,
        liuqin: liuqin(gongWx || info.wx, wx)
      });
    }
    return { lower, upper, info, yaos };
  }

  // 卦典（取卦名卦辭）
  let HEXKEY = null;
  function hexData(lower, upper) {
    if (!HEXKEY) { HEXKEY = {}; HEXAGRAM_DATA.forEach(h => { HEXKEY[h.upper + h.lower] = h; }); }
    return HEXKEY[upper + lower];
  }

  const QUESTIONS = [
    { id: 'wealth', name: '求財・生意', god: '妻財' },
    { id: 'career', name: '事業・功名', god: '官鬼' },
    { id: 'love', name: '感情・婚姻', godF: '官鬼', godM: '妻財' },
    { id: 'study', name: '考試・文書・房產', god: '父母' },
    { id: 'child', name: '子女・求福', god: '子孫' },
    { id: 'sick', name: '疾病（自己）', god: '世' },
    { id: 'law', name: '官司・糾紛', god: '世' },
    { id: 'self', name: '問自身・綜合', god: '世' },
    { id: 'lost', name: '找東西', god: '妻財' }
  ];

  // 三錢起卦：每爻 6老陰動 7少陽 8少陰 9老陽動
  function castLine() {
    let s = 0;
    for (let i = 0; i < 3; i++) s += Math.random() < 0.5 ? 3 : 2; // 字3背2
    return s; // 6-9
  }

  // 伏神：用神不在卦上時，到本宮首卦找它，看它藏在哪一爻底下
  function hidden(ben, god) {
    const base = dressHexagram([...TRI[ben.info.palace].lines, ...TRI[ben.info.palace].lines]);
    const f = base.yaos.find(y => y.liuqin === god);
    return f ? { ...f, fly: ben.yaos[f.pos - 1] } : null;
  }

  /* 斷卦。依《增刪卜易》：月建定旺衰、日辰定生剋，看月破、旬空、暗動，再看動爻與變爻怎麼作用在用神上。
   * 每一條都留下理由，加總得結論。 */
  function judge({ ben, bian, moving, useGod, cat, mp, dp }) {
    const kong = xunKong(dp.ganIdx, dp.zhiIdx), mz = mp.zhiIdx, dz = dp.zhiIdx, mW = ZHI_WX[mz], dW = ZHI_WX[dz];
    const why = [], add = (n, t) => why.push({ n, t });
    // 一爻自身的力量
    const power = (y, mv) => {
      let n = 0; const t = [];
      const ss = Ganzhi.season(y.wx, mz), broken = (mz + 6) % 12 === y.zhiIdx;
      if (y.zhiIdx === mz) { n += 3; t.push([3, '臨月建，這個月最有力']); }
      else if (broken) { n -= 2; t.push([-2, '月破，被這個月沖散，過了這個月再看']); }
      else if (ss === '旺' || ss === '相') { n += 2; t.push([2, `在這個月「${ss}」，有底氣`]); }
      else if (ss === '死') { n -= 2; t.push([-2, '被這個月剋住，大環境不利']); }
      else if (ss === '囚') { n -= 1; t.push([-1, '在這個月沒力氣']); }
      if (y.zhiIdx === dz) { n += 3; t.push([3, '臨日辰，今天就有力量']); }
      else if ((dz + 6) % 12 === y.zhiIdx) {
        if (mv) t.push([0, '發動又被日辰沖，今天先受干擾，遇到它當值的日子才算數']); // 動爻不論日破（《增刪卜易》動散章）
        else if (n > 0) { n += 1; t.push([1, '被日辰沖而暗動，檯面下已經在動']); } else { n -= 2; t.push([-2, '日破，本來就弱又被沖散']); }
      } else if (SHENG[dW] === y.wx) { n += 2; t.push([2, '日辰生它，有人幫']); }
      else if (dW === y.wx) { n += 1; t.push([1, '日辰跟它同氣']); }
      else if (KE[dW] === y.wx) { n -= 2; t.push([-2, '日辰剋它，眼前有阻力']); }
      return { n, t, broken, dark: (dz + 6) % 12 === y.zhiIdx && n > 0, kong: kong.includes(y.zhiIdx) };
    };
    const P = ben.yaos.map((y, i) => power(y, moving[i])), shi = ben.yaos[ben.info.world - 1], ying = ben.yaos[ben.info.resp - 1];

    // 取用神：有兩個以上時，先取發動的，再取臨世的，再取有力且不空不破的
    let y0, fu = null, label = useGod === '世' ? '世爻' : useGod;
    if (useGod === '世') y0 = shi;
    else {
      const c = ben.yaos.filter(y => y.liuqin === useGod);
      const rank = (y) => (moving[y.pos - 1] ? 100 : 0) + (y === shi ? 50 : 0) + (P[y.pos - 1].kong ? -8 : 0) + P[y.pos - 1].n;
      y0 = c.sort((a, b) => rank(b) - rank(a))[0];
      if (!y0) { fu = hidden(ben, useGod); y0 = fu; }
    }
    const p0 = fu ? power(fu) : P[y0.pos - 1], mv0 = !fu && moving[y0.pos - 1];
    p0.t.forEach(([n, t]) => add(n, `${label}${t}`));
    if (fu) {
      add(-2, `卦上沒有${useGod}，它藏在第${fu.pos}爻${fu.fly.zhi}${fu.fly.wx}底下，機會還沒露面`);
      if (SHENG[fu.fly.wx] === fu.wx) add(2, '壓在上面的爻會生它，藏得久但出得來');
      else if (KE[fu.fly.wx] === fu.wx) add(-1, '壓在上面的爻剋它，要等那一爻被沖開');
    }
    if (p0.kong) add(p0.n > 0 || mv0 ? -1 : -3, p0.n > 0 || mv0 ? `${label}旬空但有力，等出空就會成真` : `${label}旬空又沒力，事情是空的`);

    // 四神發動（含日辰沖起的暗動）
    const fg = fourGods(useGod === '世' ? shi.liuqin : useGod, ben.info.wx);
    const act = ben.yaos.filter((y, i) => y !== y0 && (moving[i] || P[i].dark) && !(P[i].broken && P[i].n < 0));
    const yuan = act.filter(y => y.liuqin === fg.原神), ji = act.filter(y => y.liuqin === fg.忌神), chou = act.filter(y => y.liuqin === fg.仇神);
    if (yuan.length) add(yuan.some(y => !P[y.pos - 1].kong) ? 3 : 1, `${fg.原神}（幫${label}的）在動，有助力${yuan.every(y => P[y.pos - 1].kong) ? '，但逢空，要等' : ''}`);
    if (ji.length) add(yuan.length ? 0 : ji.some(y => !P[y.pos - 1].kong) ? -3 : -1, yuan.length ? `${fg.忌神}也在動，但力量先去生${fg.原神}，反而接力幫到${label}` : `${fg.忌神}（剋${label}的）在動，會壞事`);
    if (chou.length && !yuan.length) add(-1, `${fg.仇神}在動，讓阻力更大`);
    // 用神自己發動變出什麼
    if (mv0) {
      const by = bian.yaos[y0.pos - 1], jt = jinTui(y0, by);
      if (jt) add(jt.good ? 2 : -2, `${label}${jt.t}，${jt.good ? '越來越好' : '會慢慢退回去'}`);
      else if (SHENG[by.wx] === y0.wx) add(2, `${label}變出來的爻回頭生它，後面有後援`);
      else if (KE[by.wx] === y0.wx) add(-3, `${label}變出來的爻回頭剋它，自己把事情弄壞`);
      else if (by.zhiIdx === y0.zhiIdx) add(-1, `${label}動了又變回同一個字（伏吟），想動動不了，要等沖開它的日子`);
      else add(1, `${label}自己在動，事情會有變化${(by.zhiIdx + 6) % 12 === y0.zhiIdx ? '，但變出來的跟它相沖（反吟），容易反覆' : ''}`);
      if (kong.includes(by.zhiIdx)) add(-1, '變出來的爻逢空，後續要再等');
      if ((mz + 6) % 12 === by.zhiIdx) add(-1, '變出來的爻逢月破，承諾容易落空');
    }
    // 與世爻、應爻的關係
    if (useGod !== '世' && !fu) {
      if (y0 === shi) add(2, `${label}就在你身上，主動權在你`);
      else if (SHENG[y0.wx] === shi.wx) add(1, `${label}來生你，事情會來找你`);
      else if (KE[y0.wx] === shi.wx) add(cat === 'wealth' || cat === 'lost' ? 1 : -1, cat === 'wealth' || cat === 'lost' ? `${label}來剋你，錢財主動上門` : `${label}剋你，會有壓力`);
      else if (SHENG[shi.wx] === y0.wx) add(-1, `你去生${label}，要一直付出`);
    }
    if (P[ben.info.world - 1].kong && useGod !== '世') add(-1, '世爻逢空，你自己還沒下定決心');
    if (cat === 'love' || cat === 'law') {
      const r = SHENG[ying.wx] === shi.wx ? [2, '應爻生你，對方願意讓步'] : KE[ying.wx] === shi.wx ? [-2, '應爻剋你，對方比較強勢'] : KE[shi.wx] === ying.wx ? [cat === 'law' ? 2 : 0, '你壓得住對方'] : SHENG[shi.wx] === ying.wx ? [-1, '你付出比對方多'] : [1, '兩邊勢均力敵，談得攏'];
      add(...r);
      if (P[ben.info.resp - 1].kong) add(cat === 'law' ? 1 : -1, '應爻逢空，對方沒有真心要談');
    }
    if (cat === 'sick') {
      // 世爻自己發動也要算，act 不含用神
      const on = ben.yaos.filter((y, i) => act.includes(y) || (y === y0 && (mv0 || p0.dark))), gui = on.filter(y => y.liuqin === '官鬼'), zi = on.filter(y => y.liuqin === '子孫');
      if (gui.length) add(-2, '官鬼（代表病）在動，這一項扣分'); else add(1, '官鬼（代表病）安靜，這一項加分');
      if (zi.length) add(2, '子孫（代表藥）在動，這一項加分');
      if (shi.liuqin === '官鬼') add(-1, '官鬼在世爻，這一項扣分');
    }
    const type = hexTypeOf(ben.name), t2 = moving.some(Boolean) ? hexTypeOf(bian.name) : null;
    if (cat === 'sick' && ((type || t2) || {}).t === '六沖卦') add(0, '六沖卦，古書說新病、舊病看法相反，這裡不加也不扣');
    else if (type) { const g = ['sick', 'law'].includes(cat) ? !type.good : type.good; add(g ? 1 : -1, `${type.t}，${type.good ? '黏得住、慢慢成' : '容易散、變得快'}`); }
    if (t2 && !type && !(cat === 'sick' && t2.t === '六沖卦')) { const g = ['sick', 'law'].includes(cat) ? !t2.good : t2.good; add(g ? 1 : -1, `變成${t2.t}，${t2.good ? '最後合得起來' : '最後容易散掉'}`); }

    const n = why.reduce((a, x) => a + x.n, 0);
    const v = cat === 'sick' ? ['身體的事看醫生', 'mid', '卦不能判斷病情，該看就去看，不要因為這一卦延後。'] : n >= 5 ? ['成的機會大', 'good', '照計畫走，把握下面的時間。'] : n >= 2 ? ['可以成，但要出力', 'good', '方向對，把不利的那幾條處理掉。']
      : n >= -1 ? ['還沒定', 'mid', '關鍵還沒到位，先觀望，別押太重。'] : n >= -4 ? ['不容易', 'bad', '阻力比助力大，換方法或換時間。'] : ['先放下', 'bad', '現在勉強會吃虧，把力氣留給別的事。'];
    return { n, why, label: v[0], cls: v[1], advice: v[2], y0, fu, p0, mv0, fg, P, kong, god: label };
  }

  // 應期：空等出空、破等出月、動逢合、靜逢沖或逢值，換算成最近的日子
  function timing(J, w, dp, mp) {
    const z = J.y0.zhiIdx, day = (k, from = w) => { const d = Ganzhi.nextBranchDay(from, k); return `${d.m}/${d.d}（${d.name}日）`; };
    if (J.p0.kong) {
      const left = 10 - dp.n % 10, t = Astro.fromJD(Astro.toJD(w.y, w.m, w.d, 12) + left - 1);
      return `${J.god}（${ZHI[z]}）逢空，這一旬還不會有結果。出空後遇到${ZHI[z]}日最可能有動靜：${day(z, t)}。`;
    }
    if (J.p0.broken) return `${J.god}（${ZHI[z]}）逢月破，這個節氣月先別期待，過了這個月再看；要快就看跟它相合的${ZHI[Ganzhi.LIUHE[z]]}日 ${day(Ganzhi.LIUHE[z])}。`;
    if (J.mv0) return `${J.god}在動，遇到跟它相合的${ZHI[Ganzhi.LIUHE[z]]}日 ${day(Ganzhi.LIUHE[z])}，或${ZHI[z]}日 ${day(z)} 會有結果。`;
    if (J.p0.dark) return `${J.god}今天被沖動，檯面下已經在走，遇到跟它相合的${ZHI[Ganzhi.LIUHE[z]]}日 ${day(Ganzhi.LIUHE[z])}，或${ZHI[z]}日 ${day(z)} 會看出來。`;
    return `${J.god}安靜，要等${ZHI[z]}日 ${day(z)} 或沖動它的${ZHI[(z + 6) % 12]}日 ${day((z + 6) % 12)}。事情大就把「日」看成「月」。`;
  }

  // 依動爻數決定讀哪些卦辭爻辭（朱熹《易學啟蒙》的讀法）
  function readings(benHex, bianHex, moving) {
    const mv = moving.map((m, i) => m ? i : -1).filter(i => i >= 0), st = [0, 1, 2, 3, 4, 5].filter(i => !moving[i]);
    const nm = (i, yang) => { const x = yang ? '九' : '六'; return i === 0 ? '初' + x : i === 5 ? '上' + x : x + '二三四五'[i - 1]; };
    const L = (h, i) => { const t = YAO_DATA[HEXAGRAM_DATA.indexOf(h)][i]; return { t: `${h.name}・${nm(i, linesOf(h)[i])}`, ci: t[0], text: t[1] }; };
    const G = (h) => ({ t: `${h.name}・卦辭`, ci: h.ci, text: h.duan });
    switch (mv.length) {
      case 0: return [G(benHex)];
      case 1: return [L(benHex, mv[0])];
      case 2: return [L(benHex, mv[1]), L(benHex, mv[0])];
      case 3: return [G(benHex), G(bianHex)];
      case 4: return [L(bianHex, st[0]), L(bianHex, st[1])];
      case 5: return [L(bianHex, st[0])];
      default: return benHex.short === '乾' ? [{ t: '乾為天・用九', ci: '見群龍无首，吉。', text: '每個人都能獨當一面，不必誰當頭，吉。' }]
        : benHex.short === '坤' ? [{ t: '坤為地・用六', ci: '利永貞。', text: '長久守正，自然有好結果。' }] : [G(bianHex)];
    }
  }
  const linesOf = (h) => [...TRI[h.lower].lines, ...TRI[h.upper].lines];

  // 給 AI 解讀附的事實：每一爻的月日旺衰、空破、動變，還有用神、原神、忌神在哪
  function aiFacts({ ben, bian, moving, J, mp, dp }) {
    const mz = mp.zhiIdx, dz = dp.zhiIdx, dW = ZHI_WX[dz], yn = (y) => y.zhi + y.wx, no = (y) => `${y.pos}爻`;
    // 月令旺相休囚死、月破、日辰生剋沖合、旬空；跟日辰沒關係的不寫
    const state = (y, p) => [p.broken ? '月破' : y.zhiIdx === mz ? '臨月建' : Ganzhi.season(y.wx, mz),
      y.zhiIdx === dz ? '臨日辰' : (dz + 6) % 12 === y.zhiIdx ? (moving[y.pos - 1] && y !== J.fu ? '日沖' : !p.dark ? '日破' : '日沖暗動') : SHENG[dW] === y.wx ? '日生' : dW === y.wx ? '日扶' : KE[dW] === y.wx ? '日剋' : '',
      Ganzhi.LIUHE[dz] === y.zhiIdx ? '日合' : '', p.kong ? '旬空' : ''].filter(Boolean).join('、');
    const change = (y) => {
      const by = bian.yaos[y.pos - 1], jt = jinTui(y, by);
      const t = [y.zhiIdx === by.zhiIdx ? '伏吟' : jt ? jt.t : SHENG[by.wx] === y.wx ? '回頭生' : KE[by.wx] === y.wx ? '回頭剋' : '不是回頭生剋',
        (y.zhiIdx + 6) % 12 === by.zhiIdx ? '兩者相沖' : '', Ganzhi.LIUHE[y.zhiIdx] === by.zhiIdx ? '兩者相合' : '',
        J.kong.includes(by.zhiIdx) ? '變爻旬空' : '', (mz + 6) % 12 === by.zhiIdx ? '變爻月破' : ''];
      return `${no(y)}${yn(y)}動變${yn(by)}，${t.filter(Boolean).join('、')}`;
    };
    const mv = ben.yaos.filter((y, i) => moving[i]), has = (t) => mv.some(y => (jinTui(y, bian.yaos[y.pos - 1]) || {}).t === t);
    const find = (k) => { const l = ben.yaos.filter(y => y.liuqin === J.fg[k]); return `${k}${J.fg[k]}：${l.map(y => `${no(y)}${moving[y.pos - 1] ? '動' : J.P[y.pos - 1].dark ? '暗動' : '沒動'}`).join('、') || '卦上沒有'}`; };
    const shi = ben.yaos[ben.info.world - 1], ying = ben.yaos[ben.info.resp - 1], u = J.y0;
    const type = (n) => { const t = hexTypeOf(n); return `${n}${t ? '是' + t.t : '不是六沖、六合卦'}`; };
    return AI.facts([
      `各爻在${ZHI[mz]}月${ZHI[dz]}日：${ben.yaos.map((y, i) => `${no(y)}${yn(y)}${state(y, J.P[i])}`).join('；')}`,
      mv.length ? `${mv.map(change).join('；')}；${has('化進神') || has('化退神') ? '其他沒有進退神' : '沒有進退神'}` : '六爻都沒動',
      J.fu ? `用神${J.god}伏在${J.fu.pos}爻${J.fu.fly.zhi}${J.fu.fly.wx}底下，是${yn(J.fu)}，${state(J.fu, J.p0).replace('暗動', '')}；${Ganzhi.wxSay('飛神' + J.fu.fly.zhi, J.fu.fly.wx, '伏神' + J.fu.zhi, J.fu.wx)}`
        : `用神${J.god}取${no(u)}${yn(u)}${u === shi ? '，就是世爻' : `；${Ganzhi.wxSay('用神' + u.zhi, u.wx, '世爻' + shi.zhi, shi.wx)}`}`,
      [find('原神'), find('忌神'), find('仇神')].join('；'),
      Ganzhi.wxSay('世爻' + shi.zhi, shi.wx, '應爻' + ying.zhi, ying.wx),
      type(ben.name) + (mv.length ? '，' + type(bian.name) : '')
    ]);
  }

  function render(el) {
    const wf = App.whenField();
    el.innerHTML = `
      <div class="panel">
        <h3>搖卦</h3>
        <div class="form-grid" style="margin-bottom:12px">
          <div class="field" style="flex:1 1 220px"><label>所問之事</label>
            <input class="ly-q" style="width:100%"></div>
          <div class="field"><label>問事類型（定用神）</label>
            <select class="ly-cat">${QUESTIONS.map(q => `<option value="${q.id}">${q.name}</option>`).join('')}</select></div>
          <div class="field"><label>性別</label><select class="ly-g"><option value="M">男</option><option value="F">女</option></select></div>
          ${wf.html}
          <div class="field"><label>擲錢</label><select class="ly-mode"><option value="">幫我擲</option><option value="1">我自己擲</option></select></div>
        </div>
        <div class="ly-manual" style="display:none">
          <p class="muted">三枚硬幣擲六次，第一次是最下面的初爻。</p>
          <div class="form-grid" style="margin:8px 0 12px">
            ${['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'].map((n, i) => `<div class="field"><label>${n}</label><select class="ly-t" data-i="${i}">
              <option value="7">一枚背面（少陽 —）</option><option value="8">兩枚背面（少陰 - -）</option><option value="9">三枚背面（老陽 ○）</option><option value="6">沒有背面（老陰 ×）</option></select></div>`).join('')}
          </div>
        </div>
        <button class="btn" id="ly-go">${Icons.svg('liuyao')} 搖 卦</button>
        <p class="muted" style="margin-top:10px">先在心裡把問題想清楚，一件事問一次。</p>
      </div>
      <div id="ly-result"></div>`;
    wf.bind(el);
    el.querySelector('.ly-mode').addEventListener('change', (e) => { el.querySelector('.ly-manual').style.display = e.target.value ? '' : 'none'; });

    el.querySelector('#ly-go').addEventListener('click', () => {
      const resEl = el.querySelector('#ly-result');
      const w = wf.read(el);
      if (!w) return;
      resEl.innerHTML = '';
      const question = App.esc(el.querySelector('.ly-q').value.trim());
      const body = BodyAsk.kind(question), pick = QUESTIONS.find(q => q.id === el.querySelector('.ly-cat').value);
      const toSick = BodyAsk.toSick(question, pick.id, 'sick', 'self'), cat = toSick ? QUESTIONS.find(q => q.id === 'sick') : pick, preg = body === 'preg', soft = preg || cat.id === 'sick';
      const gender = el.querySelector('.ly-g').value;
      const useGod = cat.god || (gender === 'F' ? cat.godF : cat.godM);

      // 六擲
      const throws = el.querySelector('.ly-mode').value ? [...el.querySelectorAll('.ly-t')].map(x => +x.value) : [0, 1, 2, 3, 4, 5].map(castLine);
      const benLines = throws.map(v => (v === 7 || v === 9) ? 1 : 0);
      const moving = throws.map(v => v === 6 || v === 9); // 動爻
      const bianLines = benLines.map((l, i) => moving[i] ? 1 - l : l);

      const dp = Ganzhi.dayPillar(w.y, w.m, w.d);
      const mp = Ganzhi.monthPillar(w.term.y, w.term.m, w.term.d, w.term.hh, w.term.mi);
      const ben = dressHexagram(benLines);
      const bian = dressHexagram(bianLines, ben.info.wx);
      const benHex = hexData(ben.lower, ben.upper), any = moving.some(Boolean);
      const bianHex = any ? hexData(bian.lower, bian.upper) : null;
      ben.name = benHex.name; bian.name = bianHex ? bianHex.name : '';

      const J = judge({ ben, bian, moving, useGod, cat: cat.id, mp, dp }), when = soft ? BodyAsk.NODATE : timing(J, w, dp, mp), kong = J.kong;
      if (preg) Object.assign(J, BodyAsk.say('preg', '卦'), { why: [{ n: 0, t: '懷孕和生產的事，不用卦來加減分' }] });
      const reads = readings(benHex, bianHex, moving);
      // 六神起爻
      const lsStart = liushenStart(dp.ganIdx);
      const yaoRows = [];
      for (let i = 5; i >= 0; i--) { // 上→初 顯示
        const y = ben.yaos[i], by = bian.yaos[i], mv = moving[i];
        const isUse = !J.fu && y === J.y0;
        yaoRows.push(`<tr${isUse ? ' style="background:rgba(226,164,35,.18)"' : ''}>
          <td class="muted" style="font-size:12px">${LIUSHEN[(lsStart + i) % 6]}</td>
          <td>${y.liuqin}${isUse ? '<small style="color:var(--gold-deep)"> 用</small>' : ''}${J.fu && J.fu.pos === i + 1 ? `<br><small style="color:var(--gold-deep)">伏 ${J.fu.liuqin}${J.fu.zhi}${J.fu.wx}</small>` : ''}</td>
          <td><b>${y.gan}${y.zhi}</b><small class="muted">${y.wx}</small>${J.P[i].kong ? '<small style="color:var(--cinnabar)"> 空</small>' : ''}${J.P[i].broken ? '<small style="color:var(--cinnabar)"> 破</small>' : ''}${J.P[i].dark && !mv ? '<small style="color:var(--gold-deep)"> 暗動</small>' : ''}</td>
          <td class="ly-line"><span class="${y.yang ? 'yang' : 'yin'}"></span>${mv ? `<b>${y.yang ? '○' : '×'}</b>` : ''}</td>
          <td>${ben.info.world === i + 1 ? '<b style="color:var(--cinnabar)">世</b>' : ben.info.resp === i + 1 ? '<b style="color:var(--navy)">應</b>' : ''}</td>
          <td class="muted">${mv ? `${by.zhi}${by.wx} ${by.liuqin}` : ''}</td>
        </tr>`);
      }
      const shi = ben.yaos[ben.info.world - 1], ying = ben.yaos[ben.info.resp - 1];
      const div = document.createElement('div');
      div.innerHTML = `<div class="panel result">
        <div style="text-align:center">
          <div class="muted">${question ? `所問：${question} · ` : ''}${cat.name}</div>
          <div class="muted">${w.text} · ${mp.name}月 ${dp.name}日 · 旬空${ZHI[kong[0]]}${ZHI[kong[1]]}</div>
          <div style="font-size:20px;color:var(--navy);font-weight:700;margin:6px 0">
            ${benHex.symbol} ${benHex.name}${bianHex ? ` <span class="muted" style="font-size:16px">變</span> ${bianHex.symbol} ${bianHex.name}` : ''}
          </div>
          <span class="fortune-level ${J.cls}">${J.label}</span>
          ${soft ? `<p><b>${preg ? J.advice : BodyAsk.say('sick', '卦').advice}</b></p>` : `<p>${J.advice}</p>`}
          ${toSick ? '<p class="muted">你問的是身體，這裡改用「疾病」這一類來看。</p>' : ''}
        </div>
        ${preg ? '' : `<ul class="why">${J.why.map(x => `<li class="${x.n > 0 ? 'up' : x.n < 0 ? 'down' : ''}">${x.t}</li>`).join('')}</ul>`}
        ${soft ? '' : `<p><b>時間：</b>${when}</p>`}
        <hr class="divider">
        ${preg ? '<p class="muted">這一題不附卦辭和爻辭，裡面的句子是古人的比喻，拿來對照懷孕容易白白擔心。</p>' : `<h4>${reads[0].t.includes('卦辭') ? '卦辭' : '爻辭'}</h4>
        ${reads.map(r => `<div class="aspect" style="margin-top:8px"><b>${r.t}</b><p style="font-size:16px">${r.ci}</p><p>${r.text}</p></div>`).join('')}`}
        <h4>卦盤</h4>
        <table class="chart ly-tbl" style="margin-top:6px">
          <tr><th>六神</th><th>六親</th><th>納甲</th><th>卦爻</th><th>世應</th><th>變爻</th></tr>
          ${yaoRows.join('')}
        </table>
        <p class="muted">${ben.info.palace}宮${ben.info.wx}・世是你（${shi.zhi}${shi.wx}），應是對方或事情的另一頭（${ying.zhi}${ying.wx}）。</p>
        <p class="muted">${preg ? '' : '上面的加減分照《增刪卜易》的規則排，分數多少是本站自訂。'}晚上 11 點後仍算當天。</p>
        ${preg || reads.some(r => r.t === benHex.name + '・卦辭') ? '' : `<h4>本卦・${benHex.name}</h4><p>${benHex.duan}</p>`}
        ${preg || !bianHex || reads.some(r => r.t === bianHex.name + '・卦辭') ? '' : `<h4>變卦・${bianHex.name}</h4><p>${bianHex.duan}</p>`}
        ${Deep.liuyao({ ben, bian, moving, J, mp, dp, w, cat: cat.id, gender, benHex, bianHex, reads, question, ls: ben.yaos.map((y, i) => LIUSHEN[(lsStart + i) % 6]) })}
      </div>`;
      resEl.appendChild(div);

      AI.attach(div.querySelector('.panel'), () =>
        `請以六爻（京房納甲・文王卦）為以下卦例斷卦。
所問之事：${question || '（未明說，作綜合斷）'}（問事類型：${cat.name}，用神取${useGod}，${gender === 'M' ? '男' : '女'}）
起卦時間：${w.text}，${mp.name}月 ${dp.name}日，旬空${ZHI[kong[0]]}${ZHI[kong[1]]}
本卦：${benHex.name}，屬${ben.info.palace}宮（${ben.info.wx}），世在${ben.info.world}爻、應在${ben.info.resp}爻
六爻裝配（初→上；變爻六親以本卦宮五行論）：
${ben.yaos.map((y, i) => `第${i + 1}爻 ${LIUSHEN[(lsStart + i) % 6]} ${y.liuqin} ${y.gan}${y.zhi}(${y.wx})${moving[i] ? ` ${y.yang ? '○' : '×'}動→${bian.yaos[i].gan}${bian.yaos[i].zhi}${bian.yaos[i].liuqin}` : ''}${ben.info.world === i + 1 ? ' 【世】' : ''}${ben.info.resp === i + 1 ? ' 【應】' : ''}`).join('\n')}
${J.fu ? `用神不上卦，伏神${J.fu.liuqin}${J.fu.zhi}伏於第${J.fu.pos}爻${J.fu.fly.zhi}之下\n` : ''}${bianHex ? `變卦：${bianHex.name}` : '（無動爻，卦靜）'}
主讀：${reads.map(r => `${r.t}「${r.ci}」`).join('；')}
本站初步判斷：${J.label}（結論照這個，不要講得更滿）；理由：${J.why.map(x => x.t).join('；')}。應期：${when}
${aiFacts({ ben, bian, moving, J, mp, dp })}
請以《增刪卜易》之法深斷：1) 用神旺衰（旬空、月破） 2) 原神、忌神、仇神是否發動 3) 動爻與變爻的生剋沖合、進退神 4) 世應關係 5) 六神所臨的象意 6) 所問之事的成敗與應期 7) 實際建議。`);
    });
  }

  window.LiuyaoEngine = { dressHexagram, judge, timing, readings, hidden, hexData, hexTypeOf, xunKong, linesOf };

  App.register({
    id: 'liuyao',
    icon: Icons.svg('liuyao'),
    title: '六爻卜卦',
    desc: '三枚銅錢擲六次，用文王卦法看成不成、什麼時候有結果，附三百八十四爻白話。',
    render
  });
})();
