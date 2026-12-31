{
const { norm, matcher, base } = AccidentCore, $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = n => Number(n).toLocaleString('en-US');
const VC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_~!#$%&()*+/:;<=>?@[]^{|}', b36 = s => parseInt(s, 36);
const ymd = t => `${+t.slice(0, 2) + 89}/${t.slice(2, 4)}/${t.slice(4, 6)}`; // 25 → 民國 114
const zh = t => `${+t.slice(0, 2) + 89} 年 ${+t.slice(2, 4)} 月`, zhd = t => `${zh(t)} ${+t.slice(4, 6)} 日`;
const KEY = 'dayligone-crash';
let M, C, D = null, token = 0, view = null, shown = 20;

/* ---------- 圖示 ---------- */
const P = {
  crash: 'M3 15l2-6a2 2 0 0 1 2-1h5l3 4h3a3 3 0 0 1 3 3v3h-3a2.500 2.500 0 0 1-5 0H9.500a2.500 2.500 0 0 1-5 0H3zM18 2l1 3 3-1-2 3 2 2h-3l-1 2-1-3-3 0 2-2z',
  cal: 'M6 2h2v2h8V2h2v2h3v18H3V4h3zM5 10v10h14V10z', dead: 'M1 10.500h5L9.500 2l4.700 15 2-6.500H23v3h-4.700L14.500 23 9.400 9.500 8 13.500H1z',
  hurt: 'M4 4h16v16H4zM10.500 7v3.500H7v3h3.500V17h3v-3.500H17v-3h-3.500V7z', run: 'M13 2l-9 12h6l-2 8 10-13h-6z',
  why: 'M12 2L1 21h22zM11 9h2v6h-2zM11 17h2v2h-2z', type: 'M12 2l2 6 6-3-3 6 5 3-6 1 1 7-5-5-5 5 1-7-6-1 5-3-3-6 6 3z',
  x: 'M9 2h6v7h7v6h-7v7H9v-7H2V9h7z', list: 'M4 5h3v3H4zM9 5h12v3H9zM4 11h3v3H4zM9 11h12v3H9zM4 17h3v3H4zM9 17h12v3H9z',
  pin: 'M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 4.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM11 6.500h2v2h-2zM11 10.500h2v7h-2z',
  car: 'M5 7l-2 5v7h3v-2h12v2h3v-7l-2-5zm1.500 2h11l1 3h-13zM7 13a1.300 1.300 0 1 1 0 2.600A1.300 1.300 0 0 1 7 13zm10 0a1.300 1.300 0 1 1 0 2.600A1.300 1.300 0 0 1 17 13z',
  moto: 'M5 12a4 4 0 1 0 4 4h3l4-5 .8 1.500A4 4 0 1 0 19 12l-2.500-6H13v2h2l1 2-4 4H9l-2-4H3v2h2zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm14 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  truck: 'M1 5h13v11h-3a3 3 0 0 0-6 0H1zM15 8h4l4 5v3h-2a3 3 0 0 0-6 0zM8 14.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm10 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  bike: 'M5 11a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm14-2a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM9 5h4l2 5h3v2h-4.300L12.500 9 10 12l3 3v5h-2v-4l-4-4z',
  walk: 'M13 1.500a2.200 2.200 0 1 1 0 4.400 2.200 2.200 0 0 1 0-4.400zM10 7h4l2 4 3 1-1 2-4-1-1 3 3 7h-2.500L11 17l-2 6H6.500L9 13l-2 2-2 3-1.500-1.500L6 12z',
};
const ic = (k, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${P[k]}"/></svg>`;
const vic = n => /機車|重機|重型/.test(n) ? 'moto' : /貨車|聯結|曳引|客運|公車|大客|遊覽|拖車/.test(n) ? 'truck' : /自行車|慢車|微型|人力車|行動運具/.test(n) ? 'bike' : /行人|輔助|其他人|^人/.test(n) ? 'walk' : 'car';

/* ---------- 載入一個縣市 ---------- */
async function getText(url, onByte) {
  const r = await fetch(url, url === 'meta.json' ? { cache: 'no-cache' } : {}); if (!r.ok) throw Error(r.status);
  if (!r.body || !onByte) return r.text();
  const rd = r.body.getReader(), dec = new TextDecoder(); let s = '', n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; n += value.length; onByte(n); s += dec.decode(value, { stream: true }); }
  return s + dec.decode();
}
async function load(id) {
  const my = ++token; C = M.counties.find(c => c.id === id) || null; D = null; view = null; lock(true);
  if (!C) { home(); return false; }
  $('county').value = C.id; $('res').innerHTML = ''; $('load').hidden = false; $('loadb').parentNode.hidden = false; $('loadb').style.width = '0';
  $('loadt').textContent = `載入${C.name}的 ${nf(C.n)} 件事故`;
  $('area').innerHTML = '<option value="">不限</option>' + C.areas.map((a, i) => [a, i]).sort((a, b) => a[0].localeCompare(b[0], 'zh-Hant')).map(([a, i]) => `<option value="${i}">${esc(a)}</option>`).join('');
  $('cinfo').innerHTML = `<span><b>${esc(C.name)} ${nf(C.n)} 件</b></span><span>${zh(C.first)}到 ${zhd(C.lastA2)}</span><span class="warn">約 ${C.noRoad}% 沒寫路名（只寫村里門牌、橋或地標），用路名查不到</span><span>最近一兩個月可能還沒登錄完（從件數推論）</span>`;
  try {
    const [txt, roads] = await Promise.all([getText(`data/${C.id}.txt?v=${M.v}`, n => { if (my === token) $('loadb').style.width = Math.min(100, n / C.bytes * 100) + '%'; }), getText(`data/${C.id}-roads.json?v=${M.v}`).then(JSON.parse)]);
    if (my !== token) return false;
    const lines = txt.split('\n').slice(1).filter(Boolean), cache = new Map();
    const N = lines.length, place = new Array(N), area = new Int16Array(N), lat = new Int32Array(N), lon = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      const f = lines[i].split(','); let p = cache.get(f[2]); if (p === undefined) cache.set(f[2], p = norm(f[2]));
      place[i] = p; area[i] = +f[1]; lat[i] = +f[9]; lon[i] = +f[10];
    }
    if (N !== C.n) throw Error('件數不對'); // 只抓到一半，或抓到的不是資料
    const ps = IN ? await Insight.act(C, N).catch(() => null) : null; if (my !== token) return false;
    D = { lines, place, area, lat, lon, roads, ps }; $('load').hidden = true; lock(false); return true;
  } catch (e) {
    if (my === token) { $('loadt').textContent = `${C.name}的資料沒載入成功，請重新整理頁面再試。`; $('loadb').parentNode.hidden = true; }
    return false;
  }
}
const tally = a => [...a.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())];
const row = i => {
  const f = D.lines[i].split(','), e = f[5];
  return { i, t: f[0], a1: f[0].endsWith('!'), area: C.areas[f[1]] || '', place: f[2], dead: +f[3] || 0, hurt: +f[4] || 0,
    w: M.legend.w[b36(e[0])], l: M.legend.l[b36(e[1])], f: M.legend.t[b36(e[2])], p: M.legend.p[b36(e[3])], g: M.legend.g[b36(e[4])], type: M.legend.b[b36(e[5])], sp: e.slice(6),
    cause: M.legend.d[b36(f[6])], veh: tally([...f[7]].map(c => M.legend.v[VC.indexOf(c)])), ps: D.ps ? Insight.parties(D.ps[i]) : null, run: f[8] === '1', lat: f[9] / 1e5, lon: f[10] / 1e5, xy: f[9] !== '' };
};
const inArea = i => $('area').value === '' || D.area[i] === +$('area').value;
const top = (rows, f, n) => { const m = new Map(); for (const r of rows) for (const k of [].concat(f(r))) m.set(k, (m.get(k) || 0) + 1); return [...m].sort((a, b) => b[1] - a[1]).slice(0, n); };

