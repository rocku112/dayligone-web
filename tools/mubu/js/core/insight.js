/* 暮卜先知 · 統整分析
 * 五件事三盤對照、少見度、十年對照、分數落點。
 * 這裡的歸類和門檻都是本站自己訂的，不是哪一本古書的方法；比例是用大量隨機生日排盤數出來的（js/data/rarity.js）。
 */
const Insight = (() => {
  const SIGNS = ['牡羊座', '金牛座', '雙子座', '巨蟹座', '獅子座', '處女座', '天秤座', '天蠍座', '射手座', '摩羯座', '水瓶座', '雙魚座'];
  const signIdx = (lon) => Math.floor(Astro.norm360(lon) / 30);
  const sgn = (x) => x > 0 ? 1 : x < 0 ? -1 : 0;

  // ---------- 三張盤一次排好（b 是 App.birthForm 讀出來的資料，要有出生時間） ----------
  function charts(b) {
    const p = Ganzhi.pillarsOf(b);
    const ld = b.late ? Astro.fromJD(Astro.toJD(b.y, b.m, b.d, 12) + 1) : b;
    const lunar = Astro.toLunar(ld.y, ld.m, ld.d);
    const zw = ZiweiEngine.buildChart(lunar, Math.floor(((b.hh + 1) % 24) / 2) % 12, ZiweiEngine.yearOf(ld.y, ld.m, ld.d, b.hh, b.mi), b.gender);
    const own = zw.palaces[0].main, ming = own.length ? own : zw.stars[(zw.mingIdx + 6) % 12].main;
    const raw = b.raw, jdUT = Astro.toJD(raw.y, raw.m, raw.d, raw.hh, raw.mi) - b.tz / 24, jde = jdUT + Astro.deltaT(raw.y) / 86400;
    const pos = AstroTools.PLANETS.map(q => {
      const f = (t) => q.id === 'sun' ? Astro.sunLongitude(t) : q.id === 'moon' ? Astro.moonLongitude(t) : Astro.planetLongitude(q.id, t);
      const lon = f(jde);
      return { id: q.id, name: q.name, lon, idx: signIdx(lon), sign: { name: SIGNS[signIdx(lon)] }, retro: q.id !== 'sun' && q.id !== 'moon' && Astro.norm360(f(jde + 0.05) - f(jde - 0.05)) > 180 };
    });
    const am = Astro.ascMc(jdUT, b.lat, b.lon);
    return { b, p, ge: BaziEngine.ziping(p), str: Ganzhi.strength(p), wx: Ganzhi.wuxingCount(p), lunar, zw, ming, borrowed: !own.length, geju: ZiweiEngine.ziweiGeju(zw), pos, at: Object.fromEntries(pos.map(x => [x.id, x])), asc: am.asc, mc: am.mc, ascIdx: signIdx(am.asc), mcIdx: signIdx(am.mc) };
  }

  // ---------- 五件事：每張盤各站哪一邊（1 / -1，0 是中間） ----------
  // 事業、感情、錢三列，照本站自己寫的格局、星曜、星座說明歸邊
  const SIDES = {
    個性: ['往外衝', '往內想'], 步調: ['多變化', '求安穩'], 工作: ['自己闖', '在組織裡發揮'], 感情: ['熱烈直接', '慢熟細水長流'], 錢: ['大進大出', '慢慢累積']
  };
  const BZ_SIDE = { // 個性以外四項：[步調, 工作, 感情, 錢]
    正官: [-1, -1, -1, -1], 七殺: [1, 1, 1, 1], 正財: [-1, -1, -1, -1], 偏財: [1, 1, 1, 1], 正印: [-1, -1, -1, -1], 偏印: [-1, 0, -1, 1],
    食神: [-1, 0, -1, 0], 傷官: [1, 1, 1, 1], 建祿: [0, 1, 0, 0], 陽刃: [1, 1, 1, 1], 月劫: [1, 0, 0, 0]
  };
  const ZW_SIDE = { // [命宮個性, 官祿宮, 夫妻宮, 財帛宮]
    紫微: [1, 0, 0, 0], 天機: [-1, 0, 0, 1], 太陽: [1, -1, 0, 1], 武曲: [1, 0, -1, -1], 天同: [-1, -1, -1, -1], 廉貞: [1, 1, 1, 1], 天府: [-1, -1, -1, -1],
    太陰: [-1, -1, -1, -1], 貪狼: [1, 1, 1, 1], 巨門: [-1, 0, 0, 0], 天相: [-1, -1, -1, -1], 天梁: [-1, -1, -1, 0], 七殺: [1, 1, 1, 1], 破軍: [1, 1, 1, 1]
  };
  const AS_SIDE = { // 牡羊到雙魚
    mc: [1, -1, 0, 0, 1, -1, 0, 0, 1, -1, 1, 0], venus: [1, -1, 0, -1, 1, -1, 0, 0, 1, -1, -1, 0], jupiter: [1, -1, 0, -1, 0, -1, 0, 0, 0, -1, 0, 0]
  };
  function five(c) {
    const { p, ge, str, zw, at } = c, z = (name, k) => {
      const i = zw.palaces.findIndex(x => x.name === name), own = zw.palaces[i].main, main = own.length ? own : zw.palaces[(i + 6) % 12].main;
      return { d: sgn(main.reduce((s, x) => s + ZW_SIDE[x][k], 0)), why: `${name === '命宮' ? '命宮' : name + '宮'}${main.join('、')}${own.length ? '' : '（借對宮）'}` };
    };
    const g = (k) => ge.special ? { d: 0, why: ge.name } : { d: BZ_SIDE[ge.key][k], why: ge.name };
    const wmx = Math.max(...Object.values(c.wx)), most = Object.keys(c.wx).filter(w => c.wx[w] === wmx), yang = p.day.ganIdx % 2 === 0;
    const bs = (yang ? 1 : 0) + (str.label === '偏強' ? 1 : 0) + most.reduce((a, w) => a + { 火: 1, 木: 1, 金: 0.5, 土: 0, 水: 0 }[w], 0) / most.length; // 並列就平均
    const yangN = [at.sun.idx, at.moon.idx, c.ascIdx].filter(i => i % 2 === 0).length; // 火象、風象是陽性
    const mode = [0, 0, 0];
    ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'].forEach(id => mode[at[id].idx % 3]++); mode[c.ascIdx % 3]++;
    const mx = Math.max(...mode), tops = [0, 1, 2].filter(i => mode[i] === mx), MODE = ['本位', '固定', '變動'];
    const names = c.geju.map(x => x.name), stable = names.find(n => ['機月同梁', '府相朝垣', '紫府同宮'].includes(n)), sha = names.includes('殺破狼');
    const rows = [
      ['個性', { d: bs >= 1.5 ? 1 : -1, why: `日主${p.day.gan}${p.day.ganWx}（${yang ? '陽' : '陰'}）、身${str.label}、${most.join('')}最多` }, z('命宮', 0), { d: yangN >= 2 ? 1 : -1, why: `太陽${SIGNS[at.sun.idx]}、月亮${SIGNS[at.moon.idx]}、上升${SIGNS[c.ascIdx]}` }],
      ['步調', g(0), { d: sha ? 1 : stable ? -1 : 0, why: sha ? '殺破狼' : stable || '沒有明顯的格' }, { d: tops.length > 1 ? 0 : [1, -1, 0][tops[0]], why: `${tops.map(i => MODE[i]).join('、')}星座最多` }],
      ['工作', g(1), z('官祿', 1), { d: AS_SIDE.mc[c.mcIdx], why: `天頂${SIGNS[c.mcIdx]}` }],
      ['感情', g(2), z('夫妻', 2), { d: AS_SIDE.venus[at.venus.idx], why: `金星${SIGNS[at.venus.idx]}` }],
      ['錢', g(3), z('財帛', 3), { d: AS_SIDE.jupiter[at.jupiter.idx], why: `木星${SIGNS[at.jupiter.idx]}` }]
    ];
    return rows.map(([topic, ...v]) => {
      const up = v.filter(x => x.d > 0).length, dn = v.filter(x => x.d < 0).length, S = SIDES[topic];
      const dir = up >= 2 && up > dn ? 1 : dn >= 2 && dn > up ? -1 : 0;
      const level = up === 3 || dn === 3 ? 'all' : dir ? 'two' : up && dn ? 'split' : 'none';
      return { topic, votes: v.map(x => ({ ...x, side: x.d > 0 ? S[0] : x.d < 0 ? S[1] : '中間' })), dir, level, odd: up + dn === 3 && level === 'two', side: dir ? S[dir > 0 ? 0 : 1] : '' };
    });
  }

  // ---------- 這張盤有哪些特徵 ----------
  // k 是去 RARITY 查比例用的名稱；say 是一句白話
  function features(c) {
    const out = [], add = (sys, k, name, why, say) => out.push({ sys, k, name, why, say });
    const { p, ge, wx, zw, pos, at } = c, cols = ['year', 'month', 'day', 'hour'];
    // 八字
    add('八字', 'ge:' + ge.name, ge.name, ge.special ? '整張盤偏向一種五行' : `月支${p.month.zhi}${ge.exposed ? '，而且透出天干' : ''}`, '');
    BaziEngine.shensha(p).forEach(s => add('八字', 'ss:' + s.name, s.name, `在${s.positions.join('、')}柱`, s.info.text.split('，')[0].replace(/。$/, '')));
    for (const [w, n] of Object.entries(wx)) {
      if (n >= 5) add('八字', 'wx5', '有一種五行佔 5 個以上', `${w}有 ${n} 個`, '個性和專長都很集中');
    }
    const lack = Object.keys(wx).filter(w => !wx[w]);
    if (lack.length) add('八字', 'wx0', `五行有缺（缺${lack.join('、')}）`, '', '缺不等於壞，要看喜用');
    if (Object.values(wx).every(n => n > 0)) add('八字', 'wxall', '五行俱全', '八個字五行都有', '');
    const yy = cols.map(k => p[k].ganIdx % 2);
    if (yy.every(x => x === 0)) add('八字', 'yang', '四柱全陽', cols.map(k => p[k].gan).join('、'), '做事直接，收放要練習');
    if (yy.every(x => x === 1)) add('八字', 'yin', '四柱全陰', cols.map(k => p[k].gan).join('、'), '心思細，話要說出口');
    const same = (f) => Math.max(...cols.map(k => cols.filter(j => p[j][f] === p[k][f]).length));
    if (same('gan') >= 3) add('八字', 'gan3', '天干有 3 個以上一樣的字', cols.map(k => p[k].gan).join('、'), '同一種力量特別集中');
    if (same('zhi') >= 3) add('八字', 'zhi3', '地支有 3 個以上一樣的字', cols.map(k => p[k].zhi).join('、'), '同一種力量特別集中');
    const rel = Ganzhi.branchRelations(p);
    for (const t of ['三合', '三會', '三刑']) { const r = rel.find(x => x.type === t); if (r) add('八字', 'rel:' + t, t === '三刑' ? '三刑到齊' : `${t}到齊`, r.text, t === '三刑' ? '容易自己跟自己過不去，說開就好' : '三個字聯手，力量很集中'); }
    // 紫微
    c.geju.forEach(g => add('紫微', 'zg:' + g.name, g.name, /夾/.test(g.name) ? '看命宮和左右兩宮' : /無正曜/.test(g.name) ? '看命宮' : '看命宮和三方四正的星', ''));
    const own = zw.palaces[0].main;
    const inMing = [...own, ...zw.palaces[0].minor];
    for (const [star, h] of Object.entries(zw.hua)) if (inMing.includes(star)) add('紫微', 'zh:' + h, `化${h}在命宮`, `${star}化${h}`, { 祿: '機會和人緣容易自己上門', 權: '喜歡自己作主', 科: '名聲好，常有人幫忙', 忌: '容易執著，凡事想太多' }[h]);
    if (zw.mingIdx === zw.shenIdx) add('紫微', 'zs', '命宮和身宮同一宮', '子時或午時出生', '先天和後天方向一致，個性很鮮明');
    // 占星
    AstroTools.detectPatterns(AstroTools.aspectsOf(pos), pos).reduce((m, x) => {
      const n = x.planets.length, k = x.type === '星群' ? (n >= 5 ? 'at:星群5' : n === 4 ? 'at:星群4' : 'at:星群3') : 'at:' + x.type;
      if (!m.has(k)) { m.add(k); add('占星', k, x.type === '星群' ? (n >= 5 ? '5 顆以上行星擠在同一座' : `${n} 顆行星擠在同一座`) : x.type, (x.type === '星群' ? x.sign + '：' : '') + x.planets.map(q => q.name).join('、'), { 大三角: '三種能力互相接得順', T三角: '壓力集中在一點，也是動力來源', 大十字: '四股力量拉扯，韌性強' }[x.type] || '那個星座的特質會很明顯'); }
      return m;
    }, new Set());
    const el = [0, 0, 0, 0]; pos.forEach(x => el[x.idx % 4]++);
    const EL = ['火', '土', '風', '水'], none = EL.filter((n, i) => !el[i]), big = EL.findIndex((n, i) => el[i] >= 6);
    if (none.length) add('占星', 'ae0', `有一象沒有行星（${none.join('、')}象）`, '', '那種特質要靠後天練');
    if (big >= 0) add('占星', 'ae6', '6 顆以上行星在同一象', `${EL[big]}象有 ${el[big]} 顆`, '那種特質特別強');
    const rt = pos.filter(x => x.retro);
    if (rt.length >= 5) add('占星', 'ar5', '5 顆以上行星逆行', rt.map(x => x.name).join('、'), '很多事習慣先在心裡想過');
    if (!rt.length) add('占星', 'ar0', '沒有一顆行星逆行', '', '想到就做，比較不回頭');
    const strong = pos.filter(x => { const d = AstroTools.dignityOf(x.id, x.sign.name); return d && d.good; });
    if (strong.length >= 3) add('占星', 'ad3', '3 顆以上行星入廟或曜升', strong.map(x => `${x.name}在${x.sign.name}`).join('、'), '那幾顆星的能力好發揮');
    const el2 = Astro.norm360(at.moon.lon - at.sun.lon), gap = Math.min(el2, 360 - el2);
    if (gap <= 7) add('占星', 'nm', '新月前後出生', `太陽和月亮只差 ${gap.toFixed(0)} 度`, '想要的和感覺一致');
    if (gap >= 173) add('占星', 'fm', '滿月前後出生', `太陽和月亮差 ${gap.toFixed(0)} 度`, '常在兩種需求之間拿捏');
    return out;
  }
  const RARE = 50, COMMON = 600; // 每 1000 人少於 50 人算少見；超過 600 人算人人都有
  function rarity(c) {
    const T = (window.RARITY || {}).f || {}, list = features(c).map(f => ({ ...f, n: T[f.k] || 0 }));
    return { rare: list.filter(f => f.n < RARE).sort((a, b) => a.n - b.n), common: list.filter(f => f.n >= COMMON).sort((a, b) => b.n - a.n) };
  }
  const perMille = (n) => n < 1 ? '不到 1' : '約 ' + Math.round(n);

  // ---------- 十年對照：三套各自說哪一年順、哪一年要放慢 ----------
  // 木星、土星十年的位置：每 15 天算一次，中間用內插補到每 5 天（跟直接算差不到 0.01 度），手機才不會卡
  const skyMemo = {};
  function sky(id, from) {
    const key = id + from; if (skyMemo[key]) return skyMemo[key];
    const j0 = Astro.toJD(from, 1, 1), node = [], days = Math.round(Astro.toJD(from + 10, 1, 1) - j0) + 5;
    for (let t = -15; t <= days + 30; t += 15) { let L = Astro.planetLongitude(id, j0 + t); const p = node[node.length - 1]; if (p !== undefined) L = p + Astro.norm360(L - p + 180) - 180; node.push(L); }
    return skyMemo[key] = (jd) => {
      const x = (jd - j0) / 15 + 1, i = Math.max(1, Math.floor(x)), u = x - i, [a, b, c, d] = [node[i - 1], node[i], node[i + 1], node[i + 2]];
      return a * -u * (u - 1) * (u - 2) / 6 + b * (u + 1) * (u - 1) * (u - 2) / 2 - c * (u + 1) * u * (u - 2) / 2 + d * (u + 1) * u * (u - 1) / 6;
    };
  }
  function decade(c, from) {
    const jup = sky('jupiter', from), sat = sky('saturn', from);
    const ys = Ganzhi.yearlyFortune(from, 10, c.p), sun = c.at.sun.lon, moon = c.at.moon.lon;
    const angle = (a, b) => { const d = Math.abs(Astro.norm360(a - b)); return d > 180 ? 360 - d : d; };
    return ys.map(y => {
      const lk = BaziEngine.daYunLuck(y, c.ge.喜五行, c.ge.忌五行);
      const bz = { d: lk.cls === 'good' ? 1 : lk.cls === 'bad' ? -1 : 0, why: `${y.name}，${lk.label}` };
      // 紫微：流年命宮的三方四正，有流年化祿算順，有流年化忌算放慢
      const sf = [0, 4, 6, 8].map(k => (y.zhiIdx + k) % 12), hua = ZiweiEngine.huaLand(c.zw, y.gan);
      const lu = hua.find(h => h.h === '祿'), ji = hua.find(h => h.h === '忌'), hit = (h) => h && h.palace && sf.includes(h.palace.zhi);
      const zw = { d: (hit(lu) ? 1 : 0) - (hit(ji) ? 1 : 0), why: [hit(lu) && `化祿照到，在${lu.palace.name.replace(/宮$/, '')}宮`, hit(ji) && `化忌照到，在${ji.palace.name.replace(/宮$/, '')}宮`].filter(Boolean).join('、') || '祿、忌都沒照到' };
      // 占星：木星合或三分本命日月算順；土星合、刑、沖本命日月算放慢（3 度內）
      const jp = new Set(), st = new Set(), j0 = Astro.toJD(y.year, 1, 1);
      for (let t = 0; t <= 365; t += 5) { // 每 5 天看一次，含年底
        const J = jup(j0 + t), S = sat(j0 + t);
        for (const [n, L] of [['太陽', sun], ['月亮', moon]]) {
          const a = angle(J, L), s = angle(S, L);
          if (a <= 3 || Math.abs(a - 120) <= 3) jp.add(n);
          if (s <= 3 || Math.abs(s - 90) <= 3 || s >= 177) st.add(n);
        }
      }
      const as = { d: (jp.size ? 1 : 0) - (st.size ? 1 : 0), why: [jp.size && `木星幫到${[...jp].join('、')}`, st.size && `土星壓到${[...st].join('、')}`].filter(Boolean).join('、') || '木星、土星都沒碰到' };
      const v = [bz, zw, as], up = v.filter(x => x.d > 0).length, dn = v.filter(x => x.d < 0).length;
      return { year: y.year, name: y.name, votes: v, sum: up === 3 ? 1 : dn === 3 ? -1 : 0, lean: up >= 2 && !dn ? 1 : dn >= 2 && !up ? -1 : 0 };
    });
  }

  // ---------- 分數落點：比百分之幾的隨機組合高（同分不算贏） ----------
  function percentile(kind, raw) {
    const t = ((window.RARITY || {}).s || {})[kind];
    if (!t) return null;
    const i = Math.round(raw) - t.min;
    if (i < 0) return 0;
    const lo = i > 0 ? t.cum[Math.min(i - 1, t.cum.length - 1)] : 0;
    return Math.min(99, Math.floor(lo / 10)); // cum 是千分比
  }

  // 畫面上的一句話：what 例如「隨便兩個人配」
  function pctLine(kind, raw, what) {
    const p = percentile(kind, raw), t = ((window.RARITY || {}).s || {})[kind];
    return p === null ? '' : `<p class="iv-pct">比${what}高過 <b>${p < 1 ? '不到 1' : p}%</b><span class="muted">（正中間是 ${t.mid} 分。分數怎麼加是本站自己訂的${raw > 98 ? '，最高只顯示 98' : ''}）</span></p>`;
  }

  return { SIGNS, SIDES, pctLine, sky, charts, five, features, rarity, perMille, decade, percentile, RARE, COMMON };
})();
window.Insight = Insight;
if (typeof module !== 'undefined') module.exports = Insight;
