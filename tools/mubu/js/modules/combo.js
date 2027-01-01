/* 暮卜先知 · 三合一綜合命盤（八字＋紫微斗數＋西洋占星） */
(() => {
  const SIGNS = ['牡羊座', '金牛座', '雙子座', '巨蟹座', '獅子座', '處女座', '天秤座', '天蠍座', '射手座', '摩羯座', '水瓶座', '雙魚座'];
  const signOf = (lon) => SIGNS[Math.floor(Astro.norm360(lon) / 30)];

  const ascendant = (jdUT, latDeg, lonDeg) => Astro.ascMc(jdUT, latDeg, lonDeg).asc; // 共用 Astro 引擎

  // 八字格局在三件事上的說法（依月令取的格）
  const BZ = {
    正官: ['適合制度清楚的地方，靠守信和資歷升上去。', '認真、重名分，會照規矩來。', '薪水和職位是主要財源，穩定最好。'],
    七殺: ['適合壓力大、要拍板的工作，能扛就能上。', '來得快、強勢，要學著讓。', '靠拚出來的，風險先算好。'],
    正財: ['適合財務、營運、實業，按部就班最有成果。', '踏實顧家，愛用行動表示。', '穩定進帳、會存錢，不適合賭。'],
    偏財: ['適合業務、買賣、接案，人脈就是機會。', '異性緣好，要收得住。', '機會財多，進出都大，留底才安全。'],
    正印: ['適合教學、行政、專業證照，有長輩提拔。', '需要被照顧，也會照顧人。', '靠專業和名聲賺，錢來得慢但穩。'],
    偏印: ['適合研究、技術、冷門專業。', '想得多、慢熱，要給時間。', '靠獨門本事賺，收入時好時壞。'],
    食神: ['適合餐飲、創作、服務，做喜歡的事就會旺。', '溫和好相處，喜歡一起享受生活。', '靠手藝和口碑進財，不用跟人搶。'],
    傷官: ['適合創意、表演、自由業，不喜歡被管。', '標準高、嘴巴直，對方要聽得懂。', '靠才華和點子變現，合約要看清楚。'],
    建祿: ['適合自己打拚，靠雙手比靠家裡可靠。', '獨立，需要各自的空間。', '賺得到也容易分出去，合夥要寫清楚。'],
    陽刃: ['適合競爭激烈、要膽量的工作。', '愛恨分明，脾氣要收。', '大進大出，別借錢給人。'],
    月劫: ['適合團隊作戰或自己創業。', '朋友多，別讓另一半覺得排第二。', '錢容易被人情帶走，先存再花。'],
    special: ['一股氣特別旺，順著專長做到底最好。', '個性鮮明，找合得來的人比改變自己快。', '順著旺的方向賺，逆著來會很累。']
  };

  // ---------- 盲測：一段照你的生日，兩段照亂數生日，看你認不認得出來 ----------
  const LS_BLIND = 'mubu.blind';
  const cut = (t) => t.slice(t.indexOf('，') + 1); // 拿掉「甲木為參天大樹」「帝座之星」這種會洩題的開頭
  const PLAIN = [['屬於安靜的燃燒者', '安靜但有熱度'], ['日夜生人旺弱有別，防過勞', '容易忙過頭'], ['情緒起伏隨月盈虧', '情緒有起伏'], ['照耀他人', '照顧別人'], ['人緣佳享受生活', '人緣好、會享受生活'], ['貪多務得是雙面刃', '什麼都想要，好壞都在這裡'], ['敢破敢立、不破不立', '敢打掉重來'], ['但也需眾星拱照方能成事', '但需要好幫手才成得了事'], ['防先破後成的陣痛', '轉換時會辛苦一陣']];
  function portrait(b) {
    const c = Insight.charts(b), say = (t) => PLAIN.reduce((x, [m, n]) => x.replace(m, n), t);
    return { lines: [cut(BaziEngine.GAN_CHAR[c.p.day.gan]), ...c.ming.map(x => cut(ZiweiEngine.STAR_DESC[x])).slice(0, 1), AstroTools.MOON_TRAIT[c.at.moon.idx]].map(say) };
  }
  function blind(resEl, b) {
    const me = portrait(b), list = [me], R = (n) => Math.floor(Math.random() * n);
    for (let i = 0; i < 400 && list.length < 3; i++) {
      const r = { y: Math.min(2099, Math.max(1901, b.raw.y + R(21) - 10)), m: 1 + R(12), d: 1 + R(28), hh: R(24), mi: R(60) };
      const x = portrait({ ...Birth.convert(r, b.city, {}), gender: b.gender, lat: b.lat, lon: b.lon });
      if (list.every(q => q.lines.every((t, k) => t !== x.lines[k]))) list.push(x); // 三樣都要不同，才分得出來
    }
    for (let i = list.length - 1; i > 0; i--) { const j = R(i + 1); [list[i], list[j]] = [list[j], list[i]]; } // 洗牌
    let st = { n: 0, hit: 0, seen: [] };
    try { const o = JSON.parse(localStorage.getItem(LS_BLIND) || '{}'); if (o && Array.isArray(o.seen)) st = { n: +o.n || 0, hit: +o.hit || 0, seen: o.seen }; } catch (e) { /* 重新算 */ }
    let key = 7; for (const ch of [b.raw.y, b.raw.m, b.raw.d, b.raw.hh, b.gender].join('-')) key = (key * 31 + ch.charCodeAt(0)) % 1000003;
    resEl.innerHTML = `<div class="panel result"><h3>哪一個是你</h3>
      <p>三段裡只有一段是照你的生日排的，另外兩段是亂數生日。憑感覺選一段。已經看過自己命盤的人會認出來，測別人比較準。</p>
      ${list.map((x, i) => `<button type="button" class="aspect iv-pick" data-i="${i}"><b>第 ${i + 1} 段</b>${x.lines.map(t => `<span>${t}</span>`).join('')}</button>`).join('')}
      <div class="iv-ans" aria-live="polite"></div></div>`;
    resEl.querySelectorAll('.iv-pick').forEach(btn => btn.addEventListener('click', () => {
      const pick = list[+btn.dataset.i] === me, again = st.seen.includes(key);
      if (!again) { st.n++; if (pick) st.hit++; st.seen = [...st.seen, key].slice(-200); try { localStorage.setItem(LS_BLIND, JSON.stringify(st)); } catch (e) { /* 存不了就只顯示這次 */ } }
      resEl.querySelectorAll('.iv-pick').forEach((x, i) => { x.disabled = true; if (list[i] === me) x.classList.add('mine'); if (x === btn) x.classList.add('picked'); x.querySelector('b').textContent = `第 ${i + 1} 段${list[i] === me ? '：照你的生日排的' : '：亂數生日'}${x === btn ? '（你選的）' : ''}`; });
      resEl.querySelector('.iv-ans').innerHTML = `<p><b>${pick ? '選中了。' : '沒選中。'}</b>${again ? '這個生日測過了，這次不算進統計。' : ''}這台裝置測過 ${st.n} 個生日，選中 ${st.hit} 個。用猜的，三次也會中一次，要多測幾個人才看得出差別。</p>
        <p class="muted">1985 年有一個類似的實驗，請占星師從三份性格測驗裡挑出星盤的主人，挑對的約三成四，跟亂猜差不多。</p>`;
    }));
    resEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function render(el) {
    const bf = App.birthForm({ gender: true, time: true, solar: true });
    el.innerHTML = `
      <div class="panel">
        <h3>輸入出生資料</h3>
        ${bf.html}
        <button class="btn" id="cb-go" style="margin-top:14px">${Icons.svg('combo')} 三盤合參</button>
        <button class="btn ghost" id="cb-blind">先盲測：哪一段是你</button>
        <p class="muted" style="margin-top:8px">一次排出八字、紫微、占星，看三套系統對同一件事怎麼說。想知道準不準，先做盲測再看結果。</p>
      </div>
      <div id="cb-result"></div>`;
    bf.bind(el);

    el.querySelector('#cb-blind').addEventListener('click', () => {
      const b = bf.read(el);
      if (b) blind(el.querySelector('#cb-result'), b);
    });

    el.querySelector('#cb-go').addEventListener('click', () => {
      const b = bf.read(el);
      if (!b) return;
      const resEl = el.querySelector('#cb-result');
      resEl.innerHTML = '';

      // 八字
      const p = Ganzhi.pillarsOf(b);
      const wx = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
      for (const k of ['year', 'month', 'day', 'hour']) { wx[p[k].ganWx]++; wx[p[k].zhiWx]++; }
      const missing = Object.entries(wx).filter(([k, v]) => v === 0).map(([k]) => k);

      // 紫微
      const ld = b.late ? Astro.fromJD(Astro.toJD(b.y, b.m, b.d, 12) + 1) : b;
      const lunar = Astro.toLunar(ld.y, ld.m, ld.d);
      const hourIdx = Math.floor(((b.hh + 1) % 24) / 2) % 12;
      const zw = ZiweiEngine.buildChart(lunar, hourIdx, ZiweiEngine.yearOf(ld.y, ld.m, ld.d, b.hh, b.mi), b.gender);
      let mingStars = zw.palaces[0].main;
      let borrowed = false;
      if (!mingStars.length) { mingStars = zw.stars[(zw.mingIdx + 6) % 12].main; borrowed = true; }

      // 占星（依真實出生地經緯度與時區，上升才會準）
      const { cityName, lat: cLat, lon: cLon, raw } = b;
      const jdUT = Astro.toJD(raw.y, raw.m, raw.d, raw.hh, raw.mi) - b.tz / 24;
      const jde = jdUT + Astro.deltaT(raw.y) / 86400;
      const sunSign = signOf(Astro.sunLongitude(jde));
      const moonSign = signOf(Astro.moonLongitude(jde));
      const ascLon = ascendant(jdUT, cLat, cLon);
      const ascSign = signOf(ascLon);
      const planetSign = { sun: sunSign, moon: moonSign };
      for (const id of ['mercury', 'venus', 'mars', 'jupiter', 'saturn']) planetSign[id] = signOf(Astro.planetLongitude(id, jde));
      const venusSign = planetSign.venus, marsSign = planetSign.mars;

      // 三盤格局（各依本門派）：八字子平真詮／紫微三方四正／占星傳統必然尊貴
      const str = Ganzhi.strength(p);
      const ge = (window.BaziEngine ? BaziEngine.ziping(p) : null);                 // 八字格局
      const zwGeNames = (window.ZiweiEngine && ZiweiEngine.ziweiGeju ? ZiweiEngine.ziweiGeju(zw) : []).map(g => g.name);
      // 占星命主星（上升守護）＋其必然尊貴
      const MODE_OF = (sign) => ['本位', '固定', '變動'][SIGNS.indexOf(sign) % 3];
      const modeCount = { 本位: 0, 固定: 0, 變動: 0 };
      ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'].forEach(id => modeCount[MODE_OF(planetSign[id])]++);
      modeCount[MODE_OF(ascSign)]++; // 上升亦計入
      const mcSign = signOf(Astro.ascMc(jdUT, cLat, cLon).mc);
      // 三件事，三套系統各說一句
      const bz = BZ[ge.special ? 'special' : ge.key] || BZ.special;
      const zwText = (name) => {
        const i = zw.palaces.findIndex(x => x.name === name);
        const own = zw.palaces[i].main, main = own.length ? own : zw.palaces[(i + 6) % 12].main;
        return (own.length ? '' : '（借對宮）') + main.map(x => `<b>${x}</b>：${ZIWEI_TEXT.STAR_IN[x][name]}`).join('<br>');
      };
      const at = (id) => ASTRO_TEXT.SIGN[id][SIGNS.indexOf(planetSign[id])];
      const topics = [
        ['事業', bz[0], zwText('官祿'), `<b>天頂${mcSign}</b>：${ASTRO_TEXT.MC[SIGNS.indexOf(mcSign)]}`],
        ['感情', bz[1], zwText('夫妻'), `<b>金星${venusSign}</b>：${at('venus')}`],
        ['財運', bz[2], zwText('財帛'), `<b>木星${planetSign.jupiter}</b>：${at('jupiter')}`]
      ];
      const AT = window.AstroTools;
      const rulerId = AT ? AT.SIGN_RULER[ascSign] : null;
      const rulerSign = rulerId ? planetSign[rulerId] : null;
      const rulerName = rulerId ? { sun: '太陽', moon: '月亮', mercury: '水星', venus: '金星', mars: '火星', jupiter: '木星', saturn: '土星' }[rulerId] : null;
      const rulerDig = (AT && rulerId) ? AT.dignityOf(rulerId, rulerSign) : null;
      const topMode = Object.keys(modeCount).filter(k => modeCount[k] === Math.max(...Object.values(modeCount))).join('、');

      // 五件事對照、少見度、十年對照
      const C = Insight.charts(b), five = Insight.five(C), rar = Insight.rarity(C), T = window.RARITY;
      const thisYear = new Date().getFullYear(), dec = Insight.decade(C, thisYear);
      const plain = (t) => { const x = t.replace(/^（借對宮）/, ''); return (x.match(/<b>/g) || []).length === 1 ? x.replace(/^<b>.*?<\/b>：/, '') : x; }; // 上一行已經寫了是哪顆星
      const LV = { all: '三盤一致', two: '兩盤同向', split: '各說各話', none: '看不出偏向' };
      const headOf = (r) => `${r.topic}：${LV[r.level]}${r.side ? `，${r.side}` : ''}`;
      const allN = five.filter(r => r.level === 'all').length;
      const topicOf = { 工作: topics[0], 感情: topics[1], 錢: topics[2] }, SYS = [['bazi', '八字'], ['ziwei', '紫微'], ['astrology', '占星']];
      const fiveHTML = five.map(r => `<h4 class="iv-h">${r.topic} <span>${headOf(r).split('：')[1]}</span></h4>
        <div class="${topicOf[r.topic] ? 'aspect-grid' : 'iv-3'}">${r.votes.map((v, i) => `<div class="aspect"><b>${Icons.svg(SYS[i][0])} ${SYS[i][1]}</b>
          <p><span class="iv-side ${v.d > 0 ? 'up' : v.d < 0 ? 'dn' : ''}">${v.side}</span><span class="muted">${v.why}</span>${topicOf[r.topic] ? `<br>${plain(topicOf[r.topic][i + 1])}` : ''}</p></div>`).join('')}</div>`).join('');
      const sayN = (n) => Insight.perMille(n);
      const rareHTML = rar.rare.length ? `<ul class="why">${rar.rare.slice(0, 6).map(f => `<li><b>${f.name}</b>（${f.sys}）：1000 人裡${sayN(f.n)} 人。<span class="muted">${[f.why, f.say].filter(Boolean).join('。')}${f.why || f.say ? '。' : ''}</span></li>`).join('')}</ul>` : `<p>沒有特別少見的組合。這很平常，每 1000 人約有 ${T.meta.none} 人是這樣。</p>`;
      const MARK = { 1: ['▲', '順', 'up'], 0: ['●', '平', ''], '-1': ['▼', '放慢', 'dn'] };
      const decHTML = `<table class="chart fit iv-dec"><tr><th>年份</th>${SYS.map(x => `<th>${x[1]}</th>`).join('')}</tr>
        ${dec.map(y => `<tr class="${y.sum ? 'same' : ''}"><td>${y.year}${y.sum ? `<br><b>三套都說${MARK[y.sum][1]}</b>` : ''}</td>${y.votes.map(v => `<td><b class="iv-side ${MARK[v.d][2]}">${MARK[v.d][0]} ${MARK[v.d][1]}</b><span class="muted">${v.why}</span></td>`).join('')}</tr>`).join('')}</table>`;
      const same = dec.filter(y => y.sum);

      const div = document.createElement('div');
      div.innerHTML = `<div class="panel result">
        <h3>三盤總覽</h3>
        <div class="muted" style="text-align:center">${b.label} · 農曆${lunar.lunarYear}年${lunar.monthName}${lunar.dayName} · ${b.gender === 'M' ? '男' : '女'}命${b.notes.length ? `<br>${b.notes.join('。')}。` : ''}</div>
        <div class="aspect-grid" style="margin-top:14px">
          <div class="aspect"><b>${Icons.svg('bazi')} 八字</b><p>
            四柱：${p.year.name}・${p.month.name}・${p.day.name}・${p.hour.name}<br>
            日主 <b>${p.day.gan}${p.day.ganWx}</b> · 屬${p.year.shengxiao}<br>
            五行：${Object.entries(wx).map(([k, v]) => `${k}${v}`).join(' ')}${missing.length ? `（缺${missing.join('、')}）` : ''}</p></div>
          <div class="aspect"><b>${Icons.svg('ziwei')} 紫微斗數</b><p>
            ${zw.juName}，命宮在${Ganzhi.ZHI[zw.mingIdx]}<br>
            命宮主星：<b>${mingStars.join('、') || '無'}</b>${borrowed ? '（借對宮）' : ''}<br>
            身宮在${Ganzhi.ZHI[zw.shenIdx]}</p></div>
          <div class="aspect"><b>${Icons.svg('astrology')} 西洋占星</b><p>
            太陽 <b>${sunSign}</b> · 月亮 <b>${moonSign}</b><br>
            上升 ${ascSign}（${cityName}）<br>
            金星${venusSign} · 火星${marsSign}</p></div>
        </div>
        <hr class="divider">
        <h3>五件事，三盤各在哪一邊</h3>
        <p>五件事裡有 <b>${allN}</b> 件三盤一致。隨便一個生日平均是 ${T.meta.five} 件，所以有一致不代表比較準，像不像要你自己對。</p>
        ${fiveHTML}
        <p class="muted" style="margin-top:8px">※ 哪個格局、哪顆星算哪一邊，是本站照各門的說法歸的，不是古書上的方法。</p>
        <hr class="divider">
        <h3>你的盤哪裡少有</h3>
        ${rareHTML}
        ${rar.common.length ? `<p><b>很多人都有、不用太在意的：</b>${rar.common.map(f => `${f.name}（1000 人裡${sayN(f.n)} 人）`).join('、')}。</p>` : ''}
        <p class="muted">※ 拿 ${T.meta.n.toLocaleString('en-US')} 個隨機生日（1950 到 2010 年）排盤數出來的，1000 人裡不到 ${Insight.RARE} 人才列。平均每人會有 ${T.meta.rare} 項，少見只代表排列少，不代表命好或命壞。行星擠在一起這類，同一年出生的人常常都有。</p>
        <hr class="divider">
        <h3>往後十年，三盤怎麼說</h3>
        <p>${same.length ? `三套說法一樣的是 ${same.map(y => `<b>${y.year}</b>（${MARK[y.sum][1]}）`).join('、')}。` : '這十年沒有哪一年三套說法一樣。'}隨便一個生日，十年裡平均有 ${T.meta.dec} 年會剛好一樣。</p>
        ${decHTML}
        <p class="muted">※ 八字看流年五行是喜用還是忌神；紫微看流年化祿、化忌有沒有照到流年命宮；占星看木星（同度或隔 120 度）、土星（同度、隔 90 或 180 度）有沒有碰到出生時的太陽、月亮，差 3 度內才算。八字從立春、紫微從農曆初一換年，占星用國曆整年。「放慢」是提醒留餘裕，不是會出事。</p>
        <hr class="divider">
        <h4>三盤格局並陳（各依本門派）</h4>
        <p class="muted" style="margin-top:-2px">八字依《子平真詮》取格論成敗，紫微看命宮三方四正，占星看命主星旺弱。</p>
        <table class="chart fit">
          <tr><th>系統</th><th>本命格局</th><th>喜忌／重點</th></tr>
          <tr><td>${Icons.svg('bazi')} 八字<br><span class="muted" style="font-size:11px">子平真詮</span></td>
              <td><b>${ge ? ge.name : '—'}</b>${ge ? (ge.special ? ' <span class="tag gold">特殊格</span>' : `・${ge.成敗}`) : ''}</td>
              <td class="muted">${ge ? `喜 ${ge.喜五行.join('') || '—'}／忌 ${ge.忌五行.join('') || '—'}` : '—'}</td></tr>
          <tr><td>${Icons.svg('ziwei')} 紫微<br><span class="muted" style="font-size:11px">三方四正</span></td>
              <td><b>${zwGeNames.join('、') || '無明顯正格'}</b></td>
              <td class="muted">${zwGeNames.length ? '命宮三方四正成格' : '平常格局，依主星廟旺論'}</td></tr>
          <tr><td>${Icons.svg('astrology')} 占星<br><span class="muted" style="font-size:11px">傳統尊貴</span></td>
              <td>命主星 <b>${rulerName || '—'}</b>${rulerSign ? ` 於 ${rulerSign}` : ''}${rulerDig && rulerDig.key !== '平' ? ` <span class="tag ${rulerDig.good ? 'gold' : ''}" ${rulerDig.good === false ? 'style="color:var(--cinnabar)"' : ''}>${rulerDig.label}</span>` : ''}</td>
              <td class="muted">主導模式 ${topMode}</td></tr>
        </table>
        <hr class="divider">
        <h4>三盤各看什麼</h4>
        <p>八字看的是<b>五行氣機與人生節奏</b>（日主 ${p.day.gan}${p.day.ganWx}），紫微看的是<b>人生劇本與舞台配置</b>（${mingStars.join('、') || '借對宮'}坐命），占星看的是<b>個性與天賦傾向</b>（太陽${sunSign}／月亮${moonSign}）。</p>
        <p class="muted" style="margin-top:8px">${Icons.svg('pointer')} 想看完整的單盤，到八字、紫微、占星各看一次。</p>
      </div>`;
      resEl.appendChild(div);

      AI.attach(div.querySelector('.panel'), () =>
        `請做「三合一綜合命盤」深度解讀：以下是同一人的八字、紫微斗數、西洋占星三套命盤，請交叉比對、互相印證。
三張盤已由程式算好，請直接採用，不要自己重算。
出生：${b.label}（${cityName}，UTC${b.tz >= 0 ? '+' : ''}${b.tz}），${b.gender === 'M' ? '男' : '女'}性

【八字】四柱：${p.year.name}年 ${p.month.name}月 ${p.day.name}日 ${p.hour.name}時
五行分布：${Object.entries(wx).map(([k, v]) => k + v).join(' ')}，日主${p.day.gan}${p.day.ganWx}

【紫微斗數】${zw.juName}，命宮在${Ganzhi.ZHI[zw.mingIdx]}（主星：${mingStars.join('、') || '借對宮'}），身宮在${Ganzhi.ZHI[zw.shenIdx]}
十二宮：${zw.palaces.map(pl => `${pl.name}[${pl.main.join('') || '空'}]`).join(' ')}
生年四化：${Object.entries(zw.hua).map(([s, h]) => s + '化' + h).join('、')}

【西洋占星】出生地${cityName}；太陽${sunSign}、月亮${moonSign}、上升${ascSign}、金星${venusSign}、火星${marsSign}
命主星（上升守護）：${rulerName || '—'}${rulerSign ? '於' + rulerSign : ''}${rulerDig && rulerDig.key !== '平' ? '（' + rulerDig.label + '）' : ''}；星座模式以${topMode}為主

【三盤本命格局（各依本門派，供跨系統印證）】
· 八字（子平真詮）：${ge ? ge.name + (ge.special ? '·特殊格' : '·' + ge.成敗) + `，喜${ge.喜五行.join('') || '—'}忌${ge.忌五行.join('') || '—'}` : '—'}
· 紫微（三方四正）：${zwGeNames.join('、') || '無明顯正格（平常格局）'}
· 占星（傳統尊貴）：命主星${rulerName || '—'}${rulerDig && rulerDig.key !== '平' ? '·' + rulerDig.label : ''}

【五件事對照（本站歸類）】
${five.map(r => `· ${headOf(r)}：${r.votes.map((v, i) => `${SYS[i][1]}${v.side}（${v.why}）`).join('、')}`).join('\n')}
隨機生日平均也有 ${T.meta.five} 件三盤一致，請不要把一致說成準確的證明。

【少見的特徵（隨機生日每 1000 人裡幾人）】
${rar.rare.slice(0, 6).map(f => `· ${f.name}：${sayN(f.n)} 人${f.why ? `（${f.why}）` : ''}`).join('\n') || '· 沒有特別少見的'}

【往後十年】
${dec.map(y => `${y.year}：${y.votes.map((v, i) => `${SYS[i][1]}${MARK[v.d][1]}（${v.why}）`).join('、')}`).join('\n')}

請分析：
1) 三盤共同指向的特質（延伸上方五件事，只談有依據的）
2) 三盤分歧處代表的內外反差或潛在課題
3) 特別做「格局層級的跨系統印證」：八字格局、紫微格局、占星命主星旺弱三者是否在氣質上互相呼應或矛盾？彼此如何補充
4) 事業財運方向（綜合三盤格局與喜用）
5) 感情婚姻模式（綜合三盤）
6) 往後十年裡，三套說法一樣或相反的年份各代表什麼，用平常話說，不要嚇人。`);
    });
  }

  App.register({
    id: 'combo',
    icon: Icons.svg('combo'),
    title: '三合一綜合命盤',
    desc: '八字、紫微、占星一起排，看五件事三盤各站哪邊、你的盤少見在哪、往後十年怎麼說，還能盲測準不準。',
    wide: true,
    render
  });
})();
