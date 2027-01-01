/* 暮卜先知 · 梅花易數 */
(() => {
  // 先天八卦：數字 1-8
  const TRIGRAMS = [
    { n: 1, name: '乾', sym: '☰', wx: '金', lines: [1, 1, 1], xiang: '天' },
    { n: 2, name: '兌', sym: '☱', wx: '金', lines: [1, 1, 0], xiang: '澤' },
    { n: 3, name: '離', sym: '☲', wx: '火', lines: [1, 0, 1], xiang: '火' },
    { n: 4, name: '震', sym: '☳', wx: '木', lines: [1, 0, 0], xiang: '雷' },
    { n: 5, name: '巽', sym: '☴', wx: '木', lines: [0, 1, 1], xiang: '風' },
    { n: 6, name: '坎', sym: '☵', wx: '水', lines: [0, 1, 0], xiang: '水' },
    { n: 7, name: '艮', sym: '☶', wx: '土', lines: [0, 0, 1], xiang: '山' },
    { n: 8, name: '坤', sym: '☷', wx: '土', lines: [0, 0, 0], xiang: '地' }
  ];
  const triByNum = (n) => TRIGRAMS[((n - 1) % 8 + 8) % 8];
  const triByLines = (ls) => TRIGRAMS.find(t => t.lines[0] === ls[0] && t.lines[1] === ls[1] && t.lines[2] === ls[2]);

  // 卦典索引（上卦名|下卦名 → HEXAGRAM_DATA）
  let HEX_MAP = null;
  function hexByTri(upper, lower) {
    if (!HEX_MAP) {
      HEX_MAP = {};
      HEXAGRAM_DATA.forEach(h => { HEX_MAP[h.upper + '|' + h.lower] = h; });
    }
    return HEX_MAP[upper.name + '|' + lower.name];
  }

  // 六爻（由下而上）→ 上下卦
  function hexFromLines(lines) {
    const lower = triByLines(lines.slice(0, 3));
    const upper = triByLines(lines.slice(3, 6));
    return { upper, lower, data: hexByTri(upper, lower), lines };
  }

  // 體用生剋斷語
  function tiyong(ti, yong) {
    const sheng = Ganzhi.WX_SHENG, ke = Ganzhi.WX_KE;
    if (ti.wx === yong.wx) return { level: '吉', text: `體用比和（${ti.wx}），諸事順遂，謀事可成。` };
    if (sheng[yong.wx] === ti.wx) return { level: '大吉', text: `用生體（${yong.wx}生${ti.wx}），得外力相助，事半功倍，吉。` };
    if (ke[ti.wx] === yong.wx) return { level: '小吉', text: `體剋用（${ti.wx}剋${yong.wx}），事可成但需費心力，遲滯而後得。` };
    if (sheng[ti.wx] === yong.wx) return { level: '不利', text: `體生用（${ti.wx}生${yong.wx}），洩氣耗損之象，付出多而收穫少。` };
    return { level: '凶', text: `用剋體（${yong.wx}剋${ti.wx}），阻力重重，所謀難成，宜守不宜攻。` };
  }

  function hexHTML(h, dong) {
    // 畫六爻（由上而下顯示第6~1爻）
    let rows = '';
    for (let i = 5; i >= 0; i--) {
      const yang = h.lines[i] === 1;
      const mark = dong === i + 1 ? ' ●' : '';
      rows += `<div style="letter-spacing:0">${yang ? '▬▬▬▬▬' : '▬▬&nbsp;&nbsp;▬▬'}<span style="color:var(--cinnabar)">${mark}</span></div>`;
    }
    return `<div style="text-align:center;font-size:15px;line-height:1.5">
      <div class="big-glyph">${h.data ? h.data.symbol : ''}</div>
      <div style="color:var(--gold-bright);font-size:17px;margin:4px 0">${h.data ? h.data.name : (h.upper.name + h.lower.name)}</div>
      <div style="font-family:monospace">${rows}</div>
      <div class="muted">${h.upper.name}${Icons.trigramSVG(h.upper.lines, { size: 14, color: Icons.WX_COLOR[h.upper.wx] })}上 ${h.lower.name}${Icons.trigramSVG(h.lower.lines, { size: 14, color: Icons.WX_COLOR[h.lower.wx] })}下</div>
    </div>`;
  }

  // 整體判斷：體卦代表你，看月令、用卦（眼前）、互卦（過程）、變卦（結果）怎麼對待它
  function judge(ti, yong, hu, bianYong, monthZhi) {
    const sheng = Ganzhi.WX_SHENG, ke = Ganzhi.WX_KE, why = [];
    const rel = (o, w, who) => {
      if (o.wx === ti.wx) why.push([w, `${who}（${o.name}${o.wx}）跟你同氣，合得來`]);
      else if (sheng[o.wx] === ti.wx) why.push([w + 1, `${who}（${o.name}${o.wx}）生你，有人或環境幫忙`]);
      else if (ke[ti.wx] === o.wx) why.push([w > 1 ? 1 : 0, `${who}（${o.name}${o.wx}）被你壓住，要花力氣但拿得到`]);
      else if (sheng[ti.wx] === o.wx) why.push([-w, `${who}（${o.name}${o.wx}）消耗你，付出比收回多`]);
      else why.push([-w - 1, `${who}（${o.name}${o.wx}）剋你，阻力在這裡`]);
    };
    const s = Ganzhi.season(ti.wx, monthZhi);
    why.push([{ 旺: 2, 相: 1, 休: 0, 囚: -1, 死: -2 }[s], `你（體卦${ti.name}${ti.wx}）在這個月屬「${s}」，${{ 旺: '狀態最好', 相: '有後援', 休: '力氣普通', 囚: '有點使不上力', 死: '狀態偏低，別硬撐' }[s]}`]);
    rel(yong, 2, '眼前的事'); rel(hu.lower, 1, '過程前段'); rel(hu.upper, 1, '過程後段'); rel(bianYong, 2, '最後的結果');
    const n = why.reduce((a, x) => a + x[0], 0);
    const v = n >= 5 ? ['成的機會大', 'good'] : n >= 2 ? ['可以成，但要出力', 'good'] : n >= -2 ? ['還沒定', 'mid'] : n >= -5 ? ['不容易', 'bad'] : ['先放下', 'bad'];
    const advice = { 成的機會大: '順著走就好，把握機會。', '可以成，但要出力': '方向對，把下面扣分的地方處理好。', 還沒定: '好壞各半，先看看再決定。', 不容易: '阻力比助力多，換個方法或晚一點。', 先放下: '現在硬做會吃虧，先守著。' }[v[0]];
    return { why, n, label: v[0], cls: v[1], advice };
  }

  function divine(upperN, lowerN, dongN, method, question, container, w) {
    const upper = triByNum(upperN), lower = triByNum(lowerN);
    const dong = ((dongN - 1) % 6 + 6) % 6 + 1; // 1-6
    const lines = [...lower.lines, ...upper.lines];
    const ben = hexFromLines(lines);
    // 互卦：2,3,4 爻為下、3,4,5 爻為上
    // 變卦：動爻變
    const bianLines = [...lines];
    bianLines[dong - 1] = 1 - bianLines[dong - 1];
    const bian = hexFromLines(bianLines);
    const hu = hexFromLines([lines[1], lines[2], lines[3], lines[2], lines[3], lines[4]]);
    // 體用：動爻所在之卦為用
    const dongInUpper = dong >= 4;
    const ti = dongInUpper ? lower : upper;
    const yong = dongInUpper ? upper : lower;
    const ty = tiyong(ti, yong);
    const monthZhi = Ganzhi.monthPillar(w.term.y, w.term.m, w.term.d, w.term.hh, w.term.mi).zhiIdx;
    const J = judge(ti, yong, hu, dongInUpper ? bian.upper : bian.lower, monthZhi);
    // 問懷孕或身體：分數照算，標籤和建議換成看醫生，加減分不列出來
    const body = BodyAsk.kind(question);
    if (body) Object.assign(J, BodyAsk.say(body, '卦'));
    if (body === 'preg') J.why = [[0, '懷孕和生產的事，不用卦來加減分']];
    const yao = YAO_DATA[HEXAGRAM_DATA.indexOf(ben.data)][dong - 1];
    const x9 = lines[dong - 1] ? '九' : '六', yaoName = dong === 1 ? '初' + x9 : dong === 6 ? '上' + x9 : x9 + '二三四五'[dong - 2];

    const h = ben.data;
    let html = `<div class="panel result">
      <h3>卦象</h3>
      <div class="muted" style="text-align:center">${method}${question ? ` · 所問：${question}` : ''}</div>
      <div style="display:flex;gap:18px;justify-content:center;flex-wrap:wrap;margin-top:10px">
        <div><h4 style="text-align:center">本卦</h4>${hexHTML(ben, dong)}</div>
        <div><h4 style="text-align:center">互卦</h4>${hexHTML(hu)}</div>
        <div><h4 style="text-align:center">變卦</h4>${hexHTML(bian)}</div>
      </div>
      <hr class="divider">
      <div style="text-align:center">
        <span class="tag gold">第 ${dong} 爻動</span>
        <span class="tag">體卦 ${ti.name}${Icons.trigramSVG(ti.lines, { size: 14, color: Icons.WX_COLOR[ti.wx] })}（${ti.wx}）</span>
        <span class="tag">用卦 ${yong.name}${Icons.trigramSVG(yong.lines, { size: 14, color: Icons.WX_COLOR[yong.wx] })}（${yong.wx}）</span>
      </div>
      <div style="text-align:center;margin-top:8px">
        <span class="fortune-level ${J.cls}">${J.label}</span>
        <p style="margin-top:6px">${body ? `<b>${J.advice}</b>` : J.advice}</p>
      </div>
      ${body ? '' : `<ul class="why">${J.why.map(([n, t]) => `<li class="${n > 0 ? 'up' : n < 0 ? 'down' : ''}">${t}</li>`).join('')}</ul>`}
      ${body === 'preg' ? '<p class="muted">這一題不附卦辭和爻辭，裡面的句子是古人的比喻，拿來對照懷孕容易白白擔心。</p>' : `<h4>爻辭</h4>
      <div class="aspect"><b>${ben.data.name}・${yaoName}</b><p style="font-size:16px">${yao[0]}</p><p>${yao[1]}</p></div>`}`;
    if (h && body !== 'preg') {
      html += `<hr class="divider">
      <h4>卦辭</h4><p class="poem" style="font-size:16px">${h.ci}</p>
      <p style="margin-top:8px">${h.duan}</p>`;
    }
    html += Deep.meihua({ ti, yong, hu, ben, bian, bianYong: dongInUpper ? bian.upper : bian.lower, dong, monthZhi, J, yao, yaoName, w, question, hourNum: Math.floor(((w.hh + 1) % 24) / 2) + 1 });
    html += `</div>`;
    const div = document.createElement('div');
    div.innerHTML = html;
    container.appendChild(div);

    AI.attach(div.querySelector('.panel'), () => {
      return `請以梅花易數為以下卦象做深度解讀。
所問之事：${question || '（未說明，做整體運勢解讀）'}
起卦方式：${method}
本卦：${h ? h.name : ''}（${ben.upper.name}上${ben.lower.name}下），卦辭：${h ? h.ci : ''}
互卦：${hu.data ? hu.data.name : ''}
變卦：${bian.data ? bian.data.name : ''}
動爻：第 ${dong} 爻（${yaoName}：${yao[0]}）
月令：${Ganzhi.ZHI[monthZhi]}月
體卦：${ti.name}（${ti.wx}），用卦：${yong.name}（${yong.wx}），體用關係：${ty.text}
本站初步判斷：${J.label}（${J.why.map(x => x[1]).join('；')}）
請按「本卦看現況、互卦看過程、變卦看結果」的思路，結合體用生剋，針對所問之事給出具體解讀與建議。`;
    });
  }

  App.register({
    id: 'meihua',
    icon: Icons.svg('meihua'),
    title: '梅花易數',
    desc: '時間起卦或數字起卦，觀本卦、互卦、變卦，看事情現在、過程和結果，附爻辭白話。',
    render(el) {
      const wf = App.whenField();
      el.innerHTML = `
        <div class="panel">
          <h3>起卦</h3>
          <div class="form-grid" style="margin-bottom:12px">
            <div class="field" style="flex:1 1 220px"><label>所問之事（可留空）</label>
            <input class="mh-q" style="width:100%"></div>
            ${wf.html}
          </div>
          <div class="form-grid">
            <button class="btn" id="mh-time">⏰ 用時間起卦</button>
            <div class="field"><label>或輸入兩個數字（前面定上卦，後面定下卦）</label>
              <div style="display:flex;gap:8px">
                <input type="number" class="mh-n1" aria-label="第一個數" style="width:100px">
                <input type="number" class="mh-n2" aria-label="第二個數" style="width:100px">
                <button class="btn ghost small" id="mh-num">數字起卦</button>
              </div>
            </div>
          </div>
          <p class="muted" style="margin-top:10px">時間起卦：農曆年支數＋月＋日之和取八為上卦，再加時辰數取八為下卦，總數取六為動爻。數字起卦：兩個數相加取六為動爻（書上聲音、物數起卦會再加時辰數）。晚上 11 點後仍算當天。加減分是本站自訂的。</p>
        </div>
        <div id="mh-result"></div>`;

      wf.bind(el);
      const resEl = el.querySelector('#mh-result');
      const q = () => App.esc(el.querySelector('.mh-q').value.trim());

      el.querySelector('#mh-time').addEventListener('click', () => {
        const w = wf.read(el);
        if (!w) return;
        resEl.innerHTML = '';
        const lunar = Astro.toLunar(w.y, w.m, w.d);
        // 年支數：子=1...亥=12。月、日都用農曆，年也跟著農曆年走
        const yp = Ganzhi.pillar(((lunar.lunarYear - 4) % 60 + 60) % 60);
        const yearNum = yp.zhiIdx + 1;
        const hourNum = Math.floor(((w.hh + 1) % 24) / 2) + 1; // 子=1
        const s1 = yearNum + lunar.month + lunar.day;
        const s2 = s1 + hourNum;
        const upperN = ((s1 - 1) % 8 + 8) % 8 + 1;
        const lowerN = ((s2 - 1) % 8 + 8) % 8 + 1;
        const method = `時間起卦（農曆${lunar.monthName}${lunar.dayName}，${yp.name}年，${Ganzhi.ZHI[(hourNum - 1) % 12]}時）`;
        divine(upperN, lowerN, s2, method, q(), resEl, w);
      });

      el.querySelector('#mh-num').addEventListener('click', () => {
        const n1 = +el.querySelector('.mh-n1').value, n2 = +el.querySelector('.mh-n2').value;
        if (!Number.isInteger(n1) || !Number.isInteger(n2) || n1 < 1 || n2 < 1) { resEl.innerHTML = '<div class="panel result"><p style="color:var(--cinnabar)">⚠ 請輸入兩個正整數</p></div>'; return; }
        const w = wf.read(el);
        if (!w) return;
        resEl.innerHTML = '';
        divine(((n1 - 1) % 8) + 1, ((n2 - 1) % 8) + 1, n1 + n2, `數字起卦（${n1}、${n2}）`, q(), resEl, w);
      });
    }
  });
})();
