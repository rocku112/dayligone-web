/* 暮卜先知 · 每日宜忌（依《欽定協紀辨方書》規則自行計算）
 * 神煞起例：卷四到卷六；宜忌和吉凶輕重：卷十；每件事看哪些神：卷十一。原書乾隆六年成書，屬公有領域。
 * 月支 m、日柱 n（0＝甲子）；節氣才知道的土王用事、四離四絕、朔望由 opt 帶入。 */
const Xieji = (() => {
  const GAN = '甲乙丙丁戊己庚辛壬癸', ZHI = '子丑寅卯辰巳午未申酉戌亥';
  const gz = (s) => { const g = GAN.indexOf(s[0]), z = ZHI.indexOf(s[1]); for (let i = 0; i < 60; i++) if (i % 10 === g && i % 12 === z) return i; };
  const set = (s) => new Set((s.match(/../g) || []).map(gz));
  // 依正月（寅）到十二月（丑）排的十二字起例
  const T = {
    天德: '丁.壬辛.甲癸.丙乙.庚', 天德合: '壬.丁丙.己戊.辛庚.乙',
    月恩: '丙丁庚己戊辛壬癸庚乙甲辛',
    月害: '巳辰卯寅丑子亥戌酉申未午', 月刑: '巳子辰申午丑寅酉未亥卯戌', 月厭: '戌酉申未午巳辰卯寅丑子亥', 厭對: '辰卯寅丑子亥戌酉申未午巳',
    六合: '亥戌酉申未午巳辰卯寅丑子', 天倉: '寅丑子亥戌酉申未午巳辰卯', 天賊: '丑子亥戌酉申未午巳辰卯寅', 九坎: '辰丑戌未卯子酉午寅亥申巳',
    土符: '丑巳酉寅午戌卯未亥辰申子', 往亡: '寅巳申亥卯午酉子辰未戌丑', 歸忌: '丑寅子丑寅子丑寅子丑寅子', 陽德: '戌子寅辰午申戌子寅辰午申', 陰德: '酉未巳卯丑亥酉未巳卯丑亥',
    天馬: '午申戌子寅辰午申戌子寅辰', 解神: '申申戌戌子子寅寅辰辰午午', 臨日: '午亥申丑戌卯子巳寅未辰酉',
    普護: '申寅酉卯戌辰亥巳子午丑未', 福生: '酉卯戌辰亥巳子午丑未寅申', 聖心: '亥巳子午丑未寅申卯酉辰戌', 益後: '子午丑未寅申卯酉辰戌巳亥', 續世: '丑未寅申卯酉辰戌巳亥午子'
  };
  const EACH = { // 各月指定的干支日
    天願: '乙亥 甲戌 乙酉 丙申 丁未 戊午 己巳 庚辰 辛卯 壬寅 癸丑 甲子',
    地囊: '庚子庚午 乙未癸丑 甲子壬午 己卯己酉 壬戌甲辰 丙辰丙戌 丁巳丁亥 丙寅丙申 辛丑辛未 戊寅戊申 辛卯辛酉 癸酉乙卯',
    不將: '辛亥辛丑辛卯庚子庚寅己亥己丑己卯丁亥丁丑丁卯丙子丙寅 庚戌庚子庚寅己亥己丑丁亥丁丑丙戌丙子丙寅乙亥乙丑 己酉己亥己丑丁酉丁亥丁丑丙戌丙子乙酉乙亥乙丑甲戌甲子 丁酉丁亥丙申丙戌丙子乙酉乙亥甲申甲戌甲子戊申戊戌戊子 丙申丙戌乙未乙酉乙亥甲申甲戌戊申戊戌癸未癸酉癸亥 乙未乙酉甲午甲申甲戌戊午戊申戊戌癸未癸酉壬午壬申壬戌 乙巳乙未乙酉甲午甲申戊午戊申癸巳癸未癸酉壬午壬申 甲辰甲午甲申戊辰戊午戊申癸巳癸未壬辰壬午壬申辛巳辛未 戊辰戊午癸卯癸巳癸未壬辰壬午辛卯辛巳辛未庚辰庚午 癸卯癸巳壬寅壬辰壬午辛卯辛巳庚寅庚辰庚午己卯己巳 壬寅壬辰辛丑辛卯辛巳庚寅庚辰己丑己卯己巳丁丑丁卯丁巳 辛丑辛卯庚子庚寅庚辰己丑己卯丁丑丁卯丙子丙寅丙辰',
    // 陰陽大會、小會、陰位、交破、擊衝、陽破陰衝、陰道衝陽、三陰、陰陽俱錯、絕陰絕陽：諸事不宜
    大凶: '甲戌辛酉 乙酉己卯己酉 戊辰庚辰 己巳癸亥戊辰 丙午戊午壬子 丁巳癸丑 庚辰乙卯 辛卯己酉己卯 戊戌甲戌 己亥丁巳戊戌 壬子戊子丙午 癸亥丁未',
    陽錯: '甲寅 乙卯 甲辰 丁巳 .. 丁未己未 庚申 辛酉 庚戌 癸亥 .. 癸丑',
    陰錯: '庚戌 .. 庚申 丁未己未 .. 己巳 甲辰 .. 甲寅 癸丑 .. ..',
    歲薄: '.. .. .. 丙午戊午 .. 丙午戊午 .. .. .. 壬子戊子 .. 壬子戊子',
    德會: '.. 甲戌 .. 丙申 .. 甲午 戊申 庚辰 辛卯 甲子 .. 甲子' // 六月原文作甲子，依德、赦、願相會推是甲午之誤
  };
  for (const k in EACH) EACH[k] = EACH[k].split(' ').map(s => s === '..' ? new Set() : set(s));
  const 天恩 = set('甲子乙丑丙寅丁卯戊辰己卯庚辰辛巳壬午癸未己酉庚戌辛亥壬子癸丑'), 鳴吠 = set('甲午丙午庚午壬午甲申丙申庚申壬申乙酉丁酉己酉辛酉癸酉'),
    鳴吠對 = set('丙子庚子壬子甲寅丙寅庚寅壬寅乙卯丁卯辛卯癸卯'), 八專 = set('甲寅丁未己未庚申癸丑');
  // 依四季：春夏秋冬
  const S = {
    天赦: ['戊寅', '甲午', '戊申', '甲子'], 四耗: ['壬子', '乙卯', '戊午', '辛酉'], 四廢: ['庚申辛酉', '壬子癸亥', '甲寅乙卯', '丙午丁巳'], 四忌: ['甲子', '丙子', '庚子', '壬子'], 四窮: ['乙亥', '丁亥', '辛亥', '癸亥']
  };
  for (const k in S) S[k] = S[k].map(set);
  const SZ = { 母倉: ['亥子', '寅卯', '辰戌丑未', '申酉'], 時德: '午辰子寅', 王日: '寅巳申亥', 官日: '卯午酉子', 相日: '巳申亥寅', 民日: '午酉子卯', 守日: '辰未戌丑', 五虛: ['巳酉丑', '申子辰', '亥卯未', '寅午戌'] };
  const SG = { 四相: ['丙丁', '戊己', '壬癸', '甲乙'] };
  const JC = '建除滿平定執破危成收開閉';

  function gods(m, n, tu) {
    const M = (m + 10) % 12, q = Math.floor(M / 3), g = GAN[n % 10], z = ZHI[n % 12], zi = n % 12, H = new Set();
    const add = (k, ok) => { if (ok) H.add(k); };
    for (const k in T) add(k, T[k][M] === g || T[k][M] === z);
    for (const k in EACH) add(k, EACH[k][M].has(n));
    for (const k in S) add(k, S[k][q].has(n));
    for (const k in SZ) add(k, SZ[k][q].includes(z));
    if (tu) { H.delete('母倉'); add('母倉', '巳午'.includes(z)); }
    add('四相', SG.四相[q].includes(g));
    const san = M % 4; // 0 火局、1 木局、2 水局、3 金局
    add('月德', '丙甲壬庚'[san] === g); add('月德合', '辛己丁乙'[san] === g); add('月空', '壬庚丙甲'[san] === g);
    add('驛馬', '申巳寅亥'[san] === z); add('天后', '申巳寅亥'[san] === z); add('五富', '亥寅巳申'[san] === z);
    add('劫煞', '亥申巳寅'[san] === z); add('災煞', '子酉午卯'[san] === z); add('月煞', '丑戌未辰'[san] === z);
    add('大時', '卯子酉午'[san] === z); add('遊禍', '巳寅亥申'[san] === z); add('天吏', '酉午卯子'[san] === z); add('九空', '辰丑戌未'[san] === z);
    add('復日', '甲乙戊丙丁己庚辛戊壬癸己'[M] === g); add('重日', z === '巳' || z === '亥');
    add('五墓', ['乙未', '乙未', '戊辰', '丙戌', '丙戌', '戊辰', '辛丑', '辛丑', '戊辰', '壬辰', '壬辰', '戊辰'][M] === g + z);
    add('天恩', 天恩.has(n)); add('鳴吠', 鳴吠.has(n)); add('鳴吠對', 鳴吠對.has(n)); add('八專', 八專.has(n));
    add('五合', z === '寅' || z === '卯'); add('五離', z === '申' || z === '酉'); add('除神', z === '申' || z === '酉');
    const jc = JC[((zi - m) % 12 + 12) % 12];
    H.add(jc);
    ({ 建: ['月建', '土府'], 除: ['吉期'], 滿: ['天巫', '福德'], 平: ['死神'], 定: ['三合', '死氣'], 執: ['小耗'], 破: ['月破', '大耗'], 成: ['三合', '天喜', '天醫'], 閉: ['血支'] }[jc] || []).forEach(k => H.add(k));
    add('天狗', jc === '滿' && ZHI[m] === '申');
    return { H, M, jc, g, z, m: ZHI[m] };
  }

  // ── 凶神輕重（卷十）：ok＝從宜不從忌；both＝吉凶相抵；bad＝從忌；all＝諸事不宜；''＝這個神不另計
  const GRADED = ['月破', '平', '收', '滿', '閉', '劫煞', '災煞', '月煞', '月刑', '月害', '月厭', '大時', '天吏', '月建'];
  function grade(k, d) {
    const { H, m } = d, is = (s) => s.includes(m), de4 = ['天德', '月德', '天德合', '月德合'].some(x => H.has(x));
    const shen = H.has('天赦'), yuan = H.has('天願'), de = de4 || shen || yuan;
    const MENG = '寅申巳亥', JI = '辰戌丑未', ZHONG = '子午卯酉';
    switch (k) {
      case '月破': return is('卯酉') ? 'all' : is('子午未申') ? (de ? 'bad' : 'all') : 'bad';
      case '平': return is('亥') ? 'ok' : is('申') ? (de ? 'ok' : 'bad') : is('午卯酉') ? (de ? 'both' : 'bad') : ''; // 寅巳子從月刑、季月從月煞
      case '收': return is('子午酉') ? (de ? 'both' : 'bad') : is('辰未') ? (de ? 'ok' : 'bad') : ''; // 孟月從劫煞、卯丑戌從月刑
      case '滿': return is('寅申' + ZHONG) ? (de || H.has('月恩') || H.has('四相') ? '' : 'bad') : ''; // 季月從災煞、巳亥從月厭
      case '閉': return is(MENG) ? '' : de ? 'both' : 'bad';
      case '劫煞': return is('寅申') ? 'ok' : is('巳亥') ? (de ? 'ok' : 'bad') : is(JI) ? (de ? 'ok' : 'both') : de ? 'both' : 'bad';
      case '災煞': return is(MENG) ? (de ? 'ok' : 'both') : is(JI) ? (de ? 'ok' : 'bad') : '';
      case '月煞': return is('卯酉') ? (de ? 'ok' : 'both') : is('子午') ? (de ? 'both' : 'bad') : de ? 'bad' : 'all';
      case '月刑': return is('巳') ? (de ? 'ok' : 'both') : is('寅辰酉亥丑戌') ? (de ? 'both' : 'bad') : is('子卯未申') ? (de ? 'bad' : 'all') : '';
      case '月害': return is('卯酉丑未') ? (de ? 'ok' : 'bad') : is('辰戌') ? (de ? 'both' : 'bad') : '';
      case '月厭': return is('寅申丑未') ? (de ? 'part' : 'bad') : is('辰戌巳亥') ? (de ? 'both' : 'bad') : is('子午') ? (shen ? 'bad' : 'all') : 'all';
      case '大時': return is(MENG + '辰戌') ? '' : is('丑未') ? (de ? '' : 'bad') : is('子午酉') ? (de ? 'both' : 'bad') : ''; // 卯從月刑
      case '天吏': return is(MENG) ? (de ? 'ok' : 'bad') : is(JI) ? (de ? 'both' : 'bad') : '';
      case '月建': return is('子午') ? '' : is('辰酉亥') ? '' : (de4 || shen || H.has('月恩') || H.has('四相')) ? 'jian' : 'bad';
    }
    return '';
  }

  // ── 每件事：宜看哪些神、忌看哪些神（卷十一），忌的共通組合先寫成片語
  const DE = '天德 月德 天德合 月德合 天赦 ', EN = '月恩 四相 時德 ';
  const SHA = '月破 平 收 劫煞 災煞 月煞 月刑 月厭 四廢 ', WU = '大時 天吏 ';
  const TU = '土府 土符 地囊 土王 ';
  const E = {
    祭祀: [DE + '天願 ' + EN + '天巫 開 普護 福生 聖心 益後 續世', '天狗 寅日'],
    祈福: [DE + '天願 ' + EN + '天巫 開 普護 福生 聖心 益後 續世', SHA + WU + '月建 月害 遊禍'],
    嫁娶: [DE + '天願 三合 天喜 六合 不將', SHA + WU + '閉 月害 厭對 四忌 四窮 五墓 往亡 八專 亥日'],
    移徙: [DE + '天願 ' + EN + '民日 驛馬 天馬 成 開', SHA + WU + '閉 五墓 歸忌 往亡'],
    出行: [DE + '天願 ' + EN + '王日 驛馬 天馬 建 吉期 天喜 開', SHA + WU + '閉 天賊 五墓 往亡 巳日'],
    開市: ['天願 民日 滿 成 開 五富', SHA + WU + '大耗 閉 月害 小耗 四耗 四窮 五墓 九空'],
    立券: ['天願 民日 三合 滿 六合 五富 五合', SHA + WU + '大耗 月害 小耗 四耗 四窮 五墓 九空 五離'],
    交易: ['天願 民日 三合 滿 六合 五富 五合', SHA + WU + '大耗 月害 小耗 四耗 四窮 五墓 九空 五離'],
    動土: [DE + '天願 ' + EN + '三合 開', SHA + WU + '月建 閉 五墓 ' + TU],
    修造: [DE + '天願 ' + EN + '三合 開', SHA + WU + '月建 閉 五墓 ' + TU],
    安床: ['危', SHA + WU + '閉 五墓 申日'],
    赴任: [DE + '天願 ' + EN + '王日 官日 守日 相日 臨日 建 吉期 天喜 開', SHA + WU + '滿 閉 五墓 往亡'],
    入學: ['成 開', ''],
    會親友: [DE + '天恩 天願 ' + EN + '王日 民日 三合 福德 天喜 開 六合 五合', SHA + '閉 月害 五離 酉日'],
    訂盟: [DE + '天願 ' + EN + '民日 三合 天喜 六合 五合', SHA + WU + '月建 滿 閉 月害 四忌 四窮 五墓 五離 八專'],
    納采: [DE + '天願 ' + EN + '民日 三合 天喜', SHA + WU + '月建 滿 閉 月害 四忌 四窮 五墓 五離 八專'],
    納財: ['母倉 天願 ' + EN + '民日 三合 滿 收 六合 五富 天倉', SHA.replace('收 ', '') + WU + '大耗 月害 小耗 四耗 四窮 九空'],
    開倉: [EN + '滿 五富', SHA + WU + '月建 大耗 閉 月害 小耗 天賊 四耗 四窮 五虛 九空 甲日'],
    進人口: ['天願 民日 三合 滿 收 六合 天倉', SHA.replace('收 ', '') + WU + '死神 閉 月害 四窮 五墓 九空 往亡'],
    裁衣: [DE + '天願 ' + EN + '王日 三合 滿 開 復日', SHA],
    求嗣: [DE + '天願 ' + EN + '開 益後 續世', SHA + WU + '月建 月害 遊禍'],
    解除: [DE + EN + '除 開 解神 除神', SHA.replace('月破 ', '') + WU + '月建 死神 遊禍 死氣 五墓'],
    掃舍: ['除 除神', ''],
    沐浴: ['除 解神 除神 亥日 子日', '伏社'],
    理髮: ['除 解神 除神', '月建 月破 劫煞 災煞 月煞 月刑 月厭 丁日'],
    求醫: [DE + EN + '天后 除 破 天醫 開 解神 除神', SHA.replace('月破 ', '') + WU + '月建 死神 滿 月害 遊禍 死氣 五墓 往亡 未日 朔望'],
    上梁: [DE + '天願 ' + EN + '三合 開', SHA + WU + '月建 閉 五墓'],
    修倉庫: [DE + '天願 三合 滿', SHA.replace('收 ', '') + WU + '月建 大耗 月害 小耗 天賊 四耗 四窮 五虛 九空 ' + TU],
    掘井: ['開', SHA + '閉 卯日 ' + TU],
    開渠: ['開', SHA + '閉 壬日 ' + TU],
    補垣: ['滿 閉', '月破 劫煞 災煞 月煞 月刑 月厭 四廢 九坎 ' + TU],
    修飾垣牆: ['平', '月破 劫煞 災煞 月煞 月刑 月厭 四廢 ' + TU],
    平治道塗: ['平', '月厭 ' + TU],
    破屋: ['月破', '月建 劫煞 災煞 月煞 月刑 月厭 ' + TU],
    壞垣: ['月破', '月建 劫煞 災煞 月煞 月刑 月厭 ' + TU],
    栽種: [DE + '母倉 天願 ' + EN + '民日 開 五富', SHA.replace('收 ', '') + WU + '月建 死神 死氣 五墓 九坎 乙日 ' + TU],
    牧養: [DE + '母倉 天願 ' + EN + '民日 開 五富', SHA.replace('收 ', '') + WU + '死神 月害 五墓'],
    納畜: [DE + '母倉 天願 民日 三合 收 六合 五富 天倉', SHA.replace('收 ', '') + WU + '死神 月害 五墓'],
    冠笄: ['定', SHA + WU + '五墓 丑日'],
    經絡: ['天願 三合 滿 六合 五富', SHA + '月害 庚日'],
    醞釀: ['天願 三合 六合 五富', SHA + '月害 辛日'],
    安葬: [DE + '天願 六合 鳴吠', SHA + '月建 月害 四忌 四窮 五墓 復日 重日'],
    破土: ['鳴吠 鳴吠對', SHA + '月建 月害 五墓 復日 重日 ' + TU],
    啟鑽: ['鳴吠對', SHA + '月建 月害 五墓 復日 重日']
  };
  for (const k in E) E[k] = E[k].map(s => s.split(' ').filter(Boolean));
  const NAMES = Object.keys(E);
  const ONLY_PART = new Set('出行 赴任 訂盟 納采 嫁娶 求醫 移徙 栽種'.split(' ')); // 月厭遇德仍忌
  const TUDONG = new Set('修造 動土 修倉庫 開渠 掘井 補垣 修飾垣牆 平治道塗 破屋 壞垣 栽種 破土'.split(' '));
  const LIGHT = new Set('進人口 安床 經絡 醞釀 開市 立券 交易 納財 開倉'.split(' '));
  const GROUPS = [['祈福', '求嗣'], ['訂盟', '冠笄 納采 嫁娶 進人口'], ['嫁娶', '冠笄 訂盟 納采 進人口 移徙 安床'], ['移徙', '安床'], ['安床', '移徙'], ['解除', '理髮'],
    ['動土', '修造 上梁 修倉庫 開渠 掘井 補垣 修飾垣牆 平治道塗 破屋 壞垣'], ['開市', '立券 交易 納財 開倉'], ['納財', '開市 立券 交易'], ['立券', '開市 納財 交易 開倉'], ['牧養', '納畜'], ['納畜', '牧養'], ['安葬', '啟鑽'], ['啟鑽', '安葬']]
    .map(([a, b]) => [a, b.split(' ')]);

  function of(m, n, opt = {}) {
    const d = gods(m, n, opt.tu), { H, g, z } = d, M = d.m, is = (s) => s.includes(M), has = (...k) => k.some(x => H.has(x));
    if (opt.li) { // 四離四絕：只留祭祀和除舊的事
      const keep = new Set(['祭祀', '解除', '沐浴', '理髮', '補垣', '掃舍', '修飾垣牆', '平治道塗', '破屋', '壞垣']);
      const r = of(m, n, { ...opt, li: '' });
      return { yi: r.yi.filter(k => keep.has(k)), ji: ['諸事不宜'], gods: H };
    }
    if ((M === '未' && g === '己' && (z === '未' || z === '巳')) || (M === '巳' && g === '丙' && z === '午')) ['天德合', '月德合', '天願'].forEach(k => H.delete(k)); // 六月己未、己巳，四月丙午不從德合
    const de4 = has('天德', '月德', '天德合', '月德合'), de = de4 || has('天赦', '天願');
    const gr = {};
    for (const k of GRADED) if (H.has(k)) gr[k] = grade(k, d);
    if (H.has('大凶') || Object.values(gr).includes('all') || (has('四廢') && has('月破'))) return { yi: [], ji: ['諸事不宜'], gods: H };
    if (H.has('陽錯')) gr.月建 = 'bad';
    if (H.has('陰錯')) gr.月厭 = 'bad';
    if (has('四廢', '歲薄')) for (const k of ['大時', '天吏']) if (H.has(k)) gr[k] = 'bad';
    // 其他凶神：什麼時候不算
    const off = new Set();
    const drop = (k, ok) => { if (ok && H.has(k)) off.add(k); };
    drop('厭對', (de4 || has('天赦')) && !(is('子午') && has('月破')));
    drop('小耗', (de4 || has('天願')) && !is('子午卯酉')); drop('大耗', false);
    drop('四耗', (M === '辰' && has('天德', '月德')) || (is('寅申') && has('天德合')) || (M === '巳' && has('月德合')) || (is('辰戌丑未') && has('三合')));
    drop('五虛', de4 || has('六合')); drop('五墓', is('午子') && has('月德'));
    drop('九空', !is('寅申子午卯酉') || de4); drop('五離', de4 || has('天赦', '三合', '六合'));
    drop('四窮', M === '寅' && has('天願')); drop('八專', has('天願'));
    const fuchong = de4 || has('天赦', '六合');
    const siqi = de4 && !is('辰戌');
    const po = has('月破') && is('子午未申'); // 又逢災煞或月刑
    const yi = [], soft = new Set(), ready = new Set();
    const GR = Object.keys(gr), hard = {}; let pair = false;
    for (const e of NAMES) {
      const [Y, J] = E[e];
      let good = Y.some(k => H.has(k) || k === z + '日' || (k === '月破' && H.has('月破')));
      if (e === '修倉庫' && !good) good = has('收', '母倉', '六合', '五富', '天倉') && has('月恩', '四相', '時德', '開');
      if (e === '安葬' || e === '破土' || e === '啟鑽') if (has('開')) good = false;
      let h = false, s = false;
      for (const k of J) {
        if (k === g + '日' || k === z + '日') { h = true; continue; }
        if (k === '土王') { if (opt.tu) h = true; continue; }
        if (k === '朔望') { if (opt.shuo) h = true; continue; }
        if (!H.has(k) && !(k === '月厭' && gr.月厭)) continue;
        if (off.has(k)) continue;
        if (k === '死氣' && siqi && e !== '求醫') continue;
        if (k === '死神') { const v = gr.平; if (v === 'ok') { if (e === '求醫') h = true; } else if (v === 'both') s = true; else if (v === 'bad') h = true; continue; }
        if (k === '復日' || k === '重日') { if (fuchong) continue; h = true; continue; }
        if (k in gr) {
          const v = gr[k];
          if (v === 'bad') h = true;
          else if (v === 'both') s = true;
          else if (v === 'ok') { if (e === '求醫') h = true; }
          else if (v === 'part') { if (ONLY_PART.has(e)) h = true; }
          else if (v === 'jian') { if (TUDONG.has(e)) h = true; }
          continue;
        }
        h = true;
      }
      const zang = (e === '安葬' || e === '破土' || e === '啟鑽') && has('復日', '重日'); // 遇德不忌，也不註宜 // 不忌也不註宜
      if (po && (e === '解除' || e === '求醫' || e === '破屋' || e === '壞垣')) h = true;
      if (H.has('歲薄') && E[e][1].includes('月厭')) good = false;
      if (H.has('德會')) { if (good && !zang) yi.push(e); continue; }
      if (h) { hard[e] = 1; if (good && e === '嫁娶' && GR.some(k => gr[k] === 'both')) ready.add(e), pair = true; continue; }
      if (s) { pair = true; if (good) ready.add(e); else soft.add(e); continue; }
      if (good && !zang) yi.push(e);
    }
    if (pair) {
      const jiang = !E.嫁娶[0].some(k => k !== '不將' && H.has(k)); // 只靠不將的，不連帶
      for (const [a, bs] of GROUPS) if (ready.has(a) && !(a === '嫁娶' && jiang)) bs.forEach(b => soft.delete(b));
      if (de || has('月恩', '四相', '時德')) LIGHT.forEach(b => soft.delete(b));
    }
    const ban = new Set();
    if (hard.祭祀) { ban.add('祈福'); ban.add('求嗣'); }
    if (hard.掘井) ban.add('開渠'); if (hard.開渠) ban.add('掘井');
    const yi2 = yi.filter(k => !ban.has(k)), ji2 = NAMES.filter(k => hard[k] || soft.has(k));
    return { yi: yi2, ji: ji2, gods: H };
  }
  const PLAIN = {
    納采: '提親、送聘禮', 訂盟: '說親、訂婚', 立券: '簽約', 交易: '買賣成交', 平治道塗: '鋪路整地', 啟鑽: '撿骨遷葬', 移徙: '搬家、入宅', 冠笄: '成年禮', 求嗣: '求子', 進人口: '收養、請人',
    赴任: '上任、報到', 壞垣: '拆圍牆', 納畜: '買牲畜、帶寵物回家', 經絡: '織布、裝線', 醞釀: '釀酒、做醬', 補垣: '補牆', 解除: '大掃除、消災', 會親友: '聚會', 開倉: '付款、出貨', 上梁: '立柱、裝大梁', 破土: '開墓穴'
  };
  return { of, gods, NAMES, PLAIN };
})();
if (typeof module !== 'undefined') module.exports = Xieji;
