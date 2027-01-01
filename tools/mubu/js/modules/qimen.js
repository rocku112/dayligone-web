/* 暮卜先知 · 奇門遁甲（時家 · 轉盤 · 拆補法） */
(() => {
  // 節氣局數表（陽遁：冬至→芒種；陰遁：夏至→大雪），[上元, 中元, 下元]
  const JU_TABLE = {
    冬至: [1, 7, 4], 小寒: [2, 8, 5], 大寒: [3, 9, 6],
    立春: [8, 5, 2], 雨水: [9, 6, 3], 驚蟄: [1, 7, 4],
    春分: [3, 9, 6], 清明: [4, 1, 7], 穀雨: [5, 2, 8],
    立夏: [4, 1, 7], 小滿: [5, 2, 8], 芒種: [6, 3, 9],
    夏至: [9, 3, 6], 小暑: [8, 2, 5], 大暑: [7, 1, 4],
    立秋: [2, 5, 8], 處暑: [1, 4, 7], 白露: [9, 3, 6],
    秋分: [7, 1, 4], 寒露: [6, 9, 3], 霜降: [5, 8, 2],
    立冬: [6, 9, 3], 小雪: [5, 8, 2], 大雪: [4, 7, 1]
  };
  const YANG_TERMS = new Set(['冬至', '小寒', '大寒', '立春', '雨水', '驚蟄', '春分', '清明', '穀雨', '立夏', '小滿', '芒種']);

  // 洛書九宮：1坎北 2坤西南 3震東 4巽東南 5中 6乾西北 7兌西 8艮東北 9離南
  const GONG_INFO = {
    1: { name: '坎一宮', dir: '北' }, 2: { name: '坤二宮', dir: '西南' }, 3: { name: '震三宮', dir: '東' },
    4: { name: '巽四宮', dir: '東南' }, 5: { name: '中五宮', dir: '中' }, 6: { name: '乾六宮', dir: '西北' },
    7: { name: '兌七宮', dir: '西' }, 8: { name: '艮八宮', dir: '東北' }, 9: { name: '離九宮', dir: '南' }
  };
  const RING = [1, 8, 3, 4, 9, 2, 7, 6]; // 轉盤環序（順時針：坎艮震巽離坤兌乾）
  const YIQI = ['戊', '己', '庚', '辛', '壬', '癸', '丁', '丙', '乙']; // 六儀三奇佈盤序
  const STARS_ORIG = { 1: '天蓬', 8: '天任', 3: '天沖', 4: '天輔', 9: '天英', 2: '天芮', 7: '天柱', 6: '天心', 5: '天禽' };
  const DOORS_ORIG = { 1: '休門', 8: '生門', 3: '傷門', 4: '杜門', 9: '景門', 2: '死門', 7: '驚門', 6: '開門' };
  const GODS = ['值符', '螣蛇', '太陰', '六合', '白虎', '玄武', '九地', '九天'];
  const DOOR_LUCK = { 開門: '大吉', 休門: '吉', 生門: '大吉', 傷門: '凶', 杜門: '中平', 景門: '中吉', 死門: '大凶', 驚門: '凶' };
  const DOOR_USE = {
    開門: '利開業、求職、見貴人、拓展事業', 休門: '利休息、和解、求財、婚姻嫁娶',
    生門: '利求財、投資、置產、養生治病', 傷門: '利捕獵、討債、競賽，餘事不宜',
    杜門: '利隱匿、避災、技術研究，不利張揚', 景門: '利文書、考試、宣傳、面試',
    死門: '諸事不宜，僅利弔喪、狩獵', 驚門: '利訴訟、驚敵，防口舌官非'
  };
  // 旬首 → 遁干
  const XUNSHOU_YI = { 0: '戊', 10: '己', 20: '庚', 30: '辛', 40: '壬', 50: '癸' }; // 甲子戊、甲戌己、甲申庚、甲午辛、甲辰壬、甲寅癸

  // ── 十干剋應：天盤干加地盤干，八十一格 [名稱, 2 大吉 1 吉 0 平 -1 凶, 意思, 問感情時的意思] ──
  const STEM_PAIR = {
    乙乙: ['日奇伏吟', -1, '事情停在原地，不宜見長官或求名，守著就好'], 乙丙: ['奇儀順遂', 1, '有升遷、受賞的機會', '關係往上走，夫妻之間要多體諒'], 乙丁: ['奇儀相佐', 1, '文書、考試、談判都有利，做什麼都有人配合'], 乙戊: ['陰害陽門', 0, '利女性、私下的事，公開來做容易折損'], 乙己: ['日奇入霧', -1, '看不清前路，有才能也被遮住，先別下決定'], 乙庚: ['日奇被刑', -1, '為錢起爭執，各有各的打算', '為錢起爭執、各有心事，講開比較好'], 乙辛: ['青龍逃走', -1, '人走財散，部屬或另一半容易離開，別借錢出去'], 乙壬: ['日奇入地', -1, '上下不和、官司糾紛，尊卑關係要守住'], 乙癸: ['華蓋逢星', 0, '適合退隱、修養、宗教，做生意求名不利'],
    丙乙: ['日月並行', 1, '公事私事都順，正大光明去做'], 丙丙: ['月奇悖師', -1, '文件逼人、破財遺失，單據要收好'], 丙丁: ['星奇朱雀', 1, '文書順利、貴人有喜，平常心更好'], 丙戊: ['飛鳥跌穴', 2, '機會自己飛進門，不費力就成，大吉'], 丙己: ['火悖入刑', -1, '公文來得慢、官司受困'], 丙庚: ['熒入太白', -1, '家裡或公司失財，防小偷與被人搶單'], 丙辛: ['日月相會', 1, '謀事能成，生病的人好轉'], 丙壬: ['火入天羅', -1, '客人不利、是非多，別主動挑戰'], 丙癸: ['華蓋悖師', -1, '暗處有人作對，災事反覆'],
    丁乙: ['玉女奇生', 1, '升遷、婚姻、進財都有喜'], 丁丙: ['星隨月轉', 0, '有地位的人更上一層，一般人要防樂極生悲'], 丁丁: ['奇入太陰', 1, '消息馬上到，喜事隨心'], 丁戊: ['青龍轉光', 1, '升職、有權勢，一般人也有好名聲'], 丁己: ['火入勾陳', -1, '私情、口舌，事因女性或文件而起'], 丁庚: ['星奇受阻', -1, '文書被擋、消息不通，出門的人自己會回來'], 丁辛: ['朱雀入獄', -1, '犯錯的人能脫身，做官的人反而失位'], 丁壬: ['五神互合', 1, '貴人給機會，訴訟公平，私下多情'], 丁癸: ['朱雀投江', -1, '文書石沉大海、合約有錯、口舌是非'],
    戊乙: ['青龍和會', 1, '門吉就吉，合作能成'], 戊丙: ['青龍返首', 2, '先難後大成，得貴人提拔，大吉'], 戊丁: ['青龍耀明', 1, '見長官、求功名都有利'], 戊戊: ['伏吟', -1, '凡事閉塞，靜守為上'], 戊己: ['貴人入獄', -1, '公事私事都卡關，貴人自身難保'], 戊庚: ['值符飛宮', -1, '好事不成雙，換地方、換人事，吉事不吉'], 戊辛: ['青龍折足', -1, '門吉還有轉圜，門凶防破財、腳受傷'], 戊壬: ['青龍入天牢', -1, '什麼都不順，先別動錢'], 戊癸: ['青龍華蓋', 0, '門吉招福，門凶多阻'],
    己乙: ['地戶逢星', -1, '被人暗算，退一步較安全'], 己丙: ['火悖地戶', -1, '關係糾纏，彼此傷害', '男女糾紛，彼此傷害'], 己丁: ['朱雀入墓', 0, '文件官司先曲後直'], 己戊: ['犬遇青龍', 1, '門吉有人幫，求長輩可成'], 己己: ['地戶逢鬼', -1, '拖很久的事，先停一下'], 己庚: ['利格反名', -1, '官司先動手的人吃虧，防暗害'], 己辛: ['遊魂入墓', -1, '家宅不安、心神不寧'], 己壬: ['地網高張', -1, '有人拿好聽話騙你，別輕信', '別信甜言蜜語，先看對方怎麼做'], 己癸: ['地刑玄武', -1, '兩邊都累，先停下來', '兩邊都累，先停下來再談'],
    庚乙: ['太白逢星', 0, '退一步吉、往前衝凶'], 庚丙: ['太白入熒', -1, '對方找上門來，守得住就有利，防盜'], 庚丁: ['亭亭之格', -1, '私情惹官司，門吉才有救'], 庚戊: ['太白伏宮', -1, '換人換位子，談判容易破局'], 庚己: ['官符刑格', -1, '官司受重罰，合作有糾紛'], 庚庚: ['太白同宮', -1, '兄弟、同事硬碰硬，先停一下'], 庚辛: ['白虎干格', -1, '出遠門防車禍與故障'], 庚壬: ['小格', -1, '遠行迷路、消息全無，變動反覆'], 庚癸: ['大格', -1, '人找不到、事情破局，交通要小心'],
    辛乙: ['白虎猖狂', -1, '人容易散、出門要小心'], 辛丙: ['干合悖師', 0, '求雨求財有得，但為錢爭訟'], 辛丁: ['獄神得奇', 1, '做生意加倍賺，坐困的人能脫身'], 辛戊: ['困龍被傷', -1, '官司破財，守分才能保住'], 辛己: ['入獄自刑', -1, '部屬背叛，有理說不清'], 辛庚: ['白虎出力', -1, '兩強相爭，退讓比較好'], 辛辛: ['伏吟天庭', -1, '公事私辦，自找麻煩'], 辛壬: ['凶蛇入獄', -1, '兩人爭執不休，先動手的沒理'], 辛癸: ['天牢華蓋', -1, '誤闖羅網，進退兩難'],
    壬乙: ['小蛇得勢', 1, '態度放軟會有喜事', '女性溫柔有喜，求子得貴'], 壬丙: ['水蛇入火', -1, '官司不斷，兩邊都累'], 壬丁: ['干合蛇刑', 0, '文書牽連、女性貴人幫忙，男性辛苦'], 壬戊: ['小蛇化龍', 1, '男的發達、女的得喜，轉運'], 壬己: ['反吟蛇刑', -1, '硬要爭會吃虧，先守規矩'], 壬庚: ['太白擒蛇', 0, '判決公平，邪正分明'], 壬辛: ['螣蛇相纏', -1, '就算門吉也不安穩，防被騙'], 壬壬: ['蛇入地羅', -1, '外面有人糾纏、裡面煩亂'], 壬癸: ['壬加癸', -1, '私事容易傳出去，話別亂說'],
    癸乙: ['華蓋逢星', 0, '有地位的人升遷，一般人平安'], 癸丙: ['華蓋悖師', 0, '長官見面有喜，尊卑都能見'], 癸丁: ['螣蛇夭矯', -1, '文書官司、火災虛驚，逃不掉就面對'], 癸戊: ['天乙會合', 1, '財喜婚姻、貴人成全'], 癸己: ['華蓋地戶', -1, '消息隔絕，躲災避難可以'], 癸庚: ['太白入網', -1, '爭訟用力，自找罪受'], 癸辛: ['網蓋天牢', -1, '事情卡住，先別硬碰'], 癸壬: ['復見螣蛇', -1, '重複的麻煩，同一件事容易重來', '同樣的問題容易再來一次'], 癸癸: ['天網四張', -1, '事情卡在一起，先別動']
  };
  // 門五行（用於門迫：門剋宮為迫）
  const STAR_WX = { 天蓬: '水', 天任: '土', 天沖: '木', 天輔: '木', 天英: '火', 天芮: '土', 天芮禽: '土', 天柱: '金', 天心: '金', 天禽: '土' };
  const DOOR_WX = { 休門: '水', 生門: '土', 傷門: '木', 杜門: '木', 景門: '火', 死門: '土', 驚門: '金', 開門: '金' };
  const GONG_WX = { 1: '水', 2: '土', 3: '木', 4: '木', 5: '土', 6: '金', 7: '金', 8: '土', 9: '火' };
  const WX_KE_Q = { 木: '土', 土: '水', 水: '火', 火: '金', 金: '木' };
  const OPP_GONG = { 1: 9, 9: 1, 3: 7, 7: 3, 2: 8, 8: 2, 4: 6, 6: 4 };

  const WX_SHENG_Q = { 木: '火', 火: '土', 土: '金', 金: '水', 水: '木' };
  const ZHI_GONG = [1, 8, 8, 3, 4, 4, 9, 2, 2, 7, 6, 6]; // 十二支落宮
  const TOMB = { 乙: [2, 6], 丙: [6], 戊: [6], 丁: [8], 己: [8], 庚: [8], 辛: [4], 壬: [4], 癸: [2] }; // 入墓宮
  const STRIKE = { 戊: 3, 己: 2, 庚: 8, 辛: 9, 壬: 4, 癸: 4 }; // 六儀擊刑
  const DESHI = ['乙己', '乙辛', '丙戊', '丙庚', '丁壬', '丁癸']; // 三奇得使
  const G8 = [1, 2, 3, 4, 6, 7, 8, 9];
  const DOOR_N = { 開門: 2, 生門: 2, 休門: 2, 景門: 1, 杜門: 0, 傷門: -1, 驚門: -1, 死門: -2 };
  const STAR_N = { 天輔: 1, 天心: 1, 天任: 1, 天禽: 1, 天沖: 0, 天英: 0, 天蓬: -1, 天芮: -1, 天柱: -1, 天芮禽: 0 };
  const GOD_N = { 值符: 1, 太陰: 1, 六合: 1, 九地: 0, 九天: 1, 螣蛇: -1, 白虎: -1, 玄武: -1 };

  // 一個宮的好壞：門、星、神、天地盤干、門迫、入墓、擊刑、空亡
  function palace(q, g, cat) {
    const why = [], add = (n, t) => why.push({ n, t }), dr = q.doors[g], sk = q.sky[g], gd = q.gods[g];
    add(DOOR_N[dr], `${dr}：${DOOR_USE[dr]}`);
    add(STAR_N[sk.star], `${sk.star}：${STAR_SHORT[sk.star]}`);
    add(GOD_N[gd], `${gd}：${GOD_SHORT[gd]}`);
    for (const y of sk.yis) {
      const t = STEM_PAIR[y + q.earth[g]];
      add(t[1], `${y}加${q.earth[g]}「${t[0]}」：${cat === '婚姻感情' && t[3] || t[2]}`);
      if (DESHI.includes(y + q.earth[g])) add(1, `${y}奇得使，有人替你把事辦好`);
      if ((TOMB[y] || []).includes(g)) add(-1, `${y}入墓，使不上力`);
      if (STRIKE[y] === g) add(-1, `${y}擊刑，容易受傷或起衝突`);
    }
    if (WX_KE_Q[DOOR_WX[dr]] === GONG_WX[g]) add(-1, '門迫，好門打折、壞門更壞');
    const has = (y) => sk.yis.includes(y);
    if (dr === '生門' && has('丙') && q.earth[g] === '丁') add(2, '天遁：上書、求官、出行、經商都大利');
    if (dr === '開門' && has('乙') && q.earth[g] === '己') add(2, '地遁：安頓、藏身、蓋房、設店有利');
    if (dr === '休門' && has('丁') && gd === '太陰') add(2, '人遁：談判、找人才、和解、結婚有利');
    const kong = q.kongGong.includes(g), ma = q.maGong === g;
    if (kong) add(0, '空亡，吉凶都減半，要等出空');
    if (ma) add(0, '驛馬在此，事情動得快');
    let n = why.reduce((x, y) => x + y.n, 0); if (kong) n = Math.trunc(n / 2);
    return { g, n, why, kong, ma, cls: n >= 3 ? 'good' : n >= 0 ? 'mid' : 'bad', label: n >= 5 ? '大吉' : n >= 3 ? '吉' : n >= 0 ? '平' : n >= -3 ? '凶' : '大凶' };
  }
  const STAR_SHORT = { 天蓬: '膽大、冒險、防破財', 天任: '穩重、慢慢來會成', 天沖: '動作快、適合搶先', 天輔: '文教、考試、有人教', 天英: '名聲、熱鬧，後勁不足', 天芮: '毛病、學習，問病不利', 天柱: '口舌、破壞，先守', 天心: '醫藥、計畫、領導', 天禽: '居中調度，百事可用', 天芮禽: '毛病與轉機同在' };
  const GOD_SHORT = { 值符: '貴人在此，能解凶', 螣蛇: '虛驚、疑神疑鬼', 太陰: '暗中有人幫，適合低調', 六合: '合作、媒合、關係好', 白虎: '急、硬、傷，慢一點', 玄武: '防騙、防遺失', 九地: '穩固長久，適合守', 九天: '往外、往高處發展' };

  function qimenGeju(q) {
    const out = [];
    const fu = q.fuGong === 5 ? 2 : q.fuGong, dg = q.doorHome;
    if (q.targetGong === fu) out.push({ name: '星伏吟', good: false, detail: `值符${q.fuStar}在本宮`, why: '事情停在原地，催也沒用。適合收帳、守成、整理，不適合開始新的事。' });
    else if (OPP_GONG[fu] === q.targetGong) out.push({ name: '星反吟', good: false, detail: `值符${q.fuStar}到對面${GONG_INFO[q.targetGong].name}`, why: '反反覆覆、說好又變。要做就速戰速決，拖越久變數越多。' });
    if (q.doorGong === dg) out.push({ name: '門伏吟', good: false, detail: `${q.shiDoor}在本宮`, why: '人不想動、進度卡住，先等一等。' });
    else if (OPP_GONG[dg] === q.doorGong) out.push({ name: '門反吟', good: false, detail: `${q.shiDoor}到對面${GONG_INFO[q.doorGong].name}`, why: '人會改變主意，約定要當場留下書面。' });
    // 五不遇時：時干剋日干且同陰陽（晚上 11 點後的時柱用隔天日干起，比對也用隔天）
    const GW = ['木', '木', '火', '火', '土', '土', '金', '金', '水', '水'], dG = q.dp.n % 10, hG = q.hp.n % 10;
    if (WX_KE_Q[GW[hG]] === GW[dG] && hG % 2 === dG % 2) out.push({ name: '五不遇時', good: false, detail: `時干${Ganzhi.GAN[hG]}剋日干${Ganzhi.GAN[dG]}`, why: '這個時辰做什麼都多一層阻礙，能換時間就換。' });
    for (const g of G8) for (const y of q.sky[g].yis) {
      const t = STEM_PAIR[y + q.earth[g]];
      if (t[1] === 2 || ['青龍逃走', '白虎猖狂', '朱雀投江', '螣蛇夭矯', '太白入熒', '熒入太白'].includes(t[0])) out.push({ name: t[0], good: t[1] > 0, detail: `${GONG_INFO[g].dir}方 天盤${y}加地盤${q.earth[g]}`, why: t[2] + '。' });
    }
    return out;
  }

  // 各問類的用神：回傳 [說明, 宮位]
  const yiAt = (q, y) => G8.find(g => q.sky[g].yis.includes(y));
  const at = (o, v) => +Object.keys(o).find(k => o[k] === v);
  const USE = {
    綜合: (q) => [['這件事（時干）', q.shiGong]],
    求財: (q) => [['利潤（生門）', at(q.doors, '生門')], ['本錢（戊）', yiAt(q, '戊')]],
    事業官運: (q) => [['工作、主管（開門）', at(q.doors, '開門')]],
    考試文書: (q) => [['文章、考卷（丁）', yiAt(q, '丁')], ['考場、文件（景門）', at(q.doors, '景門')]],
    婚姻感情: (q, sex) => [[sex === 'F' ? '男方（庚）' : '女方（乙）', yiAt(q, sex === 'F' ? '庚' : '乙')], ['媒合、關係（六合）', at(q.gods, '六合')]],
    疾病: (q) => [['醫生、藥（天心）', G8.find(g => q.sky[g].star === '天心')], ['病（天芮）', G8.find(g => q.sky[g].star === '天芮禽')]],
    出行: (q) => [['路上（驛馬）', q.maGong], ['出發的時機（時干）', q.shiGong]],
    尋人失物: (q) => [['東西或人（時干）', q.shiGong]],
    訴訟: (q) => [['官司（驚門）', at(q.doors, '驚門')], ['法官、公家（開門）', at(q.doors, '開門')]]
  };
  function judge(q, cat, sex) {
    const me = palace(q, q.meGong, cat), us = USE[cat](q, sex).map(([k, g]) => ({ k, ...palace(q, g, cat) }));
    const rel = us.map(u => {
      const a = GONG_WX[u.g], b = GONG_WX[me.g];
      return u.g === me.g ? [1, '跟你同一宮，事情就在你手上'] : WX_SHENG_Q[a] === b ? [2, '生你這一宮，對你有利'] : a === b ? [1, '跟你同氣，談得來'] : WX_KE_Q[b] === a ? [0, '你壓得住它，要自己出力去拿'] : WX_KE_Q[a] === b ? [-2, '反過來剋你，會有壓力'] : [-1, '要你一直付出'];
    });
    const main = us[0];
    let n = Math.max(-4, Math.min(4, main.n)) + rel[0][0] + Math.max(-2, Math.min(2, Math.trunc(me.n / 2)));
    if (cat === '疾病' && us[1]) n -= Math.max(-1, Math.min(1, Math.sign(us[1].n))); // 病星弱反而好
    const v = cat === '疾病' ? ['身體的事看醫生', 'mid', '盤不能判斷病情，該看就去看，不要延後。'] : n >= 5 ? ['可以進行', 'good', '時間和條件都站在你這邊，照計畫去做。'] : n >= 2 ? ['有機會，要花力氣', 'good', '做得成，但要主動，把下面扣分的地方先補好。']
      : n >= -1 ? ['還沒定', 'mid', '一半一半，先問清楚、換個方法或等下一個時辰。'] : ['先緩一緩', 'bad', '現在硬做會吃虧，改時間、改方向，或先守住。'];
    return { n, me, us, rel, label: v[0], cls: v[1], advice: v[2] };
  }

  // 給 AI 解讀附的事實：空亡、門迫、入墓、擊刑在哪宮，日干和用神兩宮的五行生剋，方位好壞
  function aiFacts(q, J, of) {
    const nm = (g) => GONG_INFO[g].name, W = (g) => GONG_WX[g], yi = (f) => (g) => q.sky[g].yis.filter(y => f(y, g)).join('');
    const list = (k, f) => { const h = G8.filter(f).map(g => { const t = f(g); return nm(g) + (typeof t === 'string' ? `（${t}）` : ''); }); return h.length ? `${k}只有${h.join('、')}` : `${k}沒有`; };
    const at = (k, x) => `${k}在${nm(x.g)}：宮屬${W(x.g)}、${q.sky[x.g].star}屬${STAR_WX[q.sky[x.g].star]}、${q.doors[x.g]}屬${DOOR_WX[q.doors[x.g]]}，評為${x.label}`;
    const rel = (g) => { const [a, b, m, t] = [W(q.meGong), W(g), nm(q.meGong), nm(g)]; return g === q.meGong ? '' : a === b ? `${m}和${t}同屬${a}` : WX_SHENG_Q[a] === b ? `${m}${a}生${t}${b}` : WX_SHENG_Q[b] === a ? `${t}${b}生${m}${a}` : WX_KE_Q[a] === b ? `${m}${a}剋${t}${b}` : `${t}${b}剋${m}${a}`; };
    return AI.facts([
      [list('空亡', g => q.kongGong.includes(g)), list('門迫', g => WX_KE_Q[DOOR_WX[q.doors[g]]] === W(g) && q.doors[g]), list('入墓', yi((y, g) => (TOMB[y] || []).includes(g))), list('擊刑', yi((y, g) => STRIKE[y] === g)), `驛馬在${nm(q.maGong)}`].join('；'),
      at(`你自己（日干${q.meYi}）`, J.me),
      ...J.us.map((u, i) => `${at(u.k, u)}；${[rel(u.g), J.rel[i][1]].filter(Boolean).join('，')}`),
      `方位：${G8.slice().sort((a, b) => of[b].n - of[a].n).map(g => GONG_INFO[g].dir + of[g].label).join('、')}`
    ]);
  }

  // w：起局時刻 {y,m,d,hh,mi,term}；節氣用 term（UTC+8）比對，日時用當地時間
  function build(w) {
    const { y, m, d, hh, mi } = w, T = w.term || w;
    const jd = Astro.toJD(T.y, T.m, T.d, T.hh, T.mi);
    // 找目前節氣
    const terms = [];
    for (const yy of [T.y - 1, T.y, T.y + 1]) {
      Astro.solarTermsOfYear(yy).forEach(t => terms.push(t));
    }
    terms.sort((a, b) => a.jd - b.jd);
    let cur = terms[0];
    for (const t of terms) { if (t.jd <= jd) cur = t; else break; }
    const yang = YANG_TERMS.has(cur.name);

    // 三元（拆補：日干支 甲子起上元，每五日一元）
    // 晚上 11 點起算隔天：日柱、三元、時柱用同一天
    const nx = hh >= 23 ? Astro.fromJD(Astro.toJD(y, m, d, 12) + 1) : { y, m, d };
    const dp = Ganzhi.dayPillar(nx.y, nx.m, nx.d);
    const yuan = Math.floor((dp.n % 15) / 5); // 0上 1中 2下
    const ju = JU_TABLE[cur.name][yuan];

    // 時柱與旬首
    const hp = Ganzhi.hourPillar(y, m, d, hh, mi);
    const xunshouN = hp.n - (hp.n % 10);
    const xunYi = XUNSHOU_YI[xunshouN];
    const hourOffset = hp.n % 10; // 距旬首時辰數

    // 地盤佈儀（陽順陰逆飛九宮）
    const earth = {}; // gong -> 儀
    for (let i = 0; i < 9; i++) {
      const g = yang ? ((ju - 1 + i) % 9) + 1 : ((ju - 1 - i) % 9 + 9) % 9 + 1;
      earth[g] = YIQI[i];
    }
    const gongOfYi = {};
    for (const [g, yi] of Object.entries(earth)) gongOfYi[yi] = +g;

    // 值符星、值使門（旬首儀所在地盤宮）
    let fuGong = gongOfYi[xunYi];
    const fuStar = STARS_ORIG[fuGong];       // 值符星（中宮為天禽）
    const shiDoor = DOORS_ORIG[fuGong === 5 ? 2 : fuGong]; // 值使門（中宮寄坤取死門）

    // 時干之儀（甲時用旬首儀）
    const shiGanYi = hp.gan === '甲' ? xunYi : hp.gan;
    let targetGong = gongOfYi[shiGanYi];
    if (targetGong === 5) targetGong = 2; // 中宮寄坤

    // 天盤星（轉盤）：值符星轉到時干宮，其餘星依環序跟隨
    const fuRingGong = fuGong === 5 ? 2 : fuGong;
    const fuRingIdx = RING.indexOf(fuRingGong);
    const targetRingIdx = RING.indexOf(targetGong);
    const sky = {}; // gong -> {star, yi}
    for (let i = 0; i < 8; i++) {
      const srcGong = RING[(fuRingIdx + i) % 8];
      const dstGong = RING[(targetRingIdx + i) % 8];
      let star = STARS_ORIG[srcGong];
      if (srcGong === 2) star = '天芮禽'; // 天禽寄芮（若值符非中宮起）
      // 天芮帶著寄在坤二宮的天禽，中宮那一干也跟著它走
      const yis = srcGong === 2 ? [earth[2], earth[5]] : [earth[srcGong]];
      sky[dstGong] = { star, yi: yis[0], yis };
    }

    // 值使門落宮：從旬首宮起，隨時辰飛宮（陽順陰逆，洛書數）
    let doorGong = fuGong;
    for (let i = 0; i < hourOffset; i++) {
      doorGong = yang ? (doorGong % 9) + 1 : ((doorGong - 2 + 9) % 9) + 1;
    }
    if (doorGong === 5) doorGong = 2;
    // 八門轉盤：值使門置於落宮，餘門依環序
    const shiDoorOrigGong = Object.entries(DOORS_ORIG).find(([g, dr]) => dr === shiDoor)[0];
    const doorRingIdx = RING.indexOf(+shiDoorOrigGong);
    const doorTargetIdx = RING.indexOf(doorGong);
    const doors = {};
    for (let i = 0; i < 8; i++) {
      const srcGong = RING[(doorRingIdx + i) % 8];
      const dstGong = RING[(doorTargetIdx + i) % 8];
      doors[dstGong] = DOORS_ORIG[srcGong];
    }

    // 八神：值符神在值符星落宮（＝時干宮），陽順陰逆佈環
    const gods = {};
    for (let i = 0; i < 8; i++) {
      const dstGong = yang ? RING[(targetRingIdx + i) % 8] : RING[((targetRingIdx - i) % 8 + 8) % 8];
      gods[dstGong] = GODS[i];
    }

    // 旬空、驛馬、日干與時干落宮
    const kongZhi = [(xunshouN % 12 + 10) % 12, (xunshouN % 12 + 11) % 12];
    const kongGong = [...new Set(kongZhi.map(z => ZHI_GONG[z]))];
    const maZhi = { 8: 2, 0: 2, 4: 2, 2: 8, 6: 8, 10: 8, 5: 11, 9: 11, 1: 11, 11: 5, 3: 5, 7: 5 }[hp.zhiIdx];
    const late = hh >= 23, dn = dp.n;
    const meYi = dn % 10 === 0 ? XUNSHOU_YI[dn - dn % 10] : Ganzhi.GAN[dn % 10];
    const find = (yi) => +Object.keys(sky).find(g => sky[g].yis.includes(yi));
    return { cur, yang, ju, yuan, dp, hp, xunYi, fuStar, shiDoor, fuGong, targetGong, earth, sky, doors, gods, doorGong, doorHome: +shiDoorOrigGong,
      kongZhi, kongGong, maGong: ZHI_GONG[maZhi], late, meYi, meGong: find(meYi), shiGong: find(shiGanYi) };
  }

  // 接下來一天的白天時段，同一問類哪個時辰最好（給詳細分析用）
  function laterBest(w, cat, sex) {
    if (!w.date || cat === '疾病') return null;
    let best = null;
    for (let i = 1; i <= 12; i++) {
      const date = new Date(w.date.getTime() + i * 7200e3), m = Birth.moment(date);
      if (m.hh < 7 || m.hh >= 21) continue;
      const q = build({ ...m, date }), J = judge(q, cat, sex);
      if (qimenGeju(q).some(x => /反吟|伏吟|五不遇時/.test(x.name))) continue;
      if (best && best.n >= J.n) continue;
      const go = G8.map(g => palace(q, g, cat)).filter(x => ['開門', '休門', '生門', '景門'].includes(q.doors[x.g]) && !x.kong && x.n > 0).sort((a, b) => b.n - a.n)[0];
      const h = Math.floor((m.hh + 1) / 2) * 2 - 1;
      best = { n: J.n, label: J.label, dir: go ? GONG_INFO[go.g].dir : '', text: `${m.m}/${m.d} ${h} 點到 ${h + 2} 點（${q.hp.name}時）` };
    }
    return { best };
  }
  // 詳細分析要用的資料一次備齊
  function deepOf(q, J, cat, sex, question, w) {
    const T = w.term || w, all = G8.map(g => palace(q, g, cat));
    return Deep.qimen({
      q, J, cat, sex, geju: qimenGeju(q), of: Object.fromEntries(all.map(x => [x.g, x])), topic: BodyAsk.topic(question), body: BodyAsk.kind(question),
      use: (c) => USE[c](q, sex).map(([k, g]) => ({ k: k.replace(/^[男女]方/, '對方'), g })),
      monthWx: Ganzhi.ZHI_WUXING[Ganzhi.monthPillar(T.y, T.m, T.d, T.hh, T.mi).zhiIdx],
      shiYi: q.hp.gan === '甲' ? q.xunYi : q.hp.gan, later: laterBest(w, cat, sex),
      day: (z) => { const d = Ganzhi.nextBranchDay(w, z); return `${d.m}/${d.d}（${d.name}日）`; },
      T: { GONG: GONG_INFO, GONG_WX, STAR_WX, DOOR_WX, PAIR: STEM_PAIR, TOMB, STRIKE, GOD_N }
    });
  }

  // 3x3 顯示（巽4離9坤2 / 震3中5兌7 / 艮8坎1乾6）
  const GRID = [4, 9, 2, 3, 5, 7, 8, 1, 6];

  const CATS = Object.keys(USE);
  function render(el) {
    const wf = App.whenField();
    el.innerHTML = `
      <div class="panel">
        <h3>起局</h3>
        <div class="form-grid" style="margin-bottom:12px">
          <div class="field" style="flex:1 1 220px"><label>所問之事（可留空）</label>
            <input class="qm-q" style="width:100%"></div>
          <div class="field"><label>問類</label><select class="qm-cat">${CATS.map(c => `<option>${c}</option>`).join('')}</select></div>
          <div class="field"><label>性別</label><select class="qm-g" style="width:80px"><option value="M">男</option><option value="F">女</option></select></div>
          ${wf.html}
        </div>
        <button class="btn" id="qm-now">${Icons.svg('qimen')} 起 局</button>
        <p class="muted" style="margin-top:10px">時家奇門，轉盤法，拆補定三元。冬至後陽遁、夏至後陰遁。晚上 11 點起算隔天。各宮好壞是本站自己加總的。</p>
      </div>
      <div id="qm-result"></div>`;
    wf.bind(el);

    el.querySelector('#qm-now').addEventListener('click', () => {
      const resEl = el.querySelector('#qm-result');
      const w = wf.read(el);
      if (!w) return;
      resEl.innerHTML = '';
      const q = build(w);
      const question = App.esc(el.querySelector('.qm-q').value.trim()), sex = el.querySelector('.qm-g').value, body = BodyAsk.kind(question), preg = body === 'preg';
      // 問懷孕生產時分數照算，只換標籤和建議
      const pick = el.querySelector('.qm-cat').value, toSick = BodyAsk.toSick(question, pick, '疾病', '綜合'), cat = toSick ? '疾病' : pick;
      const J0 = judge(q, cat, sex), J = preg ? { ...J0, ...BodyAsk.say('preg', '盤') } : J0, all = G8.map(g => palace(q, g, cat)), of = Object.fromEntries(all.map(x => [x.g, x]));
      const cn = (g) => `${GONG_INFO[g].dir}方`;

      const cellsHTML = GRID.map(g => {
        if (g === 5) return `<div class="qm-cell"><div class="gong">中五宮</div><div class="gz">${q.earth[5] || ''}</div><div class="muted" style="font-size:12px">寄坤二宮</div><div></div></div>`;
        const isFu = g === q.targetGong, x = of[g];
        const marks = [g === q.meGong ? '你' : '', x.kong ? '空' : '', x.ma ? '馬' : ''].filter(Boolean).join('・');
        return `<div class="qm-cell${isFu ? ' zhifu' : ''}">
          <div class="god">${q.gods[g] || ''}${marks ? `<small style="color:var(--gold-deep)"> ${marks}</small>` : ''}</div>
          <div class="star">${q.sky[g].star} <span class="gz">${q.sky[g].yis.join('')}</span></div>
          <div class="door">${q.doors[g] || ''} <span class="gz">${q.earth[g] || ''}</span></div>
          <div class="gong">${GONG_INFO[g].name} · ${GONG_INFO[g].dir} ${preg ? '' : `<b style="color:${x.cls === 'good' ? 'var(--gold-deep)' : x.cls === 'bad' ? 'var(--cinnabar)' : 'var(--ink-dim)'}">${x.label}</b>`}</div>
        </div>`;
      }).join('');

      const geju = qimenGeju(q);
      const best = all.filter(x => ['開門', '休門', '生門', '景門'].includes(q.doors[x.g]) && !x.kong && x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
      const worst = all.slice().sort((a, b) => a.n - b.n)[0];
      const pts = (x) => `<ul class="why">${x.why.map(t => `<li class="${t.n > 0 ? 'up' : t.n < 0 ? 'down' : ''}">${t.t}</li>`).join('')}</ul>`;

      const div = document.createElement('div');
      div.innerHTML = `<div class="panel result">
        <div style="text-align:center">
          <div class="muted">${question ? `所問：${question}（${cat}） · ` : cat + ' · '}${w.text}</div>
          <div class="muted">${q.cur.name}${['上', '中', '下'][q.yuan]}元 · <b style="color:var(--gold-bright)">${q.yang ? '陽' : '陰'}遁${q.ju}局</b> · ${q.dp.name}日 ${q.hp.name}時（旬首遁${q.xunYi}）</div>
          <span class="fortune-level ${J.cls}">${J.label}</span>
          ${cat === '疾病' ? '<p><b>身體的事以醫生說的為準，該看就去看，不要因為這一盤延後。</b></p>' : preg ? `<p><b>${J.advice}</b></p>` : `<p>${J.advice}</p>`}
          ${toSick ? '<p class="muted">你問的是身體，這裡改用「疾病」這一類來看。</p>' : ''}
        </div>
        ${preg ? '' : `${J.us.map((u, i) => `<p style="margin-top:6px"><b>${u.k}</b>在${cn(u.g)}（${u.label}），${J.rel[i][1]}。</p>`).join('')}
        <p style="margin-top:6px"><b>你自己（日干${q.meYi}）</b>在${cn(q.meGong)}（${J.me.label}）。</p>
        <h4>方位</h4>
        <p>${best.length ? `往<b>${best.map(x => `${cn(x.g)}（${q.doors[x.g]}）`).join('、')}</b>較好。` : '這個時辰沒有特別好的方位，能不動就不動。'}避開<b style="color:var(--cinnabar)">${cn(worst.g)}</b>（${q.doors[worst.g]}）。${cat === '疾病' ? '醫院在哪一方都照去，不要為了方位改看診的地方。' : ''}</p>`}
        <div class="qimen-grid" style="margin-left:auto;margin-right:auto">${cellsHTML}</div>
        <p class="muted" style="text-align:center">上為南、下為北；金框是值符所在宮。每宮由上而下：神、星與天盤干、門與地盤干。</p>
        <div style="text-align:center;margin-top:6px">
          <span class="tag gold">值符：${q.fuStar}</span>
          <span class="tag gold">值使：${q.shiDoor}${preg ? '' : `（${DOOR_LUCK[q.shiDoor]}）`}</span>
          <span class="tag">旬空：${q.kongZhi.map(z => Ganzhi.ZHI[z]).join('')}</span>
        </div>
        ${preg ? '' : `<hr class="divider">
        <h4>你所在的宮與所問的宮</h4>
        ${[...new Map([[q.meGong, `你自己（日干${q.meYi}）`], ...J.us.map(u => [u.g, u.k])].reverse()).entries()].reverse().map(([g, k]) => `<div class="aspect" style="margin-top:8px"><b>${k} · ${cn(g)}　${of[g].label}</b>${pts(of[g])}</div>`).join('')}
        <h4>整局格局</h4>
        ${geju.length ? geju.map(x => `<div class="aspect" style="margin-top:6px;border-left:3px solid ${x.good ? 'var(--gold-mid)' : 'var(--cinnabar)'}">
          <b style="color:${x.good ? 'var(--gold-bright)' : 'var(--cinnabar)'}">${x.name}</b>　<span class="muted">${x.detail}</span>
          <p style="margin-top:3px">${x.why}</p></div>`).join('')
          : '<p class="muted" style="margin-top:6px">沒有伏吟、反吟、五不遇時，也沒有特別的大格，照各宮好壞看就好。</p>'}
        <details class="more"><summary>其他各宮</summary>
          ${G8.filter(g => g !== q.meGong && !J.us.some(u => u.g === g)).map(g => `<div class="aspect" style="margin-top:8px"><b>${cn(g)}　${of[g].label}</b>${pts(of[g])}</div>`).join('')}
        </details>`}
        ${deepOf(q, J0, cat, sex, question, w)}
      </div>`;
      resEl.appendChild(div);

      AI.attach(div.querySelector('.panel'), () =>
        `請為以下奇門遁甲時盤做深度斷局。
所問之事：${question || '（未說明，請就此時空整體氣機解讀）'}（問類：${cat}，${sex === 'M' ? '男' : '女'}）
起局時間：${w.text}，${q.cur.name}${['上', '中', '下'][q.yuan]}元，${q.yang ? '陽' : '陰'}遁${q.ju}局（轉盤拆補）
四柱：${Ganzhi.yearPillar(w.term.y, w.term.m, w.term.d, w.term.hh, w.term.mi).name}年 ${Ganzhi.monthPillar(w.term.y, w.term.m, w.term.d, w.term.hh, w.term.mi).name}月 ${q.dp.name}日 ${q.hp.name}時，旬首遁${q.xunYi}，旬空${q.kongZhi.map(z => Ganzhi.ZHI[z]).join('')}，馬星在${GONG_INFO[q.maGong].name}
值符${q.fuStar}落${GONG_INFO[q.targetGong].name}，值使${q.shiDoor}落${GONG_INFO[q.doorGong].name}
九宮盤面（宮：八神/天盤星+天盤干/八門+地盤干）：
${G8.map(g => `${GONG_INFO[g].name}（${GONG_INFO[g].dir}）：${q.gods[g] || ''}／${q.sky[g].star}${q.sky[g].yis.join('')}／${q.doors[g] || ''}＋${q.earth[g] || ''}${of[g].kong ? '（空亡）' : ''}`).join('\n')}
中五宮地盤：${q.earth[5] || ''}（寄坤二，隨天芮走）
日干${q.meYi}落${GONG_INFO[q.meGong].name}；用神：${J.us.map(u => `${u.k}落${GONG_INFO[u.g].name}`).join('、')}
格局：${geju.length ? geju.map(x => `${x.name}（${x.detail}）`).join('；') : '無特別大格'}
本站初步判斷：${J.label}（結論照這個，不要講得更滿）
${aiFacts(q, J, of)}
請分析：1) 日干宮與用神宮的關係 2) 用神落宮吉凶 3) 十干剋應與格局對此事的影響 4) 若逢伏吟反吟、空亡或五不遇時，怎麼應對 5) 具體行動建議與有利方位、時機。`);
    });
  }

  window.QimenEngine = { build, palace, judge, qimenGeju, STEM_PAIR };

  App.register({
    id: 'qimen',
    icon: Icons.svg('qimen'),
    title: '奇門遁甲',
    desc: '時家轉盤奇門，九星八門八神，看事情能不能做、往哪個方位有利。',
    render
  });
})();
