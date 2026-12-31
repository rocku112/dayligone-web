/* 深度分析：跟同類路口比、誰撞誰、撞法對照、全國發現。資料在 insight/，由 insight.py 每月重算，這裡只負責講成白話。 */
window.Insight = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nf = n => Number(n).toLocaleString('en-US'), pc = (a, b) => b ? Math.round(a / b * 100) : 0, $ = id => document.getElementById(id);
  const VC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_~!#$%&()*+/:;<=>?@[]^{|}';
  const NONE = '尚未發現肇事因素', UNK = new Set(['相關跡證不足且無具體影像紀錄，當事人各執一詞，經分析後無法釐清肇事原因', '肇事逃逸未查獲，無法查明肇因', '']);
  const VAGUE = new Set(['其他不當駕車行為', '其他引起事故之疏失或行為', '恍神、緊張、心不在焉分心駕駛']);
  const MV = { 向前直行中: '直行', 左轉彎: '左轉', 右轉彎: '右轉', 迴轉或橫越道路中: '迴轉', 起步: '起步', 向左變換車道: '換車道', 向右變換車道: '換車道', '超車(含超越)': '超車', 倒車: '倒車', '等待(引擎未熄火)': '停等', '靜止(引擎熄火)': '停著', 急減速或急停止: '急煞' };
  const MW = { 步行: '走路', 奔跑: '走路', '靜立(止)': '走路', 迴轉或橫越道路中: '走路' }, KIND = { 路口交岔撞: 'x', 側撞: 's', 同向擦撞: 'p', 追撞: 'r', 對撞: 'h', 對向擦撞: 'h' };
  const SAY = { ...Object.fromEntries(Object.keys(MV).map(k => [k, MV[k]])), 步行: '步行', 奔跑: '奔跑', '靜立(止)': '站著', 迴轉或橫越道路中: '迴轉或橫越', 停車操作中: '停車中', 插入行列: '插入車列', '上、下車': '上下車', 其他: '', 不明: '', '': '' };
  // 對照得到的條文（2026-12-24 版法規逐條看過）；沒把握的不列
  const LAW = { '有號誌路口，轉彎車未讓直行車先行': '道安規則 102 條 1 項 7 款', '無號誌路口，轉彎車未讓直行車先行': '道安規則 102 條 1 項 2 款', '無號誌路口，支線道未讓幹線道先行': '道安規則 102 條 1 項 2 款', '無號誌路口，少線道未讓多線道先行': '道安規則 102 條 1 項 2 款', '無號誌路口，左方車未讓右方車先行': '道安規則 102 條 1 項 2 款', '左轉彎未依規定': '道安規則 102 條 1 項 5 款', '右轉彎未依規定': '道安規則 102 條 1 項 4 款', '闖紅燈直行': '道安規則 102 條 1 項 1 款', '車輛未依規定暫停讓行人先行': '道安規則 103 條 2、3 項', '起步時未注意安全': '道安規則 89 條 1 項 7 款', '開啟或關閉車門不當': '道安規則 112 條 6 項', '迴轉未依規定': '道安規則 106 條', '變換車道不當': '道安規則 98 條 1 項 6 款', '未保持行車安全距離': '道安規則 94 條 1 項', '未保持行車安全間隔': '道安規則 94 條 3 項', '未依規定減速': '道安規則 93 條', '倒車未依規定': '道安規則 110 條', '違反閃光號誌': '標誌標線號誌設置規則 211 條', '未依標誌或標線穿越道路': '道安規則 134 條', '穿越道路未注意左右來車': '道安規則 134 條 1 項 6 款' };
  let M, S, PAT, B, GVN; const cache = {};
  const get = async (u, j = true) => { const r = await fetch(M && M.v ? `${u}?v=${M.v}` : u); if (!r.ok) throw Error(r.status); return j ? r.json() : r.text(); };
  const roc = y => y - 1911;

  /* ---------- 每件的當事人 ---------- */
  async function act(C, n) {
    if (cache[C.id]) return cache[C.id];
    const L = (await get(`insight/act/${C.id}.txt`, false)).split('\n'); if (L[0] !== `${n}|${C.last}` || L.length !== n + 1) throw Error('對不上'); L.shift(); return cache[C.id] = L;
  }
  const parties = s => { const o = []; for (let i = 0; i + 4 <= s.length; i += 4) { const v = M.legend.v[VC.indexOf(s[i])] || '', m = S.acts[VC.indexOf(s[i + 1])] || '', d = M.legend.d[parseInt(s.slice(i + 2, i + 4), 36)] ?? ''; o.push({ v, g: GVN[VC.indexOf(s[i])], m, d, f: d === NONE ? 0 : UNK.has(d) ? -1 : 1 }); } return o; };
  const mv = p => p.g === '行人' ? MW[p.m] : MV[p.m];
  function grp8(P, type) { // 跟 insight.py 的 crash_group 同一套規則
    const D = P.filter(p => p.g !== '乘客' && p.g !== '物'), T = D.slice(0, 2), has = f => T.some(f), st = T.filter(p => mv(p) === '直行').length, k = KIND[type] || 'o';
    return has(p => p.g === '行人') ? 5 : D.length <= 1 ? 6 : has(p => mv(p) === '迴轉') ? 2 : has(p => mv(p) === '左轉') && st ? 0 : has(p => mv(p) === '右轉') && st ? 1 : k === 'r' || k === 'p' ? 4 : st === 2 && (k === 'x' || k === 's') ? 3 : 7;
  }
  const slot = h => h < 6 ? 0 : h < 9 ? 1 : h < 12 ? 2 : h < 16 ? 3 : h < 19 ? 4 : 5;

  /* ---------- 這裡跟別的路口比 ---------- */
  const lc = (() => { const f = [0]; return (n, k) => { for (let i = f.length; i <= n; i++) f[i] = f[i - 1] + Math.log(i); return f[n] - f[k] - f[n - k]; }; })();
  function binom(k, n, p) { const q = i => Math.exp(lc(n, i) + i * Math.log(p) + (n - i) * Math.log(1 - p)), a = q(k); let s = 0; for (let i = 0; i <= n; i++) { const x = q(i); if (x <= a * (1 + 1e-7)) s += x; } return Math.min(1, s); }
  function compare(rows, C, two, whole) {
    const b = B.c[C.id], n = rows.length, out = []; if (n < 5) return [];
    if (two) { // 不同鄉鎮常有同名的路口：位置散得太開就不比
      const g = rows.filter(r => r.xy), md = f => g.map(f).sort((x, y) => x - y)[g.length >> 1], y0 = md(r => r.lat), x0 = md(r => r.lon), far = g.filter(r => Math.hypot((r.lat - y0) * 110900, (r.lon - x0) * 101700) > 500);
      if (far.length >= 3 && far.length >= g.length * .15) { const ar = {}; rows.forEach(r => ar[r.area] = (ar[r.area] || 0) + 1); const L = Object.entries(ar).sort((x, y) => y[1] - x[1]).filter(x => x[0] && x[1] >= 2); return [['位置', '不只一處', L.length > 1 ? `${C.name}有好幾個同名的路口：${L.slice(0, 5).map(x => `${x[0]} ${x[1]} 件`).join('、')}${L.length > 5 ? '等' : ''}。先在上面選鄉鎮市區，再來比。` : `這些事故的位置散得很開，像是好幾個同名的路口，或位置登記得不準，所以不比。`]]; } }
    const arm = { 三岔路: '3', 四岔路: '4', 多岔路: '5' }, cnt = {}; rows.forEach(r => { const a = arm[r.f] || '0'; cnt[a] = (cnt[a] || 0) + 1; });
    const a0 = ['0', '3', '4', '5'].sort((x, y) => (cnt[y] || 0) - (cnt[x] || 0))[0], a = a0 === '0' ? '4' : a0, sig = rows.filter(r => r.g.startsWith('行車')).length / n >= .2, cl = two && b.cl[a + (sig ? 's' : 'n')], base = cl || b.all;
    const name = cl ? `${C.name}${sig ? '有紅綠燈' : '沒紅綠燈或只有閃光燈'}的${{ 3: '三岔', 4: '四岔', 5: '多岔' }[a]}路口` : `${C.name}全部事故`;
    if (cl) { const tot = cl.h.reduce((s, x) => s + x[1], 0), rk = cl.h.reduce((s, x) => s + (x[0] > n ? x[1] : 0), 0) + 1, p = rk / tot;
      out.push(['件數', p <= .05 ? '多很多' : p <= .2 ? '偏多' : p <= .6 ? '一般' : '不多', `${nf(n)} 件。${name}裡，出過 3 件以上的有 ${nf(tot)} 個，這裡約排第 ${nf(Math.min(rk, tot))}。`]); }
    const odd = (key, names, lab, ref) => { const o = Array(names.length).fill(0); rows.forEach(r => { const g = key(r); if (g >= 0) o[g]++; }); const t = ref.reduce((s, x) => s + x, 0), m = o.reduce((s, x) => s + x, 0); let best = null;
      names.forEach((nm, i) => { const p = ref[i] / t; if (o[i] < 3 || !p || o[i] / m < p * 1.25) return; const pv = binom(o[i], m, p); if (pv < .01 && (!best || pv < best.pv)) best = { i, pv, p }; });
      const top = o.indexOf(Math.max(...o)), i = best ? best.i : top;
      out.push([lab, best ? '比別處多' : o[top] / m >= ref[top] / t * 1.25 ? '還看不準' : '差不多', best ? `「${names[i]}」占 ${o[i]} 件（${pc(o[i], m)}%），${name}平均 ${Math.round(best.p * 100)}%。` : `最多的是「${names[i]}」，${o[i]} 件（${pc(o[i], m)}%），${name}平均 ${pc(ref[i], t)}%，${o[i] / m >= ref[i] / t * 1.25 ? '看起來多一些，但件數還不夠確定。' : '跟平均差不多。'}`]); };
    if (!whole && rows[0].ps) odd(r => grp8(r.ps, r.type), S.groups, '撞法', base.g);
    if (!whole) odd(r => slot(+r.t.slice(6, 8)), S.slots, '時段', base.t);
    const y1 = B.y1, cut = r => +r.t.slice(2, 4) <= B.to, y = k => rows.filter(r => +r.t.slice(0, 2) + 2000 === k && cut(r)).length, p0 = y(y1 - 1), p1 = y(y1), lab = `${roc(y1 - 1)} 年 1 到 ${B.to} 月 ${nf(p0)} 件，${roc(y1)} 年同期 ${nf(p1)} 件。`;
    if (B.odd.includes(C.name)) out.push(['變化', '不能比', `${lab}${C.name}的件數${jump(C.name)}突然跳升，原因沒查到，前後不能直接比。`]);
    else if (whole) { const ot = Object.entries(B.c).filter(([i]) => i !== C.id && !B.odd.includes(M.counties.find(c => c.id === i).name)), t = j => ot.reduce((a, x) => a + x[1].yr[j], 0); out.push(['變化', more(p0, p1), `${lab}其他縣市合起來${more(t(0), t(1))}。`]); }
    else if (p0 + p1 >= 5) { const k = b.yr[1] / b.yr[0], pv = binom(p1, p0 + p1, k / (1 + k)), up = p1 > p0 * k; out.push(['變化', pv < .05 ? (up ? '變多' : '變少') : '看不出來', lab + (pv < .05 ? `差得比平常的起伏大。${two && !up ? '不過前一年特別多的路口，隔年常常自己會掉下來。' : '也可能只是剛好，值得多看幾件。'}` : '這種差距平常就會有，不能說變多或變少。')]); }
    return out;
  }
  const more = (a, b) => { const r = Math.round((b / a - 1) * 100); return r === 0 ? '差不多' : r > 0 ? `多 ${r}%` : `少 ${-r}%`; };
  const jump = n => { const j = B.jump[n]; return j ? `${roc(j[0])} 年 ${j[1]} 月起` : '比的這段時間'; };
  function cardCompare(rows, C, two, whole, ic) {
    const L = compare(rows, C, two, whole); if (!L.length) return '';
    return `<section class="card wide ins" style="--c:var(--act)"><h3>${ic('info')}${two ? '這個路口跟同類路口比' : whole ? '兩年同期比' : '這裡跟整個縣市比'}</h3><dl class="cmp">${L.map(([k, t, s]) => `<div><dt>${k}</dt><dd><b class="tagx${/多很多|偏多|比別處多|^變多/.test(t) ? ' hi' : ''}">${t}</b><span>${esc(s)}</span></dd></div>`).join('')}</dl>${whole ? '' : `<p class="fine">沒有車流量可以對照，所以只能說事故多不多，不能說這裡比較危險。${two ? '同一個路口有時寫有紅綠燈、有時寫沒有，兩成以上寫有就當作有。' : ''}</p>`}</section>`;
  }
  const RANK = Object.fromEntries(['左轉', '右轉', '迴轉', '起步', '倒車', '換車道', '超車', '急煞', '停著', '停等', '直行', '走路'].map((m, i) => [m, i])), G6 = ['汽車', '機車', '大型車', '微電車', '自行車', '行人'];
  const keyOf = (a, b) => { const o = x => RANK[x[1]] * 10 + G6.indexOf(x[0]), sw = o(a) > o(b), [x, y] = sw ? [b, a] : [a, b]; return [`${x[0]}${x[1]}|${y[0]}${y[1]}`, sw]; };
  function cardWho(rows, ic) {
    const m = new Map(); let n2 = 0;
    for (const r of rows) { if (!r.ps) return ''; const D = r.ps.filter(p => p.g !== '乘客' && p.g !== '物'); if (D.length !== 2) continue; const [a, b] = D, x = [a.g, mv(a)], y = [b.g, mv(b)]; if (!x[1] || !y[1] || !G6.includes(x[0]) || !G6.includes(y[0])) continue; n2++;
      const [k, sw] = keyOf(x, y), e = m.get(k) || m.set(k, { n: 0, a: 0, b: 0, A: sw ? y : x, B: sw ? x : y }).get(k); e.n++; const [p, q] = sw ? [b, a] : [a, b]; e.a += p.f === 1; e.b += q.f === 1; }
    const L = [...m].sort((a, b) => b[1].n - a[1].n).slice(0, 5); if (n2 < 3) return '';
    return `<section class="card wide ins" style="--c:var(--navy2)"><h3>${ic('type')}誰撞誰<small>只有兩方的 ${nf(n2)} 件，點了看全國</small></h3><ul class="who">${L.map(([k, e]) => `<li><button type="button" data-k="pair" data-v="${esc(k)}"><span class="w1"><b>${e.A.join('')}</b> 碰 <b>${e.B.join('')}</b></span><span class="num">${e.n} 件</span><span class="w2">警察寫了肇因的：${e.A.join('')} ${e.a} 件、${e.A.join('') === e.B.join('') ? '另一方' : e.B.join('')} ${e.b} 件</span></button></li>`).join('')}</ul></section>`;
  }
  const caseParties = (ps, ic, vic, main) => `<ul class="pt">${ps.map(p => `<li>${ic(vic(p.v), 18)}<span><b>${esc(p.v)}</b>${SAY[p.m] ? ' ' + esc(SAY[p.m]) : ''}</span><em class="${p.f === 1 ? 'y' : ''}">${p.f === 1 ? esc(p.d) : p.f === 0 ? NONE : '無法釐清'}</em></li>`).join('')}${main && main !== NONE && !UNK.has(main) && !ps.some(p => p.d === main) ? `<li>${ic('why', 18)}<span><b>其他原因</b></span><em class="y">${esc(main)}</em></li>` : ''}</ul>`;

  /* ---------- 圖 ---------- */
  const stack = (sp, va, no, n) => { const f = x => (x / n * 100).toFixed(1); return `<span class="stk" role="img" aria-label="寫得出違規 ${pc(sp, n)}%，只寫籠統原因 ${pc(va, n)}%，尚未發現肇事因素或無法釐清 ${pc(no, n)}%"><i class="s1" style="width:${f(sp)}%">${pc(sp, n) >= 9 ? pc(sp, n) + '%' : ''}</i><i class="s2" style="width:${f(va)}%">${pc(va, n) >= 9 ? pc(va, n) + '%' : ''}</i><i class="s3" style="width:${f(no)}%">${pc(no, n) >= 9 ? pc(no, n) + '%' : ''}</i></span>`; };
  const key3 = '<p class="lg"><span><i class="s1"></i>寫得出哪條違規（例如闖紅燈、沒讓車）</span><span><i class="s2"></i>只寫籠統原因（恍神、其他不當駕車）</span><span><i class="s3"></i>寫「尚未發現肇事因素」或無法釐清</span></p>';
  

  /* ---------- 撞法對照 ---------- */
  const Q = { a: ['汽車', '左轉'], b: ['機車', '直行'], c: '', side: 1 };
  const cellOf = () => { const [k, sw] = keyOf(Q.a, Q.b); return [PAT[k], sw, k]; };
  // t：件數、看得出來的、甲被記、乙被記、都被記、都沒有、甲排第1、死亡、甲具體、乙具體；c：去掉件數、排第1、死亡
  const T = (t, sw) => ({ n: t[0], ok: t[1], rec: sw ? [t[3], t[2]] : [t[2], t[3]], both: t[4], none: t[5], dead: t[7], spec: sw ? [t[9], t[8]] : [t[8], t[9]] });
  const Tc = (t, sw) => ({ ok: t[0], rec: sw ? [t[2], t[1]] : [t[1], t[2]], both: t[3], none: t[4], spec: sw ? [t[6], t[5]] : [t[5], t[6]] });
  const moves = g => g === '行人' ? ['走路'] : Object.keys(RANK).filter(m => m !== '走路');
  function pairForm() {
    const o = (L, v) => L.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('');
    return `<div class="pf"><fieldset><legend>一方</legend><label for="ag">車種</label><select id="ag">${o(G6, Q.a[0])}</select><label for="am">在做什麼</label><select id="am">${o(moves(Q.a[0]), Q.a[1])}</select></fieldset><fieldset><legend>另一方</legend><label for="bg">車種</label><select id="bg">${o(G6, Q.b[0])}</select><label for="bm">在做什麼</label><select id="bm">${o(moves(Q.b[0]), Q.b[1])}</select></fieldset></div><div id="pres" aria-live="polite"></div>`;
  }
  function pairView() {
    const [e, sw] = cellOf(), A = Q.a.join(''), Bn = Q.b.join(''), same = A === Bn, nm = same ? [A + '（警察列第 1 的）', '另一方'] : [A, Bn], who = same ? '另一方' : Bn;
    if (!e) return $('pres').innerHTML = `<section class="card none"><p><b>${esc(A)}碰${esc(Bn)}，全國不到 30 件，太少不算。</b></p><p>換一個動作或車種看看。</p></section>`;
    const t = T(e.t, sw), cn = Q.c === '' ? null : M.counties[+Q.c].name, ct = Q.c !== '' && e.c[Q.c] ? Tc(e.c[Q.c], sw) : null, cs = [e['d' + (sw ? 2 : 1)], e['d' + (sw ? 1 : 2)]];
    const rowS = (lab, x, i) => `<div class="sr"><span>${esc(lab)}<small>${nf(x.ok)} 件</small></span>${stack(x.spec[i], x.rec[i] - x.spec[i], x.ok - x.rec[i], x.ok)}</div>`;
    const KN = { x: '路口交叉撞', s: '側撞', p: '同向擦撞', r: '追撞', h: '對撞或對向擦撞', o: '其他或沒寫清楚' }, ks = Object.entries(e.k).map(([k, v]) => [KN[k], T(v, sw)]).sort((a, b) => b[1].n - a[1].n);
    const cl = Object.entries(e.c || {}).map(([i, v]) => [M.counties[+i].name, Tc(v, sw)]).filter(x => x[1].ok >= 50).sort((a, b) => b[1].rec[Q.side] / b[1].ok - a[1].rec[Q.side] / a[1].ok);
    let h = `<div class="ttl"><h2>${esc(A)} 碰 ${esc(Bn)}</h2><p>全國 ${nf(t.n)} 件，${t.dead ? `${nf(t.dead)} 人當場或 24 小時內死亡` : '沒有人當場或 24 小時內死亡'}</p></div>`;
    h += `<p class="lead">${esc(who)}：每 100 件有 <b>${pc(t.rec[1], t.ok)}</b> 件被警察寫了肇因，其中寫得出哪條違規的 <b>${pc(t.spec[1], t.ok)}</b> 件；兩邊都被寫了肇因的有 <b>${pc(t.both, t.ok)}</b> 件。${ct ? `${cn}是 ${pc(ct.rec[1], ct.ok)} 件和 ${pc(ct.spec[1], ct.ok)} 件。` : cn ? `${cn}這種撞法不到 20 件，不比。` : ''}</p>`;
    h += `<section class="card ins" style="--c:var(--act)"><h3>警察在兩邊各寫了什麼</h3><div class="pad">${[0, 1].map(i => `<h4>${esc(nm[i])}</h4>${rowS('全國', t, i)}${ct ? rowS(cn, ct, i) : ''}`).join('')}${key3}<p class="fine">雙方都寫「尚未發現肇事因素」或無法釐清的占 ${(t.none / t.ok * 100).toFixed(1)}%，不是說兩邊都沒錯。這是到場警察的初步登記，不是肇責比例，也不是鑑定結果。乘客的肇因（例如開車門）不算在兩邊裡。</p></div></section>`;
    h += `<div class="cols">${[0, 1].map(i => `<section class="card" style="--c:${i ? '#a9521f' : 'var(--navy2)'}"><h3>${esc(nm[i])}最常被寫的肇因</h3><ol class="cz2">${cs[i].map(([d, n]) => `<li><span class="r"><span>${esc(d)}${LAW[d] ? `<small>${LAW[d]}</small>` : ''}</span><span class="num">${pc(n, t.ok)}%</span></span><span class="t"><i style="width:${n / Math.max(cs[0][0]?.[1] || 1, cs[1][0]?.[1] || 1) * 100}%"></i></span></li>`).join('')}</ol></section>`).join('')}</div>`;
    
    h += `<section class="card ins" style="--c:var(--gold)"><h3 class="dk">怎麼碰上的</h3><div class="scroll"><table><thead><tr><th>碰撞方式</th><th>件數</th><th>${esc(nm[0])}<br>被寫肇因</th><th>${esc(nm[1])}<br>被寫肇因</th></tr></thead><tbody>${ks.map(([k, x]) => `<tr><th scope="row">${k}</th><td class="num">${nf(x.n)}</td><td class="num">${pc(x.rec[0], x.ok)}%</td><td class="num">${pc(x.rec[1], x.ok)}%</td></tr>`).join('')}</tbody></table></div></section>`;
    $('pres').innerHTML = h;
  }
  function pairTab(root) {
    root.innerHTML = pairForm(); pairView();
    root.onchange = e => { const v = e.target.value, id = e.target.id; if (id === 'ag') { Q.a = [v, moves(v).includes(Q.a[1]) ? Q.a[1] : v === '行人' ? '走路' : '直行']; } else if (id === 'am') Q.a[1] = v; else if (id === 'bg') Q.b = [v, moves(v).includes(Q.b[1]) ? Q.b[1] : v === '行人' ? '走路' : '直行']; else if (id === 'bm') Q.b[1] = v; else if (id === 'pcs') Q.c = v; else return; pairTab(root); $(id).focus(); };
    root.onclick = e => { const b = e.target.closest('[data-side]'); if (b) { Q.side = +b.dataset.side; pairView(); root.querySelector(`[data-side="${Q.side}"]`).focus(); } };
  }

  /* ---------- 全國發現 ---------- */
  
  const line2 = (a, b, l0, l1) => { const W = 640, H = 230, L = 64, R = 82, max = Math.ceil(Math.max(...a, ...b) / 500) * 500, x = i => L + i * (W - L - R) / 11, y = v => H - 28 - v / max * (H - 48), p = s => s.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join('');
    return `<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${l0}和${l1}每個月的件數">${[0, max / 2, max].map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gd"/><text x="${L - 7}" y="${y(v) + 5}" text-anchor="end">${nf(v)}</text>`).join('')}${[0, 2, 4, 6, 8, 10].map(i => `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${i + 1}月</text>`).join('')}<path d="${p(a)}" class="l0"/><path d="${p(b)}" class="l1"/><text x="${x(a.length - 1) + 9}" y="${y(a.at(-1)) + 5}">${l0}</text><text x="${x(b.length - 1) + 9}" y="${y(b.at(-1)) + 5}" class="b">${l1}</text>${b.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" class="d1"><title>${l1} ${i + 1} 月 ${nf(v)}</title></circle>`).join('')}${a.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="4" class="d0"><title>${l0} ${i + 1} 月 ${nf(v)}</title></circle>`).join('')}</svg>`; };
  const pairBars = (L, u) => { const max = Math.max(...L.flatMap(x => [x[1], x[2]])); return `<div class="pb">${L.map(([k, a, b, la, lb]) => `<div><b>${esc(k)}</b><span class="r2"><small>${la}</small><i class="a" style="width:${a / max * 70}%"></i><em class="num">${u(a)}</em></span><span class="r2"><small>${lb}</small><i class="b" style="width:${b / max * 70}%"></i><em class="num">${u(b)}</em></span></div>`).join('')}</div>`; };
  const hr = h => h < 6 ? `凌晨 ${h} 點` : h < 12 ? `早上 ${h} 點` : h === 12 ? '中午 12 點' : h < 18 ? `下午 ${h - 12} 點` : `晚上 ${h - 12} 點`;
  function findings(root) {
    const s = S, b = s.base, y0 = roc(b.y1 - 1), y1 = roc(b.y1), to = b.to, L = [], g = k => { const [x, sw] = [PAT[k], false]; return T(x.t, sw); };
    const pks = ['汽車左轉|機車直行', '汽車右轉|機車直行', '機車左轉|機車直行', '機車右轉|機車直行', '機車左轉|汽車直行', '汽車迴轉|機車直行', '汽車起步|機車直行', '汽車換車道|機車直行', '汽車倒車|機車直行'].filter(k => PAT[k]), t0 = g(pks[0]);
    L.push(['直行的那一方，也常被警察寫上肇因', `汽車左轉撞到直行機車的 ${nf(t0.n)} 件裡，左轉汽車 ${pc(t0.rec[0], t0.ok)}% 被警察寫了肇因，直行機車也有 ${pc(t0.rec[1], t0.ok)}%。不過機車那邊常只寫籠統原因，寫得出哪條違規的是 ${pc(t0.spec[1], t0.ok)}%。`,
      `<h4>警察在直行那一方寫了什麼</h4>${pks.map(k => { const x = g(k), [p, q] = k.split('|'); return `<button type="button" class="sr go" data-pair="${esc(k)}"><span>${p}<small>碰${q}，${nf(x.n)} 件</small></span>${stack(x.spec[1], x.rec[1] - x.spec[1], x.ok - x.rec[1], x.ok)}</button>`; }).join('')}${key3}`,
      '看警察登記的肇因時，別只看有沒有寫，要看寫的是哪條違規，還是籠統的一句。點一列可以看那種撞法的細節。', '「籠統原因」是只寫恍神分心、其他不當駕車或其他疏失。只算剛好兩個當事人的事故。這是到場警察的初步登記，不是肇責比例。']);
    
    const e = s.ebike, teen = e.age.find(x => x[0].startsWith('14')), inc = e.tot[1] - e.tot[0], kd = e.kid;
    L.push([`微型電動二輪車的事故，一年${more(e.tot[0], e.tot[1])}`, `${y0} 年 1 到 ${to} 月 ${nf(e.tot[0])} 輛，${y1} 年同期 ${nf(e.tot[1])} 輛，${e.up[1]} 個縣市有 ${e.up[0]} 個變多。多出來的有 ${pc(teen[2] - teen[1], inc)}% 是 14 到 17 歲。就是一般說的電動自行車，最快時速 25 公里以下的那種。`,
      `${line2(e.m[b.y1 - 1], e.m[b.y1], y0 + ' 年', y1 + ' 年')}<h4>騎的人幾歲</h4>${pairBars(e.age.map(a => [a[0], a[1], a[2], y0, y1]), nf)}`,
      `家裡有國中、高中生騎微電車的，要多留意。未滿 14 歲依法不能騎（處罰條例 72 條之 2），${y1} 年 1 到 ${to} 月還是有 ${nf(e.age[0][2])} 輛。`, `17 歲以下騎普通重型機車出事的同時從 ${nf(kd[1][0])} 變成 ${nf(kd[1][1])}，兩種加起來${more(kd[0][0] + kd[1][0], kd[0][1] + kd[1][1])}，可能是從機車換過來，也可能是同樣的車換了登記的名稱，這份資料分不出來。腳踏車和電動輔助自行車沒有變少。`]);
    const d = s.dark, dr = d.ped[1] / d.ped[0];
    L.push([`同樣是傍晚，天黑的日子撞到行人的約是 ${dr.toFixed(1)} 倍`, `只比下午 5 點 45 分到 6 點半：天還亮的 ${d.days[0]} 天，平均每天 ${d.ped[0]} 件有行人；同一個鐘點已經天黑的 ${d.days[1]} 天，每天 ${d.ped[1]} 件。`,
      pairBars([['有行人的事故', d.ped[0], d.ped[1], '天亮', '天黑'], ['有腳踏車或微電車的事故', d.bike[0], d.bike[1], '天亮', '天黑']], v => v.toFixed(1)) + `<p class="mini">全部事故同一段時間是每天 ${d.all[0]} 件對 ${d.all[1]} 件，只多 ${Math.round((d.all[1] / d.all[0] - 1) * 100)}%。</p>`,
      '冬天傍晚走路或騎車，穿亮一點、過馬路多看一眼。查到的「有照明未開啟」多半只是白天，不代表路燈壞掉。', `天黑的日子多在冬天，季節也會有影響：中午同一段時間，這些日子行人事故本來就多 ${Math.round((d.noon[1] / d.noon[0] - 1) * 100)}%，扣掉後大約還有 ${(dr / (d.noon[1] / d.noon[0])).toFixed(1)} 倍。`]);
    const r = s.rtm;
    L.push([`${y0} 年最常出事的路口，${y1} 年自己會往下掉`, `${y0} 年 1 到 ${to} 月最多事故的 100 個路口，${y1} 年同期${more(r.top[0], r.top[1])}，${r.down} 個變少。但倒過來挑 ${y1} 年最多的 100 個，回頭看 ${y0} 年也${more(r.back[1], r.back[0])}。`,
      pairBars([[`${y0} 年前 100 名`, r.top[0], r.top[1], y0, y1], [`${y1} 年前 100 名`, r.back[0], r.back[1], y0, y1]], v => nf(v) + ' 件'),
      '挑最多的來看，隔一年本來就會少一截，不能當成改善，也不能拿一年暴增就說路口變危險。查路口時的「變化」那一行，只看差距有沒有超過平常的起伏，特別多的路口隔年還是可能自己掉下來。', `${b.odd.length + s.low.length ? `不含${[...b.odd, ...s.low].join('、')}，因為有幾個月的件數異常。` : ''}兩個前 100 名裡有 ${r.still} 個是同一批路口。`]);
    const f = s.fatal, fm = Math.max(...f.map(x => x[6])), old = s.old, H = s.heat, HM = Math.max(...H.n.flatMap((q, k) => q.map(v => v / H.days[k]))), rn = f.find(x => x[0] === '下雨'), hs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], nt = hs.map(i => H.n.reduce((a, q) => a + q[i], 0)), xt = hs.map(i => H.x.reduce((a, q) => a + q[i], 0)), wk = hs.map(i => xt[i] / nt[i] * 1000), pk = nt.indexOf(Math.max(...nt)), wp = wk.indexOf(Math.max(...wk));
    L.push([`${hr(pk)}最常出事，${hr(wp)}一出事最要命`, `每 1,000 件事故，${hr(wp)}有 ${wk[wp].toFixed(0)} 件有人當場或 24 小時內死亡，${hr(pk)}是 ${wk[pk].toFixed(1)} 件。有 65 歲以上的人的事故占 ${Math.round(old[0] * 100)}%，卻占了死亡的 ${Math.round(old[1] * 100)}%。`,
      `<h4>一週裡什麼時候最常出事（平均每小時件數）</h4><div class="heat" role="img" aria-label="星期和小時的事故件數，平日上下班時間最多">${['一', '二', '三', '四', '五', '六', '日'].map((w, k) => `<b>${w}</b>${H.n[k].map((v, i) => { const q = v / H.days[k]; return `<i style="--v:${(q / HM * 100).toFixed(0)}%" title="星期${w} ${i} 點，平均 ${q.toFixed(1)} 件"></i>`; }).join('')}`).join('')}<b></b>${hs.map(i => `<span>${i % 3 ? '' : i}</span>`).join('')}</div><p class="lg2"><span>少</span><i></i><span>多，最深是每小時約 ${Math.round(HM)} 件</span></p><h4>跟沒有這個條件的事故比，有人死亡的機會約是幾倍（已扣掉其他條件的影響）</h4><div class="or">${f.map(x => `<div><span>${esc(x[0])}<small>${nf(x[1])} 件</small></span><span class="ot"><u style="left:${1 / fm * 100}%"></u><s style="left:${x[5] / fm * 100}%;width:${(x[6] - x[5]) / fm * 100}%"></s><i style="left:${x[4] / fm * 100}%"></i></span><em class="num">${x[4].toFixed(1)} 倍</em></div>`).join('')}</div><p class="mini">直線是 1 倍，表示沒有差別。橫線越長越不確定，碰到直線就是看不出差別。</p>`,
      '有大型車、有行人、有長輩、半夜或速限高的路段，有人死亡的比例比較高，經過時多留意。', `只算當場或 24 小時內死亡，30 日內死亡的不在內。這是關聯，不是原因。下雨是 ${rn[4].toFixed(1)} 倍，部分因為雨天多了很多機車滑倒的輕傷，不代表雨天比較安全。`]);
    for (let i = L.length; i--;) if (!s.hold[i]) L.splice(i, 1); // 這個月的數字撐不住的說法不顯示
    root.innerHTML = `<div class="ttl"><h2>${nf(b.n)} 件事故，看出 ${L.length} 件事</h2><p>${roc(+b.first.slice(0, 4))} 年 1 月到 ${roc(+('20' + b.last.slice(0, 2)))} 年 ${+b.last.slice(2, 4)} 月 ${+b.last.slice(4, 6)} 日，最近一兩個月還沒登完；比兩年時都只比 1 到 ${to} 月</p></div>`
      + L.map((x, i) => `<section class="find" id="f${i + 1}"><h3>${esc(x[0])}</h3><p class="lead">${esc(x[1])}</p><div class="pad">${x[2]}</div><p class="use"><b>用得到的地方</b>${esc(x[3])}</p><p class="fine">${esc(x[4])}</p></section>`).join('')
      + `<section class="find"><h3>查過、但沒有放上來的</h3><ul class="skip"><li><b>縣市危險排行：</b>沒有全國的路口車流量，只能說件數，不能排危險。</li>${b.odd.map(c => `<li><b>${esc(c)}事故暴增：</b>${jump(c)}件數突然跳升，跟前一年同月比，事故${more(s.jump[c][2], s.jump[c][3])}，死亡 ${s.jump[c][4]} 人變 ${s.jump[c][5]} 人，原因沒查到。</li>`).join('')}<li><b>有沒有紅綠燈的比較：</b>常出事的 ${s.sigmix[1]} 個路口裡，有 ${s.sigmix[0]} 個自己的登記就前後不一，有時寫有、有時寫無。</li></ul></section>`;
    
    root.onclick = e => { const b = e.target.closest('[data-pair]'); if (b) openPair(b.dataset.pair); };
  }
  let go = () => {};
  function openPair(k) { const [a, b] = k.split('|'), sp = s => { const g = G6.find(x => s.startsWith(x)); return [g, s.slice(g.length)]; }; Q.a = sp(a); Q.b = sp(b); Q.side = 1; go('pair', true); }
  async function init(meta) {
    M = meta; [S, PAT, B] = await Promise.all(['sum', 'pat', 'bench'].map(f => get(`insight/${f}.json`))); GVN = S.vg; if (GVN.length !== M.legend.v.length) throw Error('代碼表對不上'); return S;
  }
  return { init, act, parties, cardCompare, cardWho, caseParties, pairTab, findings, openPair, onGo: f => go = f, setCounty: i => { if (Q.c === '' || !Q.touched) Q.c = String(i); }, get ready() { return !!S; }, _t: { grp8, compare, binom, keyOf, Q } };
})();