/* 跟這條路寫在一起的其他路 */
function partners(q, idx) {
  const q0 = base(q), names = [...new Set(D.roads.map(r => base(r[0])))].filter(n => !n.startsWith(q0) && !q0.startsWith(n)).sort((a, b) => b.length - a.length), m = new Map(), seen = new Map();
  for (const i of idx) {
    let p = D.place[i], g = seen.get(p);
    if (!g) { g = []; let s = p.split(q0).join('#'); if (/[/、與及和近]|(路|街|道|線)口/.test(p)) for (const n of names) if (s.includes(n)) { g.push(n); s = s.split(n).join('#'); } seen.set(p, g); }
    for (const n of g) m.set(n, (m.get(n) || 0) + 1);
  }
  // 件數用跟查詢一樣的算法重算，點進去才會一致
  return [...m].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([n]) => { const f = matcher(n, D.roads); return [n, idx.reduce((c, i) => c + (f(D.place[i]) ? 1 : 0), 0)]; }).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
}

/* ---------- 還沒選縣市：全國 ---------- */
const lock = off => { for (const k of ['r1', 'r2', 'area', 'go']) $(k).disabled = off; };
function mark() { for (const b of document.querySelectorAll('.clr')) { const e = $(b.dataset.c), v = e.value !== ''; b.hidden = !v || e.disabled; b.parentNode.classList.toggle('on', v); } }
function home() {
  const sum = f => M.counties.reduce((a, c) => a + f(c), 0), Y = M.years, max = Math.max(...M.counties.map(c => c.n));
  const st = (lab, n, c, i, g) => `<div class="st${g ? ' g' : ''}${i === 'cal' ? ' yr' : ''}" style="--c:${c}"><span class="num">${nf(n)}</span><span>${lab}</span>${ic(i, 76)}</div>`;
  $('county').value = $('area').value = $('r1').value = $('r2').value = ''; $('area').innerHTML = '<option value="">不限</option>'; $('load').hidden = true; $('cinfo').innerHTML = ''; mark();
  try { localStorage.removeItem(KEY); } catch {}
  $('res').innerHTML = `<div class="ttl"><h2>全國</h2><p>先選縣市，再找路名或路口</p></div><div class="stats all${Y.length > 2 ? ' many" style="--y:' + Y.length : ''}">`
    + st('總件數', sum(c => c.n), 'var(--terra)', 'crash') + Y.map(y => st(y + ' 年', sum(c => c.years[y] || 0), 'var(--navy2)', 'cal')).join('')
    + st('死亡（人）', sum(c => c.dead), '#7E2F1B', 'dead') + st('受傷（人）', sum(c => c.hurt), 'var(--gold)', 'hurt', 1) + st('肇逃（件）', sum(c => c.run), 'var(--green)', 'run')
    + `</div><p class="note">${ic('info')}<span>人和車多的縣市件數本來就多，不能直接拿來比哪裡危險。</span></p><section class="card wide" style="--c:var(--act)"><h3>${ic('pin')}各縣市<small>點了看那個縣市</small></h3>${bars('county', M.counties.map(c => [c.name, c.n]), max)}</section>`;
}

