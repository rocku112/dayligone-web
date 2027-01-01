/* 暮卜先知 · 擇日詳細分析。每個日子的理由用 Deep.almanac.lib（《協紀辨方書》），先後和比較照擇日頁的分數，辦事的提醒是本站整理的。 */
Deep.zeri = (() => {
  // 每件事：[古書挑什麼、為什麼, 當事人要對誰的生肖, 當天實際怎麼安排, 時辰用在哪個動作]
  const ACT = {
    jiaqu: ['結婚挑日子最嚴，要有德神或三合、天喜這類吉神，還要躲開月煞、月厭、往亡一長串。因為它要的是兩個人、兩家人長久合得來，所以寧可少也不要勉強。', '新人兩位和主婚的長輩', '場地和婚攝通常比日子難訂，先拿前三個日子一起去問，哪天有場地就定哪天。登記和宴客可以分開，登記那天挑書上的好日子，宴客選大家都能到的週末。', '迎娶出門或登記簽名'],
    kaishi: ['開市看成日、開日、滿日、民日這幾種，取的是客人進得來、貨和錢都滿。最怕碰到破、耗、空三種神，意思都是進了又流出去。', '負責人和掛名的股東', '試營運先跑一個星期，挑好的日子當正式開幕。當天第一筆生意請熟客來做，收銀和出貨流程前一晚先走一次。', '拉開鐵門或剪綵'],
    dongtu: ['動土先看土神在不在家，所以土府、土符、地囊、土王用事都要躲，再加上德神或三合撐著才算宜。', '屋主和住在裡面的人', '好日子只要做一個象徵的開工動作，敲第一下或鋪第一塊保護板，後面的工程照進度走。施工申請、鄰居通知、管委會押金要在這天之前全部辦完。', '敲第一下'],
    anchuang: ['安床在古書裡只認危日。危的意思是小心安放，剛好符合把床輕輕擺好這件事，也因為只認一種日子，一個月頂多兩三天。', '睡這張床的人', '床頭靠實牆，避開門口直對和樑下，這些比日子更影響睡得好不好。搬家當天來不及等危日的，先把床墊放著睡，到了日子再定位。', '把床推到定位'],
    chuxing: ['出遠門看驛馬、天馬、開日、建日，取走得動、路開著。往亡、天賊這兩個要躲，一個怕回不來，一個怕掉東西。', '主要出門的人', '機票貴的時候不用為了日子多花錢，把好日子用在出門那一刻就好。提前把行李先寄出去或放上車，也有人當作已經動身。', '跨出家門'],
    qianyi: ['搬家看天馬、驛馬、成日、開日，要走得動又安得下來。歸忌和往亡是專門忌搬遷的，碰到就不用。', '屋主和同住的家人', '搬家公司的日子和入宅的日子可以分開。先讓大件進去，好日子那天再由家人拿米、鍋子、燈進門，開火煮一壺水，就算正式入住。', '家人第一次進門開燈'],
    dingmeng: ['簽約訂約看三合、六合、五合、民日，求的是兩邊守得住。申日、酉日帶「五離」，主分開，書上會避開。', '簽名的兩方', '條件先談完，這天只做簽名這個動作。合約前一天寄給對方看過，當天才發現要改的地方，寧可改期也別硬簽。', '落筆簽名'],
    shangren: ['上任看王日、官日、守日、相日和建日，這些都跟位子有關。滿日反而不用，因為滿了就沒有往上的空間。', '要報到的本人', '報到日多半是公司定的，能選才選。定死的話，把交接文件簽收、或第一次主動去打招呼的時間放在好時辰。', '踏進公司或簽報到單'],
    qifu: ['拜拜看福生、普護、聖心、開日和各種德神，取的是天地之氣開著、有人在聽。能用的日子很多，不必搶第一名。', '主拜的人', '先問過要去的廟有沒有自己的規定，有些法會的日子是固定的。供品簡單乾淨就好，把想說的事先在心裡整理成三句話。', '上香'],
    qiuyi: ['古書這一項挑除日、破日、天醫、解神，取的是把不好的除掉。拿來排健檢、牙齒清潔、自費的例行檢查剛好。', '要去檢查的本人', '有症狀的時候直接去，急診和醫生排好的手術、回診、吃藥都不看日子。健檢前的禁食、停藥照院方通知做，別自己改。', '報到'],
    ruxue: ['入學只認成日和開日，一個取學得成，一個取腦子打開。書上沒有替它列忌，只有碰到諸事不宜才整天不用。', '要上課的人', '考試日期改不了，這裡的日子拿來開始讀書、報名、第一次去補習班或拜訪老師。第一天的進度排少一點，讓自己做得完。', '翻開第一頁'],
    naicai: ['納財看收日、滿日、三合、五富、天倉和母倉，全部都是「收進來、放得住」的意思，所以收日在別的地方普通，在這裡反而是主角。', '經手錢的人', '對帳、收款、把存款搬到固定帳戶都可以排。這天適合收，不適合因為日子好就多買投資。', '確認款項入帳'],
    anzang: ['安葬看鳴吠日和德神、六合，忌復日和重日，因為它們有「再來一次」的意思，家屬聽了不安心。', '主要的家屬和亡者的生肖', '殯儀館和火化場的時段最難排，先問可以用的時段，再從裡面挑書上的好日子。公司喪假的天數也要一起算進去。', '入土或進塔'],
    anxiang: ['神位借用祭祀的條件，看福生、普護、聖心和德神。寅日不祭祀是老規矩，所以寅日都會被刷掉。', '家裡主拜的人', '神桌的位置先定好，背後要實牆，不對廁所和瓦斯爐。從廟裡請回來的，問清楚對方的儀式和吉時，以對方的為主。', '安座上香'],
    zuozao: ['爐子借用修造的條件，要有德神或三合、開日，同時避開土神。', '平常掌廚的人', '瓦斯管線一定要找合格的師傅，試漏做完才開火。日子用在第一次開火那一刻，煮一鍋水就算完成。', '第一次開火'],
    lifa: ['理髮取的是「除」，除日、解神、申日酉日的除神都算。丁日不剃頭是老規矩。', '要剪頭髮的本人', '重要場合前三到五天剪，讓頭髮長順一點。設計師排不到就照他的時間，這件事不值得為日子等一個月。', '下第一刀'],
    saoshe: ['打掃看除日和除神，意思是把舊的清出去。碰到破日也沒關係，它本來就是清掉的力量。', '家裡負責打掃的人', '先丟再擦，從最裡面往門口做。大型垃圾要先跟清潔隊約時間，好日子剛好拿來做丟東西這一步。', '第一包垃圾拿出門'],
    poWu: ['拆除是少數要挑月破的事，拿「破」去做破的事，順水推舟。其他吉神反而幫不上忙，所以一個月只有兩三天。', '屋主', '拆之前斷水、斷電、關瓦斯，石棉瓦和結構牆要請專業的人看過。圍好、通知鄰居，再動第一槌。', '動第一槌']
  };
  const TH = ['第一個', '第二個', '第三個'], WEEK = '日一二三四五六';
  const join = (a) => a.join('、');

  return function ({ act, top, all, avoid, days, y, m, d, weekend }) {
    const L = Deep.almanac.lib, sx = Ganzhi.SHENGXIAO, A = ACT[act.key], word = act.label.split(/[／（]/)[0]; L.reset();
    const dt = (r) => `${r.y !== y ? r.y + '/' : ''}${r.m}/${r.d}`, dw = (r) => `${dt(r)}（週${WEEK[r.weekday]}）`;
    const opt = (f) => ({ li: f.li, tu: f.tu, shuo: [1, 8, 15, 23].includes(f.lunar.day) });
    const wy = (f) => L.why(f.mp.zhiIdx, f.dp.n, opt(f));
    const out = [];
    // 被刷掉的日子
    const cut = {}; let nAll = 0, nCut = 0;
    for (let i = 0; i < days; i++) {
      const t = new Date(Date.UTC(y, m - 1, d + i)); if (weekend && t.getUTCDay() % 6 !== 0) continue; nAll++;
      const f = AlmanacEngine.info(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()), no = f.ji.includes('諸事不宜'), bad = act.kw.filter(k => f.ji.includes(k)), good = act.kw.filter(k => f.yi.includes(k)), po = f.suipo || f.yuepo;
      if (!(bad.length || (no && !good.length) || (po && !act.poOk))) continue;
      nCut++; const W = wy(f), it = bad.length && W.items[bad[0]];
      const k = po && !act.poOk ? (f.yuepo ? '月破' : '歲破') : f.li ? f.li : no ? '諸事不宜' : (it && (it.bad.find(q => q !== '平' && q !== '死神') || it.bad[0])) || '同類的事被擋';
      cut[k] = (cut[k] || 0) + 1;
    }
    const cs = Object.entries(cut).sort((a, b) => b[1] - a[1]), EXP = { 歲破: '歲破（正面沖今年太歲）', 四離: '四離（換季前一天，氣用完了）', 四絕: '四絕（立春、立夏、立秋、立冬的前一天）', 諸事不宜: '書上寫諸事不宜', 同類的事被擋: '同類的事被擋' };
    const cutSec = { h: '別天為什麼沒上榜', key: '刷掉的', why: `${weekend ? '範圍內的週末共' : '範圍內'} ${nAll} 天，刷掉 ${nCut} 天`, p: nCut ? [
      `${nAll} 天裡，能留下來排名的有 ${nAll - nCut} 天。刷掉最多的原因是${EXP[cs[0][0]] || L.say(cs[0][0])}，有 ${cs[0][1]} 天${cs[1] ? `；再來是${EXP[cs[1][0]] || L.say(cs[1][0])}，${cs[1][1]} 天` : ''}${cs[2] ? `；${EXP[cs[2][0]] || L.say(cs[2][0])}也佔了 ${cs[2][1]} 天` : ''}。`,
      `有人推薦你某一天、這裡卻沒有，多半就是碰到上面這幾個，農民曆那一頁會寫出當天是誰擋下來的。`] : `這段時間沒有一天把${word}列在忌，挑日子的壓力很小，以你方便為主。` };
    if (!top.length) return Deep.html([{ h: '這段期間為什麼挑不到', key: '整體', lead: true, why: `想辦「${act.label}」，範圍 ${days} 天`, p: [A[0], `範圍再拉長一些通常就有。${weekend ? '只看六、日會少掉七成的日子，先把週末的限制拿掉看看。' : ''}真的等不了，就照你方便的日子辦，把關鍵動作放在白天。`] }, cutSec, { h: `辦${word}真正要顧的事`, key: '怎麼辦', why: act.label, p: A[2] }], { note: '宜忌照《協紀辨方書》，辦事的提醒是本站整理的。' });

    // 每一天的材料
    const D = top.map(r => {
      const W = wy(r.info), gs = act.kw.filter(k => r.info.yi.includes(k)), gods = [...new Set(gs.flatMap(k => W.items[k].good))];
      const key = gods.filter(k => !['天恩'].includes(k)), de = ['天德', '月德', '天德合', '月德合', '天赦', '天願'].filter(k => W.H.has(k));
      return { r, gs, key, de, f: r.info, wk: r.weekday % 6 === 0 };
    });
    const t0 = D[0], ok = t0.r.match === 'good' && !t0.r.hit.length;
    const same = D.filter(q => Math.abs(q.r.score - t0.r.score) < 0.01).length, gap = D[1] ? t0.r.score - D[1].r.score : 9;
    out.push({ h: '先選哪一天', key: '整體', lead: true, why: `排第一的是 ${dw(t0.r)}，${t0.f.dp.name}日、「${t0.f.jc.name}」日`, p: [
      ok ? `首選 ${dw(t0.r)}。書上直接寫它宜${join(t0.gs)}，${t0.r.minus.length ? `只是要知道它也帶著${join(t0.r.minus)}` : `${avoid.length ? '沒有沖到你填的生肖，也沒有' : '沒有'}另外被扣分`}。${same > 1 ? `跟它同分的還有 ${same - 1} 天，排前面只是因為日期早，這幾天可以當成一樣好，挑大家都方便的。` : gap >= 1.5 ? '它跟第二名有一段距離，行程排得開的話就定它。' : '它跟後面幾名差距不大，換成第二、第三個也不算委屈。'}`
        : t0.r.hit.length ? `這段期間找不到又宜${word}、又不沖生肖的日子，排第一的 ${dw(t0.r)}沖到${join(t0.r.hit.map(z => '屬' + sx[z]))}的當事人。先把範圍拉長再查；${/qiuyi|lifa|shangren|ruxue|chuxing/.test(act.key) ? '真的只能這幾天就照去，沖只是提醒那天步調放慢，不用怕。' : '真的只能這幾天，就讓沒被沖到的那一位出面做主要的動作。'}`
        : `這段期間沒有寫明宜${word}的日子，排第一的 ${dw(t0.r)}屬於「沒說好也沒說不好」。可以用，但別當成大吉日，想要寫明宜的就把範圍拉長。`,
      A[0]] });
    // 前三天逐一說
    const jcN = {};
    D.slice(0, 3).forEach((q, i) => {
      const { r, f } = q, h = r.hours, x = f.xiu[0];
      const src = q.gs.length ? `${f.dp.name}日能寫「宜」，靠的是${join(q.key.slice(0, 3).map(k => L.say(k, 1)))}${q.key.length > 3 ? `，另外${join(q.key.slice(3, 6).map(L.nm))}也在` : ''}。` : `書上沒有替${f.dp.name}日寫宜，排得上來是因為${f.huangdao ? '黃道' : '沒有碰到忌神'}${f.xiuGood ? '加上星宿好' : ''}。`;
      const k = jcN[f.jc.name] = (jcN[f.jc.name] || 0) + 1, jc = k > 2 ? `建除跟前面兩天一樣是「${f.jc.name}」。` : `${k > 1 ? '同樣' : '這天'}是「${f.jc.name}」日。${L.JC[f.jc.name].split('。')[k - 1]}。`;
      const sh = `${f.huangdao ? '黃道' : '黑道'}神輪到${f.shen}，${L.SHEN[f.shen].split('，').slice(1).join('，')}；星宿是${f.xiu}，老歌訣說${L.XIU[x]}${f.xiuGood ? '' : i === 0 ? '，跟宜忌說法不同時以宜忌為主' : '，這一項沒有替它加分'}`;
      const mk = [f.fests.length ? `剛好是${join(f.fests)}，${/春節|除夕|小年夜|元旦|和平|清明|兒童節|勞動節|端午|中秋|國慶|光復|行憲|母親節|父親節/.test(f.fests.join('')) ? '人潮、店家公休和費用都先問過' : '家裡原本有安排的先喬開'}` : '', h.length ? `合用的時辰有${h.map(z => Ganzhi.ZHI[z]).join('、')}` : '沒有合用的吉時，以大家方便為主', r.minus.length ? `要注意${join(r.minus)}` : ''].filter(Boolean);
      out.push({ h: `${TH[i]}：${dw(r)}`, key: dt(r), why: `${f.lunar.monthName}${f.lunar.dayName}、${f.dp.name}日，${join([...r.plus, ...r.minus]) || '沒有特別的加減分'}`, p: [src + jc, `${sh}。${dt(r)} ${mk.join('，')}。`] });
    });
    // 差在哪
    if (D.length > 1) {
      const wkn = D.filter(q => q.wk), wkd = D.filter(q => !q.wk), lk = { 大吉: 3, 吉: 2, 中: 1, 凶: 0 };
      const cmp = (a, b) => { const w = [], l = [], put = (c, s, t) => { if (c > 0) w.push(s); else if (c < 0) l.push(t); };
        put(a.gs.length - b.gs.length, '書上寫宜的項目比較多', '書上寫宜的項目比較少'); put(a.f.huangdao - b.f.huangdao, '它是黃道', '它是黑道'); put(lk[a.f.jc.luck] - lk[b.f.jc.luck], `「${a.f.jc.name}」日比「${b.f.jc.name}」日有力`, `「${a.f.jc.name}」日不如「${b.f.jc.name}」日`);
        put(a.f.xiuGood - b.f.xiuGood, '星宿是吉的', '星宿是凶的'); put(Math.sign(b.r.hit.length - a.r.hit.length), '沒沖到當事人', '沖到當事人'); put(Math.sign(a.de.length - b.de.length), '多了德神可以化解', '少了德神');
        put(Math.sign(a.r.hours.length - b.r.hours.length) * (Math.abs(a.r.hours.length - b.r.hours.length) > 1), '白天吉時多', '白天吉時少'); return [w, l]; };
      out.push({ h: '候選日互相比，差在哪', key: '比一比', why: '宜的項目、黃黑道、建除、星宿、吉時逐項對照', li: [...D.slice(1, 6).reduce((mp, q) => { // 比出來一樣的併成一條
        const [w, l] = cmp(t0, q), t = `${l.length && w.length ? `第一個贏在${join(w)}，輸在${join(l)}` : l.length ? `單看條件第一個還輸在${join(l)}，只是總分和日期排在前面` : w.length ? `第一個贏在${join(w)}，${q.r.hit.length ? '換成它要多一道顧慮' : '它沒有反過來贏的地方'}` : '條件幾乎一樣，看誰的行程方便'}。${q.r.minus.length ? `另外這邊帶著${join(q.r.minus)}。` : ''}`;
        return mp.set(t, [...(mp.get(t) || []), dw(q.r)]);
      }, new Map())].map(([t, ds]) => `<b>${join(ds)}</b>跟第一個比，${t}`).concat(wkn.length && wkd.length ? [`週末的有${join(wkn.map(q => dt(q.r)))}，親友比較好約；平日的有${join(wkd.map(q => dt(q.r)))}，要跑銀行和公家機關選這邊。`] : []) });
    }
    // 誰要避開
    const two = D.slice(0, 4);
    out.push({ h: '每一天誰要避開', key: '沖到誰', why: `要對的是${A[1]}的生肖`, p: avoid.length ? `你填了${join([...new Set(avoid)].map(z => '屬' + sx[z]))}，${D.some(q => q.r.hit.length) ? '沖到的日子已經排到後面並標出來' : '列出來的日子都沒有沖到'}。其他會在場、會動手的人也對一下，只是來觀禮和幫忙的不用管。` : `你沒有填生肖，所以這裡先列給你對。要看的是${A[1]}，其他來幫忙的人不用管。查的時候把生肖填進去，沖到的會自動排到後面。`,
      li: [...two.reduce((mp, q) => mp.set(q.f.dp.zhiIdx, [...(mp.get(q.f.dp.zhiIdx) || []), q]), new Map())].map(([z, qs]) => `<b>${join(qs.map(q => dw(q.r)))}</b>：沖屬${sx[(z + 6) % 12]}（${L.bornYears((z + 6) % 12, qs[0].r.y).slice(1).join('、')}），煞在${['南', '東', '北', '西'][z % 4]}方，合得來的是屬${join([Ganzhi.LIUHE[z], (z + 4) % 12, (z + 8) % 12].map(i => sx[i]))}。`) });
    // 時辰
    const hs = (q) => q.r.hours.map(h => ({ h, s: L.hourShen(q.f.dp.zhiIdx, h), rel: Ganzhi.zhiRelation(h, q.f.dp.zhiIdx).type }));
    const sc = (o) => ({ 六合: 3, 三合: 2, 同支: 1 }[o.rel] || 0) + (o.h >= 4 && o.h <= 8 ? 1 : 0) - (o.s === '司命' && o.h > 8 ? 9 : 0);
    const H0 = hs(t0).sort((a, b) => sc(b) - sc(a) || a.h - b.h);
    out.push({ h: '當天排哪個時辰', key: '時辰', why: `${dt(t0.r)} 日支${t0.f.dp.zhi}的黃道吉時，已扣掉沖日${avoid.length ? '和沖到你填的生肖' : ''}的`, p: H0.length ? `時辰要用在最關鍵的那個動作，以${word}來說就是「${A[3]}」，前後的準備和吃飯不用卡時間。${dt(t0.r)} 首選${L.hr(H0[0].h)}，${H0[0].s}當值，${L.hg(H0[0].s, H0[0].h)}${{ 六合: '，時支又跟日支六合，兩邊扣得最緊', 三合: '，時支跟日支三合，有後援', 同支: '，時支和日支相同，氣很集中' }[H0[0].rel] || ''}。` : `${dt(t0.r)} 白天的黃道時辰都不合用，就把「${A[3]}」放在上午大家精神好的時候，不要為了時辰排到半夜。`,
      li: [...H0.slice(1).map(o => `<b>${L.hr(o.h)}</b>：${o.s}，${L.hg(o.s, o.h)}，屬${sx[(o.h + 6) % 12]}的人換個時間。`), ...D.slice(1, 3).map(q => { const b = hs(q).sort((a, c) => sc(c) - sc(a) || a.h - c.h)[0]; return b ? `改用 ${dt(q.r)} 的話，先看${L.hr(b.h)}（${b.s}）。` : ''; })].filter(Boolean) });
    // 備案
    const n = (r) => r.y * 10000 + r.m * 100 + r.d, good = all.filter(r => r.match === 'good' && !r.hit.length), pool = good.length ? good : all;
    const first = [...pool].sort((a, b) => n(a) - n(b))[0], wk = pool.find(r => r.weekday % 6 === 0), last = [...pool].sort((a, b) => n(b) - n(a))[0];
    out.push({ h: '行程排不上的時候', key: '備案', why: `可用的 ${pool.length} 天裡再挑`, p: [pool.length === 1 ? `能用的只有 ${dw(pool[0])}這一天，行程配不上的話就把查詢範圍拉長，不用硬擠。` : `趕時間的話，最早能用的是 ${dw(first)}${first === t0.r ? '，也就是首選那天，不用再等' : ''}。${weekend ? '' : wk === t0.r ? '首選本身就是週末，不用另外挑。' : wk ? `一定要週末的話，${dw(wk)}是週末裡排最前面的。` : '這段期間沒有合適的週末，要請親友到場就把範圍再拉長。'}還沒準備好的，最晚可以等到 ${dw(last)}。`,
      `準備${last !== first ? '沒做完' : '還缺一塊'}就不要為了日子硬上。日子好只是讓人安心，事情順不順看的還是前面準備了多少。`] });
    out.push({ h: `辦${word}真正要顧的事`, key: '怎麼辦', why: act.label + (act.via ? `，${act.via}` : ''), p: A[2] });
    out.push(cutSec);
    return Deep.html(out, { note: '每個日子的宜忌照《協紀辨方書》，只看月和日，沒有配你的八字。先後順序、比較和辦事的提醒是本站整理的。' });
  };
})();
