/* 暮卜先知 · 詳細分析的共用外框
 * 每個占法的內容在 js/deep/<占法>.js，這裡只管排版、目錄和判斷問的是哪一類事。 */
const Deep = (() => {
  // 從使用者打的問題猜是哪一類；猜不出來回傳 ''，不硬猜
  const TOPIC = [
    ['lost', /找.*(不到|回來|東西)|遺失|不見了|掉在|弄丟/],
    ['law', /官司|訴訟|告我|被告|提告|調解|和解|法院|開庭|糾紛/],
    ['study', /考試|考上|考得|證照|讀書|學測|指考|研究所|錄取|升學|論文|檢定/],
    ['health', /健康|身體|生病|看醫生|手術|開刀|睡不|失眠|懷孕|復原|減肥|瘦/],
    ['love', /感情|喜歡|交往|復合|分手|告白|桃花|對象|結婚|婚姻|離婚|曖昧|男友|女友|老公|老婆|先生|太太|另一半|約會|緣分/],
    ['career', /工作|事業|升遷|轉職|離職|跳槽|面試|老闆|主管|同事|公司|專案|創業|應徵|職位|開店/],
    ['wealth', /錢|財|投資|股票|基金|買房|賣房|貸款|借|薪水|生意|獎金|收入|獲利|合夥/],
    ['travel', /出國|旅行|旅遊|出遊|搬家|出差|行程/]
  ];
  const NAME = { career: '工作', love: '感情', wealth: '財運', health: '健康', study: '考試', law: '糾紛', lost: '找東西', travel: '出行' };
  const topic = (q) => { const t = String(q || ''); const m = TOPIC.find(x => x[1].test(t)); return m ? m[0] : ''; };

  // 五行關係，站在 a 的角度看 b
  const CYC = '木火土金水';
  const rel = (a, b) => ['same', 'gives', 'beats', 'beaten', 'gets'][(CYC.indexOf(b) - CYC.indexOf(a) + 5) % 5];

  // sections：[{ h 標題, why 依據（看盤上哪裡）, p 段落（字串或陣列）, li 條列, ask 這段就是他問的, key 短名（目錄用） }]
  // 空的段落自動略過；文字要先跳脫過才傳進來
  function html(sections, opts = {}) {
    const arr = (x) => (Array.isArray(x) ? x : [x]).filter(Boolean);
    const list = sections.filter(s => s && (arr(s.p).length || arr(s.li).length));
    if (!list.length) return '';
    const ord = [...list.filter(s => s.lead), ...list.filter(s => !s.lead && s.ask), ...list.filter(s => !s.lead && !s.ask)];
    return `<section class="dp"><h4 class="dp-t">${opts.title || '詳細分析'}</h4>
      ${ord.length > 3 ? `<div class="dp-nav" role="group" aria-label="跳到段落">${ord.map((s, i) => `<button type="button" data-dp="${i}">${s.key || s.h}</button>`).join('')}</div>` : ''}
      ${ord.map(s => `<div class="dp-s${s.ask ? ' ask' : ''}" tabindex="-1"><h5>${s.h}${s.ask ? '<span class="dp-ask">你問的</span>' : ''}</h5>
        ${s.why ? `<p class="dp-why">看這裡：${s.why}</p>` : ''}
        ${arr(s.p).map(t => `<p>${t}</p>`).join('')}
        ${arr(s.li).length ? `<ul>${arr(s.li).map(t => `<li>${t}</li>`).join('')}</ul>` : ''}</div>`).join('')}
      ${opts.note ? `<p class="muted dp-note">${opts.note}</p>` : ''}</section>`;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-dp]'); if (!b) return;
    const s = b.closest('.dp').querySelectorAll('.dp-s')[+b.dataset.dp]; if (!s) return;
    s.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    s.focus({ preventScroll: true });
  });
  // 各占法的分析文字很長，進到那一頁才載；有些占法會借用別的占法的表
  const USES = { combo: ['ziwei'], liuyao: ['meihua'], meihua: ['liuyao'], namematch: ['naming'], fortune: ['almanac'], zeri: ['almanac'] };
  const NONE = ['history', 'report'], got = {};
  const file = (id) => got[id] || (got[id] = window.Deep && Deep[id] ? Promise.resolve() : new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = `js/deep/${id}.js`;
    s.onload = ok; s.onerror = () => { delete got[id]; s.remove(); no(new Error(id)); };
    document.head.appendChild(s);
  }));
  const ready = (id) => NONE.includes(id) || [id, ...(USES[id] || [])].every(x => Deep[x]);
  const load = (id) => ready(id) ? Promise.resolve() : Promise.all([id, ...(USES[id] || [])].map(file));
  return { html, topic, rel, NAME, load, ready };
})();
window.Deep = Deep;