/* ---------- 查詢 ---------- */
function run(scroll) {
  mark(); if (!D) return; closers.forEach(f => f()); // 先收起建議，捲動位置才會對
  const raw = [$('r1').value.trim(), $('r2').value.trim()].filter(Boolean), qs = raw.map(norm);
  try { localStorage.setItem(KEY, JSON.stringify({ c: C.id, a: $('area').value, r1: $('r1').value, r2: $('r2').value })); } catch {}
  shown = 20; const all = [];
  if (!qs.length) { for (let i = 0; i < D.lines.length; i++) if (inArea(i)) all.push(i); view = { qs, raw, idx: all, near: [], add: false, flt: null, over: [] }; }
  else {
    const ms = qs.map(q => matcher(q, D.roads)), idx = [], other = [], lname = new Set(); let loose = 0;
    for (let i = 0; i < D.lines.length; i++) {
      if (!inArea(i)) continue;
      const k = ms.map(m => m(D.place[i])); if (k.includes(0)) continue;
      if (k.includes(3)) { if (qs.length === 2) other.push(i); continue; }
      if (k.includes(2)) { loose++; k.forEach((x, j) => x === 2 && lname.add(ms[j].bare)); if (qs.length === 1) continue; } // 整條路不算沒寫段的，路口才算
      idx.push(i);
    }
    let adj = 0; // 路口剛好在兩段交界：寫成別的段、位置在 100 公尺內的一起算
    if (qs.length === 2 && idx.length && other.length) { const c = centre(idx), add = other.filter(i => dist2(c, i) <= 1e4); adj = add.length; idx.push(...add); idx.sort((a, b) => a - b); }
    view = { qs, raw, idx, near: [], add: false, flt: null, over: [...new Set(ms.flatMap(m => m.other))], loose, lname: [...lname], adj };
    view.over = view.over.filter(o => D.place.some((p, i) => inArea(i) && p.includes(o)));
    if (qs.length === 2 && idx.length) near(); 
  }
  view.pt = qs.length === 1 ? partners(qs[0], view.idx) : [];
  draw(); if (scroll) $('res').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}
