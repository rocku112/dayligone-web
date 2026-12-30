/* 地點文字的整理規則。頁面和資料整理程式共用這一份。 */
(function (g) {
  const N = '零一二三四五六七八九';
  const toCn = n => n < 10 ? N[n] : (n < 20 ? '' : N[Math.floor(n / 10)]) + '十' + (n % 10 ? N[n % 10] : '');
  const toAr = s => {
    const i = s.indexOf('十');
    if (i < 0) return [...s].map(c => N.indexOf(c)).join('');
    return String((i ? N.indexOf(s[i - 1]) : 1) * 10 + (s[i + 1] ? N.indexOf(s[i + 1]) : 0));
  };
  // 台→臺、全形→半形、「2段」→「二段」、「三十巷」→「30巷」、「台三線」→「臺3線」
  function norm(s) {
    s = s.normalize('NFKC').replace(/台/g, '臺').replace(/臺(\d{1,2}[甲乙丙丁戊己]?)(?!\s*[甲乙丙丁戊己線]|[\d之\-號.])/g, '臺$1線').replace(/\s+/g, '');
    s = s.replace(/(^|[^\d.\-])(\d{1,2})(?=段|路(?!燈|段|口)|街|大道)/g, (m, a, b) => +b ? a + toCn(+b) : m);
    // 「縣道166」「166縣道」「嘉45鄉道」都寫成「166線」「嘉45線」
    s = s.replace(/(?:縣道|市道|省道|鄉道|區道)([臺投嘉宜屏竹澎東花苗雲彰高桃南北中]?\d{1,3}(?:[之\-]\d)?[甲乙丙丁戊己]?)(?:號|線)?/g, '$1線');
    s = s.replace(/(\d[甲乙丙丁戊己]?)號?(?:縣道|市道|省道|鄉道|區道)/g, '$1線');
    return s.replace(/[一二三四五六七八九十]{1,3}(?=線|號|巷|弄|鄰)/g, toAr);
  }
  // 查「中山路」時不要算進「大中山路」這種另一條路；names 是這個縣市出現過的 [路名, 件數]
  function matcher(q, names) {
    const isRoad = names.some(n => n[1] >= 5 && (n[0] === q || (n[0].startsWith(q) && /^.{1,3}段$/.test(n[0].slice(q.length)))));
    const base = q.replace(/(?:[一二三四五六七八九十]{1,3}|[東西南北中])段$/, ''), other = isRoad ? names.filter(n => n[1] >= 5 && n[0].indexOf(base) > 0).map(n => n[0]).sort((a, b) => b.length - a.length) : [];
    // 回傳 1＝寫法相符；2＝只寫「文興路」沒寫是哪一段（查「文興路一段」時）；3＝寫的是別的段；0＝不符
    const seg = q.match(/^(.+(?:路|街|大道))(?:[一二三四五六七八九十]{1,3}|[東西南北中])段$/), bare = seg && new RegExp(seg[1] + '(?![一二三四五六七八九十東西南北中]{1,3}段)');
    const f = p => {
      if (!p.includes(seg ? seg[1] : q)) return 0;
      for (const x of other) if (p.includes(x)) p = p.split(x).join('#');
      return p.includes(q) ? 1 : bare ? (bare.test(p) ? 2 : p.includes(seg[1]) ? 3 : 0) : 0;
    };
    f.bare = seg ? seg[1] : ''; f.other = other; return f;
  }
  const base = n => n.replace(/(路|街|大道)(?:[一二三四五六七八九十]{1,3}|[東西南北中])段$/, '$1');
  g.AccidentCore = { norm, matcher, base };
})(typeof window === 'undefined' ? globalThis : window);
