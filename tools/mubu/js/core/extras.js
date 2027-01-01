/* 暮卜先知 · 體驗擴充：分享圖、占卜歷史紀錄 */
const Extras = (() => {
  const LS_HIST = 'mubu.history';

  // 取出結果的純文字：複本要放進頁面才讀得到正確的換行（表格的格子才不會黏在一起）
  function plainText(panel, skip) {
    const clone = panel.cloneNode(true);
    clone.querySelectorAll(skip).forEach(n => n.remove());
    clone.querySelectorAll('details').forEach(n => { n.open = true; });
    clone.querySelectorAll('.tag').forEach(n => n.append('　'));
    clone.querySelectorAll('table br').forEach(n => n.replaceWith(' '));
    clone.style.cssText = 'position:absolute;left:-9999px;top:0;width:680px';
    clone.setAttribute('aria-hidden', 'true');
    document.body.appendChild(clone);
    // 排成方格的小卡，一格寫成一行
    clone.querySelectorAll('.zw-palace, .zw-center, .qm-cell, .lr-mid, .ft-week > div, .nu-grid > div, .aspect[style*="text-align:center"]').forEach(n => { n.textContent = n.innerText.replace(/\s*\n\s*/g, '　'); });
    const text = clone.innerText.replace(/\t+/g, '　');
    clone.remove();
    return text;
  }

  // ---------- 分享圖（Canvas 繪製，無外部依賴） ----------
  function shareImage(panel, title) {
    // 取結果文字（排除 AI 區與工具列）
    const rawLines = plainText(panel, '.ai-box, .result-tools, .dp').split('\n').map(s => s.trim()).filter(Boolean);

    const MAX = 180; // 再長手機瀏覽器畫不出來
    const W = 720, PAD = 48, LH = 30, FONT = '17px "Noto Serif TC", serif';
    const cv = document.createElement('canvas');
    const ctx = cv.getContext('2d');
    ctx.font = FONT;
    // 斷行
    const lines = [];
    for (const raw of rawLines) {
      let cur = '';
      for (const ch of raw) {
        if (ctx.measureText(cur + ch).width > W - PAD * 2) { lines.push(cur); cur = ch; }
        else cur += ch;
      }
      lines.push(cur);
      if (lines.length > MAX) break; // 超長結果截斷
    }
    const truncated = lines.length > MAX;
    const body = lines.slice(0, MAX);
    const H = 168 + body.length * LH + 96;
    cv.width = W * 2; cv.height = H * 2;
    ctx.scale(2, 2);

    // 底
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#F5F0E8'); bg.addColorStop(1, '#EDE7D9');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // 頂部光暈
    const glow = ctx.createRadialGradient(W * 0.8, -40, 10, W * 0.8, -40, 320);
    glow.addColorStop(0, 'rgba(226,164,35,.35)'); glow.addColorStop(1, 'rgba(226,164,35,0)');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, W, 300);
    // 外框
    ctx.strokeStyle = '#C9960A'; ctx.lineWidth = 2;
    ctx.strokeRect(14, 14, W - 28, H - 28);
    // 標頭
    ctx.fillStyle = '#8a5e00';
    ctx.font = 'bold 30px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(`☯ 暮卜先知 · ${title}`, W / 2, 72);
    ctx.font = '14px "Noto Serif TC", serif';
    ctx.fillStyle = '#8A96A8';
    const n = new Date();
    ctx.fillText(`${n.getFullYear()}/${n.getMonth() + 1}/${n.getDate()} ${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`, W / 2, 100);
    ctx.strokeStyle = 'rgba(201,150,10,.4)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(PAD, 122); ctx.lineTo(W - PAD, 122); ctx.stroke();
    // 內文
    ctx.textAlign = 'left';
    ctx.font = FONT;
    body.forEach((ln, i) => {
      // 小標題样式（原 h3/h4 無法辨識，簡單規則：短行且不含標點視為重點行）
      ctx.fillStyle = '#1A2535';
      ctx.fillText(ln, PAD, 156 + i * LH);
    });
    if (truncated) { ctx.fillStyle = '#8A96A8'; ctx.fillText('……（內容過長已截斷）', PAD, 156 + body.length * LH); }
    // 頁尾
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8A96A8';
    ctx.font = '13px "Noto Serif TC", serif';
    ctx.fillText('免費線上占卜 · dayligone.com/tools/mubu', W / 2, H - 44);
    ctx.fillStyle = '#B8AE9C';
    ctx.fillText('結果僅供參考，人生方向由你自己掌握', W / 2, H - 24);

    const a = document.createElement('a');
    a.download = `暮卜先知_${title}_${n.getMonth() + 1}${n.getDate()}.png`;
    a.href = cv.toDataURL('image/png');
    a.click();
  }

  // ---------- 歷史紀錄 ----------
  function getHistory() {
    try { const l = JSON.parse(localStorage.getItem(LS_HIST)); return Array.isArray(l) ? l.filter(h => h && typeof h.text === 'string') : []; } catch (e) { return []; }
  }
  function saveHistory(moduleId, title, panel) {
    const text = plainText(panel, '.result-tools, .ai-head, .ai-followup, .dp-nav').replace(/\n{3,}/g, '\n\n').trim().slice(0, 24000);
    const list = getHistory();
    list.unshift({ id: Date.now(), ts: new Date().toISOString(), module: moduleId, title, text });
    const drop = list.splice(100); // 只留 100 筆，被擠掉的連對照一起清
    if (drop.length) { const o = getOutcomes(); drop.forEach(h => delete o[h.id]); try { localStorage.setItem(LS_OUT, JSON.stringify(o)); } catch (e) { /* 下次再清 */ } }
    try { localStorage.setItem(LS_HIST, JSON.stringify(list)); return true; } catch (e) { return false; } // 空間滿了或沒開儲存
  }
  // ---------- 後來呢：回頭對照（另外存，不動原本的紀錄） ----------
  const LS_OUT = 'mubu.outcome', RES = [['hit', '說中了'], ['half', '一半'], ['miss', '沒中'], ['wait', '還看不出來']];
  function getOutcomes() {
    try { const o = JSON.parse(localStorage.getItem(LS_OUT)); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; }
  }
  function setOutcome(id, patch) {
    const o = getOutcomes(); o[id] = { ...o[id], ...patch, at: new Date().toISOString() };
    try { localStorage.setItem(LS_OUT, JSON.stringify(o)); return true; } catch (e) { return false; }
  }
  function outcomeStat(list) {
    const o = getOutcomes(), n = { hit: 0, half: 0, miss: 0, wait: 0 };
    list.forEach(h => { const r = (o[h.id] || {}).r; if (r in n) n[r]++; });
    return { ...n, done: n.hit + n.half + n.miss };
  }
  function deleteHistory(id) {
    const o = getOutcomes(); if (o[id]) { delete o[id]; localStorage.setItem(LS_OUT, JSON.stringify(o)); }
    localStorage.setItem(LS_HIST, JSON.stringify(getHistory().filter(h => h.id !== id)));
  }

  // 歷史紀錄頁
  App.register({
    id: 'history',
    icon: Icons.svg('history'),
    title: '占卜紀錄',
    desc: '你存下的占卜結果都在這，還能回頭記準不準（只存在這台裝置的瀏覽器，最多 100 筆）。',
    render(el) {
      function paint(openId) {
        const list = getHistory(), st = outcomeStat(list), saved = getOutcomes();
        el.innerHTML = `
          <div class="panel">
            <h3>歷史紀錄（${list.length} 筆）</h3>
            ${list.length ? '' : `<p class="muted">還沒有紀錄。占卜後點結果下方的「${Icons.svg('save')} 存入紀錄」即可保存。</p>`}
            ${list.length ? `<div class="aspect" style="margin-top:10px"><b>回頭對照</b>
              <p>${st.done ? `對過 ${st.done} 次：說中 ${st.hit}、一半 ${st.half}、沒中 ${st.miss}。${st.done < 20 ? '還不到 20 次，先不用下結論。' : ''}` : '展開一筆紀錄，先寫下你怎麼理解它，事情過了再回來選結果。'}</p>
              <p class="muted">先寫再對才公平：話說得籠統，事後怎麼看都像有中。</p></div>` : ''}
            <div id="hist-list"></div>
            ${list.length ? `<button class="btn small ghost" id="hist-clear" style="margin-top:12px">${Icons.svg('trash')} 清空全部</button>` : ''}
          </div>`;
        const listEl = el.querySelector('#hist-list');
        for (const h of list) {
          const d = new Date(h.ts);
          const item = document.createElement('div');
          item.className = 'aspect';
          item.style.marginTop = '10px';
          item.innerHTML = `
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <b style="display:inline;margin:0">${App.esc(h.title)}</b>
              <span class="muted">${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</span>
              <span style="flex:1"></span>
              <button class="btn small ghost h-view">展開</button>
              <button class="btn small ghost h-del" style="border-color:rgba(176,48,32,.4);color:var(--cinnabar)">刪除</button>
            </div>
            <div class="h-body" style="display:none;white-space:pre-wrap;margin-top:10px;font-size:14px;border-top:1px dashed var(--panel-border);padding-top:10px">${h.text.replace(/</g, '&lt;')}</div>
            <div class="oc" style="display:none"><div class="field oc-note"><label>我怎麼理解它（會發生什麼、什麼時候）</label><textarea class="oc-t" rows="2" maxlength="300" style="width:100%">${App.esc((saved[h.id] || {}).note || '')}</textarea></div>
              <span>後來呢？</span>${RES.map(([k, t]) => `<button type="button" class="btn small ghost oc-b${(saved[h.id] || {}).r === k ? ' on' : ''}" data-k="${k}" aria-pressed="${(saved[h.id] || {}).r === k}">${t}</button>`).join('')}<span class="oc-err" role="alert"></span></div>`;
          const full = (ok) => { oc.querySelector('.oc-err').textContent = ok ? '' : '瀏覽器空間滿了，這次沒存進去。先刪幾筆舊紀錄再試。'; return ok; };
          const oc = item.querySelector('.oc'), tag = (saved[h.id] || {}).r;
          const said = RES.find(x => x[0] === tag);
          if (said) item.querySelector('.muted').append(`　${said[1]}`);
          item.querySelector('.oc-t').addEventListener('input', (e) => full(setOutcome(h.id, { note: e.target.value.trim() })));
          item.querySelectorAll('.oc-b').forEach(x => x.addEventListener('click', () => { if (full(setOutcome(h.id, { note: item.querySelector('.oc-t').value.trim(), r: x.classList.contains('on') ? '' : x.dataset.k }))) paint(h.id); }));
          item.querySelector('.h-view').addEventListener('click', (e) => {
            const b = item.querySelector('.h-body');
            const open = b.style.display === 'none';
            b.style.display = open ? '' : 'none'; oc.style.display = open ? '' : 'none';
            e.target.textContent = open ? '收合' : '展開';
          });
          item.querySelector('.h-del').addEventListener('click', () => { deleteHistory(h.id); paint(); });
          listEl.appendChild(item);
          if (h.id === openId) item.querySelector('.h-view').click();
        }
        const clearBtn = el.querySelector('#hist-clear');
        if (clearBtn) clearBtn.addEventListener('click', () => {
          if (confirm('確定清空全部占卜紀錄？')) { localStorage.removeItem(LS_HIST); localStorage.removeItem(LS_OUT); paint(); }
        });
      }
      paint();
    }
  });

  return { shareImage, getHistory, saveHistory, deleteHistory };
})();