const mid = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const centre = idx => { const g = idx.filter(i => D.lat[i]); return g.length ? [mid(g.map(i => D.lat[i])), mid(g.map(i => D.lon[i]))] : null; };
const dist2 = (c, i) => { if (!c || !D.lat[i]) return Infinity; const y = (D.lat[i] - c[0]) * 1.11, x = (D.lon[i] - c[1]) * 1.113 * Math.cos(c[0] / 1e5 * Math.PI / 180); return x * x + y * y; }; // 公尺平方
function near() {
  const c = centre(view.idx), have = new Set(view.idx);
  for (let i = 0; i < D.lines.length; i++) if (!have.has(i) && inArea(i) && dist2(c, i) <= 2500) view.near.push(i);
}
const FT = { dead: ['有人死亡', r => r.dead > 0], hurt: ['有人受傷', r => r.hurt > 0], run: ['肇事逃逸', r => r.run] };
const fltFn = () => { const f = view.flt; return !f ? () => true : f[0] === 'cause' ? r => r.cause === f[1] : f[0] === 'type' ? r => r.type === f[1] : FT[f[0]][1]; };
const on = (a, b) => view.flt && view.flt[0] === a && (b === undefined || view.flt[1] === b);
function bars(kind, arr, max) {
  return '<div class="bars">' + arr.map(([k, n]) => `<button type="button" data-k="${kind}" data-v="${esc(k)}" ${kind === 'road' || kind === 'county' ? '' : `aria-pressed="${!!on(kind, k)}"`}><span class="r"><span>${esc(k)}</span><span class="num">${nf(n)}</span></span><span class="t" style="display:block"><i style="width:${n / max * 100}%"></i></span></button>`).join('') + '</div>';
}
function draw() {
  const v = view, ids = v.add ? v.idx.concat(v.near).sort((a, b) => a - b) : v.idx, rows = ids.map(row), sum = f => rows.reduce((a, r) => a + f(r), 0);
  const areaName = $('area').value === '' ? '' : C.areas[+$('area').value];
  const title = v.raw.length ? v.qs.map(esc).join(' × ') : esc(areaName || C.name);
  $('say').textContent = `${v.raw.length ? v.qs.join(' × ') : areaName || C.name}，${nf(rows.length)} 件`;
  if (!rows.length) return none(title, areaName);
  const st = (k, lab, n, c, i, g) => `<button type="button" class="st${g ? ' g' : ''}${i === 'cal' ? ' yr' : ''}" style="--c:${c}" data-k="${k}" aria-pressed="${k === 'all' ? false : !!on(k)}"><span class="num">${nf(n)}</span><span>${lab}</span>${ic(i, 76)}</button>`;
  const Y = M.years, cz = top(rows, r => r.cause, 6), ty = top(rows, r => r.type, 6);
  let h = `<div class="ttl"><h2>${title}</h2><p>${v.raw.length ? esc(C.name + areaName) : '全部事故，輸入路名可以再縮小'}</p></div><div class="stats${Y.length > 2 ? ' many" style="--y:' + Y.length : ''}">`
    + st('all', '總件數', rows.length, 'var(--terra)', 'crash') + Y.map(y => st('y' + y, y + ' 年', sum(FT['y' + y][1]), 'var(--navy2)', 'cal')).join('')
    + st('dead', '死亡（人）', sum(r => r.dead), '#7E2F1B', 'dead') + st('hurt', '受傷（人）', sum(r => r.hurt), 'var(--gold)', 'hurt', 1) + st('run', '肇逃（件）', sum(r => +r.run), 'var(--green)', 'run') + '</div>';
  h += `<p class="note">${ic('info')}<span>只供背景參考，不能用來判斷個案肇責。肇因是到場員警的初步研判。</span></p>`;
  const say = [];
  if (v.qs.length === 2) {
    const inc = [v.loose && `${nf(v.loose)} 件沒寫是哪一段`, v.adj && `${nf(v.adj)} 件寫成相鄰的段`].filter(Boolean);
    if (inc.length) say.push(`含 ${inc.join('、')}。`);
    if (v.near.length) say.push(`50 公尺內${v.add ? '' : '還有'} ${v.near.length} 件只寫門牌或寫法不同${v.add ? '的也算了' : ''}。<button type="button" class="lk" data-k="near">${v.add ? '拿掉' : '一起算進來'}</button>`);
  } else if (v.loose) say.push(`另有 ${nf(v.loose)} 件只寫${v.lname.map(x => `「${esc(x)}」`).join('、')}沒寫是哪一段，沒算進來。`);
  if (v.over.length) say.push(`沒算進路名相近的${v.over.slice(0, 4).map(x => `「${esc(x)}」`).join('')}${v.over.length > 4 ? '等' : ''}。`);
  if (say.length) h += `<p class="note">${ic('pin')}<span>${say.join('')}</span></p>`;
  if (IN) h += Insight.cardCompare(rows, C, v.qs.length === 2, !v.raw.length && !areaName, ic);
  h += `<div class="cols"><section class="card" style="--c:var(--terra)"><h3>${ic('why')}常見肇因</h3>${bars('cause', cz, cz[0][1])}</section><section class="card" style="--c:var(--navy2)"><h3>${ic('type')}事故型態</h3>${bars('type', ty, ty[0][1])}</section>`;
  if (v.pt.length) h += `<section class="card wide" style="--c:var(--green)"><h3>${ic('x')}這條路上最多事故的路口<small>點了看路口</small></h3>${bars('road', v.pt.slice(0, 8), v.pt[0][1])}</section>`;
  if (IN) h += Insight.cardWho(rows, ic);
  h += '</div><section class="card g" id="list" style="--c:var(--gold)"></section>';
  $('res').innerHTML = h; view.rows = rows; list();
}
function list() {
  const rs = view.rows.filter(fltFn()), f = view.flt;
  $('list').innerHTML = `<h3>${ic('list')}逐案<small>${nf(rs.length)} 件，新的在前</small></h3>`
    + (f ? `<div class="flt">只看：${esc(FT[f[0]] ? FT[f[0]][0] : f[1])}<button type="button" class="lk" data-k="clear">看全部</button></div>` : '')
    + rs.slice(0, shown).map(r => {
      const map = !r.xy ? '' : `<a class="map" href="https://www.google.com/maps/search/?api=1&amp;query=${r.lat},${r.lon}" target="_blank" rel="noopener">${ic('pin', 17)}地圖</a>`;
      return `<article class="case"><time>${ymd(r.t)}<small>${r.t.slice(6, 8)}:${r.t.slice(8, 10)}</small></time><div class="bd"><p class="pl">${esc(r.area)} ${esc(r.place)}</p>${r.ps ? `<p class="cz">${esc(r.type)}</p>${Insight.caseParties(r.ps, ic, vic, r.cause)}` : `<p class="cz">${esc(r.type)}，<b>${esc(r.cause)}</b></p><p class="vs">${r.veh.map(([n, c]) => `<span>${ic(vic(n), 18)}${esc(n)}${c > 1 ? ' ×' + c : ''}</span>`).join('')}</p>`}<p class="en">${esc([r.w, r.l, r.f, r.p, r.g === '無號誌' ? r.g : '有' + r.g, r.sp && '速限 ' + r.sp].filter(Boolean).join('・'))}</p>${map}</div><div class="rt">${r.dead ? `<span class="tag d">死亡 ${r.dead}</span>` : ''}${r.hurt ? `<span class="tag">受傷 ${r.hurt}</span>` : ''}${r.run ? '<span class="tag r">肇逃</span>' : ''}${map}</div></article>`;
    }).join('') + (rs.length > shown ? `<button type="button" class="more" data-k="more">再看 ${Math.min(20, rs.length - shown)} 件</button>` : '');
}
function none(title, areaName) {
  const q = view.qs, like = q.length === 2 ? partners(q[0], D.place.map((p, i) => i).filter(i => inArea(i) && D.place[i].includes(q[0]))).slice(0, 8).map(x => x[0]) : D.roads.map(r => r[0]).filter(n => n.includes(q[0].slice(0, 2))).slice(0, 8);
  $('res').innerHTML = `<div class="ttl"><h2>${title}</h2><p>${esc(C.name + areaName)}</p></div><section class="card none"><p><b>這個寫法查不到事故。</b></p><p>${q.length === 2 ? '可能沒有同時寫到這兩條路的事故，也可能只寫了門牌。' : `可能是寫法不同，或那裡只寫村里門牌（${esc(C.name)}約 ${C.noRoad}%）。`}</p>${like.length ? `<p>${q.length === 2 ? '跟 ' + esc(view.raw[0]) + ' 寫在一起的路：' : '相近的路名：'}</p><ul>${like.map(n => `<li><button type="button" class="chip" data-k="${q.length === 2 ? 'road' : 'road1'}" data-v="${esc(n)}">${esc(n)}</button></li>`).join('')}</ul>` : ''}</section>`;
}
$('res').addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k, val = b.dataset.v;
  if (k === 'pair') return Insight.openPair(val);
  if (k === 'county') { $('r1').value = $('r2').value = ''; pickCounty(M.counties.find(c => c.name === val).id); $('county').focus({ preventScroll: true }); scrollTo({ top: 0 }); }
  else if (k === 'more') { shown += 20; list(); }
  else if (k === 'road') { $('r1').value = view.raw[0]; $('r2').value = val; run(true); }
  else if (k === 'road1') { $('r1').value = val; $('r2').value = ''; run(true); }
  else if (k === 'near') { view.add = !view.add; shown = 20; draw(); }
  else {
    shown = 20; view.flt = k === 'clear' || k === 'all' || on(k, val) ? null : [k, val];
    document.querySelectorAll('#res [aria-pressed]').forEach(x => x.setAttribute('aria-pressed', String(!!on(x.dataset.k, x.dataset.v))));
    list(); if (k !== 'clear') $('list').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  }
});

