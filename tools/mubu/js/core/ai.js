/* 暮卜先知 · AI 解讀層
 * 預設所有訪客共用本站提供的免費 Gemini 額度（透過 Cloudflare Worker 中介層，真正的 Key 不會出現在前端）。
 * 想用自己的 Key／額度可在設定改用 Claude／OpenAI／自己的 Gemini Key。
 */
const AI = (() => {
  const LS_KEY = 'mubu.ai.config';
  const SHARED_PROXY_URL = 'https://mubu-ai-proxy.evil1203.workers.dev';

  function getConfig() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveConfig(cfg) { localStorage.setItem(LS_KEY, JSON.stringify(cfg)); }
  function effectiveProvider(cfg) { return cfg.provider || 'shared'; }
  function hasKey() {
    const c = getConfig();
    const p = effectiveProvider(c);
    if (p === 'none') return false;
    if (p === 'shared') return true; // 共用額度不需使用者自備 Key
    return !!c.apiKey;
  }

  // 有附【現成事實】的占法才提它，沒附的提了反而會被照抄進回答
  const systemFor = (messages) => '你是「暮卜先知」網站的命理解讀老師，精通中西方各派占卜與命理。請用繁體中文（台灣用語）、溫和專業的語氣解讀。' +
    `只依使用者給的排盤資料解讀。五行、空亡、旺衰、生剋、入墓、四化落宮這些事實，${messages.some(m => m.role === 'user' && m.content.includes('【現成事實】')) ? '以【現成事實】寫的為準，' : '只說資料裡有寫的，'}不要自己推算，沒寫到的也不要補。直接給出解讀內容，不要重複排盤資料本身，也不要提到資料的標題或是怎麼給你的，要講依據就說「從盤面看」。條理分明、具體實用，避免空泛套話；不要用數學式或 LaTeX，箭頭直接寫「→」；` +
    '結尾提醒：占卜結果僅供參考，人生方向仍由自己掌握。全文 400-600 字。';

  // 讀取 SSE 串流，逐行呼叫 onLine
  async function readSSE(res, onLine) {
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buf = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += decoder.decode(value, { stream: true });
      const lines = buf.split('\n');
      buf = lines.pop();
      for (const line of lines) {
        if (line.startsWith('data:')) onLine(line.slice(5).trim());
      }
    }
  }

  async function callClaude(cfg, messages, onDelta) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': cfg.apiKey,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: cfg.model || 'claude-sonnet-5-6',
        max_tokens: 6000, // 含思考，太小會講到一半斷掉
        ...(cfg.model ? {} : { output_config: { effort: 'low' } }), // 自己填的舊模型可能不收這個
        stream: true,
        system: systemFor(messages),
        messages
      })
    });
    if (!res.ok) throw new Error(`API 錯誤 ${res.status}：${(await res.text()).slice(0, 200)}`);
    let full = '';
    await readSSE(res, (data) => {
      if (data === '[DONE]') return;
      try {
        const j = JSON.parse(data);
        if (j.type === 'content_block_delta' && j.delta && j.delta.text) { full += j.delta.text; onDelta(full); }
        if (j.type === 'error') throw new Error(j.error && j.error.message || 'stream error');
      } catch (e) { /* 忽略非 JSON 行 */ }
    });
    return full;
  }

  // 共用免費額度：呼叫自架的 Cloudflare Worker 中介層（不需使用者自己的 Key）
  async function callShared(messages, onDelta) {
    if (!SHARED_PROXY_URL || SHARED_PROXY_URL.includes('YOUR-SUBDOMAIN')) {
      throw new Error('共用額度尚未設定完成（站長需部署 Cloudflare Worker 並填入 ai.js 的 SHARED_PROXY_URL），可先在設定改用自己的 API Key。');
    }
    const res = await fetch(SHARED_PROXY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'system', content: systemFor(messages) }, ...messages] })
    });
    if (!res.ok) throw new Error(`共用額度暫時無法使用（${res.status}）：${(await res.text()).slice(0, 200)}`);
    let full = '';
    await readSSE(res, (data) => {
      if (data === '[DONE]') return;
      try {
        const j = JSON.parse(data);
        const t = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content;
        if (t) { full += t; onDelta(full); }
      } catch (e) { /* 忽略 */ }
    });
    return full;
  }

  async function callOpenAI(cfg, messages, onDelta) {
    const base = cfg.baseUrl || 'https://api.openai.com/v1';
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'authorization': `Bearer ${cfg.apiKey}` },
      body: JSON.stringify({
        model: cfg.model || 'gpt-6-luna',
        ...(cfg.baseUrl ? { max_tokens: 3000 } : { max_completion_tokens: 6000 }), // OpenAI 新模型不收 max_tokens，其他相容端點多半只收 max_tokens
        stream: true,
        messages: [{ role: 'system', content: systemFor(messages) }, ...messages]
      })
    });
    if (!res.ok) throw new Error(`API 錯誤 ${res.status}：${(await res.text()).slice(0, 200)}`);
    let full = '';
    await readSSE(res, (data) => {
      if (data === '[DONE]') return;
      try {
        const j = JSON.parse(data);
        const t = j.choices && j.choices[0] && j.choices[0].delta && j.choices[0].delta.content;
        if (t) { full += t; onDelta(full); }
      } catch (e) { /* 忽略 */ }
    });
    return full;
  }

  // 多輪串流對話：messages 為 [{role:'user'|'assistant', content}]
  async function interpretStream(messages, onDelta) {
    const cfg = getConfig();
    const provider = effectiveProvider(cfg);
    if (!hasKey()) throw new Error('尚未設定 API Key');
    if (provider === 'shared') return callShared(messages, onDelta);
    if (provider === 'claude') return callClaude(cfg, messages, onDelta);
    if (provider === 'gemini') {
      // Google Gemini 的 OpenAI 相容端點；瀏覽器直呼、串流（使用者自己的 Key）
      return callOpenAI({ apiKey: cfg.apiKey, model: cfg.model || 'gemini-flash-lite-latest', baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai' }, messages, onDelta);
    }
    return callOpenAI(cfg, messages, onDelta);
  }
  // 相容單輪介面
  async function interpret(prompt) { return interpretStream([{ role: 'user', content: prompt }], () => {}); }

  // AI 偶爾把箭頭寫成 $\rightarrow$ 這種數學式，換回一般符號、去掉外殼；金額的 $ 不動
  const TEX = { rightarrow: '→', to: '→', longrightarrow: '→', Rightarrow: '→', leftarrow: '←', leftrightarrow: '↔', times: '×', cdot: '·', pm: '±', approx: '≈', neq: '≠', leq: '≤', geq: '≥' };
  function plainMath(txt) {
    const sym = t => t.replace(/\\(?:text|mathrm|mathbf|textbf)\{([^{}]*)\}/g, '$1').replace(/\\([a-zA-Z]+)/g, (m, k) => TEX[k] || m);
    return sym(txt
      .replace(/\$\$?([^$\n]*?)\$\$?(?!\d)/g, (m, x) => x.includes('\\') ? sym(x).trim() : /^[^\s\u3400-\u9fff，。、；：]+$/.test(x) ? x : m)
      .replace(/\$?\s*\\[a-zA-Z]*$/, m => sym(m).includes('\\') ? '' : m)) // 還沒收完的半截先不顯示
      .replace(/\$\s*([→←↔])\s*$/, '$1');
  }

  // AI 回的是 Markdown：先跳脫，再把標題、粗體、條列換成看得懂的樣子
  function formatReply(txt) {
    // 「現成事實」是寫給 AI 看的標題，它偶爾會照抄出來，換成「盤面」；還沒收完的半截先不顯示
    return plainMath(txt).replace(/[【「『《〈\[]?現成事實[】」』》〉\]]?/g, '盤面').replace(/盤面(?:資料|的?盤面)/g, '盤面').replace(/【(?:現|現成|現成事)?$/, '')
      .replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
      .split('\n').map(line => {
        if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) return '';
        const h = line.match(/^\s*#{1,6}(?:\s+(.*))?$/);
        if (h) return `<b class="ai-h">${(h[1] || '').replace(/\*\*/g, '')}</b>`;
        return line.replace(/^(\s*)[*+-]\s+/, '$1・')
          .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*\*/g, '');
      }).join('\n').replace(/(<b class="ai-h">.*<\/b>)\n+/g, '$1');
  }

  // 算好的盤面事實，附在題目後面。AI 自己推五行、空亡、落宮常會推錯，所以先寫給它。
  // 要短：免費額度的回答長度有上限，附太長 AI 會先想掉額度，講到一半就斷
  const facts = (lines) => `【現成事實】（程式算好的，照用，不要重算；沒寫的就是沒有）\n${lines.filter(Boolean).join('。')}。`;

  // ---------- UI：AI 解讀區塊（串流＋追問） ----------
  // 在結果底部附掛「AI 深度解讀」。buildPrompt() 由各模組提供，回傳排盤摘要文字。
  function attach(container, buildPrompt) {
    // 結果工具列：分享圖＋存入紀錄（每個占卜結果通用）
    {
      const tools = document.createElement('div');
      tools.className = 'result-tools';
      tools.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap';
      tools.innerHTML = `<button class="btn small ghost t-share">${Icons.svg('share')} 存成分享圖</button>
        <button class="btn small ghost t-save">${Icons.svg('save')} 存入紀錄</button>`;
      tools.querySelector('.t-share').addEventListener('click', () => {
        Extras.shareImage(container, (window.App && App.currentTitle && App.currentTitle()) || '占卜結果');
      });
      tools.querySelector('.t-save').addEventListener('click', (e) => {
        const ok = Extras.saveHistory(location.hash.replace(/^#\//, ''), (window.App && App.currentTitle && App.currentTitle()) || '占卜結果', container);
        e.target.innerHTML = `${ok ? `${Icons.svg('check')} 已存入紀錄` : '存不進去，請先刪掉一些舊紀錄'}`;
        setTimeout(() => { e.target.innerHTML = `${Icons.svg('save')} 存入紀錄`; }, 1600);
      });
      container.appendChild(tools);
    }

    const box = document.createElement('div');
    box.className = 'ai-box';
    box.innerHTML = `
      <div class="ai-head">
        <b>${Icons.svg('ai')} AI 深度解讀</b>
        <button class="btn small ai-go">開始解讀</button>
        <span class="muted ai-hint"></span>
      </div>
      <div class="ai-thread"></div>
      <div class="ai-followup" style="display:none;margin-top:12px;gap:8px;align-items:center">
        <input class="ai-q" placeholder="追問：例如「那我下個月適合換工作嗎？」" style="flex:1;background:#fff;border:1px solid var(--panel-border);border-radius:8px;padding:8px 12px;font-family:inherit;font-size:14px">
        <button class="btn small ai-ask">追問</button>
      </div>`;
    container.appendChild(box);
    const btn = box.querySelector('.ai-go');
    const hint = box.querySelector('.ai-hint');
    const thread = box.querySelector('.ai-thread');
    const followRow = box.querySelector('.ai-followup');
    const followInput = box.querySelector('.ai-q');
    const askBtn = box.querySelector('.ai-ask');
    const messages = []; // 對話脈絡

    function refreshHint() {
      const provider = effectiveProvider(getConfig()), what = '這次的結果、你填的資料和問題';
      hint.textContent = provider === 'shared'
        ? `按下去會把${what}送到 Google 的 AI，Google 可能拿去改進產品。不想送就別按，上面的解讀照樣能看。`
        : hasKey()
          ? `按下去會把${what}送到${provider === 'openai' && getConfig().baseUrl ? '你設定的 AI 服務' : ({ claude: ' Claude', gemini: ' Google Gemini', openai: ' OpenAI' })[provider] || '你選的 AI'}，用你自己的 Key。Key 只存在你的瀏覽器。`
          : '免費功能已含基本解讀；AI 深度解讀需在右下角「設定」填入自己的 API Key';
    }
    refreshHint();
    document.addEventListener('mubu:ai-config-changed', refreshHint);

    async function run(userText, label) {
      if (!hasKey()) { document.dispatchEvent(new CustomEvent('mubu:open-settings')); return; }
      btn.disabled = true; askBtn.disabled = true;
      followRow.style.display = 'none';
      if (label) {
        const q = document.createElement('div');
        q.className = 'muted';
        q.style.cssText = 'margin-top:12px;padding:8px 12px;border-left:3px solid var(--gold-mid);background:var(--cream);border-radius:0 8px 8px 0';
        q.textContent = `追問：${label}`;
        thread.appendChild(q);
      }
      const out = document.createElement('div');
      out.className = 'ai-output loading';
      out.innerHTML = '<span class="spinner"></span>正在觀星測象……';
      thread.appendChild(out);
      messages.push({ role: 'user', content: userText });
      try {
        const full = await interpretStream(messages, (txt) => {
          out.className = 'ai-output';
          out.innerHTML = formatReply(txt);
        });
        messages.push({ role: 'assistant', content: full });
        followRow.style.display = 'flex';
        followInput.value = '';
      } catch (e) {
        messages.pop(); // 失敗回退
        out.className = 'ai-output';
        out.innerHTML = `<span style="color:var(--cinnabar)">解讀失敗：${e.message}</span>`;
      }
      btn.disabled = false; askBtn.disabled = false;
      btn.textContent = '重新解讀';
    }

    btn.addEventListener('click', () => {
      if (btn.textContent === '重新解讀') { messages.length = 0; thread.innerHTML = ''; }
      run(buildPrompt(), null);
    });
    askBtn.addEventListener('click', () => {
      const q = followInput.value.trim();
      if (q) run(q, q);
    });
    followInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') askBtn.click(); });
  }

  // ---------- 設定彈窗 ----------
  function openSettings() {
    const cfg = getConfig();
    const provider = effectiveProvider(cfg);
    const needsKeyFields = provider !== 'shared' && provider !== 'none';
    const mask = document.createElement('div');
    mask.className = 'modal-mask';
    mask.innerHTML = `
      <div class="modal">
        <h3>${Icons.svg('settings')} AI 解讀設定</h3>
        <p class="muted">本站排盤與基本解讀完全免費。「共用免費額度」走 Google 的 AI，不用自己申請任何東西；想用自己的額度或換別家 AI，在下面切換。自備的 Key 只存在<b>你自己的瀏覽器</b>，只會拿去連你選的那家 AI，不會傳給本站。</p>
        <div class="field">
          <label>AI 服務</label>
          <select id="ai-provider">
            <option value="shared" ${provider === 'shared' ? 'selected' : ''}>共用免費額度（本站提供，免設定）</option>
            <option value="gemini" ${provider === 'gemini' ? 'selected' : ''}>Google Gemini（自己的 Key）</option>
            <option value="claude" ${provider === 'claude' ? 'selected' : ''}>Claude（Anthropic）</option>
            <option value="openai" ${provider === 'openai' ? 'selected' : ''}>OpenAI / 相容端點</option>
            <option value="none" ${provider === 'none' ? 'selected' : ''}>不使用（僅內建解讀）</option>
          </select>
        </div>
        <div class="field" id="ai-gemini-hint" style="display:${provider === 'gemini' ? '' : 'none'}">
          <p class="muted" style="margin:0">Gemini 免費 Key 申請：到 <b>aistudio.google.com/apikey</b> 登入 Google 帳號 → 建立 API 金鑰 → 複製貼到下方。模型留空預設用 <b>gemini-flash-lite-latest</b>（免費、繁中佳）。</p></div>
        <div class="field" id="ai-key-row" style="display:${needsKeyFields ? '' : 'none'}"><label>API Key</label>
          <input id="ai-key" type="password" placeholder="${provider === 'gemini' ? 'AIza...' : 'sk-...'}" value="${cfg.apiKey || ''}"></div>
        <div class="field" id="ai-model-row" style="display:${needsKeyFields ? '' : 'none'}"><label>模型（可留空用預設）</label>
          <input id="ai-model" placeholder="${provider === 'gemini' ? 'gemini-flash-lite-latest / gemini-flash-latest' : 'claude-sonnet-5-6 / gpt-6-luna'}" value="${cfg.model || ''}"></div>
        <div class="field" id="ai-base-row" style="display:${provider === 'openai' ? '' : 'none'}">
          <label>API 端點（OpenAI 相容服務可改，留空用官方）</label>
          <input id="ai-base" placeholder="https://api.openai.com/v1" value="${cfg.baseUrl || ''}"></div>
        <div style="display:flex;gap:10px;margin-top:16px">
          <button class="btn small" id="ai-save">儲存</button>
          <button class="btn small ghost" id="ai-cancel">取消</button>
        </div>
      </div>`;
    document.body.appendChild(mask);
    mask.querySelector('#ai-provider').addEventListener('change', (e) => {
      const v = e.target.value;
      const needsKeys = v !== 'shared' && v !== 'none';
      mask.querySelector('#ai-key-row').style.display = needsKeys ? '' : 'none';
      mask.querySelector('#ai-model-row').style.display = needsKeys ? '' : 'none';
      mask.querySelector('#ai-base-row').style.display = v === 'openai' ? '' : 'none';
      mask.querySelector('#ai-gemini-hint').style.display = v === 'gemini' ? '' : 'none';
      mask.querySelector('#ai-key').placeholder = v === 'gemini' ? 'AIza...' : 'sk-...';
      mask.querySelector('#ai-model').placeholder = v === 'gemini' ? 'gemini-flash-lite-latest / gemini-flash-latest' : 'claude-sonnet-5-6 / gpt-6-luna';
    });
    mask.addEventListener('click', (e) => { if (e.target === mask) mask.remove(); });
    mask.querySelector('#ai-cancel').addEventListener('click', () => mask.remove());
    mask.querySelector('#ai-save').addEventListener('click', () => {
      saveConfig({
        provider: mask.querySelector('#ai-provider').value,
        apiKey: mask.querySelector('#ai-key').value.trim(),
        model: mask.querySelector('#ai-model').value.trim(),
        baseUrl: mask.querySelector('#ai-base').value.trim()
      });
      mask.remove();
      document.dispatchEvent(new CustomEvent('mubu:ai-config-changed'));
    });
  }

  document.addEventListener('mubu:open-settings', openSettings);

  return { getConfig, saveConfig, hasKey, interpret, attach, facts, openSettings };
})();
