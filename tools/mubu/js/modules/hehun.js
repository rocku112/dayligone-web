/* 暮卜先知 · 八字合婚 */
(() => {
  // 納音五行字
  const nayinWx = (nayin) => ['金', '木', '水', '火', '土'].find(w => nayin.includes(w));
  // 喜用神粗判：跟八字頁同一套（月令取格）
  const likeOf = (p) => BaziEngine.ziping(p).like;

  // 十神正緣：對方日主在我命中扮演的角色，各加幾分（白話說明在 js/deep/hehun.js）
  const GOD_PTS = { 正官: 8, 七殺: 2, 正財: 8, 偏財: 3, 食神: 6, 傷官: -2, 比肩: 3, 劫財: -3, 正印: 6, 偏印: -1 };

  function personForm(label, bf) {
    return `<h4 style="margin-top:0">${label}</h4>
      ${bf.html}
      <div class="form-grid" style="margin-top:6px">
        <div class="field"><label>姓氏<span class="muted">（選填）</span></label><input class="hh-sur" style="width:70px"></div>
        <div class="field"><label>名字<span class="muted">（選填）</span></label><input class="hh-name" style="width:100px"></div>
      </div>`;
  }
  function readPerson(root, bf) {
    const b = bf.read(root);
    return b && { ...b, surname: root.querySelector('.hh-sur').value.trim(), given: root.querySelector('.hh-name').value.trim() };
  }
  // 往後十年：流年沖合雙方夫妻宮（日支）與紅鸞天喜，挑出適合辦喜事和要多留意的年份
  function years(pa, pb, from) {
    const out = [];
    for (let y = from; y < from + 10; y++) {
      const z = ((y - 4) % 12 + 12) % 12, good = [], bad = [];
      for (const [who, p] of [['甲方', pa], ['乙方', pb]]) {
        const r = Ganzhi.zhiRelation(z, p.day.zhiIdx).type, hl = (3 - p.year.zhiIdx + 12) % 12;
        if (r === '六合' || r === '三合') good.push(`${who}夫妻宮逢${r}`);
        if (r === '六沖') bad.push(`沖${who}夫妻宮`);
        if (z === hl) good.push(`${who}紅鸞年`);
        if (z === (hl + 6) % 12) good.push(`${who}天喜年`);
      }
      if (good.length || bad.length) out.push({ y, name: Ganzhi.pillar(Ganzhi.idx60(((y - 4) % 10 + 10) % 10, z)).name, good, bad });
    }
    return out;
  }

  function match(A, B) {
    const pa = Ganzhi.pillarsOf(A), pb = Ganzhi.pillarsOf(B);
    const items = [];
    let score = 50;
    const add = (pts, title, text, good) => { score += pts; items.push({ pts, title, text, good }); };

    // 1. 生肖（年支）
    const yr = Ganzhi.zhiRelation(pa.year.zhiIdx, pb.year.zhiIdx);
    const sxA = pa.year.shengxiao || Ganzhi.SHENGXIAO[pa.year.zhiIdx];
    const sxB = pb.year.shengxiao || Ganzhi.SHENGXIAO[pb.year.zhiIdx];
    const yrPts = { 六合: 15, 三合: 12, 同支: 5, 平: 5, 六害: -8, 相刑: -10, 自刑: -10, 六沖: -12 }[yr.type];
    add(yrPts, `生肖：${sxA} × ${sxB}（${yr.type}）`, '年支看老家、長輩和外面的相處。', yr.good);

    // 2. 日支（夫妻宮）
    const dr = Ganzhi.zhiRelation(pa.day.zhiIdx, pb.day.zhiIdx);
    const drPts = { 六合: 18, 三合: 14, 同支: 6, 平: 6, 六害: -10, 相刑: -12, 自刑: -12, 六沖: -15 }[dr.type];
    add(drPts, `夫妻宮：${pa.day.zhi} × ${pb.day.zhi}（${dr.type}）`, '日支是夫妻宮，看住在一起的樣子，加減的幅度最大。', dr.good);

    // 3. 日干（本人元神）
    const gr = Ganzhi.ganRelation(pa.day.ganIdx, pb.day.ganIdx);
    const grPts = { 五合: 15, 相生: 10, 比和: 6, 相剋: -6 }[gr.type];
    add(grPts, `日主：${pa.day.gan}${pa.day.ganWx} × ${pb.day.gan}${pb.day.ganWx}（${gr.type}）`, '日干是本人，看兩個人的個性碰在一起。', gr.good);

    // 4. 五行互補
    const wa = Ganzhi.wuxingCount(pa), wb = Ganzhi.wuxingCount(pb);
    let comp = 0; const compNotes = [];
    for (const x of ['木', '火', '土', '金', '水']) {
      if (wa[x] === 0 && wb[x] >= 2) { comp += 5; compNotes.push(`乙方的${x}補了甲方所缺`); }
      if (wb[x] === 0 && wa[x] >= 2) { comp += 5; compNotes.push(`甲方的${x}補了乙方所缺`); }
      if (wa[x] === 0 && wb[x] === 0) { comp -= 3; compNotes.push(`兩人皆缺${x}`); }
    }
    comp = Math.max(-6, Math.min(10, comp));
    add(comp, `五行互補（${comp >= 0 ? '+' : ''}${comp}）`,
      compNotes.length ? compNotes.join('；') + '。' : [...Object.values(wa), ...Object.values(wb)].every(v => v) ? '兩人五行都有，不缺。' : '有人缺某種五行，另一方也不算多，補得有限。', comp >= 0);

    // 5. 年柱納音
    const na = nayinWx(pa.year.nayin), nb = nayinWx(pb.year.nayin);
    let nr, nrPts;
    if (na === nb) { nr = '比和'; nrPts = 4; }
    else if (Ganzhi.WX_SHENG[na] === nb || Ganzhi.WX_SHENG[nb] === na) { nr = '相生'; nrPts = 8; }
    else { nr = '相剋'; nrPts = -4; }
    add(nrPts, `年命納音：${pa.year.nayin} × ${pb.year.nayin}（${nr}）`, '年柱納音看成長背景和底層的氣質。', nrPts > 0);

    // 6. 十神正緣（雙向：甲方日主在乙方眼中是什麼角色，反之亦然）
    const godAB = Ganzhi.tenGod(pb.day.ganIdx, pa.day.ganIdx); // 甲方於乙方為
    const godBA = Ganzhi.tenGod(pa.day.ganIdx, pb.day.ganIdx); // 乙方於甲方為
    const godPts = GOD_PTS[godAB] + GOD_PTS[godBA];
    add(godPts, `十神正緣：甲方於乙方為「${godAB}」・乙方於甲方為「${godBA}」`,
      `${godAB} ${GOD_PTS[godAB]} 分，${godBA} ${GOD_PTS[godBA]} 分。`, godPts >= 0);

    // 7. 喜用神互補（對方旺的五行是否正好補了我所喜用）
    const likeA = likeOf(pa), likeB = likeOf(pb);
    let xyPts = 0; const xyNotes = [];
    if (wb[likeA] >= 2) { xyPts += 6; xyNotes.push(`乙方八字中的${likeA}旺，剛好是甲方的喜用神，能有效補益甲方`); }
    if (wa[likeB] >= 2) { xyPts += 6; xyNotes.push(`甲方八字中的${likeB}旺，剛好是乙方的喜用神，能有效補益乙方`); }
    if (wb[likeA] === 0) { xyPts -= 3; xyNotes.push(`乙方命中缺甲方所喜用的${likeA}，助益較弱`); }
    if (wa[likeB] === 0) { xyPts -= 3; xyNotes.push(`甲方命中缺乙方所喜用的${likeB}，助益較弱`); }
    xyPts = Math.max(-6, Math.min(10, xyPts));
    add(xyPts, `喜用神互補（甲喜${likeA}・乙喜${likeB}）`,
      xyNotes.length ? xyNotes.join('；') + '。' : '雙方喜用神在彼此命中皆無顯著助益或損傷，中性之配。', xyPts >= 0);

    // 8. 夫妻宮交叉沖合：不只看「年支對年支、日支對日支」，也檢查甲乙雙方 4×4 柱位交叉關係
    // （例如甲方日支沖乙方年支），傳統合婚常見但前七項尚未涵蓋的一塊
    const CROSS_PTS = { 六合: 6, 三合: 5, 同支: 2, 六害: -5, 相刑: -6, 自刑: -6, 六沖: -7 };
    const cross = Ganzhi.crossRelations(pa, pb)
      .filter(r => !(r.sameCol && (r.posA === '年' || r.posA === '日'))) // 排除已在項目1、2呈現的同位比對
      .map(r => ({ ...r, pts: Math.round(CROSS_PTS[r.type] * (r.posA === '日' || r.posB === '日' ? 1.3 : 1)) }))
      .sort((a, b) => Math.abs(b.pts) - Math.abs(a.pts) || a.pts - b.pts)
      .slice(0, 6);
    if (cross.length) {
      const crossTotal = Math.max(-14, Math.min(14, cross.reduce((s, r) => s + r.pts, 0)));
      add(crossTotal, `夫妻宮交叉沖合（${cross.length} 組）`,
        cross.map(r => `甲方${r.posA}支${r.zhiA} × 乙方${r.posB}支${r.zhiB}（${r.type}）`).join('、') + '。',
        crossTotal >= 0);
    }

    // 9. 現行大運同步（兩人此刻各行什麼運、是否同頻）——合婚實務重視「運勢是否合拍」
    const nowD = new Date();
    const ageOf = (P) => nowD.getFullYear() - P.raw.y - ((nowD.getMonth() + 1 < P.raw.m || (nowD.getMonth() + 1 === P.raw.m && nowD.getDate() < P.raw.d)) ? 1 : 0);
    const dyOf = (P, pil) => {
      const t = P.term, lk = Ganzhi.luck(t.y, t.m, t.d, t.hh, P.gender, pil, t.mi);
      const age = ageOf(P);
      const cur = Ganzhi.luckAt(lk, nowD);
      return cur ? { cur, age } : null;
    };
    const dyJudge = (cur, like) => {
      let s = 0;
      for (const w of [cur.ganWx, cur.zhiWx]) {
        if (w === like) s += 2;
        else if (Ganzhi.WX_SHENG[w] === like) s += 1;          // 生我喜用
        else if (Ganzhi.WX_KE[w] === like) s -= 2;             // 剋我喜用
      }
      return s >= 2 ? { label: '行喜運', cls: 'good' } : s <= -2 ? { label: '行忌運', cls: 'bad' } : { label: '運平', cls: 'mid' };
    };
    const dA = dyOf(A, pa), dB = dyOf(B, pb);
    const jA = dA && dyJudge(dA.cur, likeA), jB = dB && dyJudge(dB.cur, likeB);
    if (dA && dB) {
      const goodN = [jA, jB].filter(j => j.cls === 'good').length;
      const badN = [jA, jB].filter(j => j.cls === 'bad').length;
      let pts, txt;
      if (goodN === 2) { pts = 8; txt = '兩人現階段<b>同行喜運</b>，運勢同頻向上，兩人步調比較合，適合一起討論未來計畫。'; }
      else if (badN === 2) { pts = -6; txt = '兩人現階段<b>同行忌運</b>，各自都在辛苦期，此時容易彼此消耗、把外在壓力帶回關係中，宜多體諒、少在此時做重大決定。'; }
      else if (goodN === 1 && badN === 1) { pts = 0; txt = '一方行喜運、一方行忌運，順的一方正好可以拉拔、支撐辛苦的一方，是考驗也是互補，關鍵在順的一方願不願意扶持。'; }
      else if (goodN === 1) { pts = 4; txt = '一方行喜運、一方運勢平穩，整體氣機偏順，可由行運較旺者主導推進。'; }
      else { pts = badN ? -2 : 1; txt = badN ? '一方行忌運、另一方平平，宜彼此體諒，避免在低潮期互相要求。' : '兩人現行大運皆屬平穩，關係以本命契合度為主，運勢面無特別助力或阻力。'; }
      add(pts, `現行大運同步：甲方${dA.cur.name}（${jA.label}）・乙方${dB.cur.name}（${jB.label}）`,
        `甲方現行 <b>${dA.cur.name}</b> 運（${dA.cur.fromYear} 年起十年，今${dA.age}歲），對其喜用${likeA}判為<b>${jA.label}</b>；乙方現行 <b>${dB.cur.name}</b> 運（${dB.cur.fromYear} 年起十年，今${dB.age}歲），對其喜用${likeB}判為<b>${jB.label}</b>。${txt}`,
        pts >= 0);
    }

    const raw = score;
    score = Math.max(5, Math.min(98, score));
    // 等級看落點，不看分數本身：隨便兩個人配，分數本來就偏高
    const pct = Insight.percentile('hehun', raw);
    const grade = pct >= 90 ? '天作之合' : pct >= 70 ? '上等婚配' : pct >= 40 ? '中上之配' : pct >= 15 ? '中等・需磨合' : '多有考驗・重在經營';
    return { pa, pb, items, raw, pct, score, grade, wa, wb, dA, dB, yr, dr, gr, nr, godAB, godBA, godPts, likeA, likeB, cross, jA, jB };
  }

  window.HehunEngine = { match };

  App.register({
    id: 'hehun',
    icon: Icons.svg('hehun'),
    title: '八字合婚',
    desc: '雙方八字生肖、夫妻宮、日主、五行、納音、十神正緣多重比對＋四柱交叉沖合，另可選填姓名加做數理合參，附契合評分。',
    render(el) {
      const fa = App.birthForm({ noTime: true }), fb = App.birthForm({ noTime: true, key: 'b', defGender: 'F' });
      el.innerHTML = `
        <div class="panel">
          <h3>輸入雙方生日</h3>
          <div style="display:flex;gap:20px;flex-wrap:wrap">
            <div class="hh-a" style="flex:1;min-width:min(280px,100%)">${personForm('甲方', fa)}</div>
            <div class="hh-b" style="flex:1;min-width:min(280px,100%)">${personForm('乙方', fb)}</div>
          </div>
          <button class="btn" id="hh-go" style="margin-top:14px">${Icons.svg('hehun')} 合 婚</button>
          <p class="muted" style="margin-top:8px">依傳統合婚法比對；不知道出生時間也能合，只是少了時柱。姓名為選填——填了會加碼一段姓名數理合參（趣味加碼，不計入八字合婚分數）。</p>
        </div>
        <div id="hh-result"></div>`;
      fa.bind(el.querySelector('.hh-a')); fb.bind(el.querySelector('.hh-b'));

      el.querySelector('#hh-go').addEventListener('click', () => {
        const A = readPerson(el.querySelector('.hh-a'), fa);
        const B = A && readPerson(el.querySelector('.hh-b'), fb);
        if (!A || !B) return;
        const resEl = el.querySelector('#hh-result');
        resEl.innerHTML = '';
        const r = match(A, B);
        const ys = years(r.pa, r.pb, Ganzhi.yearOf(new Date()));

        // 選填：若雙方都填了姓名，加做姓名數理合參（沿用姓名速配引擎，不影響八字合婚主分數）
        let nameBlock = '', nameForAI = '', nm = null;
        if (window.NameMatchEngine && A.surname && A.given && B.surname && B.given) {
          const nA = NameMatchEngine.parseName(A.surname, A.given);
          const nB = NameMatchEngine.parseName(B.surname, B.given);
          if (nA.ok && nB.ok) {
            nm = NameMatchEngine.match(nA, nB);
            nameBlock = `<hr class="divider">
              <h4>${Icons.svg('namematch')} 姓名數理合參 <span class="muted" style="font-weight:400">${A.surname}${A.given} × ${B.surname}${B.given}　${nm.score}分・${nm.grade}</span></h4>
              <p class="muted" style="margin-top:-2px">此為趣味加碼（取材自三才五格數理，非傳統合婚方法），不計入上方八字合婚分數。</p>
              ${nm.items.map(it => `<div class="aspect" style="margin-top:8px;border-left:3px solid ${it.good === false ? 'var(--cinnabar)' : it.good ? 'var(--gold-mid)' : 'var(--panel-border)'}">
                <b style="display:flex;justify-content:space-between">${it.title}<span style="color:${it.pts >= 0 ? 'var(--gold-deep)' : 'var(--cinnabar)'}">${it.pts >= 0 ? '+' : ''}${it.pts}</span></b>
                ${it.text}</div>`).join('')}`;
            nameForAI = `\n雙方姓名數理合參（趣味加碼）：${A.surname}${A.given}（人格${nm.gA.ren}總格${nm.gA.zong}）× ${B.surname}${B.given}（人格${nm.gB.ren}總格${nm.gB.zong}），速配 ${nm.score} 分（${nm.grade}）。`;
          } else {
            nameBlock = `<hr class="divider"><p class="muted">※ 姓名含查無筆劃的字，略過姓名合參（八字合婚不受影響）。</p>`;
          }
        }

        const color = r.pct >= 70 ? 'var(--gold-deep)' : r.pct >= 15 ? 'var(--ink-dim)' : 'var(--cinnabar)';
        const div = document.createElement('div');
        div.innerHTML = `<div class="panel result">
          <div style="text-align:center">
            <div class="muted">甲方 ${r.pa.year.name}年${r.pa.month.name}月${r.pa.day.name}日 × 乙方 ${r.pb.year.name}年${r.pb.month.name}月${r.pb.day.name}日</div>
            <div style="font-size:56px;font-weight:700;color:${color};line-height:1.4">${r.score}<span style="font-size:20px">分</span></div>
            <span class="fortune-level ${r.pct >= 70 ? 'good' : r.pct >= 15 ? 'mid' : 'bad'}">${r.grade}</span>
            ${Insight.pctLine('hehun', r.raw, '隨便兩個人配的')}
          </div>
          <hr class="divider">
          ${r.items.map(it => `<div class="aspect" style="margin-top:10px;border-left:3px solid ${it.good === false ? 'var(--cinnabar)' : it.good ? 'var(--gold-mid)' : 'var(--panel-border)'}">
            <b style="display:flex;justify-content:space-between">${it.title}<span style="color:${it.pts >= 0 ? 'var(--gold-deep)' : 'var(--cinnabar)'}">${it.pts >= 0 ? '+' : ''}${it.pts}</span></b>
            ${it.text}</div>`).join('')}
          <h4>往後十年</h4>
          ${ys.length ? `<table class="chart fit yr"><tr><th>年份</th><th>適合談婚事、同住、生育</th><th>容易起衝突，多讓一步</th></tr>
            ${ys.map(x => `<tr><td>${x.y} ${x.name}</td><td>${x.good.join('、') || '—'}</td><td style="${x.bad.length ? 'color:var(--cinnabar)' : ''}">${x.bad.join('、') || '—'}</td></tr>`).join('')}</table>` : '<p>十年內沒有特別沖合夫妻宮的年份，照自己的步調走。</p>'}
          ${nameBlock}
          <p class="muted" style="margin-top:12px">※ 合婚是參考不是判決——分數低代表需要更多理解與經營，不代表不能在一起。這裡的年份和分數都只當參考。</p>
          ${Deep.hehun(r, ys)}
        </div>`;
        resEl.appendChild(div);

        AI.attach(div.querySelector('.panel'), () =>
          `請做八字合婚深度分析。
甲方（${A.gender === 'M' ? '男' : '女'}）：${A.label}生，四柱：${r.pa.year.name} ${r.pa.month.name} ${r.pa.day.name} ${r.pa.hour ? r.pa.hour.name : '時柱不詳'}，五行：${Object.entries(r.wa).map(([k, v]) => k + v).join(' ')}
乙方（${B.gender === 'M' ? '男' : '女'}）：${B.label}生，四柱：${r.pb.year.name} ${r.pb.month.name} ${r.pb.day.name} ${r.pb.hour ? r.pb.hour.name : '時柱不詳'}，五行：${Object.entries(r.wb).map(([k, v]) => k + v).join(' ')}
${r.dA && r.dB ? `現行大運：甲方 ${r.dA.cur.name}（${r.dA.cur.fromYear} 年起十年，今${r.dA.age}歲）、乙方 ${r.dB.cur.name}（${r.dB.cur.fromYear} 年起十年，今${r.dB.age}歲）
` : ''}初步比對：${r.items.map(it => `${it.title}${it.pts >= 0 ? '+' : ''}${it.pts}`).join('；')}，總分 ${r.score}（${r.grade}，比隨便兩個人配的高過 ${r.pct}%，分數是本站自訂的）${nameForAI}
請深入分析：1) 雙方日主強弱與喜用神是否互補（已知甲喜${likeOf(r.pa)}、乙喜${likeOf(r.pb)}，請結合合沖刑害精確判斷，可修正粗判）2) 彼此在對方命中扮演的十神角色（正緣程度，已知甲於乙為「${Ganzhi.tenGod(r.pb.day.ganIdx, r.pa.day.ganIdx)}」、乙於甲為「${Ganzhi.tenGod(r.pa.day.ganIdx, r.pb.day.ganIdx)}」）3) 性格與相處模式 4) 婚後家庭與財務互動 5) 需要注意與適合推進的年份（已算出：${ys.map(x => `${x.y}${x.name} ${[...x.good, ...x.bad].join('、')}`).join('；') || '十年內無明顯沖合'}）6) <b>兩人現行大運的同步性</b>——各自這十年行喜運或忌運、運勢是否合拍；結婚、生育、買房由他們自己決定，不要替他們下結論7) 給這對組合的相處建議${nameForAI ? '，並可順帶一提姓名數理合參是否呼應八字結論（但以八字為主）' : ''}。`);
      });
    }
  });
})();