/* ---------- 路名建議 ---------- */
const closers = [];
function combo(inp, pop, source) {
  let at = -1, items = [];
  const close = () => { pop.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); at = -1; };
  closers.push(close);
  const open = () => {
    if (!D) return; items = source(norm(inp.value.trim())); at = -1;
    if (!items.length) return close();
    pop.innerHTML = items.map(([n, s], i) => `<li role="option" id="${pop.id}-${i}" data-i="${i}" aria-selected="false">${esc(n)}<span>${esc(s)}</span></li>`).join(''); pop.hidden = false; inp.setAttribute('aria-expanded', 'true');
  };
  const pick = i => { inp.value = items[i][0]; close(); run(); };
  inp.addEventListener('input', mark);
  inp.addEventListener('input', open); inp.addEventListener('focus', open); inp.addEventListener('blur', () => setTimeout(close, 150));
  pop.addEventListener('pointerdown', e => e.preventDefault());
  pop.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { pick(+li.dataset.i); inp.blur(); } });
  inp.addEventListener('keydown', e => {
    if (e.isComposing) return;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && !pop.hidden) {
      e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      [...pop.children].forEach((li, i) => { li.setAttribute('aria-selected', String(i === at)); if (i === at) li.scrollIntoView({ block: 'nearest' }); }); inp.setAttribute('aria-activedescendant', `${pop.id}-${at}`);
    } else if (e.key === 'Enter') { e.preventDefault(); if (at >= 0) pick(at); else { close(); inp.blur(); run(true); } } else if (e.key === 'Escape') close();
  });
}
const byName = q => {
  const a = $('area').value, hit = D.roads.filter(r => !q || r[0].includes(q));
  const rank = r => (r[0].startsWith(q) ? 0 : 2) + (a !== '' && r[2] !== +a ? 1 : 0);
  return hit.map((r, i) => [r, rank(r), i]).sort((x, y) => x[1] - y[1] || x[2] - y[2]).slice(0, 12).map(([r]) => [r[0], C.areas[r[2]] || '']);
};
let pc = { k: '', v: [] };
combo($('r1'), $('p1'), byName);
combo($('r2'), $('p2'), q => {
  const q1 = norm($('r1').value.trim()); if (!q1) return byName(q);
  const k = C.id + '|' + $('area').value + '|' + q1; 
  if (pc.k !== k) { const m = matcher(q1, D.roads); pc = { k, v: partners(q1, D.place.map((p, i) => i).filter(i => inArea(i) && m(D.place[i]) === 1)) }; }
  return pc.v.filter(x => !q || x[0].includes(q)).slice(0, 12).map(([n, c]) => [n, c + ' 件']);
});

