/* 暮卜先知 · 出生時間換算
 * 把使用者填的「當時當地的鐘錶時間」換成排盤要用的時間：
 * 日光節約時間、日治時期的台灣時間、出生地時區、真太陽時、晚上 11 點後的換日。
 */
const Birth = (() => {
  const _fmt = {};
  function fmt(tz) {
    if (!_fmt[tz]) _fmt[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
    return _fmt[tz];
  }
  // 某一瞬間該地的時差（分鐘）
  function offsetAt(ms, tz) {
    const o = {};
    for (const p of fmt(tz).formatToParts(new Date(ms))) o[p.type] = +p.value;
    return Math.round((Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute, o.second) - Math.floor(ms / 1000) * 1000) / 60000);
  }
  const DAY = 86400000;
  // 當地鐘錶時間 → {ms 瞬間, off 當時時差, std 標準時差（分鐘）}
  function resolve(b, city) {
    const nominal = city[3] * 60, tz = city[4];
    const wall = Date.UTC(b.y, b.m - 1, b.d, b.hh, b.mi);
    let off = nominal, std = nominal;
    if (tz) {
      try {
        // 鐘往回撥的那一小時會出現兩次，取前一次（夏令）；往前撥跳過的那一小時照撥前算
        const a = offsetAt(wall - (nominal + 120) * 60000, tz), c = offsetAt(wall - (nominal - 60) * 60000, tz);
        off = offsetAt(wall - a * 60000, tz) === a ? a : offsetAt(wall - c * 60000, tz) === c ? c : Math.min(a, c);
        const ms = wall - off * 60000;
        // 日光節約：前後 11 個月內都有比較慢的時差，才算暫時撥快
        let lo1 = off, lo2 = off;
        for (let i = 1; i <= 11; i++) {
          const p = offsetAt(ms - i * 30 * DAY, tz), n = offsetAt(ms + i * 30 * DAY, tz);
          if (p < lo1 && lo1 === off) lo1 = p;
          if (n < lo2 && lo2 === off) lo2 = n;
        }
        std = (lo1 < off && lo2 < off) ? Math.max(lo1, lo2) : off;
        if (/^(America\/|Europe\/London)/.test(tz) && b.y >= 1940 && b.y <= 1945) std = nominal; // 二戰期間整年撥快，也算日光節約
        if (tz === 'Asia/Taipei') std = 480; // 台灣一律換回東經 120 度的中原標準時間
      } catch (e) { off = std = nominal; }
    }
    return { ms: wall - off * 60000, off, std };
  }
  const parts = (ms) => { const t = new Date(ms); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), hh: t.getUTCHours(), mi: t.getUTCMinutes() }; };
  const zhiOf = (hh) => Math.floor(((hh + 1) % 24) / 2);
  const hm = (t) => `${String(t.hh).padStart(2, '0')}:${String(t.mi).padStart(2, '0')}`;

  /* b: {y,m,d,hh,mi}；city: MUBU_CITIES 的一列；opt: {solar 用真太陽時, late 晚上 11 點後算隔天}
   * 回傳：y,m,d,hh,mi＝定日柱時柱用的時間；term＝比對節氣用的 UTC+8 時間；tz＝當時實際時差（小時）；raw＝原始輸入 */
  function convert(b, city, opt = {}) {
    const r = resolve(b, city);
    const stdT = parts(r.ms + r.std * 60000);
    const solarMin = (city[2] * 4) + Astro.equationOfTime(Astro.toJD(1970, 1, 1) + r.ms / DAY + Astro.deltaT(b.y) / 86400);
    const solT = parts(Math.round((r.ms + solarMin * 60000) / 60000) * 60000);
    const use = opt.solar ? solT : stdT;
    return {
      ...use, term: parts(r.ms + 480 * 60000), tz: r.off / 60, std: stdT, solar: solT, ms: r.ms,
      shifted: r.off - r.std, late: !!opt.late && use.hh >= 23,
      solarDiffers: zhiOf(solT.hh) !== zhiOf(stdT.hh) || (solT.d !== stdT.d && !(solT.hh === 23 || stdT.hh === 23)) || (solT.hh === 23) !== (stdT.hh === 23),
      raw: { y: b.y, m: b.m, d: b.d, hh: b.hh, mi: b.mi }, city
    };
  }

  // 占卜用：這一刻（或指定的時刻，以這台裝置的時區解讀）
  function moment(date) {
    return {
      y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate(), hh: date.getHours(), mi: date.getMinutes(),
      term: parts(date.getTime() + 480 * 60000)
    };
  }

  function validDate(y, m, d) {
    const t = new Date(Date.UTC(y, m - 1, d));
    return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
  }

  // 農曆 → 國曆；找不到（例如那年沒有閏這個月、該月沒有三十）回傳 null
  function fromLunar(ly, lm, ld, leap) {
    const t0 = Date.UTC(ly, 0, 20) + Math.round((lm - 1) * 29.53 + ld - 1) * DAY;
    for (let i = -5; i <= 65; i++) {
      const t = new Date(t0 + i * DAY);
      const L = Astro.toLunar(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
      if (L && L.lunarYear === ly && L.month === lm && L.day === ld && !!L.isLeap === !!leap) return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
    }
    return null;
  }

  return { convert, resolve, moment, validDate, fromLunar, hm, zhiOf };
})();
if (typeof module !== 'undefined') module.exports = Birth;