/* ---------- 分頁 ---------- */
let IN = null; const TABS = ['road', 'pair', 'find'], drawn = {};
function tab(k, top) {
  if (!TABS.includes(k)) k = 'road';
  for (const t of TABS) { const on = t === k, b = $('t-' + t); b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; $('v-' + t).hidden = !on; }
  if (k !== 'road') { if (!IN) $('v-' + k).innerHTML = '<div class="ttl"><h2>分析資料沒載入成功</h2><p>請重新整理頁面再試，查路口照常可以用。</p></div>'; else if (k === 'pair') Insight.pairTab($('v-pair')); else if (!drawn.find) { Insight.findings($('v-find')); drawn.find = 1; } }
  if (top) document.querySelector('.tabs').scrollIntoView({ block: 'start' });
}
const goTab = (k, top) => { if (location.hash.slice(1) !== k) history.replaceState(null, '', '#' + k); tab(k, top); };
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[role=tab]'); if (b) goTab(b.id.slice(2)); });
document.querySelector('.tabs').addEventListener('keydown', e => { const i = TABS.findIndex(t => $('t-' + t) === document.activeElement), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (i < 0 || !d) return; e.preventDefault(); const n = TABS[(i + d + 3) % 3]; goTab(n); $('t-' + n).focus(); });
addEventListener('hashchange', () => tab(location.hash.slice(1)));
Insight.onGo(goTab);

/* ---------- 開始 ---------- */
$('go').addEventListener('click', () => run(true)); // 不用 form：頁面放在限制送出表單的框裡也能查
$('area').addEventListener('change', () => run());
async function pickCounty(id) { $('r1').value = $('r2').value = ''; $('area').value = ''; const ok = load(id); mark(); if (await ok) run(); }
$('county').addEventListener('change', e => pickCounty(e.target.value));
document.querySelectorAll('.clr').forEach(b => b.addEventListener('click', () => { const e = $(b.dataset.c); e.value = ''; e.focus(); if (e.id === 'county') pickCounty(''); else run(); }));
(async () => {
  try { M = JSON.parse(await getText('meta.json')); } catch { $('loadt').textContent = '資料沒載入成功，請重新整理頁面再試。'; return; }
  for (const y of M.years) { const p = String(y - 89); FT['y' + y] = [y + ' 年', r => r.t.startsWith(p)]; }
  try { IN = await Insight.init(M); } catch { IN = null; }
  if (location.hash) tab(location.hash.slice(1));
  $('upd').textContent = `資料在 ${M.got.replace(/-/g, '/')} 從警政署下載：受傷事故到 ${zhd(M.last)}，死亡事故到 ${zhd(M.lastA1)}。大約每月更新一次。`;
  $('county').innerHTML = '<option value="">不限</option>' + M.counties.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  let s = {}; try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
  $('r1').value = s.r1 || ''; $('r2').value = s.r2 || '';
  if (await load(s.c)) { if (s.a) $('area').value = s.a; if ($('area').selectedIndex < 0) $('area').value = ''; run(); }
})();
}
